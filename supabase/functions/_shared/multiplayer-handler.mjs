import { initialGameState, validatePlayerMove } from './game-rules.mjs';

const encoder = new TextEncoder();

function corsHeaders(request, allowedOrigin) {
  const origin = request.headers.get('origin') || '';
  const allowed = allowedOrigin.split(',').map((value) => value.trim()).filter(Boolean);
  return {
    'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : 'null',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin'
  };
}

function json(request, body, status, allowedOrigin) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: { ...corsHeaders(request, allowedOrigin), 'Content-Type': 'application/json' }
  });
}

function fail(request, message, status, allowedOrigin) {
  return json(request, { error: message }, status || 400, allowedOrigin);
}

async function digest(value) {
  const bytes = await crypto.subtle.digest('SHA-256', encoder.encode(value));
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

function roomCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('');
}

function validName(value) {
  return typeof value === 'string' && value.trim().length >= 1 && value.trim().length <= 24;
}

function validCode(value) {
  return typeof value === 'string' && /^[A-HJ-NP-Z2-9]{8}$/.test(value.toUpperCase());
}

async function publishRoomUpdate(db, roomId, version) {
  const channel = db.channel(`room:${roomId}`);
  try {
    await new Promise((resolve, reject) => {
      channel.subscribe((status) => {
        if (status === 'SUBSCRIBED') resolve();
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') reject(new Error('Realtime channel subscription failed.'));
      });
    });
    await channel.send({ type: 'broadcast', event: 'room-updated', payload: { version } });
    return true;
  } catch (error) {
    console.error('room broadcast failed:', error instanceof Error ? error.message : 'unknown');
    return false;
  } finally {
    await db.removeChannel(channel);
  }
}

async function authenticate(room, token) {
  if (typeof token !== 'string' || token.length < 32 || token.length > 128) return null;
  const hash = await digest(token);
  if (hash === room.host_token_hash) return 'A';
  if (hash === room.guest_token_hash) return 'B';
  return null;
}

export function createMultiplayerHandler({ db, allowedOrigin = 'http://localhost:4173,http://127.0.0.1:4173' } = {}) {
  if (!db) throw new TypeError('A Supabase-compatible database client is required.');

  return async function handleMultiplayer(request) {
    if (request.method === 'OPTIONS') {
      return new Response('ok', { headers: corsHeaders(request, allowedOrigin) });
    }
    if (request.method !== 'POST') return fail(request, 'METHOD_NOT_ALLOWED', 405, allowedOrigin);

    let body;
    try {
      body = await request.json();
    } catch {
      return fail(request, 'INVALID_JSON', 400, allowedOrigin);
    }
    const action = body.action;

    try {
      if (action === 'create') {
        if (!validName(body.name)) return fail(request, 'INVALID_NAME', 400, allowedOrigin);
        const token = randomToken();
        const tokenHash = await digest(token);
        for (let attempt = 0; attempt < 4; attempt++) {
          const code = roomCode();
          const { data, error } = await db.from('multiplayer_rooms').insert({
            room_code: code,
            host_name: body.name.trim(),
            host_token_hash: tokenHash,
            game_state: initialGameState()
          }).select('id, room_code, host_name, game_state, version, expires_at').single();
          if (!error && data) {
            return json(request, { room: data, side: 'A', playerToken: token }, 200, allowedOrigin);
          }
          if (error?.code !== '23505') throw error;
        }
        return fail(request, 'ROOM_CODE_ALLOCATION_FAILED', 503, allowedOrigin);
      }

      if (action === 'join') {
        if (!validName(body.name) || !validCode(body.code)) return fail(request, 'INVALID_ROOM_OR_NAME', 400, allowedOrigin);
        const token = randomToken();
        const tokenHash = await digest(token);
        const { data: room, error: lookupError } = await db.from('multiplayer_rooms')
          .select('id, room_code, host_name, game_state, version, expires_at, guest_token_hash')
          .eq('room_code', body.code.toUpperCase()).gt('expires_at', new Date().toISOString()).maybeSingle();
        if (lookupError) throw lookupError;
        if (!room) return fail(request, 'ROOM_NOT_FOUND', 404, allowedOrigin);
        if (room.guest_token_hash) return fail(request, 'ROOM_FULL', 409, allowedOrigin);
        const { data, error } = await db.from('multiplayer_rooms')
          .update({ guest_name: body.name.trim(), guest_token_hash: tokenHash, updated_at: new Date().toISOString() })
          .eq('id', room.id).is('guest_token_hash', null)
          .select('id, room_code, host_name, guest_name, game_state, version, expires_at').maybeSingle();
        if (error) throw error;
        if (!data) return fail(request, 'ROOM_FULL', 409, allowedOrigin);
        await publishRoomUpdate(db, data.id, data.version);
        return json(request, { room: data, side: 'B', playerToken: token }, 200, allowedOrigin);
      }

      if (action === 'get' || action === 'move') {
        if (typeof body.roomId !== 'string' || typeof body.token !== 'string') return fail(request, 'INVALID_SESSION', 400, allowedOrigin);
        const { data: room, error } = await db.from('multiplayer_rooms').select('*')
          .eq('id', body.roomId).gt('expires_at', new Date().toISOString()).maybeSingle();
        if (error) throw error;
        if (!room) return fail(request, 'ROOM_NOT_FOUND', 404, allowedOrigin);
        const side = await authenticate(room, body.token);
        if (!side) return fail(request, 'UNAUTHORIZED', 401, allowedOrigin);

        if (action === 'get') {
          return json(request, { room: {
            id: room.id, room_code: room.room_code, host_name: room.host_name,
            guest_name: room.guest_name, game_state: room.game_state,
            version: room.version, expires_at: room.expires_at
          }, side }, 200, allowedOrigin);
        }

        if (typeof body.from !== 'number' || !Number.isSafeInteger(body.from) ||
            typeof body.to !== 'number' || !Number.isSafeInteger(body.to)) {
          return fail(request, 'INVALID_MOVE', 400, allowedOrigin);
        }
        let nextState;
        try {
          nextState = validatePlayerMove(room.game_state, side, body.from, body.to);
        } catch (error) {
          const message = error instanceof Error ? error.message : 'ILLEGAL_MOVE';
          return fail(request, message, 422, allowedOrigin);
        }
        const { data: updated, error: updateError } = await db.from('multiplayer_rooms')
          .update({ game_state: nextState, version: room.version + 1, updated_at: new Date().toISOString() })
          .eq('id', room.id).eq('version', room.version)
          .select('id, room_code, host_name, guest_name, game_state, version, expires_at').maybeSingle();
        if (updateError) throw updateError;
        if (!updated) return fail(request, 'MOVE_CONFLICT_REFRESH_REQUIRED', 409, allowedOrigin);
        await publishRoomUpdate(db, room.id, updated.version);
        return json(request, { room: updated, side }, 200, allowedOrigin);
      }

      return fail(request, 'UNKNOWN_ACTION', 400, allowedOrigin);
    } catch (error) {
      console.error('multiplayer function error:', error instanceof Error ? error.message : 'unknown');
      return fail(request, 'INTERNAL_ERROR', 500, allowedOrigin);
    }
  };
}
