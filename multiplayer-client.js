(() => {
  'use strict';
  const SESSION_KEY = 'all-queens-chess-online-session-v1';
  const $ = (id) => document.getElementById(id);
  let active = null;
  let channel = null;
  let client = null;
  let createClient = null;
  let busy = false;
  let clockExpiryTimer = null;

  function message(value, isError = false) {
    const el = $('onlineMessage');
    if (!el) return;
    el.textContent = value;
    el.dataset.state = isError ? 'error' : 'ok';
  }

  const SERVER_ERROR_MESSAGES = {
    METHOD_NOT_ALLOWED: 'Bu çevrim içi işlem desteklenmiyor.',
    INVALID_JSON: 'Sunucuya gönderilen istek okunamadı. Tekrar dene.',
    INVALID_NAME: 'Oyuncu adı 1–24 karakter olmalı.',
    INVALID_TIME_CONTROL: 'Seçilen oyun saati geçersiz.',
    ROOM_CODE_ALLOCATION_FAILED: 'Oda oluşturulamadı. Biraz sonra tekrar dene.',
    INVALID_ROOM_OR_NAME: 'Oda kodu veya oyuncu adı geçersiz.',
    ROOM_NOT_FOUND: 'Oda bulunamadı veya süresi dolmuş.',
    ROOM_FULL: 'Bu oda zaten dolu.',
    ROOM_NOT_READY_FOR_JOIN: 'Odaya henüz katılınamıyor. Oda sahibinin bağlantısını bekle.',
    INVALID_SESSION: 'Çevrim içi oturum bilgisi geçersiz. Yeniden bağlan.',
    UNAUTHORIZED: 'Bu odaya erişim doğrulanamadı. Yeniden bağlan.',
    INVALID_MOVE: 'Gönderilen hamle biçimi geçersiz.',
    GAME_ALREADY_FINISHED: 'Oyun sunucuda tamamlanmış.',
    NOT_YOUR_TURN: 'Şu anda hamle sırası sende değil.',
    NOT_YOUR_PIECE: 'Kendi vezirlerinden birini seçmelisin.',
    ILLEGAL_MOVE: 'Bu kareye geçerli bir vezir hamlesi yapılamaz.',
    CLOCK_NOT_RUNNING_FOR_PLAYER: 'Saatin çalışmadığı için şu anda hamle yapamazsın.',
    INVALID_GAME_STATE_OR_MOVE: 'Oyun durumu veya hamle geçersiz.',
    MOVE_CONFLICT_REFRESH_REQUIRED: 'Oyun güncellenmiş; tahta sunucudan yeniden eşitlenecek.',
    UNKNOWN_ACTION: 'İstenen çevrim içi işlem tanınmadı.',
    INTERNAL_ERROR: 'Sunucuda beklenmeyen bir hata oluştu. Biraz sonra tekrar dene.'
  };

  const CLIENT_VALIDATION_MESSAGES = new Set([
    'Geçerli Supabase Project URL gir. Örnek: https://proje-id.supabase.co',
    'Supabase Publishable / anon key gerekli.',
    'Oyuncu adı 1–24 karakter olmalı.',
    'Sunucu geçerli JSON yanıtı döndürmedi.'
  ]);

  function friendlyError(error, fallback = 'Çevrim içi işlem tamamlanamadı. Bağlantıyı kontrol edip tekrar dene.') {
    const raw = error instanceof Error ? error.message : '';
    return SERVER_ERROR_MESSAGES[raw] || (CLIENT_VALIDATION_MESSAGES.has(raw) ? raw : fallback);
  }

  function readConfig() {
    const url = $('onlineUrl').value.trim().replace(/\/$/, '');
    const key = $('onlineAnonKey').value.trim();
    const name = $('onlineName').value.trim();
    if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)) {
      throw new Error('Geçerli Supabase Project URL gir. Örnek: https://proje-id.supabase.co');
    }
    if (!key || key.length < 20) throw new Error('Supabase Publishable / anon key gerekli.');
    if (!name || name.length > 24) throw new Error('Oyuncu adı 1–24 karakter olmalı.');
    return { url, key, name };
  }

  async function call(action, extra = {}, session = active) {
    const config = session || readConfig();
    const response = await fetch(config.url + '/functions/v1/multiplayer', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: config.key,
        Authorization: 'Bearer ' + config.key
      },
      body: JSON.stringify({ action, ...extra })
    });
    let data;
    try { data = await response.json(); }
    catch { throw new Error('Sunucu geçerli JSON yanıtı döndürmedi.'); }
    if (!response.ok) throw new Error(data.error || 'Sunucu isteği başarısız.');
    return data;
  }

  function stopRealtime() {
    const previousClient = client;
    const previousChannel = channel;
    channel = null;
    client = null;
    clearTimeout(clockExpiryTimer);
    clockExpiryTimer = null;
    if (previousClient && previousChannel) previousClient.removeChannel(previousChannel);
  }

  function scheduleClockExpiry(session) {
    clearTimeout(clockExpiryTimer);
    clockExpiryTimer = null;
    const clock = session?.clockState;
    if (!clock || clock.status !== 'running' || !['A', 'B'].includes(clock.runningSide)) return;
    const remaining = Number(clock.remainingMs?.[clock.runningSide]);
    const startedAt = Number(clock.turnStartedAt);
    if (!Number.isFinite(remaining) || !Number.isFinite(startedAt)) return;
    const serverNow = Date.now() + (session.serverTimeOffsetMs || 0);
    const delay = Math.max(250, remaining - Math.max(0, serverNow - startedAt) + 120);
    clockExpiryTimer = setTimeout(() => {
      if (active !== session) return;
      refresh(session).catch((error) => {
        if (active === session) message('Süre durumu doğrulanamadı: ' + error.message, true);
      });
    }, delay);
  }

  async function refresh(expectedSession = active) {
    if (!expectedSession || active !== expectedSession) return;
    const result = await call('get', {
      roomId: expectedSession.roomId, token: expectedSession.token
    }, expectedSession);
    if (active !== expectedSession) return;
    const room = result.room;
    expectedSession.names = { A: room.host_name, B: room.guest_name || 'İkinci Oyuncu' };
    expectedSession.gameState = room.game_state;
    expectedSession.clockState = room.clock_state;
    expectedSession.version = room.version;
    if (Number.isFinite(result.serverNow)) expectedSession.serverTimeOffsetMs = result.serverNow - Date.now();
    window.allQueensChessOnline?.applyState(room.game_state, expectedSession.names, room.clock_state);
    persist();
    scheduleClockExpiry(expectedSession);
  }

  function persist() {
    if (!active) return;
    localStorage.setItem(SESSION_KEY, JSON.stringify(active));
  }

  async function connectRealtime() {
    const session = active;
    if (!session) return;
    stopRealtime();
    if (!createClient) {
      const supabaseModule = await import('https://esm.sh/@supabase/supabase-js@2.89.0');
      createClient = supabaseModule.createClient;
    }
    if (active !== session) return;

    const realtimeClient = createClient(session.url, session.key, {
      auth: { persistSession: false, autoRefreshToken: false },
      realtime: { params: { eventsPerSecond: 5 } }
    });
    const realtimeChannel = realtimeClient.channel('room:' + session.roomId);
    client = realtimeClient;
    channel = realtimeChannel;
    const isCurrent = () => active === session &&
      client === realtimeClient && channel === realtimeChannel;

    realtimeChannel.on('presence', { event: 'sync' }, async () => {
      if (!isCurrent()) return;
      try {
        const peers = Object.values(realtimeChannel.presenceState()).flat();
        const opponentOnline = peers.some((peer) => peer.side !== session.side);
        await refresh(session);
        if (!isCurrent()) return;
        message(opponentOnline
          ? 'Rakip çevrim içi · Oda kodu: ' + session.code
          : 'Rakip bağlantısı bekleniyor · Oda kodu: ' + session.code);
      } catch (error) {
        if (isCurrent()) message('Oda durumu alınamadı: ' + error.message, true);
      }
    });
    realtimeChannel.on('broadcast', { event: 'room-updated' }, async () => {
      if (!isCurrent()) return;
      try {
        await refresh(session);
        if (isCurrent()) message('Oda güncellendi · Tahta eşitlendi.');
      } catch (error) {
        if (isCurrent()) message('Oda güncellenemedi: ' + error.message, true);
      }
    });
    realtimeChannel.subscribe((status) => {
      if (!isCurrent()) return;
      if (status === 'SUBSCRIBED') {
        Promise.resolve(realtimeChannel.track({
          side: session.side, name: session.name, online_at: new Date().toISOString()
        })).catch((error) => {
          if (isCurrent()) message('Canlı bağlantı kurulamadı: ' + error.message, true);
        });
        message('Canlı bağlantı kuruldu · Oda kodu: ' + session.code);
      }
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        message('Canlı bağlantı kesildi. Yeniden bağlanmayı dene.', true);
      }
    });
  }

  async function activate(result, config) {
    const room = result.room;
    active = {
      url: config.url,
      key: config.key,
      name: config.name,
      code: room.room_code,
      roomId: room.id,
      token: result.playerToken,
      side: result.side,
      names: {
        A: room.host_name,
        B: room.guest_name || 'İkinci Oyuncu'
      },
      gameState: room.game_state,
      clockState: room.clock_state,
      serverTimeOffsetMs: Number.isFinite(result.serverNow) ? result.serverNow - Date.now() : 0,
      version: room.version
    };
    persist();
    window.allQueensChessOnline?.setSession({
      code: active.code, roomId: active.roomId, side: active.side,
      names: active.names, gameState: active.gameState, clockState: active.clockState
    });
    $('onlineRoomCode').value = active.code;
    try {
      await connectRealtime();
      await refresh();
    } catch (error) {
      message('Oda oluşturuldu; canlı bağlantı kurulamadı. Sayfayı yenileyerek tekrar dene. ' + error.message, true);
    }
  }

  async function run(action) {
    if (busy) return;
    busy = true;
    $('onlineCreateBtn').disabled = true;
    $('onlineJoinBtn').disabled = true;
    try {
      const config = readConfig();
      const result = action === 'create'
        ? await call('create', { name: config.name, timeControlId: $('timeControlSelect').value }, config)
        : await call('join', { name: config.name, code: $('onlineRoomCode').value.trim().toUpperCase() }, config);
      await activate(result, config);
    } catch (error) {
      message(friendlyError(error, 'Çevrim içi işlem başarısız. Bağlantıyı ve oda bilgilerini kontrol edip tekrar dene.'), true);
    } finally {
      busy = false;
      if (!active) {
        $('onlineCreateBtn').disabled = false;
        $('onlineJoinBtn').disabled = false;
      }
    }
  }

  window.__aqOnlineSubmitMove = async (from, to) => {
    const session = active;
    if (!session || busy) return;
    busy = true;
    try {
      const result = await call('move', {
        roomId: session.roomId, token: session.token, from, to
      }, session);
      if (active !== session) return;
      session.gameState = result.room.game_state;
      session.clockState = result.room.clock_state;
      session.version = result.room.version;
      if (Number.isFinite(result.serverNow)) session.serverTimeOffsetMs = result.serverNow - Date.now();
      window.allQueensChessOnline?.applyState(session.gameState, session.names, session.clockState);
      scheduleClockExpiry(session);
    } catch (error) {
      if (active !== session) return;
      const errorCode = error instanceof Error ? error.message : '';
      message(friendlyError(error, 'Hamle gönderilemedi. Bağlantıyı kontrol edip tekrar dene.'), true);
      if (errorCode.includes('CONFLICT') || errorCode === 'NOT_YOUR_TURN' || errorCode === 'GAME_ALREADY_FINISHED') {
        try {
          await refresh(session);
          if (active === session) {
            message(errorCode === 'GAME_ALREADY_FINISHED'
              ? 'Oyun tamamlandı; güncel sonuç sunucudan eşitlendi.'
              : 'Tahta güncel sunucu durumuyla eşitlendi.');
          }
        } catch (refreshError) {
          if (active === session) message('Oda güncellenemedi. Bağlantıyı kontrol edip tekrar dene.', true);
        }
      }
    } finally {
      busy = false;
    }
  };

  $('onlineCreateBtn')?.addEventListener('click', () => run('create'));
  $('onlineJoinBtn')?.addEventListener('click', () => run('join'));
  $('onlineCopyBtn')?.addEventListener('click', async () => {
    if (!active) return;
    try {
      await navigator.clipboard.writeText(active.code);
      message('Oda kodu panoya kopyalandı.');
    } catch {
      message('Kopyalama engellendi. Oda kodunu elle kopyala: ' + active.code, true);
    }
  });
  $('onlineLeaveBtn')?.addEventListener('click', () => {
    stopRealtime();
    active = null;
    clearTimeout(clockExpiryTimer);
    clockExpiryTimer = null;
    localStorage.removeItem(SESSION_KEY);
    window.allQueensChessOnline?.clearSession();
  });

  async function restore() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); }
    catch { localStorage.removeItem(SESSION_KEY); return; }
    if (!saved || typeof saved.url !== 'string' || typeof saved.key !== 'string' ||
        typeof saved.roomId !== 'string' || typeof saved.token !== 'string' ||
        !['A', 'B'].includes(saved.side)) return;
    active = saved;
    $('onlineUrl').value = saved.url;
    $('onlineAnonKey').value = saved.key;
    $('onlineName').value = saved.name || '';
    $('onlineRoomCode').value = saved.code || '';
    try {
      const result = await call('get', { roomId: saved.roomId, token: saved.token }, saved);
      active.names = { A: result.room.host_name, B: result.room.guest_name || 'İkinci Oyuncu' };
      active.gameState = result.room.game_state;
      active.clockState = result.room.clock_state;
      active.version = result.room.version;
      if (Number.isFinite(result.serverNow)) active.serverTimeOffsetMs = result.serverNow - Date.now();
      window.allQueensChessOnline?.setSession({
        code: active.code, roomId: active.roomId, side: active.side,
        names: active.names, gameState: active.gameState, clockState: active.clockState
      });
      try {
        await connectRealtime();
        message('Önceki çevrim içi oturum yeniden bağlandı.');
      } catch (error) {
        message('Oda oturumu geri yüklendi ancak canlı bağlantı kurulamadı. Sayfayı yenileyerek tekrar dene. ' + error.message, true);
      }
      scheduleClockExpiry(active);
    } catch (error) {
      active = null;
      localStorage.removeItem(SESSION_KEY);
      message('Önceki oda oturumu geri yüklenemedi: ' + error.message, true);
    }
  }

  restore().catch((error) => message('Oturum kurtarma hatası: ' + error.message, true));
})();
