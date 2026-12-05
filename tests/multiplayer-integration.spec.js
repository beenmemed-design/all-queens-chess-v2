const { test, expect } = require('@playwright/test');

const SESSION_KEY = 'all-queens-chess-online-session-v1';
const SUPABASE_MODULE = `
const channels = globalThis.__mockRealtimeChannels || (globalThis.__mockRealtimeChannels = []);
export function createClient() {
  return {
    channel(name) {
      const handlers = [];
      const channel = {
        name, removed: false,
        on(type, filter, callback) { handlers.push({ type, event: filter.event, callback }); return this; },
        subscribe(callback) { callback('SUBSCRIBED'); return this; },
        track() { return Promise.resolve('ok'); },
        presenceState() { return {}; },
        emit(type, event, payload) {
          for (const handler of handlers) if (handler.type === type && handler.event === event) handler.callback(payload);
        }
      };
      channels.push(channel);
      return channel;
    },
    removeChannel(channel) { channel.removed = true; return Promise.resolve('ok'); }
  };
}
`;

function clone(value) { return JSON.parse(JSON.stringify(value)); }

async function installOnlineMock(page) {
  const { initialGameState, validatePlayerMove } = await import('../supabase/functions/_shared/game-rules.mjs');
  const { createClockState, startClock, advanceClockForMove } = await import('../supabase/functions/_shared/clock-rules.mjs');
  const state = { calls: [], room: null, nextMoveError: null, nextActionError: null, validatePlayerMove, createClockState, startClock, advanceClockForMove };
  state.joinGuestForTest = () => {
    if (!state.room) throw new Error('No mocked room to join.');
    state.room.guest_name = 'Konuk';
    state.room.clock_state = startClock(state.room.clock_state || createClockState(), 'A', Date.now());
    state.room.version += 1;
    return clone(state.room);
  };
  await page.route('https://esm.sh/@supabase/supabase-js@2.89.0', (route) => route.fulfill({
    status: 200, contentType: 'application/javascript',
    headers: { 'access-control-allow-origin': '*' }, body: SUPABASE_MODULE
  }));
  await page.route('**/functions/v1/multiplayer', async (route) => {
    const origin = route.request().headers().origin || '*';
    const corsHeaders = {
      'access-control-allow-origin': origin,
      'access-control-allow-methods': 'POST, OPTIONS',
      'access-control-allow-headers': 'authorization, apikey, content-type'
    };
    if (route.request().method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: corsHeaders });
    }
    const request = route.request().postDataJSON();
    state.calls.push(request);
    const json = (body, status = 200) => route.fulfill({
      status, contentType: 'application/json', headers: corsHeaders, body: JSON.stringify(body)
    });
    if (state.nextActionError) {
      const error = state.nextActionError;
      state.nextActionError = null;
      return json({ error }, error === 'ROOM_NOT_FOUND' ? 404 : 400);
    }
    if (request.action === 'create') {
      state.room = {
        id: 'room-test-1', room_code: 'ABCD2345', host_name: request.name, guest_name: null,
        game_state: initialGameState(), clock_state: createClockState(request.timeControlId || '3+5'),
        version: 1, expires_at: '2099-01-01T00:00:00.000Z'
      };
      return json({ room: clone(state.room), side: 'A', playerToken: 'a'.repeat(43), serverNow: Date.now() });
    }
    if (request.action === 'join') {
      if (!state.room || request.code !== state.room.room_code) return json({ error: 'ROOM_NOT_FOUND' }, 404);
      state.room.guest_name = request.name;
      state.room.clock_state = state.room.clock_state || createClockState();
      state.room.clock_state = startClock(state.room.clock_state, 'A', Date.now());
      state.room.version += 1;
      return json({ room: clone(state.room), side: 'B', playerToken: 'b'.repeat(43), serverNow: Date.now() });
    }
    if (request.action === 'get') {
      if (!state.room) return json({ error: 'ROOM_NOT_FOUND' }, 404);
      if (!state.room.clock_state) {
        state.room.clock_state = createClockState();
        if (state.room.guest_name) state.room.clock_state = startClock(state.room.clock_state, state.room.game_state.turn, Date.now());
      }
      return json({ room: clone(state.room), side: request.token === 'b'.repeat(43) ? 'B' : 'A', serverNow: Date.now() });
    }
    if (request.action === 'move') {
      if (!state.room) return json({ error: 'ROOM_NOT_FOUND' }, 404);
      const side = request.token === 'b'.repeat(43) ? 'B' : 'A';
      if (state.nextMoveError) {
        const error = state.nextMoveError;
        state.nextMoveError = null;
        if (error === 'MOVE_CONFLICT_REFRESH_REQUIRED') {
          state.room.game_state = validatePlayerMove(state.room.game_state, side, request.from, request.to);
          const clockMove = advanceClockForMove(state.room.clock_state, side, Date.now(), false);
          state.room.clock_state = clockMove.clockState;
          state.room.version += 1;
        }
        return json({ error }, 409);
      }
      const nextGameState = validatePlayerMove(state.room.game_state, side, request.from, request.to);
      const clockMove = advanceClockForMove(state.room.clock_state, side, Date.now(), Boolean(nextGameState.winner || nextGameState.isDraw));
      state.room.game_state = nextGameState;
      state.room.clock_state = clockMove.clockState;
      state.room.version += 1;
      return json({ room: clone(state.room), side, serverNow: Date.now() });
    }
    return json({ error: 'UNKNOWN_ACTION' }, 400);
  });
  return state;
}

async function createOnlineRoom(page, mock, withGuest = false) {
  await page.goto('/');
  await page.locator('#onlineUrl').fill('https://example.supabase.co');
  await page.locator('#onlineAnonKey').fill('p'.repeat(40));
  await page.locator('#onlineName').fill('Mo');
  await page.locator('#onlineCreateBtn').click();
  await expect(page.locator('#onlineCodeDisplay')).toHaveText('ABCD2345');
  await expect.poll(() => page.evaluate(() => window.allQueensChessOnline?.side)).toBe('A');
  if (withGuest) {
    const room = mock.joinGuestForTest();
    await page.evaluate((value) => {
      window.allQueensChessOnline.applyState(value.game_state, {
        A: value.host_name, B: value.guest_name
      }, value.clock_state);
    }, room);
  }
}

class FakeSupabase {
  constructor() { this.room = null; this.conflictNextUpdate = false; this.broadcasts = []; }
  project(room, columns) {
    if (!room) return null;
    if (!columns || columns === '*') return clone(room);
    const keys = columns.split(',').map((key) => key.trim());
    return Object.fromEntries(keys.filter((key) => key in room).map((key) => [key, clone(room[key])]));
  }
  from() {
    const db = this;
    return {
      insert(payload) {
        return { select(columns) { return { single: async () => {
          db.room = {
            id: 'edge-room-1', guest_name: null, guest_token_hash: null, version: 1,
            expires_at: '2099-01-01T00:00:00.000Z', ...clone(payload)
          };
          return { data: db.project(db.room, columns), error: null };
        } }; } };
      },
      select(columns) { return db.query('select', null, columns); },
      update(payload) { return db.query('update', payload, null); }
    };
  }
  query(action, payload, initialColumns) {
    const db = this, filters = {};
    let columns = initialColumns;
    const query = {
      eq(key, value) { filters[key] = value; return query; },
      is(key, value) { filters[key] = value; return query; },
      gt(key, value) { filters['gt:' + key] = value; return query; },
      select(value) { columns = value; return query; },
      maybeSingle: async () => {
        if (!db.room) return { data: null, error: null };
        for (const [key, value] of Object.entries(filters)) {
          if (key.startsWith('gt:')) {
            const field = key.slice(3);
            if (!(new Date(db.room[field]) > new Date(value))) return { data: null, error: null };
          } else if (db.room[key] !== value) return { data: null, error: null };
        }
        if (action === 'select') return { data: db.project(db.room, columns), error: null };
        if (db.conflictNextUpdate && Object.hasOwn(filters, 'version')) {
          db.conflictNextUpdate = false;
          return { data: null, error: null };
        }
        if (Object.hasOwn(filters, 'guest_token_hash') && db.room.guest_token_hash !== null) {
          return { data: null, error: null };
        }
        Object.assign(db.room, clone(payload));
        return { data: db.project(db.room, columns), error: null };
      }
    };
    return query;
  }
  channel(name) {
    const db = this;
    return {
      subscribe(callback) { callback('SUBSCRIBED'); return this; },
      send: async (message) => { db.broadcasts.push({ name, message }); }
    };
  }
  removeChannel() { return Promise.resolve('ok'); }
}

async function edgeRequest(handler, body, method = 'POST') {
  return handler(new Request('https://edge.test/multiplayer', {
    method, headers: { 'content-type': 'application/json', origin: 'http://localhost:4173' },
    body: method === 'POST' ? JSON.stringify(body) : undefined
  }));
}

test('online client creates a room and establishes a guarded realtime channel', async ({ page }) => {
  const mock = await installOnlineMock(page);
  await createOnlineRoom(page);
  expect(mock.calls.map((call) => call.action)).toEqual(['create', 'get']);
  await expect(page.locator('#onlineMessage')).toContainText('Canlı bağlantı kuruldu');
  expect(await page.evaluate(() => window.__mockRealtimeChannels.length)).toBe(1);
});

test('host chooses a clock before room creation and the room locks that choice', async ({ page }) => {
  const mock = await installOnlineMock(page);
  await page.goto('/');
  await page.locator('#timeControlSelect').selectOption('5+5');
  await page.locator('#onlineUrl').fill('https://example.supabase.co');
  await page.locator('#onlineAnonKey').fill('p'.repeat(40));
  await page.locator('#onlineName').fill('Mo');
  await page.locator('#onlineCreateBtn').click();

  await expect.poll(() => page.evaluate(() => window.allQueensChessOnline?.side)).toBe('A');
  expect(mock.calls[0].timeControlId).toBe('5+5');
  expect(mock.room.clock_state.timeControlId).toBe('5+5');
  await expect(page.locator('#clockA')).toHaveText('05:00');
  await expect(page.locator('#clockB')).toHaveText('05:00');
  await expect(page.locator('#timeControlSelect')).toBeDisabled();
  await expect(page.locator('#scoreA')).toBeHidden();
  await expect(page.locator('#scoreB')).toBeHidden();
  await expect(page.locator('#localScoreTools')).toBeHidden();
});

test('online status text uses real player names', async ({ page }) => {
  const mock = await installOnlineMock(page);
  await createOnlineRoom(page, mock, true);
  await expect(page.locator('#nameA')).toHaveText('Mo');
  await expect(page.locator('#nameB')).toHaveText('Konuk');
  await expect(page.locator('#statusMain')).toHaveText('Sıra Mo oyuncusunda');
});

test('server room lookup errors are shown in Turkish instead of raw API codes', async ({ page }) => {
  const mock = await installOnlineMock(page);
  mock.nextActionError = 'ROOM_NOT_FOUND';
  await page.goto('/');
  await page.locator('#onlineUrl').fill('https://example.supabase.co');
  await page.locator('#onlineAnonKey').fill('p'.repeat(40));
  await page.locator('#onlineName').fill('Konuk');
  await page.locator('#onlineRoomCode').fill('ABCD2345');
  await page.locator('#onlineJoinBtn').click();
  await expect(page.locator('#onlineMessage')).toHaveText('Oda bulunamadı veya süresi dolmuş.');
  await expect(page.locator('#onlineMessage')).not.toContainText('ROOM_NOT_FOUND');
  expect(mock.calls.map((call) => call.action)).toEqual(['join']);
});

test('online client joins an existing room as the black player', async ({ page }) => {
  const mock = await installOnlineMock(page);
  mock.room = {
    id: 'room-test-1', room_code: 'ABCD2345', host_name: 'Ev Sahibi', guest_name: null,
    game_state: (await import('../supabase/functions/_shared/game-rules.mjs')).initialGameState(),
    clock_state: (await import('../supabase/functions/_shared/clock-rules.mjs')).startClock(
      (await import('../supabase/functions/_shared/clock-rules.mjs')).createClockState(), 'A', Date.now()
    ),
    version: 1, expires_at: '2099-01-01T00:00:00.000Z'
  };
  await page.goto('/');
  await page.locator('#onlineUrl').fill('https://example.supabase.co');
  await page.locator('#onlineAnonKey').fill('p'.repeat(40));
  await page.locator('#onlineName').fill('Konuk');
  await page.locator('#onlineRoomCode').fill('ABCD2345');
  await page.locator('#onlineJoinBtn').click();
  await expect.poll(() => page.evaluate(() => window.allQueensChessOnline?.side)).toBe('B');
  await expect(page.locator('#timeControlSelect')).toBeDisabled();
  await expect(page.locator('#clockA')).toHaveText('03:00');
  await expect(page.locator('#clockB')).toHaveText('03:00');
  await expect(page.locator('#tagA')).toHaveText('Hamle Bekleniyor');
  expect(mock.calls.map((call) => call.action)).toEqual(['join', 'get']);
});

test('online client submits a legal move through board selection and renders the server response', async ({ page }) => {
  const mock = await installOnlineMock(page);
  await createOnlineRoom(page, mock, true);
  await page.locator('#board .cell').nth(10).click();
  await expect(page.locator('#board .cell').nth(10)).toHaveClass(/selected/);
  await page.locator('#board .cell').nth(11).click();
  await expect(page.locator('#moveCount')).toHaveText('1 hamle');
  expect(mock.calls.map((call) => call.action)).toEqual(['create', 'get', 'move']);
});

test('local new-game action cannot reset an active online room', async ({ page }) => {
  const mock = await installOnlineMock(page);
  await createOnlineRoom(page);
  await expect(page.locator('#resetBtn')).toBeDisabled();
  await page.evaluate(() => {
    const resetButton = document.querySelector('#resetBtn');
    resetButton.disabled = false;
    resetButton.click();
  });
  await expect(page.locator('#onlineMessage')).toContainText('önce bağlantıyı kes');
  await expect.poll(() => page.evaluate(() => window.allQueensChessOnline?.side)).toBe('A');
  await expect(page.locator('#board .piece')).toHaveCount(12);
  expect(mock.calls.map((call) => call.action)).toEqual(['create', 'get']);
});

test('a player cannot select or move while the other side owns the turn', async ({ page }) => {
  const mock = await installOnlineMock(page);
  mock.room = {
    id: 'room-test-1', room_code: 'ABCD2345', host_name: 'Ev Sahibi', guest_name: 'Konuk',
    game_state: (await import('../supabase/functions/_shared/game-rules.mjs')).initialGameState(),
    clock_state: (await import('../supabase/functions/_shared/clock-rules.mjs')).startClock(
      (await import('../supabase/functions/_shared/clock-rules.mjs')).createClockState(), 'A', Date.now()
    ),
    version: 1, expires_at: '2099-01-01T00:00:00.000Z'
  };
  await page.addInitScript(({ key }) => {
    localStorage.setItem(key, JSON.stringify({
      url: 'https://example.supabase.co', key: 'p'.repeat(40), name: 'Konuk',
      code: 'ABCD2345', roomId: 'room-test-1', token: 'b'.repeat(43), side: 'B'
    }));
  }, { key: SESSION_KEY });
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => window.allQueensChessOnline?.side)).toBe('B');
  await page.locator('#board .cell').nth(10).click();
  await expect(page.locator('#board .cell').nth(10)).not.toHaveClass(/selected/);
  expect(mock.calls.map((call) => call.action)).toEqual(['get']);
});

test('online move conflict fetches and applies the authoritative server state', async ({ page }) => {
  const mock = await installOnlineMock(page);
  await createOnlineRoom(page, mock, true);
  mock.nextMoveError = 'MOVE_CONFLICT_REFRESH_REQUIRED';
  await page.locator('#board .cell').nth(10).click();
  await page.locator('#board .cell').nth(11).click();
  await expect(page.locator('#moveCount')).toHaveText('1 hamle');
  expect(mock.calls.map((call) => call.action)).toEqual(['create', 'get', 'move', 'get']);
  await expect(page.locator('#onlineMessage')).toContainText('eşitlendi');
  await expect(page.locator('#onlineMessage')).toHaveAttribute('data-state', 'ok');
});

test('NOT_YOUR_TURN also triggers an authoritative refresh', async ({ page }) => {
  const mock = await installOnlineMock(page);
  await createOnlineRoom(page, mock, true);
  mock.nextMoveError = 'NOT_YOUR_TURN';
  await page.locator('#board .cell').nth(10).click();
  await page.locator('#board .cell').nth(11).click();
  await expect(page.locator('#onlineMessage')).toContainText('eşitlendi');
  expect(mock.calls.filter((call) => call.action === 'get')).toHaveLength(2);
});


test('GAME_ALREADY_FINISHED refreshes the authoritative result and player name', async ({ page }) => {
  const mock = await installOnlineMock(page);
  await createOnlineRoom(page, mock, true);
  const sequence = [
    [22, 18], [0, 12], [1, 16], [21, 17], [16, 11],
    [23, 22], [10, 15], [14, 8], [3, 7], [8, 3],
    [11, 10], [22, 23], [7, 5]
  ];
  let finished = (await import('../supabase/functions/_shared/game-rules.mjs')).initialGameState();
  for (const [from, to] of sequence) {
    finished = mock.validatePlayerMove(finished, finished.turn, from, to);
  }
  expect(finished.winner).toBe('A');
  mock.room.game_state = finished;
  mock.room.clock_state = {
    ...mock.room.clock_state, status: 'finished', runningSide: null, turnStartedAt: null
  };
  mock.nextMoveError = 'GAME_ALREADY_FINISHED';

  await page.locator('#board .cell').nth(10).click();
  await page.locator('#board .cell').nth(11).click();
  await expect(page.locator('#statusMain')).toHaveText('Mo kazandı');
  await expect(page.locator('#winTitle')).toHaveText('Mo Kazandı');
  await expect(page.locator('#onlineMessage')).toHaveText('Oyun tamamlandı; güncel sonuç sunucudan eşitlendi.');
  expect(mock.calls.map((call) => call.action)).toEqual(['create', 'get', 'move', 'get']);
});

test('restores a saved online session through the server before reconnecting', async ({ page }) => {
  const mock = await installOnlineMock(page);
  mock.room = {
    id: 'room-test-1', room_code: 'ABCD2345', host_name: 'Mo', guest_name: 'Konuk',
    game_state: (await import('../supabase/functions/_shared/game-rules.mjs')).initialGameState(),
    version: 3, expires_at: '2099-01-01T00:00:00.000Z'
  };
  await page.addInitScript(({ key }) => {
    localStorage.setItem(key, JSON.stringify({
      url: 'https://example.supabase.co', key: 'p'.repeat(40), name: 'Mo',
      code: 'ABCD2345', roomId: 'room-test-1', token: 'a'.repeat(43), side: 'A'
    }));
  }, { key: SESSION_KEY });
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => window.allQueensChessOnline?.side)).toBe('A');
  await expect(page.locator('#onlineCodeDisplay')).toHaveText('ABCD2345');
  expect(mock.calls.map((call) => call.action)).toEqual(['get']);
});

test('late realtime callbacks after disconnect do not read a cleared session', async ({ page }) => {
  const mock = await installOnlineMock(page);
  await createOnlineRoom(page);
  const before = mock.calls.filter((call) => call.action === 'get').length;
  await page.locator('#onlineLeaveBtn').click();
  await page.evaluate(() => window.__mockRealtimeChannels[0].emit('presence', 'sync'));
  await page.waitForTimeout(50);
  expect(mock.calls.filter((call) => call.action === 'get')).toHaveLength(before);
  expect(await page.evaluate(() => window.__mockRealtimeChannels[0].removed)).toBe(true);
});

test('remote victory resets layout, opens the victory modal and preserves error status', async ({ page }) => {
  await page.goto('/');
  await page.locator('#layoutSeg button[data-layout="corner"]').click();
  await expect(page.locator('#layoutSeg button[data-layout="corner"]')).toHaveClass(/active/);
  const terminalState = {
    board: ['A', 'A', 'A', 'A', null, ...Array(20).fill(null)],
    turn: 'A', history: [], moves: [], lastMove: null,
    winner: 'A', winLines: [[0, 1, 2, 3]], isDraw: false, drawReason: null
  };
  await page.evaluate((state) => {
    window.allQueensChessOnline.setSession({
      code: 'ABCD2345', roomId: 'room-test-1', side: 'A',
      names: { A: 'Kırmızı', B: 'Siyah' }, gameState: state
    });
    window.allQueensChessOnline.moveError('Örnek bağlantı hatası');
    window.allQueensChessOnline.applyState(state, { A: 'Kırmızı', B: 'Siyah' });
  }, terminalState);
  await expect(page.locator('#layoutSeg button[data-layout="classic"]')).toHaveClass(/active/);
  await expect(page.locator('#victoryModal')).toHaveClass(/show/);
  await expect(page.locator('#winTitle')).toHaveText('Kırmızı Kazandı');
  await expect(page.locator('#playAgainBtn')).toBeHidden();
  await expect(page.locator('#inspectBtn')).toBeVisible();
  await expect(page.locator('#onlineMessage')).toHaveText('Örnek bağlantı hatası');
  await expect(page.locator('#onlineMessage')).toHaveAttribute('data-state', 'error');
});

test('new and disconnected online sessions clear stale error styling', async ({ page }) => {
  const { initialGameState } = await import('../supabase/functions/_shared/game-rules.mjs');
  await page.goto('/');
  await page.evaluate((gameState) => {
    window.allQueensChessOnline.moveError('Önceki bağlantı hatası');
    window.allQueensChessOnline.setSession({
      code: 'ABCD2345', roomId: 'room-test-1', side: 'A',
      names: { A: 'Kırmızı', B: 'Siyah' }, gameState
    });
  }, initialGameState());
  await expect(page.locator('#onlineMessage')).not.toHaveAttribute('data-state', 'error');
  await expect(page.locator('#playAgainBtn')).toHaveJSProperty('hidden', true);
  await page.evaluate(() => {
    window.allQueensChessOnline.moveError('Yeni hata');
    window.allQueensChessOnline.clearSession();
  });
  await expect(page.locator('#onlineMessage')).not.toHaveAttribute('data-state', 'error');
  await expect(page.locator('#playAgainBtn')).toHaveJSProperty('hidden', false);
});

test('Edge Function creates and authenticates rooms without exposing token hashes', async () => {
  const { createMultiplayerHandler } = await import('../supabase/functions/_shared/multiplayer-handler.mjs');
  const db = new FakeSupabase(), handler = createMultiplayerHandler({ db });
  const createResponse = await edgeRequest(handler, { action: 'create', name: 'Mo' });
  expect(createResponse.status).toBe(200);
  const created = await createResponse.json();
  expect(created.side).toBe('A');
  expect(created.playerToken).toHaveLength(43);
  expect(created.room.host_token_hash).toBeUndefined();
  expect(db.room.host_token_hash).not.toBe(created.playerToken);
  const getResponse = await edgeRequest(handler, { action: 'get', roomId: created.room.id, token: created.playerToken });
  expect(getResponse.status).toBe(200);
  const fetched = await getResponse.json();
  expect(fetched.room.host_token_hash).toBeUndefined();
  expect(fetched.room.room_code).toBe(created.room.room_code);
});

test('Edge Function joins a room and publishes the updated version', async () => {
  const { createMultiplayerHandler } = await import('../supabase/functions/_shared/multiplayer-handler.mjs');
  const db = new FakeSupabase(), handler = createMultiplayerHandler({ db });
  const created = await (await edgeRequest(handler, { action: 'create', name: 'Ev Sahibi' })).json();
  const joinedResponse = await edgeRequest(handler, { action: 'join', name: 'Konuk', code: created.room.room_code.toLowerCase() });
  expect(joinedResponse.status).toBe(200);
  const joined = await joinedResponse.json();
  expect(joined.side).toBe('B');
  expect(joined.room.guest_name).toBe('Konuk');
  expect(db.broadcasts).toHaveLength(1);
  expect(db.broadcasts[0].message.payload.version).toBe(joined.room.version);
});

test('Edge Function defaults to 3+5, starts when the guest joins and adds increment after legal moves', async () => {
  const { createMultiplayerHandler } = await import('../supabase/functions/_shared/multiplayer-handler.mjs');
  const db = new FakeSupabase();
  let now = Date.parse('2026-01-01T00:00:00.000Z');
  const handler = createMultiplayerHandler({ db, now: () => now });
  const created = await (await edgeRequest(handler, { action: 'create', name: 'Ev Sahibi' })).json();
  expect(created.room.clock_state.timeControlId).toBe('3+5');
  expect(created.room.clock_state.status).toBe('waiting');
  const prematureMove = await edgeRequest(handler, {
    action: 'move', roomId: created.room.id, token: created.playerToken, from: 10, to: 11
  });
  expect(prematureMove.status).toBe(409);
  expect((await prematureMove.json()).error).toBe('CLOCK_NOT_RUNNING_FOR_PLAYER');

  const joined = await (await edgeRequest(handler, {
    action: 'join', name: 'Konuk', code: created.room.room_code
  })).json();
  expect(joined.room.clock_state.status).toBe('running');
  expect(joined.room.clock_state.runningSide).toBe('A');
  expect(joined.room.clock_state.remainingMs.A).toBe(180000);

  const illegalMove = await edgeRequest(handler, {
    action: 'move', roomId: created.room.id, token: created.playerToken, from: 10, to: 10
  });
  expect(illegalMove.status).toBe(422);
  expect(db.room.clock_state.remainingMs.A).toBe(180000);
  expect(db.room.clock_state.runningSide).toBe('A');

  now += 12000;
  const moved = await (await edgeRequest(handler, {
    action: 'move', roomId: created.room.id, token: created.playerToken, from: 10, to: 11
  })).json();
  expect(moved.room.clock_state.runningSide).toBe('B');
  expect(moved.room.clock_state.remainingMs.A).toBe(173000);
  expect(moved.room.clock_state.remainingMs.B).toBe(180000);
});

test('Edge Function rejects unknown time controls and declares timeout using server time', async () => {
  const { createMultiplayerHandler } = await import('../supabase/functions/_shared/multiplayer-handler.mjs');
  const db = new FakeSupabase();
  let now = Date.parse('2026-01-01T00:00:00.000Z');
  const handler = createMultiplayerHandler({ db, now: () => now });
  const invalid = await edgeRequest(handler, { action: 'create', name: 'Mo', timeControlId: 'unlimited' });
  expect(invalid.status).toBe(400);
  expect((await invalid.json()).error).toBe('INVALID_TIME_CONTROL');

  const created = await (await edgeRequest(handler, { action: 'create', name: 'Mo', timeControlId: '1+2' })).json();
  await edgeRequest(handler, { action: 'join', name: 'Konuk', code: created.room.room_code });
  now += 60001;
  const fetched = await (await edgeRequest(handler, {
    action: 'get', roomId: created.room.id, token: created.playerToken
  })).json();
  expect(fetched.room.game_state.winner).toBe('B');
  expect(fetched.room.game_state.winReason).toBe('timeout');
  expect(fetched.room.clock_state.status).toBe('finished');
  expect(fetched.room.clock_state.remainingMs.A).toBe(0);
});

test('Edge Function refuses a move submitted after the active player clock expires', async () => {
  const { createMultiplayerHandler } = await import('../supabase/functions/_shared/multiplayer-handler.mjs');
  const db = new FakeSupabase();
  let now = Date.parse('2026-01-01T00:00:00.000Z');
  const handler = createMultiplayerHandler({ db, now: () => now });
  const created = await (await edgeRequest(handler, { action: 'create', name: 'Mo', timeControlId: '1+2' })).json();
  await edgeRequest(handler, { action: 'join', name: 'Konuk', code: created.room.room_code });
  now += 60001;
  const lateMove = await edgeRequest(handler, {
    action: 'move', roomId: created.room.id, token: created.playerToken, from: 10, to: 11
  });
  expect(lateMove.status).toBe(200);
  const result = await lateMove.json();
  expect(result.room.game_state.winner).toBe('B');
  expect(result.room.game_state.winReason).toBe('timeout');
  expect(result.room.game_state.moves).toHaveLength(0);
  expect(result.room.clock_state.status).toBe('finished');
});

test('Edge Function validates turn ownership and rejects optimistic version conflicts', async () => {
  const { createMultiplayerHandler } = await import('../supabase/functions/_shared/multiplayer-handler.mjs');
  const db = new FakeSupabase(), handler = createMultiplayerHandler({ db });
  const created = await (await edgeRequest(handler, { action: 'create', name: 'Mo' })).json();
  const joined = await (await edgeRequest(handler, {
    action: 'join', name: 'Konuk', code: created.room.room_code
  })).json();
  const validMove = await edgeRequest(handler, {
    action: 'move', roomId: created.room.id, token: created.playerToken, from: 10, to: 11
  });
  expect(validMove.status).toBe(200);
  expect((await validMove.json()).room.game_state.turn).toBe('B');
  const wrongTurn = await edgeRequest(handler, {
    action: 'move', roomId: created.room.id, token: created.playerToken, from: 10, to: 15
  });
  expect(wrongTurn.status).toBe(422);
  expect((await wrongTurn.json()).error).toBe('NOT_YOUR_TURN');
  db.conflictNextUpdate = true;
  const conflict = await edgeRequest(handler, {
    action: 'move', roomId: created.room.id, token: joined.playerToken, from: 0, to: 5
  });
  expect(conflict.status).toBe(409);
  expect((await conflict.json()).error).toBe('MOVE_CONFLICT_REFRESH_REQUIRED');
});
