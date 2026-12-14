/*
 * unsupported.js
 * One small page for browsers and phones that cannot show HTML-in-Canvas.
 * No dependencies, no network requests, no fonts. Drop it in before the demo's own script.
 *
 *   if (!Unsupported.gate({ title: 'My demo', video: 'loop.mp4', poster: 'poster.jpg', url: WHAT_IS_THIS_URL })) {
 *     startDemo();
 *   }
 *
 * See README.md for every option.
 */
(function (root) {
  'use strict';

  var MIN_CHROMIUM = 157;          // Chrome and Edge
  var MIN_CLAUDE = '5.11492';      // Claude desktop app

  // ---------------------------------------------------------------- detection

  // Support is decided only by probing for the feature itself: never by browser
  // name or version. Both generations of the API count:
  //   current: <canvas content="drawable">, texElementSubImage2D, updateElementGeometry
  //   earlier: <canvas layoutsubtree>, texElementImage2D (Chromium builds before 157
  //            with the feature switched on, such as the Claude desktop app)
  function proto(name) {
    var c = root[name];
    return (c && c.prototype) || null;
  }
  function firstIn(protos, names) {
    for (var i = 0; i < protos.length; i++) {
      for (var j = 0; protos[i] && j < names.length; j++) {
        if (names[j] in protos[i]) return names[j];
      }
    }
    return null;
  }
  function features() {
    var f = { markup: null, paint: false, geometry: false, canvas2d: null, webgl: null, webgpu: null };
    try {
      var cp = proto('HTMLCanvasElement');
      var c = document.createElement('canvas');
      c.setAttribute('content', 'drawable');
      if (c.content === 'drawable') f.markup = 'drawable';
      else if (cp && 'layoutSubtree' in cp) f.markup = 'layoutsubtree';
      f.paint = !!cp && ('requestPaint' in cp || 'onpaint' in cp);
      f.geometry = !!cp && 'updateElementGeometry' in cp;
      f.canvas2d = firstIn([proto('CanvasRenderingContext2D')], ['drawElementImage', 'drawElement']);
      f.webgl = firstIn([proto('WebGL2RenderingContext'), proto('WebGLRenderingContext')], ['texElementSubImage2D', 'texElementImage2D']);
      f.webgpu = firstIn([proto('GPUQueue')], ['drawElementImageToTexture', 'copyElementImageToTexture']);
    } catch (e) {}
    return f;
  }
  // needs: optional list of the contexts the demo draws with: 'canvas2d', 'webgl', 'webgpu'.
  // Without it, any one way of drawing an element counts.
  function supported(needs) {
    var f = features();
    if (!(f.canvas2d || f.webgl || f.webgpu)) return false;
    if (!(f.markup || f.paint)) return false;
    var list = needs ? [].concat(needs) : [];
    for (var i = 0; i < list.length; i++) if (!f[list[i]]) return false;
    return true;
  }

  function num(re, ua) {
    var m = re.exec(ua);
    return m ? parseInt(m[1], 10) : 0;
  }

  // Works out which instructions to show. It never decides support by itself.
  function environment(uaOverride) {
    var nav = root.navigator || {};
    var ua = uaOverride || nav.userAgent || '';
    var touchMac = !uaOverride && /Macintosh/.test(ua) && nav.maxTouchPoints > 1; // iPadOS says "Macintosh"
    var ios = /iPhone|iPad|iPod/.test(ua) || touchMac;
    var android = /Android/.test(ua);
    var device = ios ? (/iPad/.test(ua) || touchMac ? 'ipad' : 'iphone') : android ? 'android' : 'computer';

    var browser = 'other', version = 0;
    if (/\bClaude\/[\d.]+/.test(ua) && /Electron\//.test(ua)) {
      browser = 'claude';
    } else if (/Firefox\/|FxiOS\//.test(ua)) {
      browser = 'firefox'; version = num(/(?:Firefox|FxiOS)\/(\d+)/, ua);
    } else if (/Edg(?:e|A|iOS)?\/(\d+)/.test(ua)) {
      browser = 'edge'; version = num(/Edg(?:e|A|iOS)?\/(\d+)/, ua);
    } else if (/(?:Chrome|CriOS)\/(\d+)/.test(ua)) {
      browser = 'chrome'; version = num(/(?:Chrome|CriOS)\/(\d+)/, ua);
    } else if (/Safari\//.test(ua)) {
      browser = 'safari'; version = num(/Version\/(\d+)/, ua);
    }
    return { device: device, browser: browser, version: version };
  }

  // Test hook: add #unsupported=iphone (or ipad, android, safari, firefox,
  // oldchrome, oldedge, claude, chrome) to the address to force the page.
  // #unsupported=off skips it.
  var FAKE = {
    iphone:    { device: 'iphone',   browser: 'safari',  version: 26 },
    ipad:      { device: 'ipad',     browser: 'safari',  version: 26 },
    android:   { device: 'android',  browser: 'chrome',  version: 150 },
    safari:    { device: 'computer', browser: 'safari',  version: 26 },
    firefox:   { device: 'computer', browser: 'firefox', version: 150 },
    oldchrome: { device: 'computer', browser: 'chrome',  version: 150 },
    oldedge:   { device: 'computer', browser: 'edge',    version: 150 },
    claude:    { device: 'computer', browser: 'claude',  version: 0 },
    chrome:    { device: 'computer', browser: 'chrome',  version: MIN_CHROMIUM }
  };
  function forced() {
    var m = /[#&]unsupported=([a-z]+)/.exec((root.location && root.location.hash) || '');
    return m ? m[1] : '';
  }

  // ---------------------------------------------------------------- wording

  var RANGE = 'Chrome or Edge ' + MIN_CHROMIUM + ' or newer';
  var CLAUDE = 'the Claude desktop app';

  // One short line for the minimal page.
  function line(env) {
    if (env.device !== 'computer') {
      return 'Open this on a computer, in ' + RANGE + ' or in ' + CLAUDE + '.';
    }
    if (env.browser === 'claude') {
      return 'Update ' + CLAUDE + ' to version ' + MIN_CLAUDE + ' or newer.';
    }
    if ((env.browser === 'chrome' || env.browser === 'edge') && env.version && env.version < MIN_CHROMIUM) {
      var name = env.browser === 'edge' ? 'Edge' : 'Chrome';
      return 'Update ' + name + ' to version ' + MIN_CHROMIUM + ' or newer. You have ' + env.version + '.';
    }
    if (env.browser === 'chrome' || env.browser === 'edge') {
      return 'HTML-in-Canvas is switched off in this browser. Try an ordinary Chrome or Edge window, or ' + CLAUDE + '.';
    }
    return 'Open this in ' + RANGE + ', or in ' + CLAUDE + '.';
  }

  // Steps for the full page. '{copy}' becomes a Copy link button.
  function steps(env) {
    if (env.device !== 'computer') {
      var what = env.device === 'iphone' ? 'iPhone' : env.device === 'ipad' ? 'iPad' : 'phone';
      return {
        lead: 'This ' + what + ' cannot show it yet. It takes a minute on a computer.',
        list: [
          'Send yourself this link. {copy}',
          'Open it on a computer in ' + RANGE + '.',
          'Or open it in ' + CLAUDE + ', version ' + MIN_CLAUDE + ' or newer.'
        ]
      };
    }
    if (env.browser === 'claude') {
      return {
        lead: 'Your Claude desktop app is one update away.',
        list: [
          'Open the Claude menu and choose Check for Updates.',
          'Restart the app when it asks. You need version ' + MIN_CLAUDE + ' or newer.',
          'Open this page again.'
        ]
      };
    }
    if ((env.browser === 'chrome' || env.browser === 'edge') && env.version && env.version < MIN_CHROMIUM) {
      var edge = env.browser === 'edge';
      return {
        lead: 'Your browser is one update away. You have version ' + env.version + ' and this needs ' + MIN_CHROMIUM + '.',
        list: [
          edge ? 'Open the Edge menu, then Help and feedback, then About Microsoft Edge.'
               : 'Open the Chrome menu, then Help, then About Google Chrome.',
          'Wait for the update, then press Relaunch.',
          'Come back to this page.'
        ]
      };
    }
    if (env.browser === 'chrome' || env.browser === 'edge') {
      return {
        lead: 'This browser has HTML-in-Canvas turned off.',
        list: [
          'Copy this link. {copy}',
          'Open it in an ordinary Chrome or Edge window, version ' + MIN_CHROMIUM + ' or newer.',
          'Or open it in ' + CLAUDE + ', version ' + MIN_CLAUDE + ' or newer.'
        ]
      };
    }
    var here = env.browser === 'safari' ? 'Safari' : env.browser === 'firefox' ? 'Firefox' : 'This browser';
    return {
      lead: here + ' cannot show it yet. Chrome and Edge can.',
      list: [
        'Copy this link. {copy}',
        'Open it in ' + RANGE + '.',
        'Or open it in ' + CLAUDE + ', version ' + MIN_CLAUDE + ' or newer.'
      ]
    };
  }

  // ---------------------------------------------------------------- page

  var CSS = [
    ':host{all:initial;position:fixed;inset:0;z-index:2147483647;display:block;',
    'color-scheme:light dark;--bg:#f6f5f2;--fg:#15140f;--mut:#5f5c53;--line:rgba(20,18,10,.14);--card:#fff;--acc:#15140f;--on:#fff;',
    'background:var(--bg);color:var(--fg);',
    'font:16px/1.5 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;',
    '-webkit-text-size-adjust:100%;-webkit-font-smoothing:antialiased}',
    '@media (prefers-color-scheme:dark){:host(:not([data-theme=light])){--bg:#0e0e10;--fg:#f3f2ee;--mut:#a3a199;--line:rgba(255,255,255,.14);--card:#17171a;--acc:#f3f2ee;--on:#0e0e10}}',
    ':host([data-theme=dark]){--bg:#0e0e10;--fg:#f3f2ee;--mut:#a3a199;--line:rgba(255,255,255,.14);--card:#17171a;--acc:#f3f2ee;--on:#0e0e10}',
    '*{box-sizing:border-box}',
    '.scroll{position:absolute;inset:0;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;display:flex}',
    'main{margin:auto;width:100%;max-width:760px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:22px;',
    'padding:max(28px,env(safe-area-inset-top)) max(20px,env(safe-area-inset-right)) max(32px,env(safe-area-inset-bottom)) max(20px,env(safe-area-inset-left))}',
    'main.full{max-width:820px;gap:26px;padding-top:max(48px,env(safe-area-inset-top));padding-bottom:max(64px,env(safe-area-inset-bottom))}',
    'h1{margin:0;font-size:clamp(28px,5.2vw,46px);line-height:1.08;letter-spacing:-.022em;font-weight:650;text-wrap:balance}',
    '.media{width:100%;margin:0;border-radius:14px;overflow:hidden;background:var(--card);border:1px solid var(--line);',
    'box-shadow:0 1px 2px rgba(0,0,0,.06),0 18px 48px -18px rgba(0,0,0,.35);aspect-ratio:var(--ar,16/9)}',
    '.media video,.media img{display:block;width:100%;height:100%;object-fit:cover;background:var(--card)}',
    '.line{margin:0;max-width:34em;font-size:clamp(16px,2.3vw,18px);color:var(--mut);text-wrap:balance}',
    '.what{display:inline-flex;align-items:center;gap:.45em;min-height:44px;padding:0 20px;border-radius:999px;background:var(--acc);color:var(--on);',
    'font-weight:600;font-size:15px;text-decoration:none;transition:transform .15s ease,opacity .15s ease}',
    '.what:hover{opacity:.88}.what:active{transform:scale(.98)}',
    '.what svg{width:.8em;height:.8em}',
    'a:focus-visible,button:focus-visible{outline:2px solid var(--fg);outline-offset:3px}',
    /* full mode */
    '.copy{max-width:36em;text-align:left;font-size:clamp(17px,2.4vw,19px);line-height:1.55}',
    '.copy p{margin:0 0 .8em}.copy p:last-child{margin-bottom:0}',
    '.how{width:100%;max-width:36em;text-align:left;border:1px solid var(--line);border-radius:14px;background:var(--card);padding:20px 22px}',
    '.how h2{margin:0 0 4px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;font-weight:650;color:var(--mut)}',
    '.how .lead{margin:0 0 12px;font-size:17px;font-weight:600}',
    '.how ol{margin:0;padding:0;list-style:none;counter-reset:s}',
    '.how li{counter-increment:s;position:relative;padding:9px 0 9px 38px;border-top:1px solid var(--line);font-size:16px}',
    '.how li::before{content:counter(s);position:absolute;left:0;top:9px;width:24px;height:24px;border-radius:50%;border:1px solid var(--line);',
    'display:grid;place-items:center;font-size:12px;font-weight:650;color:var(--mut);font-variant-numeric:tabular-nums}',
    '.how button{font:inherit;font-size:14px;font-weight:600;margin-left:6px;min-height:32px;padding:0 12px;border-radius:999px;border:1px solid var(--line);',
    'background:transparent;color:var(--fg);cursor:pointer;vertical-align:baseline}',
    '.how button:hover{border-color:var(--fg)}',
    '.gallery{width:100%}',
    '@media (max-width:480px){main{gap:18px}.how{padding:16px}}',
    '@media (prefers-reduced-motion:reduce){.what{transition:none}}'
  ].join('');

  var ARROW = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l5-5M4.5 3.5h4v4"/></svg>';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // data:[<type>][;base64],<data>  ->  Blob, with no network call of any kind.
  function dataToBlob(url) {
    var comma = url.indexOf(',');
    if (comma < 0) throw new Error('bad data address');
    var head = url.slice(5, comma), body = url.slice(comma + 1);
    var type = head.split(';')[0] || 'video/mp4';
    var bin = /;base64$/i.test(head) ? atob(body.replace(/\s+/g, '')) : decodeURIComponent(body);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i) & 255;
    return new Blob([bytes], { type: type });
  }

  function media(o) {
    if (!o.video && !o.poster) return null;
    var box = el('figure', 'media');
    if (o.aspect) box.style.setProperty('--ar', String(o.aspect));
    var label = o.videoLabel || ('A recording of ' + (o.title || 'the demo'));

    function still() {
      box.textContent = '';
      if (!o.poster) { box.remove(); return; }
      var img = el('img');
      img.alt = label;
      img.decoding = 'async';
      img.onload = function () { if (!o.aspect && img.naturalWidth) box.style.setProperty('--ar', img.naturalWidth + '/' + img.naturalHeight); };
      img.src = o.poster;
      box.appendChild(img);
    }
    if (!o.video) { still(); return box; }

    var calm = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var v = el('video');
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    v.setAttribute('aria-label', label);
    v.preload = 'auto';
    v.disablePictureInPicture = true;
    if (o.poster) v.poster = o.poster;
    if (calm) v.controls = true; else v.autoplay = true;
    v.addEventListener('loadedmetadata', function () {
      if (!o.aspect && v.videoWidth) box.style.setProperty('--ar', v.videoWidth + '/' + v.videoHeight);
    });
    v.addEventListener('error', still);
    function play() {
      if (calm) return;
      var p = v.play();
      if (p && p.catch) p.catch(function () { v.controls = true; });
    }
    // Safari will not play a video straight from a data: address, so hand it a blob.
    // The data is decoded here by hand: sandboxed pages (claude.ai artifacts among
    // them) refuse fetch() and XHR of data: addresses.
    var src = o.video;
    if (/^data:/i.test(src)) {
      try { src = URL.createObjectURL(dataToBlob(src)); } catch (e) { src = o.video; }
    }
    v.src = src; play();
    box.appendChild(v);
    return box;
  }

  function whatLink(o) {
    if (!o.url) return null;
    var a = el('a', 'what');
    a.href = o.url; a.target = '_blank'; a.rel = 'noopener';
    a.appendChild(document.createTextNode(o.linkText || 'What is this?'));
    a.insertAdjacentHTML('beforeend', ARROW);
    return a;
  }

  function copyButton() {
    var b = el('button', null, 'Copy link');
    b.type = 'button';
    b.addEventListener('click', function () {
      var href = root.location.href.replace(/[#&]unsupported=[a-z]+/, '').replace(/#$/, '');
      function done(ok) {
        b.textContent = ok ? 'Copied' : 'Copy failed';
        setTimeout(function () { b.textContent = 'Copy link'; }, 1800);
      }
      function old() {
        var t = el('textarea'); t.value = href; t.setAttribute('readonly', '');
        t.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
        b.parentNode.appendChild(t); t.select();
        var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
        t.remove(); done(ok);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(href).then(function () { done(true); }, old);
      } else old();
    });
    return b;
  }

  function howTo(env) {
    var s = steps(env);
    var box = el('section', 'how');
    box.appendChild(el('h2', null, 'How to see it'));
    box.appendChild(el('p', 'lead', s.lead));
    var ol = el('ol');
    s.list.forEach(function (text) {
      var li = el('li');
      var parts = text.split('{copy}');
      li.appendChild(document.createTextNode(parts[0]));
      if (parts.length > 1) { li.appendChild(copyButton()); li.appendChild(document.createTextNode(parts[1])); }
      ol.appendChild(li);
    });
    box.appendChild(ol);
    return box;
  }

  var host = null;

  function show(options) {
    var o = options || {};
    var f = forced();
    var env = o.env || FAKE[f] || environment();
    var full = o.mode === 'full';
    hide();

    host = document.createElement('unsupported-page');
    if (o.theme === 'light' || o.theme === 'dark') host.setAttribute('data-theme', o.theme);
    ['bg', 'fg', 'accent', 'onAccent'].forEach(function (k) {
      if (o[k]) host.style.setProperty({ bg: '--bg', fg: '--fg', accent: '--acc', onAccent: '--on' }[k], o[k]);
    });
    var shadow = host.attachShadow({ mode: 'open' });
    var style = el('style'); style.textContent = CSS; shadow.appendChild(style);
    var scroll = el('div', 'scroll');
    var main = el('main', full ? 'full' : null);
    scroll.appendChild(main); shadow.appendChild(scroll);

    main.appendChild(el('h1', null, o.title || document.title || 'HTML-in-Canvas'));

    if (full && o.copy) {
      var copy = el('div', 'copy');
      [].concat(o.copy).forEach(function (p) {
        if (p && p.nodeType) copy.appendChild(p); else copy.appendChild(el('p', null, String(p)));
      });
      main.appendChild(copy);
    }

    var m = media(o);
    if (m) main.appendChild(m);

    if (full) main.appendChild(howTo(env));
    else main.appendChild(el('p', 'line', o.line || line(env)));

    var a = whatLink(o);
    if (a) main.appendChild(a);

    if (full) {
      // Gallery slot: anything given as `gallery`, or any child of the host with
      // slot="gallery", shows here and keeps the page's own styles.
      var g = el('div', 'gallery');
      var slot = el('slot'); slot.name = 'gallery';
      g.appendChild(slot); main.appendChild(g);
      if (o.gallery && o.gallery.nodeType) { o.gallery.slot = 'gallery'; host.appendChild(o.gallery); }
    }

    var de = document.documentElement;
    de.setAttribute('data-unsupported', env.device + ' ' + env.browser);
    function mount() {
      [].forEach.call(document.body.children, function (c) {
        if (c !== host && !c.hasAttribute('inert')) { c.setAttribute('inert', ''); c.setAttribute('data-unsupported-inert', ''); }
      });
      document.body.appendChild(host);
      document.body.style.overflow = 'hidden';
    }
    if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
    return host;
  }

  function hide() {
    if (!host) return;
    host.remove(); host = null;
    document.documentElement.removeAttribute('data-unsupported');
    [].forEach.call(document.querySelectorAll('[data-unsupported-inert]'), function (c) {
      c.removeAttribute('inert'); c.removeAttribute('data-unsupported-inert');
    });
    if (document.body) document.body.style.overflow = '';
  }

  // Shows the page when it is needed. Returns true when it was shown, so the
  // demo knows not to start.
  function gate(options) {
    var o = options || {};
    var f = forced();
    if (f === 'off') return false;
    var need = !!FAKE[f] || !supported(o.needs) || (o.computerOnly && environment().device !== 'computer');
    if (need) show(o);
    return need;
  }

  root.Unsupported = {
    supported: supported,
    features: features,
    environment: environment,
    line: line,
    steps: steps,
    gate: gate,
    show: show,
    hide: hide,
    MIN_CHROMIUM: MIN_CHROMIUM,
    MIN_CLAUDE: MIN_CLAUDE
  };
})(typeof window !== 'undefined' ? window : this);
