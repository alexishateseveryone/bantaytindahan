<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
<title>Tindang Sara</title>
<!-- installable app (Android + iOS) -->
<link rel="manifest" href="./manifest.webmanifest">
<meta name="theme-color" content="#000000">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Tindang Sara">
<link rel="apple-touch-icon" href="./assets/icons/apple-touch-icon.png">
<link rel="icon" type="image/png" href="./assets/icons/icon-192.png">
<style>html,body{background:#000}</style><script>
  // FIT: size the whole game to the area that is REALLY visible, and always write it to --app-w / --app-h (px).
  // iPad / iPhone home-screen apps sometimes report a 100vh (and sometimes even innerHeight) that is taller than the window that is drawn,
  // which pushed the bottom of the game (dock, OPEN STORE) under a black strip. The smallest of the browser's own measurements wins.
  // Last resort: open the game once with ?trim=30 (any number of px) to cut that much off the bottom for good; ?trim=0 turns it off.
  (function () {
    var root = document.documentElement, probe = null, key = '';
    var trim = 0;
    try { var q = /[?&]trim=(\d+)/.exec(location.search); if (q) localStorage.setItem('sd-trim', q[1]); trim = parseInt(localStorage.getItem('sd-trim') || '0', 10) || 0; } catch (e) {}
    function ok(v) { return v > 80 ? v : 1e9; }
    function fit() {
      var vv = window.visualViewport, sc = vv && vv.scale ? vv.scale : 1;
      if (!probe) { probe = document.createElement('div'); probe.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;visibility:hidden;pointer-events:none'; root.appendChild(probe); }
      var pr = probe.getBoundingClientRect();
      var h = Math.min(ok(window.innerHeight), ok(vv ? vv.height * sc : 0), ok(pr.height));
      var w = Math.min(ok(window.innerWidth), ok(vv ? vv.width * sc : 0), ok(pr.width));
      if (h > 1e8 || w > 1e8) return;
      h = Math.round(h - trim);
      w = Math.round(w);
      var k = w + 'x' + h; if (k === key) return; key = k;
      root.style.setProperty('--app-w', w + 'px'); root.style.setProperty('--app-h', h + 'px');
      root.style.setProperty('--ui', Math.max(0.62, Math.min(1, h / 640, w / 1000)).toFixed(3));   // automatic UI scale: grows and shrinks smoothly with the real screen
    }
    function later() { fit(); setTimeout(fit, 150); setTimeout(fit, 600); setTimeout(fit, 1500); }
    window.__fitApp = fit;
    fit();
    document.addEventListener('DOMContentLoaded', later);
    ['resize', 'orientationchange', 'pageshow', 'focus', 'splashtap', 'loadinghalf', 'loadingdone', 'fullscreenchange', 'webkitfullscreenchange'].forEach(function (e) { addEventListener(e, later); });
    if (window.visualViewport) { visualViewport.addEventListener('resize', later); visualViewport.addEventListener('scroll', fit); }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) later(); });
  })();
</script><script>
  // keep Android's install prompt event until loadingscreen.js is ready to use it
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window.__bip = e; });
</script>
<!-- pixel fonts (falls back to a monospace font when offline) -->
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&family=Fredoka:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
  :root {
    --p: 3px;                       /* one "pixel" of the UI */
    --bg:#000; --card:#3a2c24; --card2:#4c3a2e; --glass:rgba(28,20,15,.88);
    --ink:#fff7e0; --dim:#c9b8a6; --gold:#ffcf4a; --red:#ff5a5f; --green:#5fe3a1; --blue:#6fa8ff;
    --cf:'Fredoka','Baloo 2','Nunito','Varela Round',system-ui,sans-serif;
    --pf:'Press Start 2P','Courier New',monospace; --tf:'VT323','Courier New',monospace;
    --aw:var(--app-w,100vw); --ah:var(--app-h,100vh); --ui:1;   /* the real visible size of the game: use these instead of vw / vh */
  }
  * { box-sizing:border-box; -webkit-tap-highlight-color:transparent; -webkit-font-smoothing:none; font-smooth:never; }
  /* pinned to the real visible screen (fixed + inset:0 follows the visible area on iPad / iPhone Safari, unlike 100vh) */
  /* locked to the full screen: vw / vh + fixed (avoids the iPadOS black-translucent + height:100% bug that leaves a black bar at the bottom) */
  html, body { position:fixed; top:0; left:0; width:var(--app-w,100vw); height:var(--app-h,100vh); margin:0; padding:0; background:var(--bg); color:var(--ink); overflow:hidden; overscroll-behavior:none;
    font:400 20px/1.05 var(--tf); user-select:none; -webkit-user-select:none; }
  /* body is the containing block of every position:fixed piece of UI (tray, HUD, Sara, modals...): they all follow the fitted size, not the layout viewport */
  body { transform:translate(0,0); }
  .off { display:none !important; }
  .pxe { width:1.35em; height:1.35em; image-rendering:pixelated; vertical-align:-.3em; margin:0 .1em; }

  /* ---- the one building block: a rounded pixel card (stair-stepped corners, no border) ---- */
  .px, .pxb {
    --c: var(--card);
    background:var(--c); border:0; color:var(--ink);
    clip-path:polygon(
      0 calc(var(--p)*2), var(--p) calc(var(--p)*2), var(--p) var(--p), calc(var(--p)*2) var(--p), calc(var(--p)*2) 0,
      calc(100% - var(--p)*2) 0, calc(100% - var(--p)*2) var(--p), calc(100% - var(--p)) var(--p), calc(100% - var(--p)) calc(var(--p)*2), 100% calc(var(--p)*2),
      100% calc(100% - var(--p)*2), calc(100% - var(--p)) calc(100% - var(--p)*2), calc(100% - var(--p)) calc(100% - var(--p)), calc(100% - var(--p)*2) calc(100% - var(--p)), calc(100% - var(--p)*2) 100%,
      calc(var(--p)*2) 100%, calc(var(--p)*2) calc(100% - var(--p)), var(--p) calc(100% - var(--p)), var(--p) calc(100% - var(--p)*2), 0 calc(100% - var(--p)*2));
    box-shadow:inset 0 calc(var(--p)*-1) 0 rgba(0,0,0,.30), inset 0 var(--p) 0 rgba(255,255,255,.09);
  }
  .pxb { font:400 9px/1.5 var(--pf); padding:10px 12px; cursor:pointer; --c:var(--card2); touch-action:manipulation; text-align:center; }
  .pxb:hover:not(:disabled) { filter:brightness(1.12); }
  .pxb:active:not(:disabled) { transform:translateY(2px); box-shadow:inset 0 calc(var(--p)*-.5) 0 rgba(0,0,0,.3); }
  .pxb:disabled { opacity:.45; cursor:default; }
  .pxb.gold { --c:var(--gold); color:#2a1d00; } .pxb.red { --c:var(--red); color:#2a0003; } .pxb.green { --c:var(--green); color:#00281a; }
  .pxb.sq { width:38px; height:38px; padding:0; display:grid; place-items:center; font-size:10px; }

  #app { position:fixed; top:0; left:0; width:var(--app-w,100vw); height:var(--app-h,100vh); margin:0; padding:0; }
  #stage { position:relative; width:var(--app-w,100vw); height:var(--app-h,100vh); margin:0; padding:0; overflow:hidden; background:var(--bg); }
  /* a normal Safari tab (not the installed app): 100vh is taller than the visible area there, so follow the real visible area instead */
  /* like the old game's #c: the canvas is pinned to the whole screen by CSS and !important beats any pixel size view.js writes on it, so it can never end up shorter than the screen (black bar) */
  #view { display:block; position:fixed !important; top:0 !important; left:0 !important; margin:0; padding:0; width:var(--app-w,100vw) !important; height:var(--app-h,100vh) !important; image-rendering:pixelated; image-rendering:crisp-edges; touch-action:none; }
  #floats { position:absolute; inset:0; pointer-events:none; overflow:hidden; }
  .float { position:absolute; transform:translate(-50%,-50%); font:400 9px/1 var(--pf); color:var(--gold); text-shadow:2px 2px 0 #000; animation:up .9s steps(9) forwards; white-space:nowrap; }
  .float.bad { color:var(--red); } .float.sale { color:#fff2a0; } .float.good { color:var(--green); }
  @keyframes up { to { transform:translate(-50%,-260%); opacity:0; } }
  #banner { position:fixed; z-index:9999; left:0; right:0; top:max(64px, 16%); padding:0 12px; text-align:center; pointer-events:none; font:400 clamp(12px,2.6vw,22px)/1.4 var(--pf); color:var(--gold); text-shadow:3px 3px 0 #000; opacity:0; }
  #banner.show { animation:ban 1.8s steps(12); }
  @keyframes ban { 0% { opacity:0; transform:scale(.7);} 15%,70% { opacity:1; transform:scale(1);} 100% { opacity:0; } }

  /* ---- HUD ---- */
  #hud { position:absolute; top:max(10px, env(safe-area-inset-top)); left:12px; right:max(12px, env(safe-area-inset-right)); display:flex; gap:8px; align-items:center; pointer-events:none; }
  #hud > * { pointer-events:auto; }
  .chip { --c:var(--glass); padding:9px 12px; white-space:nowrap; font:400 10px/1.3 var(--pf); display:flex; align-items:center; gap:2px; }
  .chip b { color:var(--gold); font-weight:400; }
  #clock { margin-left:0; transition:background .6s; } #clock small { color:var(--dim); font-size:8px; margin-left:8px; }
  #clock.night { --c:rgba(84,50,28,.92); }
  #restockAll { padding:10px; }

  /* ---- info card (bottom-left) ---- */
  #info { position:absolute; left:12px; bottom:max(12px, env(safe-area-inset-bottom)); max-width:min(470px, calc(100% - 300px)); min-height:48px; --c:var(--glass);
    padding:11px 14px; display:flex; gap:12px; align-items:center; justify-content:space-between; flex-wrap:wrap; }
  #info .t { font:400 10px/1.4 var(--pf); color:var(--gold); } #info .d { color:#eadfce; font-size:19px; margin-top:4px; line-height:1; }
  #info .acts { display:flex; gap:6px; flex-wrap:wrap; } #info .pxb { padding:8px 9px; }
  .lvl { color:var(--dim); font:400 8px/1 var(--pf); margin-left:4px; }
  .bars { display:flex; gap:10px; margin-top:7px; align-items:center; font:400 7px/1 var(--pf); color:var(--dim); }
  .bar { width:62px; height:9px; background:#120c08; display:inline-block; vertical-align:middle; margin-left:4px; padding:2px; }
  .bar i { display:block; height:100%; background:var(--green); background-image:repeating-linear-gradient(90deg, transparent 0 4px, rgba(0,0,0,.4) 4px 5px); }
  .bar.wear i { background-color:#ffb703; } .bar.hot i, .bar.lo i { background-color:var(--red); }

  /* ---- bottom-right dock: open/close the store + the build icon ---- */
  #dock { position:absolute; right:max(12px, env(safe-area-inset-right)); bottom:max(12px, env(safe-area-inset-bottom)); display:flex; flex-direction:column; gap:10px; align-items:stretch; }
  #dockTop, #dockBot { display:flex; gap:10px; align-items:flex-end; }
  #dockTop #restockAll { flex:1; display:flex; align-items:center; justify-content:center; gap:4px; }
  #pauseMenu { position:absolute; inset:0; z-index:6; background:rgba(8,5,3,.68); display:flex; align-items:center; justify-content:center; animation:fadeIn .2s ease; }
  #pauseMenu .pbox { display:flex; flex-direction:column; gap:14px; width:min(300px, 80%); text-align:center; }
  #pauseMenu h1 { margin:0 0 6px; font:700 clamp(34px,6vw,52px)/1 var(--cf); letter-spacing:6px; color:#ffd23f; text-shadow:0 4px 0 rgba(0,0,0,.6), 0 0 18px rgba(0,0,0,.6); }
  #pauseMenu .pxb { padding:16px; font-size:18px; }
  @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
  #hud { z-index:7; }
  #skillSlots { position:absolute; left:max(12px, env(safe-area-inset-left)); bottom:max(12px, env(safe-area-inset-bottom)); display:flex; gap:8px; z-index:5; }
  #skillSlots .slot { width:64px; height:64px; position:relative; border-radius:14px; background:rgba(34,24,18,.85); border:2px solid rgba(255,255,255,.18); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; cursor:pointer; color:#fff; font:700 12px/1 var(--cf); padding:0; box-shadow:0 3px 0 rgba(0,0,0,.5); touch-action:manipulation; }
  #skillSlots .slot img { width:36px; height:36px; image-rendering:pixelated; }
  #skillSlots .slot .cost { color:#ffd23f; }
  #skillSlots .slot.sel { border-color:#5fe3a1; box-shadow:0 0 0 2px #5fe3a1, 0 3px 0 rgba(0,0,0,.5); }
  #skillSlots .slot.dis { opacity:.5; }
  #skillSlots .slot.empty { border-style:dashed; opacity:.5; font-size:24px; color:#d9d4ec; }
  #skillSlots .slot .lk { position:absolute; top:2px; right:4px; font-size:11px; }
  .mshot { position:fixed; left:0; top:0; width:18px; height:9px; background:#3ddc84; border:2px solid #c8ffd9; box-shadow:0 0 10px 3px rgba(61,220,132,.85), 0 0 22px 6px rgba(61,220,132,.35); z-index:9; pointer-events:none; image-rendering:pixelated; will-change:transform; }
  .mtrail { position:fixed; width:6px; height:6px; z-index:9; pointer-events:none; image-rendering:pixelated; }
  #cash { display:inline-block; } #cash.pulse { animation:cashPulse .4s ease-out; }
  @keyframes cashPulse { 0% { transform:scale(1); color:#fff; } 35% { transform:scale(1.5); color:#7dffb0; } 100% { transform:scale(1); } }
  #hud #mute, #hud #pause { position:absolute; top:0; } #hud #pause { right:0; } #hud #mute { right:52px; }
  #view { transition:filter .7s ease; }
  #stage.menu #view { filter:blur(7px) brightness(.75); }  #title { left:0 !important; right:0; max-width:none !important; text-align:center; display:flex; flex-direction:column; align-items:center; }
  #title .btns { width:min(320px, 80%); }
  #title.pop { animation:titlePop .5s cubic-bezier(.3,.7,.4,1) forwards; pointer-events:none; }
  @keyframes titlePop { 0% { transform:translateY(-50%) scale(1); opacity:1; } 100% { transform:translateY(-50%) scale(1.6); opacity:0; } }
  #pause.on { background:linear-gradient(180deg,#ffe98a,#ffc233); color:#5a3a00; box-shadow:0 4px 0 #d9962a; }
  #go { padding:16px 14px; min-width:150px; font-size:9px; line-height:1.6; }

  .tabs { display:flex; gap:8px; }
  .tab { padding:10px 14px; opacity:.7; transition:opacity .15s, filter .15s; } .tab.on { --c:var(--gold); color:#2a1d00; opacity:1; }
  .card { flex:0 0 205px; scroll-snap-align:start; display:flex; flex-direction:column; align-items:stretch; gap:8px; padding:12px; text-align:left; --c:var(--card2); }
  .card img { width:72px; height:72px; image-rendering:pixelated; align-self:center; }
  .card .nm { font:400 9px/1.5 var(--pf); color:var(--gold); } .card .k { color:var(--dim); font:400 7px/1 var(--pf); margin-left:6px; }
  .card .ds { font-size:18px; line-height:1; color:#efe4d3; flex:1; min-height:92px; }
  .card .pxb { width:100%; padding:10px 6px; }
  .card.sel { --c:#5b4d12; box-shadow:inset 0 0 0 var(--p) var(--gold), inset 0 calc(var(--p)*-1) 0 rgba(0,0,0,.30); }
  .card.lock img { filter:grayscale(1) brightness(.6); } .card.lock .nm { color:var(--dim); } .card.lock .ds { color:var(--dim); }

  /* ---- title plate ---- */
  #title { position:absolute; left:clamp(16px,5vw,56px); top:50%; transform:translateY(-50%); max-width:360px; padding:22px 24px; --c:var(--glass); }
  #title h1 { margin:0; font:400 clamp(20px,3.6vw,32px)/1.25 var(--pf); color:var(--gold); text-shadow:3px 3px 0 #000; }
  #title h2 { margin:10px 0 0; font:400 9px/1 var(--pf); letter-spacing:3px; color:var(--dim); }
  #title p { margin:14px 0 4px; color:#efe4d3; font-size:21px; line-height:1.05; }
  #title .btns { display:flex; flex-direction:column; gap:10px; margin-top:16px; } #title .btns .pxb { padding:14px; font-size:10px; }
  #title .stats { color:var(--dim); font-size:18px; margin-top:12px; }

  /* ---- modal ---- */
  #modal { position:fixed; inset:0; background:rgba(10,6,3,.82); display:none; align-items:center; justify-content:center; padding:14px; z-index:10; overflow:auto; }
  #modal.on { display:flex; }
  .sheet { width:100%; max-width:540px; padding:20px; max-height:100%; overflow:auto; --c:var(--card); }
  .sheet h1 { margin:0 0 8px; font:400 16px/1.4 var(--pf); color:var(--gold); text-shadow:3px 3px 0 #000; }
  .sheet h2 { margin:0 0 8px; font:400 12px/1.5 var(--pf); color:var(--gold); }
  .sheet p { margin:8px 0; color:#efe4d3; font-size:21px; }
  .sub { color:var(--dim); font-size:19px; margin-bottom:10px; }
  .choice { display:flex; width:100%; gap:12px; align-items:center; text-align:left; margin-top:8px; padding:10px 12px; }
  .choice .ic { font-size:22px; flex-shrink:0; } .choice .ic .pxe { width:1.6em; height:1.6em; }
  .choice .nm { color:var(--gold); font:400 9px/1.5 var(--pf); } .choice .ds { font-size:19px; color:#efe4d3; margin-top:3px; line-height:1; }
  .row { display:flex; gap:8px; margin-top:14px; } .row .pxb { flex:1; padding:12px; }

  #rotate { display:none; position:fixed; inset:0; z-index:50; background:var(--bg); align-items:center; justify-content:center; text-align:center; padding:30px; font:400 11px/2 var(--pf); color:var(--gold); flex-direction:column; gap:12px; }
  #rotate span { font-size:40px; }
  @media (orientation:portrait) { #rotate { display:flex; } }
  @media (max-height:430px) {
    #title { padding:14px 16px; } #title p, #title .stats { display:none; } #title .btns { margin-top:10px; }
    #go { padding:12px 10px; min-width:120px; }
    .card img { width:32px; height:32px; } .card { gap:8px; padding:6px 8px; }
    #info .d { font-size:17px; }
  }


  .card { flex:0 0 218px; border-radius:28px; padding:16px 14px 14px; gap:10px; color:#7a5a40;
    background:linear-gradient(180deg,#fffaf0 0%,#ffe9cf 100%); border:3px solid #fff;
    box-shadow:0 7px 0 #d9b08a, 0 14px 26px rgba(0,0,0,.32); }
  .card .pic { width:104px; height:104px; border-radius:50%; align-self:center; display:grid; place-items:center;
    background:radial-gradient(circle at 34% 28%,#fff 0%,#ffe0b8 62%,#ffcf9a 100%); box-shadow:inset 0 -5px 0 rgba(200,120,50,.18), 0 3px 0 rgba(255,255,255,.8); }
  .card .pic img { width:88px; height:88px; image-rendering:pixelated; image-rendering:crisp-edges; image-rendering:pixelated; }
  .card .nm { font:700 19px/1.1 var(--cf); color:#d2631a; text-align:center; }
  .card .k { display:inline-block; background:#ffe2c4; color:#d2631a; border-radius:99px; padding:3px 8px; font:700 12px/1 var(--cf); margin-left:6px; vertical-align:2px; }
  .card .k:empty { display:none; }
  .card .ds { font:500 15px/1.28 var(--cf); color:#8a6446; min-height:78px; text-align:center; }
  .card .pxb { width:100%; border-radius:99px; padding:13px 8px; font:700 16px/1 var(--cf); letter-spacing:.3px; color:#fff; text-shadow:0 2px 0 rgba(110,40,0,.35);
    background:linear-gradient(180deg,#ffb36b,#ff7a2e); box-shadow:0 5px 0 #c25a14, 0 8px 14px rgba(212,67,127,.3); transition:transform .12s, box-shadow .12s, filter .15s; }
  .card .pxb.gold { background:linear-gradient(180deg,#ffe58a,#ffbe2e); color:#5a3a00; text-shadow:0 1px 0 rgba(255,255,255,.5); box-shadow:0 5px 0 #d6932a, 0 8px 14px rgba(255,190,46,.3); }
  .card .pxb.green { background:linear-gradient(180deg,#8cf0c3,#35cf92); color:#06482d; text-shadow:0 1px 0 rgba(255,255,255,.45); box-shadow:0 5px 0 #209a6b, 0 8px 14px rgba(53,207,146,.3); }
  .card .pxb:active:not(:disabled) { transform:translateY(4px); box-shadow:0 1px 0 rgba(0,0,0,.25); }
  .card .pxb:disabled { opacity:.5; filter:grayscale(.5); }
  .card.sel { border-color:#ffd23f; box-shadow:0 7px 0 #e0a800, 0 0 0 5px rgba(255,210,63,.5), 0 14px 26px rgba(0,0,0,.32); }
  .card.lock { background:linear-gradient(180deg,#f1ebe3,#ded3c6); box-shadow:0 7px 0 #b9a994, 0 14px 26px rgba(0,0,0,.3); }
  .card.lock .pic { background:radial-gradient(circle at 34% 28%,#fff,#e4d8c8 70%); }
  .card.lock .pic img { filter:grayscale(1) opacity(.55); } .card.lock .nm { color:#9a8a78; } .card.lock .ds { color:#9a8a78; }
  #renoPane { font-family:var(--cf); }
  #renoPane .big { font:700 26px/1.2 var(--cf); color:#ffd23f; }
  #renoPane p { font:500 17px/1.35 var(--cf); color:#f6ecdc; }
  #renoPane .cell { border-radius:6px; width:22px; height:22px; background:rgba(255,255,255,.15); } #renoPane .cell.on { background:linear-gradient(180deg,#8cf0c3,#35cf92); }
  #renoPane .pxb.gold { background:linear-gradient(180deg,#ffe58a,#ffbe2e); color:#5a3a00; text-shadow:none; box-shadow:0 5px 0 #d6932a; }
  #renoPane .pxb:disabled { opacity:.5; }
  @media (max-height:430px) {
    .card { flex-basis:190px; padding:10px 10px 10px; gap:6px; } .card .pic { width:68px; height:68px; } .card .pic img { width:60px; height:60px; }
    .card .nm { font-size:16px; } .card .ds { font-size:13px; min-height:52px; } .card .pxb { padding:9px 6px; font-size:14px; }
  }

  /* ================= overall UI: premium cartoony (smooth, rounded). Pixel art stays only in the 3D view and the icons. ================= */
  * { -webkit-font-smoothing:antialiased; font-smooth:auto; }
  html, body { font:500 18px/1.25 var(--cf); background:#000; }
  .px, .pxb { clip-path:none; border-radius:20px; box-shadow:0 4px 0 rgba(0,0,0,.35), 0 10px 22px rgba(0,0,0,.28), inset 0 2px 0 rgba(255,255,255,.16); }
  .pxb { font:600 14px/1.15 var(--cf); letter-spacing:.3px; padding:11px 16px; border-radius:99px; --c:rgba(255,255,255,.16); backdrop-filter:blur(2px);
    transition:transform .12s, filter .15s, box-shadow .12s; }
  .pxb:hover:not(:disabled) { filter:brightness(1.1); }
  .pxb:active:not(:disabled) { transform:translateY(3px); box-shadow:0 1px 0 rgba(0,0,0,.35), inset 0 2px 0 rgba(255,255,255,.16); }
  .pxb.gold { background:linear-gradient(180deg,#ffe98a,#ffc233); color:#5a3a00; box-shadow:0 4px 0 #d9962a, 0 10px 20px rgba(255,194,51,.28); }
  .pxb.red { background:linear-gradient(180deg,#ff8b90,#ff4f58); color:#fff; text-shadow:0 1px 0 rgba(120,0,10,.4); box-shadow:0 4px 0 #c7343c, 0 10px 20px rgba(255,79,88,.28); }
  .pxb.green { background:linear-gradient(180deg,#8cf0c3,#35cf92); color:#06482d; box-shadow:0 4px 0 #209a6b, 0 10px 20px rgba(53,207,146,.28); }
  .pxb.sq { width:42px; height:42px; padding:0; border-radius:50%; font:700 15px/1 var(--cf); }
  .pxe { image-rendering:pixelated; }

  #hud { gap:10px; }
  .chip { --c:rgba(34,24,18,.82); border-radius:99px; padding:9px 16px; font:700 17px/1.1 var(--cf); gap:6px; border:2px solid rgba(255,255,255,.14); }
  .chip b { color:#ffd23f; font-weight:700; }
  #clock small { font:600 12px/1 var(--cf); color:#dcc9b0; margin-left:10px; letter-spacing:.6px; }
  #clock.night { --c:rgba(84,50,28,.9); }
  #restockAll { padding:10px 16px; font-size:15px; }

  #info { --c:rgba(34,24,18,.88); border-radius:24px; padding:13px 18px; border:2px solid rgba(255,255,255,.14); }
  #info .t { font:700 17px/1.2 var(--cf); color:#ffd23f; } #info .d { font:500 16px/1.3 var(--cf); color:#f0e5d4; margin-top:4px; }
  #info .pxb { padding:10px 14px; font-size:14px; }
  .lvl { font:600 12px/1 var(--cf); color:#d8c5ae; background:rgba(255,255,255,.12); border-radius:99px; padding:3px 8px; margin-left:6px; }
  .bars { font:600 12px/1 var(--cf); color:#dcc9b0; gap:12px; }
  .bar { width:74px; height:12px; background:rgba(0,0,0,.45); border-radius:99px; padding:2px; }
  .bar i { border-radius:99px; background-image:none; }

  #go { font:700 17px/1.2 var(--cf); padding:16px 22px; min-width:156px; border-radius:26px; }

  .float { font:700 17px/1 var(--cf); text-shadow:0 2px 0 rgba(0,0,0,.7), 0 0 6px rgba(0,0,0,.5); animation:up .95s ease-out forwards; }
  #banner { font:700 clamp(18px,3vw,30px)/1.3 var(--cf); text-shadow:0 3px 0 rgba(0,0,0,.6), 0 0 14px rgba(0,0,0,.5); letter-spacing:.5px; }
  #banner.show { animation:ban 1.9s cubic-bezier(.2,.9,.3,1.1); }

  #title { --c:rgba(34,24,18,.86); border-radius:34px; padding:26px 28px; border:2px solid rgba(255,255,255,.16); }
  #title h1 { font:700 clamp(30px,5vw,50px)/1.02 var(--cf); text-shadow:0 4px 0 rgba(0,0,0,.55); letter-spacing:.5px; }
  #title h2 { font:600 14px/1 var(--cf); letter-spacing:5px; color:#dcc9b0; }
  #title p { font:500 18px/1.35 var(--cf); } #title .btns .pxb { padding:15px; font-size:16px; } #title .stats { font:500 15px/1.3 var(--cf); }

  #modal { background:rgba(0,0,0,.72); }
  .sheet { --c:#43302a; background:linear-gradient(160deg,#6a4a38 0%,#43302a 60%,#2b1d17 100%); border-radius:32px; border:3px solid rgba(255,255,255,.2); padding:22px; }
  .sheet h1 { font:700 24px/1.2 var(--cf); text-shadow:0 3px 0 rgba(0,0,0,.45); } .sheet h2 { font:700 20px/1.25 var(--cf); }
  .sheet p { font:500 18px/1.4 var(--cf); } .sub { font:500 16px/1.35 var(--cf); }
  .choice { border-radius:22px; padding:12px 16px; gap:14px; text-align:left; --c:rgba(255,255,255,.12); font-family:var(--cf); }
  .choice .nm { font:700 16px/1.25 var(--cf); } .choice .ds { font:500 15px/1.3 var(--cf); }
  .row .pxb { padding:14px; font-size:15px; }

  #rotate { font:600 18px/1.8 var(--cf); }

  /* no glow on buttons: flat chunky bottom edge only */
  .pxb { box-shadow:0 4px 0 rgba(0,0,0,.35); backdrop-filter:none; }
  .pxb.gold { box-shadow:0 4px 0 #d9962a; } .pxb.red { box-shadow:0 4px 0 #c7343c; } .pxb.green { box-shadow:0 4px 0 #209a6b; }
  .pxb:active:not(:disabled) { box-shadow:0 1px 0 rgba(0,0,0,.35); }
  .card .pxb { box-shadow:0 5px 0 #c25a14; } .card .pxb.gold { box-shadow:0 5px 0 #d6932a; } .card .pxb.green { box-shadow:0 5px 0 #209a6b; }
  .card .pxb:active:not(:disabled) { box-shadow:0 1px 0 rgba(0,0,0,.25); }
  /* ---- paycheck shop tab + frameless title (no container, no paycheck button on the main screen) ---- */
  .tabs { flex-wrap:wrap; }
  #title, #title.px { background:none !important; border:0 !important; box-shadow:none !important; border-radius:0 !important; padding:0 !important; clip-path:none !important; backdrop-filter:none; }
  #title h1 { text-shadow:0 4px 0 rgba(0,0,0,.65), 0 0 18px rgba(0,0,0,.65); }
  #title h2, #title p, #title .stats { color:#fff3dc; text-shadow:0 2px 0 rgba(0,0,0,.7), 0 0 10px rgba(0,0,0,.7); }

  /* ---- 3D swaying logo (replaces the old text title) ---- */
  .title-sr { position:absolute !important; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; }
  #logo3d { --lw:min(640px, calc(var(--aw) * .86), calc(var(--ah) * .5 * 669 / 373)); width:var(--lw); height:calc(var(--lw) * 373 / 669); pointer-events:none; }
  /* START RUN: the 3D logo spins and shrinks itself, so the title only fades out (no zoom-in) */
  #title.pop { animation:titleOut .5s linear forwards; }
  @keyframes titleOut { 0%, 55% { transform:translateY(-50%); opacity:1; } 100% { transform:translateY(-50%); opacity:0; } }
  #logo3d canvas, #logo3d img { display:block; width:100%; height:100%; image-rendering:pixelated; image-rendering:crisp-edges; image-rendering:pixelated; }

  /* ================= phone / small screens (landscape): compact HUD, dock, slots, menus, safe areas ================= */
  html, body { -webkit-touch-callout:none; -webkit-text-size-adjust:100%; }
  #hud { left:max(12px, env(safe-area-inset-left)); }
  #dock { right:max(12px, env(safe-area-inset-right)); bottom:max(12px, env(safe-area-inset-bottom)); }
  #modal { padding:max(14px, env(safe-area-inset-top)) max(14px, env(safe-area-inset-right)) max(14px, env(safe-area-inset-bottom)) max(14px, env(safe-area-inset-left)); }
  .sheet { max-width:min(540px, 100%); }
  @media (max-height:520px), (pointer:coarse) and (max-width:950px) {
    .chip { padding:6px 12px; font-size:14px; }
    .pxb.sq { width:38px; height:38px; }
    #hud #mute { right:46px; }
    #restockAll { padding:8px 12px; font-size:13px; }
    #dock { gap:6px; } #dockTop, #dockBot { gap:6px; }
    #go { padding:10px 12px; min-width:112px; font-size:14px; border-radius:20px; }
    #skillSlots { gap:6px; }
    #skillSlots .slot { width:50px; height:50px; border-radius:12px; font-size:11px; } #skillSlots .slot img { width:28px; height:28px; }
    #banner { top:12%; font-size:clamp(16px,calc(var(--ah) * .042),24px); }
    #title .btns { width:min(260px, 60%); } #title .btns .pxb { padding:12px; font-size:15px; }
    #pauseMenu .pbox { gap:10px; } #pauseMenu .pxb { padding:12px; font-size:16px; } #pauseMenu h1 { font-size:32px; margin-bottom:2px; }
    #p-set .sr { padding:8px 12px; } #p-set .sl { font-size:15px; }
    .sheet { padding:14px 16px; border-radius:24px; } .sheet h1 { font-size:20px; } .sheet h2 { font-size:18px; } .sheet p { font-size:15px; margin:6px 0; } .sub { font-size:14px; }
    .choice { padding:8px 12px; gap:10px; } .choice .nm { font-size:14px; } .choice .ds { font-size:13px; } .row .pxb { padding:11px; font-size:14px; }
    .float { font-size:14px; }
    #pop .pi { min-width:48px; min-height:48px; }
    #rotate { font-size:16px; }
  }
  @media (max-width:640px) and (orientation:landscape) { .chip { padding:5px 9px; font-size:13px; } #clock small { display:none; } }

  /* CDN icons are vector: never pixelate them */
  .pxe { image-rendering:pixelated !important; }
  /* restock + game speed sit right beside OPEN STORE, in one row */
  #dock { flex-direction:row; align-items:stretch; gap:10px; }
  #dockTop, #dockBot { align-items:stretch; gap:10px; }
  #dock #restockAll { flex:none; padding:10px 16px; }
  #dock .pxb.sq { width:auto !important; height:auto !important; min-width:52px; padding:0 14px; border-radius:99px; font-size:17px; }
  /* dock scales with the screen: big on PC / iPad, compact on phones so the receipt gets the room */
  #dock { font-size:clamp(11px, calc(var(--ah) * .033), 18px); gap:.55em !important; bottom:max(8px, env(safe-area-inset-bottom)); }
  #dockTop, #dockBot { gap:.55em !important; }
  #dock #go { font-size:1em !important; padding:.8em 1.2em !important; min-width:0 !important; border-radius:.9em !important; }
  #dock #restockAll { font-size:1em !important; padding:.7em .9em !important; gap:.3em; border-radius:.9em !important; }
  #dock #speed { font-size:1em !important; min-width:2.8em !important; padding:0 .8em !important; border-radius:.9em !important; }
  #dock #restockAll img { width:1.3em; height:1.3em; }

  /* ================= pixel edges: stair-stepped corners (clip-path) + a hand-drawn pixel outline (9-slice border-image) ================= */
  :root { --u:3px; --pxo:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%279%27%20height%3D%279%27%20shape-rendering%3D%27crispEdges%27%3E%3Cpath%20fill%3D%27%230d0b1d%27%20fill-opacity%3D%27.34%27%20d%3D%27M3%200h3v1H3zM3%208h3v1H3zM0%203h1v3H0zM8%203h1v3H8zM2%201h1v1H2zM1%201h1v1H1zM0%202h1v1H0zM6%201h1v1H6zM7%201h1v1H7zM8%202h1v1H8zM0%206h1v1H0zM1%207h1v1H1zM2%207h1v1H2zM8%206h1v1H8zM7%207h1v1H7zM6%207h1v1H6z%27%2F%3E%3C%2Fsvg%3E"); --pxs:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%279%27%20height%3D%279%27%20shape-rendering%3D%27crispEdges%27%3E%3Cpath%20fill%3D%27%232a2622%27%20fill-opacity%3D%27.5%27%20d%3D%27M3%200h3v1H3zM3%208h3v1H3zM0%203h1v3H0zM8%203h1v3H8zM2%201h1v1H2zM1%201h1v1H1zM0%202h1v1H0zM6%201h1v1H6zM7%201h1v1H7zM8%202h1v1H8zM0%206h1v1H0zM1%207h1v1H1zM2%207h1v1H2zM8%206h1v1H8zM7%207h1v1H7zM6%207h1v1H6z%27%2F%3E%3C%2Fsvg%3E"); --pxg:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%279%27%20height%3D%279%27%20shape-rendering%3D%27crispEdges%27%3E%3Cpath%20fill%3D%27%23ffd23f%27%20d%3D%27M3%200h3v1H3zM3%208h3v1H3zM0%203h1v3H0zM8%203h1v3H8zM2%201h1v1H2zM1%201h1v1H1zM0%202h1v1H0zM6%201h1v1H6zM7%201h1v1H7zM8%202h1v1H8zM0%206h1v1H0zM1%207h1v1H1zM2%207h1v1H2zM8%206h1v1H8zM7%207h1v1H7zM6%207h1v1H6z%27%2F%3E%3C%2Fsvg%3E"); --pxgr:url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%279%27%20height%3D%279%27%20shape-rendering%3D%27crispEdges%27%3E%3Cpath%20fill%3D%27%235fe3a1%27%20d%3D%27M3%200h3v1H3zM3%208h3v1H3zM0%203h1v3H0zM8%203h1v3H8zM2%201h1v1H2zM1%201h1v1H1zM0%202h1v1H0zM6%201h1v1H6zM7%201h1v1H7zM8%202h1v1H8zM0%206h1v1H0zM1%207h1v1H1zM2%207h1v1H2zM8%206h1v1H8zM7%207h1v1H7zM6%207h1v1H6z%27%2F%3E%3C%2Fsvg%3E"); }
  #view { cursor:grab; } #view:active { cursor:grabbing; }
  img, canvas { image-rendering:pixelated; }
  .px,.pxb,.chip,.card,.sheet,#skillSlots .slot,#pop .pi,#saraBox,#dock .pxb,#dock .pxb.sq,#dock #go,#dock #restockAll,#dock #speed,#tray .bp,#tray .bpTab,#tray #dAct,#tray #renoPane .pxb,#tray .sc,#tray .rc,#tray .pv .pic,#tray #renoPane .stCard,#tray #shopPane .choice {
    border-radius:0 !important; image-rendering:pixelated;
    border:1px solid transparent;
    border-image-source:var(--pxo); border-image-slice:4; border-image-width:calc(var(--u)*4); border-image-repeat:stretch;
    clip-path:polygon(0 calc(var(--u)*2),var(--u) calc(var(--u)*2),var(--u) var(--u),calc(var(--u)*3) var(--u),calc(var(--u)*3) 0,calc(100% - var(--u)*3) 0,calc(100% - var(--u)*3) var(--u),calc(100% - var(--u)) var(--u),calc(100% - var(--u)) calc(var(--u)*2),100% calc(var(--u)*2),100% calc(100% - var(--u)*2),calc(100% - var(--u)) calc(100% - var(--u)*2),calc(100% - var(--u)) calc(100% - var(--u)),calc(100% - var(--u)*3) calc(100% - var(--u)),calc(100% - var(--u)*3) 100%,calc(var(--u)*3) 100%,calc(var(--u)*3) calc(100% - var(--u)),var(--u) calc(100% - var(--u)),var(--u) calc(100% - var(--u)*2),0 calc(100% - var(--u)*2)) !important;
  }
  #tray .sc,#tray .rc,#tray .pv .pic,#tray #renoPane .stCard,#tray #shopPane .choice { border-image-source:var(--pxs); }
  #tray .rc { --u:2px; }
  #tray .bp { --u:4px; }
  .card.sel { border-image-source:var(--pxg); }
  #skillSlots .slot.sel { border-image-source:var(--pxgr); }
  /* clipped shapes can't cast a shadow themselves, so the hard drop shadow sits on their containers; the 3D lip is an inset band */
  .px,.pxb,.chip,.card,.sheet,#skillSlots .slot,#pop .pi,#saraBox,#dock .pxb,#dock .pxb.sq,#dock #go,#dock #restockAll,#dock #speed,#tray .bp,#tray .bpTab,#tray #dAct,#tray #renoPane .pxb { box-shadow:inset 0 -4px 0 rgba(0,0,0,.25), inset 0 3px 0 rgba(255,255,255,.14) !important; }
  #tray .bp, #tray .bpTab, #tray #dAct, #tray #renoPane .pxb { box-shadow:none !important; }
  .pxb:active:not(:disabled) { box-shadow:inset 0 -1px 0 rgba(0,0,0,.25), inset 0 3px 0 rgba(255,255,255,.14) !important; }
  #dock, #skillSlots, #title .btns, #pauseMenu .pbox, #pop { filter:drop-shadow(0 4px 0 rgba(0,0,0,.55)); }
  #tray { filter:drop-shadow(5px 5px 0 rgba(0,0,0,.6)); }
  #hudL > * { clip-path:none !important; border-image:none !important; }
  /* ===== v3: flat colours, no gloss, clean soft ring outline (no border-image) ===== */
  :root { --ol:rgba(30,20,40,.32); }
  .px,.pxb,.chip,.card,.sheet,#skillSlots .slot,#pop .pi,#saraBox,#dock .pxb,#dock .pxb.sq,#dock #go,#dock #restockAll,#dock #speed,#tray .bp,#tray .bpTab,#tray #dAct,#tray #renoPane .pxb,#tray .sc,#tray .rc,#tray .pv .pic,#tray #renoPane .stCard,#tray #shopPane .choice {
    border-image:none !important; border:0 !important; box-shadow:inset 0 0 0 2px var(--ol) !important; text-shadow:none; }
  .pxb:active:not(:disabled) { box-shadow:inset 0 0 0 2px var(--ol) !important; }
  #tray .sc,#tray .rc,#tray .pv .pic,#tray #renoPane .stCard,#tray #shopPane .choice { --ol:rgba(42,38,34,.22); }
  .card.sel { --ol:#ffd23f; } #skillSlots .slot.sel { --ol:#5fe3a1; }
  #tray .bp,#tray .bpTab,#tray #dAct,#tray #renoPane .pxb { box-shadow:inset 0 0 0 2px var(--ol) !important; }
  .pxb.gold,.card .pxb.gold,#renoPane .pxb.gold { background:#ffc233 !important; }
  .pxb.red { background:#ff4f58 !important; }
  .pxb.green,.card .pxb.green,#renoPane .cell.on { background:#35cf92 !important; }
  .card .pxb { background:#ff7a2e; }
  .card .pxb.gold { background:#ffc233 !important; }
  .card,#saraBox { background:#fff3e0 !important; }
  .card.lock { background:#e8dfd2 !important; }
  .card .pic,.card.lock .pic { background:#ffe3c2 !important; }
  .sheet { background:#43302a !important; }
  #tray .bp { background:#faf4e4 !important; }
  #pause.on { background:#ffc233; }
  /* Sara dialogue: tag and box stay uncut */
  #sara #saraBox { --ol:rgba(122,90,64,.38); clip-path:polygon(0 calc(var(--u)*2),var(--u) calc(var(--u)*2),var(--u) var(--u),calc(var(--u)*3) var(--u),calc(var(--u)*3) -24px,150px -24px,150px 0,calc(100% - var(--u)*3) 0,calc(100% - var(--u)*3) var(--u),calc(100% - var(--u)) var(--u),calc(100% - var(--u)) calc(var(--u)*2),100% calc(var(--u)*2),100% calc(100% - var(--u)*2),calc(100% - var(--u)) calc(100% - var(--u)*2),calc(100% - var(--u)) calc(100% - var(--u)),calc(100% - var(--u)*3) calc(100% - var(--u)),calc(100% - var(--u)*3) 100%,calc(var(--u)*3) 100%,calc(var(--u)*3) calc(100% - var(--u)),var(--u) calc(100% - var(--u)),var(--u) calc(100% - var(--u)*2),0 calc(100% - var(--u)*2),0 calc(100% - 46px),-14px calc(100% - 46px),-14px calc(100% - 22px),0 calc(100% - 22px)) !important; }
  #sara #saraBox::before { display:none; }
  #sara #saraBox .sn { box-shadow:none; border-radius:0; clip-path:polygon(0 var(--u),var(--u) var(--u),var(--u) 0,calc(100% - var(--u)) 0,calc(100% - var(--u)) var(--u),100% var(--u),100% calc(100% - var(--u)),calc(100% - var(--u)) calc(100% - var(--u)),calc(100% - var(--u)) 100%,var(--u) 100%,var(--u) calc(100% - var(--u)),0 calc(100% - var(--u))); }
  #sara:not(.off) #saraBox { filter:drop-shadow(0 4px 0 rgba(0,0,0,.28)); }
  #go { white-space:nowrap !important; display:inline-flex; align-items:center; justify-content:center; gap:.45em; }
  #go .sun { width:1.15em; height:1.15em; flex:none; color:currentColor; image-rendering:pixelated; }
  #go:not(:disabled) .sun { color:#fff; }

  /* ---- sandbox button: title screen, bottom right, icon only (same as pressing M) ---- */
  #sbBtn { position:absolute; z-index:4; right:max(14px, env(safe-area-inset-right)); bottom:max(14px, env(safe-area-inset-bottom)); width:clamp(44px,calc(var(--ah) * .11),60px); height:clamp(44px,calc(var(--ah) * .11),60px); padding:0; display:grid; place-items:center; }
  #sbBtn svg { width:55%; height:55%; image-rendering:pixelated; }
  #stage:not(.menu) #sbBtn, #title.off ~ #sbBtn, #title.pop ~ #sbBtn, #title.slotsOut ~ #sbBtn { display:none; }

  /* ---- receipt toggle: bottom right, sits right above OPEN STORE ---- */
  #dock { position:absolute; }
  #dock #rcToggle { position:absolute; right:0; bottom:calc(100% + 10px); display:flex; align-items:center; justify-content:center; gap:.4em; font-size:1em; padding:.6em 1em; border-radius:.9em; white-space:nowrap; --c:rgba(34,24,18,.9); background:rgba(34,24,18,.9); color:#fff; }
  #dock #rcToggle img { width:1.3em; height:1.3em; }
  #dock #rcToggle { transition:opacity .25s ease .22s, transform .35s cubic-bezier(.34,1.56,.64,1) .22s, visibility 0s linear .22s, filter .15s; }
  /* only visible while the card is hidden */
  #dock #rcToggle.on { opacity:0; visibility:hidden; pointer-events:none; transform:translateX(24px) scale(.85); transition:opacity .15s ease, transform .2s ease, visibility 0s linear .2s; }

  /* ---- splash: the studio name, shown over the loading screen. It is NOT a full-screen layer any more: the loading screen is already black, so the splash is just small text (a full-screen fixed layer fading out mid-load is what upset the iPad status bar) ---- */
  @font-face { font-family:'Matcha'; src:url('./assets/font/matcha.ttf') format('truetype'); font-display:block; }
  #splash { position:fixed; left:0; right:0; top:50%; height:0; z-index:2147483000; pointer-events:none; text-align:center; display:flex; align-items:center; justify-content:center; -webkit-user-select:none; user-select:none; transition:opacity .7s ease; }
  #splash.out { opacity:0; }
  #splash span { font-family:'Matcha', 'Fredoka', system-ui, sans-serif; font-size:clamp(30px, 7vw, 72px); line-height:1.1; letter-spacing:.06em; color:#fff; opacity:0; transform:scale(.94); transition:opacity .8s ease, transform .9s cubic-bezier(.2,.9,.3,1.1); }
  #splash.in span { opacity:1; transform:none; }
  #splash.tapped span { text-shadow:0 3px 0 rgba(0,0,0,.85), 0 0 22px rgba(0,0,0,.95); }
  #splash .hint { position:fixed; right:max(18px, env(safe-area-inset-right)); bottom:max(18px, env(safe-area-inset-bottom)); width:clamp(22px,3.4vw,32px); height:clamp(22px,3.4vw,32px); color:#cfc4b2; opacity:0; transition:opacity .6s ease 1.1s; transform:none; }
  #splash .hint svg { display:block; width:100%; height:100%; }
  #splash.tapped .hint { opacity:0 !important; animation:none !important; transition:opacity .3s ease 0s; }
  #splash.in .hint { opacity:1; animation:splashNudge 1.3s ease-in-out 1.7s infinite; }
  @keyframes splashNudge { 0%,100% { transform:translateX(0); opacity:1; } 50% { transform:translateX(6px); opacity:.45; } }
  /* the game (title, PLAY, store preview) stays hidden until the loading screen hands over ('loadingdone'): nothing of it can show next to the splash */
  #app { visibility:hidden; } html.ready #app { visibility:visible; }

  /* ================= automatic sizing: one continuous scale (--ui, 1 on a big screen -> .62 on a small phone) set by the fit script from the real visible size.
     No device breakpoints: every size below is "design px x --ui", so any screen shape gets a proportionally sized UI ================= */
  html #hud { top:max(calc(10px * var(--ui)), env(safe-area-inset-top)); }
  html #hudL { gap:calc(3px * var(--ui)); top:max(calc(10px * var(--ui)), env(safe-area-inset-top)); }
  html #hudL #hour { font-size:calc(30px * var(--ui)); }
  html #hudL #lives, html #hudL #cash { font-size:calc(22px * var(--ui)); }
  html #hudL #hour small, html #clock small { font-size:calc(12px * var(--ui)); margin-left:calc(8px * var(--ui)); }
  html #hud .pxb.sq { width:calc(42px * var(--ui)); height:calc(42px * var(--ui)); font-size:calc(15px * var(--ui)); }
  html #hud #mute { right:calc(50px * var(--ui)); }
  html #skillSlots { left:max(calc(12px * var(--ui)), env(safe-area-inset-left)); bottom:max(calc(12px * var(--ui)), env(safe-area-inset-bottom)); gap:calc(8px * var(--ui)); }
  html #skillSlots .slot { width:calc(64px * var(--ui)); height:calc(64px * var(--ui)); border-radius:calc(14px * var(--ui)); font-size:calc(12px * var(--ui)); }
  html #skillSlots .slot img { width:calc(36px * var(--ui)); height:calc(36px * var(--ui)); }
  html #dock { right:max(calc(12px * var(--ui)), env(safe-area-inset-right)); bottom:max(calc(8px * var(--ui)), env(safe-area-inset-bottom)); font-size:max(11px, calc(18px * var(--ui))); }
  html #sbBtn { right:max(calc(14px * var(--ui)), env(safe-area-inset-right)); bottom:max(calc(14px * var(--ui)), env(safe-area-inset-bottom)); }
  html #pauseMenu h1 { font-size:calc(52px * var(--ui)); letter-spacing:calc(6px * var(--ui)); }
  html #pauseMenu .pbox { width:min(calc(300px * var(--ui)), 80%); gap:calc(14px * var(--ui)); }
  html #pauseMenu .pxb { padding:calc(16px * var(--ui)); font-size:calc(18px * var(--ui)); }
  html #modal { padding:max(calc(14px * var(--ui)), env(safe-area-inset-top)) max(calc(14px * var(--ui)), env(safe-area-inset-right)) max(calc(14px * var(--ui)), env(safe-area-inset-bottom)) max(calc(14px * var(--ui)), env(safe-area-inset-left)); }
  html .sheet { padding:calc(22px * var(--ui)); border-radius:calc(32px * var(--ui)); max-width:min(calc(540px * var(--ui) + 60px), 100%); }
  html .sheet h1 { font-size:calc(24px * var(--ui)); } html .sheet h2 { font-size:calc(20px * var(--ui)); }
  html .sheet p { font-size:calc(18px * var(--ui)); margin:calc(8px * var(--ui)) 0; } html .sub { font-size:calc(16px * var(--ui)); }
  html .choice { padding:calc(12px * var(--ui)) calc(16px * var(--ui)); gap:calc(14px * var(--ui)); }
  html .choice .nm { font-size:calc(16px * var(--ui)); } html .choice .ds { font-size:calc(15px * var(--ui)); }
  html .row .pxb { padding:calc(14px * var(--ui)); font-size:calc(15px * var(--ui)); }
  html .float { font-size:calc(17px * var(--ui)); }
</style>
</head>
<body>
<div id="splash" role="button" tabindex="0" aria-label="Continue"><span>Superioaj Games</span><span class="hint" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg></span></div>
<script>
  // splash: fade the name in (waits for the font, max 1.5 s) and WAIT for a tap / click / key.
  // The tap starts the loading screen (it listens for 'splashtap'); the black turns see-through but the name stays until the loading is halfway ('loadinghalf').
  (function () {
    var s = document.getElementById('splash'), shown = false, tapped = false, gone = false;
    function show() { if (shown) return; shown = true; requestAnimationFrame(function () { s.classList.add('in'); }); }
    function fade() { if (gone) return; gone = true; s.classList.add('out'); setTimeout(function () { s.remove(); }, 800); }
    function tap() {
      if (tapped) return; tapped = true; window.__splashTapped = true; show();
      s.classList.add('tapped');
      window.dispatchEvent(new Event('splashtap'));
      window.addEventListener('loadinghalf', fade, { once: true });
      window.addEventListener('loadingdone', fade, { once: true });
      setTimeout(fade, 15000);   // failsafe: never keep the name on screen forever
    }
    window.addEventListener('click', tap);
    window.addEventListener('touchend', tap, { passive: true });
    window.addEventListener('keydown', tap, { once: true });
    function ready() { document.documentElement.classList.add('ready'); }
    window.addEventListener('loadingdone', ready, { once: true });
    setTimeout(ready, 30000);   // failsafe: if the loader never reports, show the game anyway
    try { document.fonts.load("1em Matcha").then(show, show); } catch (e) { show(); }
    setTimeout(show, 1500);
  })();
</script>
<div id="app">
  <div id="stage">
    <canvas id="view"></canvas><div id="floats"></div><div id="banner"></div>
    <div id="hud" class="off">
      <div class="chip px"><img data-emoji="🧾" alt=""> <b id="lives">10</b></div>
      <div class="chip px"><img data-emoji="💵" alt=""> <b id="cash">0</b></div>
      <div id="clock" class="chip px"><span id="hour"></span><small id="waveTxt">DAY 1</small></div>
      <button class="pxb sq" id="mute" title="Mute"><img data-emoji="🔊" alt=""></button>
      <button class="pxb sq" id="pause" title="Pause (P)">❚❚</button>
    </div>
    <div id="info" class="px off"></div>
    <div id="tray" class="off"></div>
    <div id="skillSlots" class="off"></div>
    <div id="dock" class="off">
      <div id="dockTop">
        <button class="pxb" id="restockAll" title="Restock every shelf (R)"><img data-emoji="📦" alt=""> ₱<span id="rsCost">0</span></button>
        <button class="pxb sq" id="speed" title="Game speed">1x</button>
      </div>
      <div id="dockBot">
        <button id="go" class="pxb gold">OPEN STORE</button>
      </div>
      <button class="pxb on" id="rcToggle" title="Show / hide the receipt card" aria-pressed="true"><img data-emoji="🧾" alt=""> <span>RECEIPT</span></button>
    </div>
    <div id="pauseMenu" class="off">
      <div class="pbox">
        <h1>PAUSED</h1>
        <button class="pxb gold" id="p-continue">▶ CONTINUE</button>
        <button class="pxb red" id="p-exit">EXIT TO MENU</button>
      </div>
    </div>
    <div id="title">
      <h1 class="title-sr">Tindang Sara</h1>
      <div id="logo3d" role="img" aria-label="Tindang Sara"></div>
      <div class="btns"><button class="pxb gold" id="t-start">▶ PLAY</button></div>
    </div>
    <button class="pxb gold" id="sbBtn" title="Sandbox (M)" aria-label="Sandbox"><svg viewBox="0 0 16 16" shape-rendering="crispEdges" fill="currentColor"><path d="M6 1h4v1H9v4l4 7v1H3v-1l4-7V2H6z"/><path d="M5 11h6l1.2 2H3.8z" fill="#fff" fill-opacity=".55"/></svg></button>
  </div>
</div>
<div id="modal"><div class="sheet px" id="card"></div></div>
<div id="rotate"><span>📱↻</span>ROTATE YOUR DEVICE<br>Tindang Sara plays in landscape</div>
<script type="importmap">{ "imports": { "three": "./lib/three.module.min.js" } }</script>
<script type="module" src="./js/loadingscreen.js"></script>   <!-- first, so the loading screen shows before the rest of the game finishes loading -->
<script type="module" src="./js/main.js"></script>
<script type="module" src="./js/title3d.js"></script>
<script>document.getElementById('sbBtn').addEventListener('click', function(){ dispatchEvent(new KeyboardEvent('keydown', { key: 'm' })); });</script>
</body>
</html>
