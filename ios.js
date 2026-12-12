/* iPhone app (Capacitor): replaces the Android-only narrator and DEX bridge. No effect on the web or on Android. */
(function () {
  var C = window.Capacitor; if (!C || !C.isNativePlatform || !C.isNativePlatform() || window.Android) return;
  var ART = '', au = null, iv = 0, fade = 0, sleepT = 0, gen = 0;
  function cb(n) { var f = window[n]; if (typeof f === 'function') try { f.apply(null, [].slice.call(arguments, 1)); } catch (e) {} }
  function http(url) { /* CapacitorHttp patches fetch → native request, no CORS limits */
    return fetch(url, { headers: { 'Accept-Language': 'ro-RO,ro;q=0.9,en;q=0.5' } }).then(function (r) { return r.text().then(function (t) { return [r.status, t]; }); });
  }
  function walk(o, acc, d) {
    if (!o || typeof o !== 'object' || d > 14) return;
    if (Array.isArray(o)) { if (o.length && o[0] && typeof o[0] === 'object' && o[0].usfm && o[0].start != null && !acc.t) acc.t = o; for (var i = 0; i < o.length; i++) walk(o[i], acc, d + 1); return; }
    if (o.download_urls && typeof o.download_urls === 'object' && !acc.u) { var du = o.download_urls, k; for (k in du) if (/mp3/i.test(k) && du[k] && !acc.u) acc.u = du[k]; for (k in du) if (du[k] && !acc.u && !/hls|m3u8/i.test(k)) acc.u = du[k]; }
    for (var j in o) walk(o[j], acc, d + 1);
  }
  function stopAll() { gen++; clearInterval(iv); clearInterval(fade); clearTimeout(sleepT); if (au) { try { au.pause(); au.src = ''; } catch (e) {} } au = null; }
  /* ---- blocking through Shortcuts: the native App Intents read gateCfg/gateUnlock and write gateState (UserDefaults via Preferences) ---- */
  var P = function () { return C.Plugins && C.Plugins.Preferences; };
  var GS = {}; try { GS = JSON.parse(localStorage.getItem('sbGateState') || '{}'); } catch (e) {}
  function pset(k, v) { try { P() && P().set({ key: k, value: v }); } catch (e) {} }
  function loadState(then) {
    try { P().get({ key: 'gateState' }).then(function (r) { try { GS = JSON.parse(r.value || '{}') || {}; localStorage.setItem('sbGateState', JSON.stringify(GS)); } catch (e) {} then && then(); }); } catch (e) { then && then(); }
  }
  var NAMES = { ig: 'Instagram', tt: 'TikTok', yt: 'YouTube', fb: 'Facebook' };
  var URLS = { ig: 'instagram://app', tt: 'snssdk1233://', yt: 'youtube://', fb: 'fb://' };
  function checkPending() {
    loadState(function () {
      var p = GS.pending; if (!p || !p.t) return; var ack = +localStorage.getItem('sbGateAck') || 0;
      if (p.t <= ack || Date.now() / 1000 - p.t > 600) return;
      localStorage.setItem('sbGateAck', String(p.t));
      var go = function () {
        var hard = 0; try { hard = (JSON.parse(localStorage.getItem('scrollBiblia.v1') || '{}').gate || {}).hard || 0; } catch (e) {}
        if (hard > Date.now()) { window.sbToast && sbToast('🔒 ' + (NAMES[p.app] || p.app) + ' – blocare totală'); return; }
        window.startGate ? startGate(p.app, NAMES[p.app] || p.app) : setTimeout(go, 400);
      };
      go();
    });
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) checkPending(); });
  window.addEventListener('load', function () { setTimeout(checkPending, 600); });
  window.SBNative = {
    ios: true,
    setGateCfg: function (cfg) { pset('gateCfg', JSON.stringify(cfg)); },
    unlock: function (min) { pset('gateUnlock', String(Date.now() + min * 60000)); },
    openApp: function (k) { var u = URLS[k]; if (u) location.href = u; },
    usedMin: function () { var free = 0; try { free = ((JSON.parse(localStorage.getItem('scrollBiblia.v1') || '{}').gate || {}).freeReset) || 60; } catch (e) {} var ws = GS.ws || 0, now = Date.now() / 1000; if (!ws || (free >= 1440 ? new Date(ws * 1000).toDateString() !== new Date().toDateString() : now - ws >= free * 60)) return 0; return Math.round((GS.used || 0) / 60); },
    blockStats: function () { var d = new Date(), k = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); return { today: GS.sd === k ? (GS.sn || 0) : 0, total: GS.total || 0 }; },
    httpGet: function (url, id) { http(url).then(function (r) { cb('__httpCb', id, r[0], r[1]); }, function () { cb('__httpCb', id, -1, ''); }); },
    narrStart: function (url) {
      stopAll(); var my = gen;
      au = new Audio(); au.preload = 'auto'; /* created inside the tap so iOS allows playback */
      http(url).then(function (r) {
        if (my !== gen) return; var acc = {}, m = /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/.exec(r[1] || '');
        try { if (m) walk(JSON.parse(m[1]), acc, 0); } catch (e) {}
        if (!acc.u) { var x = /(?:https?:)?\/\/[^"'\s<>]+?\.mp3[^"'\s<>]*/i.exec(r[1] || ''); if (x) acc.u = x[0]; }
        if (!acc.u) { cb('onNarrFail', 'noaudio ' + r[0]); return; }
        var u = String(acc.u).replace(/\\u0026/g, '&').replace(/&amp;/g, '&'); if (u.indexOf('//') === 0) u = 'https:' + u;
        if (acc.t) cb('onNarrTiming', acc.t.map(function (v) { return [String(v.usfm), +v.start, +v.end]; }));
        au.src = u; au.volume = 1;
        au.onended = function () { if (my === gen) cb('onNarr', au.duration || 0, au.duration || 0, false, true); };
        au.onerror = function () { if (my === gen) cb('onNarrFail', 'audio'); };
        var p = au.play(); if (p && p.catch) p.catch(function () { cb('onNarrFail', 'play'); });
        iv = setInterval(function () { if (my !== gen || !au) return; var d = isFinite(au.duration) ? au.duration : 0; cb('onNarr', au.currentTime, d, !au.paused, false); }, 400);
      }, function () { if (my === gen) cb('onNarrFail', 'net'); });
    },
    narrSeek: function (t) { if (au) { try { if (au.readyState > 0) au.currentTime = t; else au.addEventListener('loadedmetadata', function f() { au.removeEventListener('loadedmetadata', f); au.currentTime = t; }); } catch (e) {} } },
    narrArt: function (sym, color, name) { /* book picture for the lock screen */
      try { var c = document.createElement('canvas'); c.width = c.height = 512; var x = c.getContext('2d'); var g = x.createLinearGradient(0, 0, 512, 512); g.addColorStop(0, color); g.addColorStop(1, '#111'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
        x.textAlign = 'center'; x.font = '230px serif'; x.fillText(sym, 256, 300); x.font = 'bold 46px sans-serif'; x.fillStyle = '#fff'; x.fillText(String(name).toUpperCase(), 256, 440); ART = c.toDataURL('image/png'); } catch (e) {}
    },
    narrArtPng: function (b64) { ART = 'data:image/png;base64,' + b64; },
    narrMeta: function (t, sub) { /* lock screen / Control Center: title + play/pause */
      try { if (!('mediaSession' in navigator)) return; navigator.mediaSession.metadata = new MediaMetadata({ title: t, artist: sub, album: 'Scroll Biblia', artwork: ART ? [{ src: ART, sizes: '512x512', type: 'image/png' }] : [] });
        navigator.mediaSession.setActionHandler('play', function () { au && au.play(); });
        navigator.mediaSession.setActionHandler('pause', function () { au && au.pause(); });
        navigator.mediaSession.setActionHandler('stop', function () { stopAll(); cb('narrStopFromNotif'); });
      } catch (e) {}
    },
    narrPause: function () { if (au) au.pause(); },
    narrResume: function () { if (au) au.play(); },
    narrStop: stopAll,
    narrSleep: function (ms) {
      clearTimeout(sleepT); clearInterval(fade); if (au) au.volume = 1; if (!(ms > 0)) return;
      sleepT = setTimeout(function () { var s = 0; fade = setInterval(function () { s++; if (au) au.volume = Math.max(0, 1 - s / 20); if (s >= 20) { clearInterval(fade); stopAll(); cb('onSleepEnd'); } }, 1000); }, Math.max(0, ms - 20000));
    }
  };
})();
