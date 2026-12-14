// The six apps. Each one is plain DOM inside a 720px section; none of them knows it lives on a cube.
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const snd = () => window.CubeSound || null;
  const cube = () => window.Cube || null;
  const quest = (id) => window.dispatchEvent(new CustomEvent('cubequest', { detail: id }));
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  // ---------------------------------------------------------------- Write
  const pad = $('pad');
  pad.addEventListener('paste', (e) => {
    e.preventDefault();
    const t = (e.clipboardData || { getData: () => '' }).getData('text/plain');
    if (t) document.execCommand('insertText', false, t.slice(0, 400));
  });
  function caret() {
    const c = cube(), sel = getSelection();
    if (!c || !sel.rangeCount || !pad.contains(sel.focusNode)) return;
    const r = document.createRange();
    r.setStart(sel.focusNode, sel.focusOffset); r.collapse(true);
    let pt = null;
    c.measure(4, () => {
      let rc = r.getClientRects()[0];
      if (!rc && sel.focusNode.nodeType === 1) { const n = sel.focusNode.childNodes[Math.max(0, sel.focusOffset - 1)]; if (n && n.getBoundingClientRect) rc = n.getBoundingClientRect(); }
      if (!rc) return;
      const fr = pad.parentNode.getBoundingClientRect();
      pt = [rc.left - fr.left, rc.top + rc.height / 2 - fr.top];
    });
    if (pt) c.reveal(4, pt[0], pt[1]);
  }
  const wWords = $('wr-words'), wChars = $('wr-chars');
  function count() {
    const t = pad.innerText.replace(/\s+/g, ' ').trim(), w = t ? t.split(' ').length : 0, c = pad.textContent.length;
    wWords.textContent = w + (w === 1 ? ' word' : ' words'); wChars.textContent = c + (c === 1 ? ' char' : ' chars');
  }
  pad.addEventListener('input', () => { type.finish(); count(); window.dispatchEvent(new CustomEvent('cubetyped')); caret(); });

  // The opening: the two sentences type themselves. Any key, click or focus elsewhere finishes them at once.
  // It never fires `input`, so it neither counts as the visitor typing nor moves the cube.
  const type = (function () {
    const LINES = ['Hi! I am a cube.', 'Type on me, then twist!'], EVENTS = ['keydown', 'pointerdown', 'mousedown', 'touchstart', 'paste', 'focusin'];
    const nodes = []; let line = 0, n = 0, timer = 0, done = false;
    function toEnd() {
      if (document.activeElement !== pad || !nodes.length) return;
      const t = nodes[nodes.length - 1], sel = getSelection(), r = document.createRange();
      r.setStart(t, t.data.length); r.collapse(true); sel.removeAllRanges(); sel.addRange(r);
    }
    function put(upto, chars) {
      while (nodes.length <= upto) { if (nodes.length) pad.appendChild(document.createElement('br')); nodes.push(pad.appendChild(document.createTextNode(''))); }
      nodes[upto].data = LINES[upto].slice(0, chars);
    }
    function step() {
      if (done) return;
      if (n >= LINES[line].length) {
        if (line === LINES.length - 1) { timer = setTimeout(finish, 650); n++; return; }
        line++; n = 0; put(line, 0);
      } else { n++; put(line, n); }
      toEnd(); count();
      const ch = LINES[line][n - 1], endOfLine = n >= LINES[line].length && line < LINES.length - 1;
      if (endOfLine) { const c = cube(); if (c && c.opening) c.opening(true); }   // the cube twists itself between the sentences
      timer = setTimeout(step, endOfLine ? 1050 : 20 + Math.random() * 28 + (ch === ' ' ? 26 : 0) + (ch === '.' ? 90 : 0));
    }
    function finish(e) {
      if (done || (e && e.type === 'focusin' && e.target === pad)) return;
      done = true; clearTimeout(timer);
      { const c = cube(); if (c && c.opening) c.opening(false); }
      EVENTS.forEach((k) => window.removeEventListener(k, finish, true));
      for (let i = 0; i < LINES.length; i++) put(i, LINES[i].length);
      if (!e || (e.type !== 'pointerdown' && e.type !== 'mousedown' && e.type !== 'touchstart')) toEnd();
      count();
    }
    EVENTS.forEach((k) => window.addEventListener(k, finish, true));
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) finish(); else timer = setTimeout(step, 700);
    return { finish: () => finish() };
  })();
  count();
  const nums = []; for (let i = 0; i < 5; i++) { const n = el('i', null, i + 1); n.style.top = i * 120 + 66 + 'px'; $('wr-nums').appendChild(n); nums.push(n); }
  pad.addEventListener('scroll', () => { const b = Math.round(pad.scrollTop / 120); nums.forEach((n, i) => { n.textContent = b + i + 1; }); });
  pad.addEventListener('keyup', (e) => { if (/^(Arrow|Home|End|Page)/.test(e.key)) caret(); });

  // ---------------------------------------------------------------- Draw
  const svg = $('dr-svg'), tools = $('dr-tools'), NS = 'http://www.w3.org/2000/svg';
  const INKS = ['#ece8df', '#ffe14d', '#7fe0c8', '#121116'], INKX = [24, 120, 264, 360];
  let ink = INKS[0];
  function stroke(color, pts) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('stroke', color); svg.appendChild(p);
    const o = { p, d: '' };
    for (const q of pts) extend(o, q[0], q[1]);
    return o;
  }
  function extend(o, x, y) {
    x = Math.max(8, Math.min(712, x)); y = Math.max(8, Math.min(592, y));
    o.d += (o.d ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    o.p.setAttribute('d', o.d.indexOf('L') < 0 ? o.d + 'l.01 0' : o.d);
    o.x = x; o.y = y;
  }
  function doodle() {
    const P = Math.PI, a = [], b = [], c = [], d = [], e = [], f = [];
    for (let i = 0; i <= 170; i++) { const t = i / 170, r = 16 + 168 * t, g = t * P * 6.5 - 1.2; a.push([356 + r * Math.cos(g), 262 + r * Math.sin(g)]); }
    for (let i = 0; i <= 120; i++) { const g = i / 120 * P * 2, r = 58 + 26 * Math.cos(g * 5); b.push([606 + r * Math.cos(g - 0.3), 118 + r * Math.sin(g - 0.3)]); }
    for (let i = 0; i <= 110; i++) { const t = i / 110, g = t * P * 6; c.push([44 + 140 * t + 26 * Math.sin(g), 112 - 40 * Math.cos(g) + 14 * t]); }
    for (let i = 0; i <= 6; i++) d.push([52 + (i % 2) * 116, 286 + i * 27]);
    for (let i = 0; i <= 60; i++) { const g = i / 60 * P * 2; e.push([616 + 50 * Math.pow(Math.sin(g), 3), 352 - 3.3 * (13 * Math.cos(g) - 5 * Math.cos(2 * g) - 2 * Math.cos(3 * g) - Math.cos(4 * g))]); }
    for (let i = 0; i <= 100; i++) { const t = i / 100; f.push([44 + 632 * t, 540 + 26 * Math.sin(t * P * 9)]); }
    stroke('#7fe0c8', c); stroke('#121116', d); stroke('#ece8df', a); stroke('#ffe14d', b); stroke('#121116', e); stroke('#ece8df', f);
  }
  doodle();
  INKS.forEach((c, i) => {
    const b = el('button', 'ink'); b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('aria-pressed', i === 0); b.setAttribute('aria-label', 'Ink ' + (i + 1));
    b.appendChild(el('i')); b.style.left = INKX[i] + 'px';
    b.addEventListener('click', () => { ink = c; tools.querySelectorAll('.ink').forEach((x) => x.setAttribute('aria-pressed', x === b)); });
    tools.appendChild(b);
  });
  const clr = el('button', null, 'Clear'); clr.id = 'dr-clear'; clr.type = 'button';
  clr.addEventListener('click', () => { svg.textContent = ''; });
  tools.appendChild(clr);
  let pen = null;
  const local = (e) => { const c = cube(); return c ? c.toLocal(5, e.clientX, e.clientY) : [e.offsetX, e.offsetY]; };
  svg.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const [x, y] = local(e);
    pen = stroke(ink, [[x, y]]);
    try { svg.setPointerCapture(e.pointerId); } catch (_) {}
    e.preventDefault();
  });
  svg.addEventListener('pointermove', (e) => {
    if (!pen) return;
    const [x, y] = local(e);
    if (Math.hypot(x - pen.x, y - pen.y) > 3) extend(pen, x, y);
  });
  let inked = 0;
  const lift = () => { if (pen && pen.d.length > 60) { ++inked; if (inked >= 3) quest('draw'); if (inked >= 10) quest('draw10'); } pen = null; };
  svg.addEventListener('pointerup', lift); svg.addEventListener('pointercancel', lift); svg.addEventListener('lostpointercapture', lift);

  // ---------------------------------------------------------------- Clock
  const dial = $('ck-dial');
  for (let i = 0; i < 60; i++) {
    const b = el('b', i % 5 ? 'm' : i % 15 ? null : 'q'); b.style.transform = 'rotate(' + i * 6 + 'deg)'; dial.appendChild(b);
    if (i % 15 === 0) { const u = el('u', null, i ? i / 5 : 12), g = i * Math.PI / 30; u.style.left = 324 + 232 * Math.sin(g) + 'px'; u.style.top = 324 - 232 * Math.cos(g) + 'px'; dial.appendChild(u); }
  }
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const two = (n) => (n < 10 ? '0' : '') + n;
  const say = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
  function tick() {
    const d = new Date(), h = d.getHours(), m = d.getMinutes(), s = d.getSeconds(), z = -d.getTimezoneOffset(), za = Math.abs(z);
    $('ck-h').style.transform = 'rotate(' + ((h % 12) + m / 60) * 30 + 'deg)';
    $('ck-m').style.transform = 'rotate(' + (m + s / 60) * 6 + 'deg)';
    $('ck-s').style.transform = 'rotate(' + s * 6 + 'deg)';
    say('ck-time', two(h) + ':' + two(m)); $('ck-time').dateTime = d.toISOString();
    say('ck-day', DAYS[d.getDay()]); say('ck-date', d.getDate() + ' ' + MONTHS[d.getMonth()]);
    say('ck-zone', 'UTC' + (z ? (z < 0 ? '\u2212' : '+') + ((za / 60) | 0) + (za % 60 ? ':' + two(za % 60) : '') : ''));
    say('ck-sec', ':' + two(s));
    setTimeout(tick, 1000 - d.getMilliseconds() + 4);
  }
  tick();

  // ---------------------------------------------------------------- Beat
  const beat = () => { const s = snd(); return s && s.beat ? s.beat : null; };
  const grid = $('bt-grid'), play = $('bt-play'), bpm = $('bt-bpm'), num = $('bt-num');
  const ROWC = ['#ff5d8f', '#ffe14d', '#7fe0c8', '#8d78ff', '#ffffff'];
  const DEF = ['100000100100', '000010000010', '101010101011', '100100000100', '001000010000'];
  const pads = [], leds = [], pulse = [...document.querySelectorAll('#bt-pulse i')];
  const ROWY = [259, 331, 403, 499, 571], COLX = (s) => 240 * (s >> 2) + 19 + (s & 3) * 52.33;
  for (let s = 0; s < 12; s++) { const i = el('i', s % 4 ? null : 'beat'); i.style.left = COLX(s) + 14 + 'px'; $('bt-leds').appendChild(i); leds.push(i); }
  const fill = () => { bpm.style.setProperty('--p', ((27 + 378 * (bpm.value - 60) / 100) / 432 * 100).toFixed(2) + '%'); };
  fill(); { const B = beat(); if (B) B.setBpm(+bpm.value); }
  for (let v = 0; v < 5; v++) for (let s = 0; s < 12; s++) {
    const b = el('button', 'pad' + (s % 4 === 0 ? ' beat' : '')); b.type = 'button'; b.style.setProperty('--c', ROWC[v]);
    const B = beat(), on = B && B.pattern && B.pattern[v] ? !!B.pattern[v][s] : DEF[v][s] === '1';
    b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', (B && B.voices ? B.voices[v] : 'voice ' + (v + 1)) + ' step ' + (s + 1));
    b.addEventListener('click', () => {
      const s2 = snd(), B2 = beat(); if (s2) s2.unlock();
      const now = B2 ? !!B2.toggle(v, s) : b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', now);
    });
    b.style.left = COLX(s) + 'px'; b.style.top = ROWY[v] + 'px';
    grid.appendChild(b); pads.push(b);
  }
  // The pattern is read from the Beat tiles in the order they sit on the cube right now, so a twist
  // that moves one of them rearranges the groove (a tile turned upside down plays its four steps backwards).
  let order = null;
  function reorder() {
    const c = cube(); order = null;
    if (!c || !c.slot) return;
    order = [1, 2].map((tr) => [0, 1, 2].map((col) => Object.assign({ col }, c.slot(0, tr, col))).sort((a, b) => a.index - b.index));
  }
  const remap = (v, s) => { if (!order) return s; const t = order[v < 3 ? 0 : 1][s >> 2], i = s & 3; return t.col * 4 + (t.turn === 2 ? 3 - i : i); };
  window.addEventListener('cubechange', reorder);
  let at = -1;
  function head(step) {
    if (at >= 0) { for (let v = 0; v < 5; v++) pads[v * 12 + remap(v, at)].classList.remove('at'); leds[at].classList.remove('on'); }
    grid.querySelectorAll('.pad.at').forEach((p) => p.classList.remove('at'));
    at = step;
    if (at >= 0) { for (let v = 0; v < 5; v++) pads[v * 12 + remap(v, at)].classList.add('at'); leds[at].classList.add('on'); }
    pulse.forEach((p, i) => p.classList.toggle('on', at >= 0 && (at >> 2) === i));
  }
  play.addEventListener('click', () => {
    const s = snd(), B = beat(); if (!B) return; s.unlock();
    B.onstep = head; B.remap = remap; reorder(); B.setBpm(+bpm.value);
    if (B.playing) B.stop(); else { B.play(); quest('beat'); }
    play.setAttribute('aria-pressed', !!B.playing); play.setAttribute('aria-label', B.playing ? 'Stop' : 'Play');
    if (!B.playing) head(-1);
  });
  bpm.addEventListener('input', () => { fill(); num.textContent = bpm.value; const B = beat(); if (B) B.setBpm(+bpm.value); });

  // ---------------------------------------------------------------- Mines
  const field = $('mn-grid'), N = 6, MINES = 5, cells = [];
  let mine, open, flag, live, fresh, left;
  function reset() {
    mine = new Uint8Array(N * N); open = new Uint8Array(N * N); flag = new Uint8Array(N * N); live = true; fresh = true; left = N * N - MINES;
    cells.forEach((c) => { c.className = 'cell'; c.firstChild.textContent = ''; });
  }
  const near = (i) => { const r = (i / N) | 0, c = i % N, out = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const y = r + a, x = c + b; if ((a || b) && y >= 0 && y < N && x >= 0 && x < N) out.push(y * N + x); } return out; };
  function seed(safe) {
    const ban = new Set(near(safe)); ban.add(safe);
    let n = 0; while (n < MINES) { const i = (Math.random() * N * N) | 0; if (!mine[i] && !ban.has(i)) { mine[i] = 1; n++; } }
  }
  function show(i) {
    let count = 0; const stack = [i];
    while (stack.length) {
      const j = stack.pop(); if (open[j] || flag[j]) continue;
      open[j] = 1; left--; count++;
      const k = near(j).reduce((s, q) => s + mine[q], 0);
      cells[j].className = 'cell open' + (k ? ' n' + k : ''); cells[j].firstChild.textContent = k || '';
      if (!k) stack.push(...near(j));
    }
    return count;
  }
  function press(i) {
    const s = snd();
    if (!live) { reset(); if (s) s.tick(); return; }
    if (open[i] || flag[i]) return;
    if (fresh) { seed(i); fresh = false; }
    if (mine[i]) {
      live = false;
      for (let j = 0; j < N * N; j++) if (mine[j]) cells[j].className = 'cell open mine' + (j === i ? ' hit' : '');
      if (s) s.boom(); return;
    }
    const n = show(i);
    if (left === 0) {
      live = false;
      for (let j = 0; j < N * N; j++) if (mine[j]) cells[j].className = 'cell flag won';
      if (s) s.win(); quest('mines'); try { const w = (+localStorage.getItem('cubed.minewins') || 0) + 1; localStorage.setItem('cubed.minewins', w); if (w >= 3) quest('mines3'); } catch (_) {}
    } else if (s) s.reveal(n);
  }
  for (let i = 0; i < N * N; i++) {
    const b = el('button', 'cell'); b.type = 'button'; b.appendChild(el('span')); b.setAttribute('aria-label', 'Row ' + (((i / N) | 0) + 1) + ', column ' + (i % N + 1));
    b.addEventListener('click', () => press(i));
    b.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (!live || open[i]) return;
      flag[i] ^= 1; b.classList.toggle('flag', !!flag[i]);
      const s = snd(); if (s) s.flag();
    });
    b.style.left = 240 * ((i % N) >> 1) + 19 + ((i % N) & 1) * 108 + 'px'; b.style.top = 240 * (((i / N) | 0) >> 1) + 19 + (((i / N) | 0) & 1) * 108 + 'px';
    field.appendChild(b); cells.push(b);
  }
  reset();
  (function opening() {   // start mid-game: one region already cleared, one mine flagged
    const first = 14; seed(first); fresh = false; show(first);
    for (let j = 0; j < N * N; j++) if (mine[j] && near(j).some((q) => open[q])) { flag[j] = 1; cells[j].classList.add('flag'); break; }
  })();

  // ---------------------------------------------------------------- Slide (the classic 8-puzzle: one key per tile of the face)
  {
    const face = $('f-slide'), board = $('sd-board'), at = (k) => [240 * (k % 3) + 19, 240 * ((k / 3) | 0) + 19];
    const keys = [], pos = [0, 1, 2, 3, 4, 5, 6, 7]; let gap = 8, won = false;
    for (let k = 0; k < 9; k++) { const w = el('div', 'well'), q = at(k); w.style.left = q[0] + 'px'; w.style.top = q[1] + 'px'; board.appendChild(w); }
    const again = el('button', null); again.id = 'sd-again'; again.type = 'button';
    again.innerHTML = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"><path d="M38 20a15 15 0 1 0 1 10M39 8v12H27"/></svg><span>Again</span>';
    const place = () => {
      keys.forEach((b, n) => { const q = at(pos[n]); b.style.left = q[0] + 'px'; b.style.top = q[1] + 'px'; b.classList.toggle('home', pos[n] === n); });
      const q = at(gap); again.style.left = q[0] + 'px'; again.style.top = q[1] + 'px';
    };
    const adj = (a, b) => (Math.abs(a - b) === 3) || (Math.abs(a - b) === 1 && ((a / 3) | 0) === ((b / 3) | 0));
    function slide(n) {   // slides the tapped key toward the gap, pushing any keys in between (same row or column)
      if (won) return false;
      const p = pos[n], sameRow = ((p / 3) | 0) === ((gap / 3) | 0), sameCol = p % 3 === gap % 3;
      if (!sameRow && !sameCol) return false;
      const step = sameRow ? (p < gap ? -1 : 1) : (p < gap ? -3 : 3);
      while (gap !== p) { const from = gap + step, m = pos.indexOf(from); pos[m] = gap; gap = from; }
      return true;
    }
    function shuffle() {
      let last = -1;
      for (let i = 0; i < 80 || pos.every((p, n) => p === n); i++) {
        const opts = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((k) => k !== last && adj(k, gap));
        const k = opts[(Math.random() * opts.length) | 0], m = pos.indexOf(k); pos[m] = gap; last = gap; gap = k;
      }
    }
    for (let n = 0; n < 8; n++) {
      const b = el('button', 'sl8'); b.type = 'button'; b.setAttribute('aria-label', 'Tile ' + (n + 1));
      b.appendChild(document.createTextNode(n + 1)); b.appendChild(el('i'));
      b.addEventListener('click', () => {
        const s = snd();
        if (!slide(n)) { if (s && s.buzz) s.buzz(); return; }
        if (s && s.pop) s.pop(); place();
        if (pos.every((p, m) => p === m)) { won = true; face.classList.add('won'); if (s && s.fanfare) s.fanfare(); quest('slide'); try { const w = (+localStorage.getItem('cubed.slidewins') || 0) + 1; localStorage.setItem('cubed.slidewins', w); if (w >= 3) quest('slide3'); } catch (_) {} }
      });
      keys.push(b); board.appendChild(b);
    }
    board.appendChild(again);
    again.addEventListener('click', () => { won = false; face.classList.remove('won'); shuffle(); place(); const s = snd(); if (s && s.whoosh) s.whoosh(); });
    shuffle(); place();
  }

  document.getElementById('stage').addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.ink,#dr-clear'); const s = snd();
    if (b && s) s.tick();
  });

})();
