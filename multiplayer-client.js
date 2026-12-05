(() => {
  'use strict';
  const SESSION_KEY = 'all-queens-chess-online-session-v1';
  const $ = (id) => document.getElementById(id);
  let active = null;
  let channel = null;
  let client = null;
  let createClient = null;
  let busy = false;

  function message(value, isError = false) {
    const el = $('onlineMessage');
    if (!el) return;
    el.textContent = value;
    el.dataset.state = isError ? 'error' : 'ok';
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
    if (client && channel) client.removeChannel(channel);
    channel = null;
    client = null;
  }

  async function refresh() {
    if (!active) return;
    const result = await call('get', { roomId: active.roomId, token: active.token });
    const room = result.room;
    active.names = { A: room.host_name, B: room.guest_name || 'İkinci Oyuncu' };
    active.gameState = room.game_state;
    active.version = room.version;
    window.allQueensChessOnline?.applyState(room.game_state, active.names);
    persist();
  }

  function persist() {
    if (!active) return;
    localStorage.setItem(SESSION_KEY, JSON.stringify(active));
  }

  async function connectRealtime() {
    stopRealtime();
    if (!createClient) {
      const supabaseModule = await import('https://esm.sh/@supabase/supabase-js@2.89.0');
      createClient = supabaseModule.createClient;
    }
    client = createClient(active.url, active.key, {
      auth: { persistSession: false, autoRefreshToken: false },
      realtime: { params: { eventsPerSecond: 5 } }
    });
    channel = client.channel('room:' + active.roomId);
    channel.on('presence', { event: 'sync' }, () => {
      const peers = Object.values(channel.presenceState()).flat();
      const opponentOnline = peers.some((peer) => peer.side !== active.side);
      refresh().catch((error) => message('Oda durumu alınamadı: ' + error.message, true));
      if (opponentOnline) message('Rakip çevrim içi · Oda kodu: ' + active.code);
      else message('Rakip bağlantısı bekleniyor · Oda kodu: ' + active.code);
    });
    channel.on('broadcast', { event: 'room-updated' }, async () => {
      try { await refresh(); }
      catch (error) { message('Oda güncellenemedi: ' + error.message, true); }
    });
    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        channel.track({ side: active.side, name: active.name, online_at: new Date().toISOString() });
        message('Canlı bağlantı kuruldu · Oda kodu: ' + active.code);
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
      version: room.version
    };
    persist();
    window.allQueensChessOnline?.setSession({
      code: active.code, roomId: active.roomId, side: active.side,
      names: active.names, gameState: active.gameState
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
        ? await call('create', { name: config.name }, config)
        : await call('join', { name: config.name, code: $('onlineRoomCode').value.trim().toUpperCase() }, config);
      await activate(result, config);
    } catch (error) {
      message(error instanceof Error ? error.message : 'Çevrim içi işlem başarısız.', true);
    } finally {
      busy = false;
      if (!active) {
        $('onlineCreateBtn').disabled = false;
        $('onlineJoinBtn').disabled = false;
      }
    }
  }

  window.__aqOnlineSubmitMove = async (from, to) => {
    if (!active || busy) return;
    busy = true;
    try {
      const result = await call('move', {
        roomId: active.roomId, token: active.token, from, to
      });
      active.gameState = result.room.game_state;
      active.version = result.room.version;
      window.allQueensChessOnline?.applyState(active.gameState, active.names);
    } catch (error) {
      message(error instanceof Error ? error.message : 'Hamle gönderilemedi.', true);
      if (error instanceof Error && (error.message.includes('CONFLICT') || error.message.includes('NOT_YOUR_TURN'))) {
        try { await refresh(); }
        catch (refreshError) { message('Oda eşitlenemedi: ' + refreshError.message, true); }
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
      active.version = result.room.version;
      window.allQueensChessOnline?.setSession({
        code: active.code, roomId: active.roomId, side: active.side,
        names: active.names, gameState: active.gameState
      });
      try {
        await connectRealtime();
        message('Önceki çevrim içi oturum yeniden bağlandı.');
      } catch (error) {
        message('Oda oturumu geri yüklendi ancak canlı bağlantı kurulamadı. Sayfayı yenileyerek tekrar dene. ' + error.message, true);
      }
    } catch (error) {
      active = null;
      localStorage.removeItem(SESSION_KEY);
      message('Önceki oda oturumu geri yüklenemedi: ' + error.message, true);
    }
  }

  restore().catch((error) => message('Oturum kurtarma hatası: ' + error.message, true));
})();
