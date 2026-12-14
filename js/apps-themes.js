// The themed cubes' apps. Like the originals, each one is plain DOM inside a 720px section.
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const S = () => window.CubeSound || null;
  const snd = (name, arg) => { const s = S(); if (s && s[name]) s[name](arg); };
  const quest = (id) => window.dispatchEvent(new CustomEvent('cubequest', { detail: id }));
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, label) => { const b = el('button', cls); b.type = 'button'; if (label) b.setAttribute('aria-label', label); return b; };
  const T = (c) => 240 * c + 19;                                   // tile inner edge
  const G6 = (i) => 240 * (i >> 1) + 19 + (i & 1) * 108;            // 6x6 grid, two cells per tile
  const at = (e, x, y) => { e.style.left = x + 'px'; e.style.top = y + 'px'; return e; };
  const pick = (a) => a[(Math.random() * a.length) | 0];
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('cubed.' + k)); localStorage.setItem('cubed.' + k, JSON.stringify(v)); } catch (_) { return null; } };
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const RING = [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0], [1, 0]];   // the eight tiles around the centre

  // ============================================================ ARCADE
  // ---- Whack-a-Blob
  (function () {
    const holes = [], moles = [];
    RING.forEach(([r, c], i) => {
      const h = at(el('div', 'hole'), T(c), T(r)), pit = el('div', 'pit'), mw = el('div', 'mw'), m = btn('mole', 'Blob ' + (i + 1));
      m.appendChild(el('i')); m.appendChild(el('u')); mw.appendChild(m); h.appendChild(pit); h.appendChild(mw); $('wh-holes').appendChild(h);
      m.addEventListener('click', () => { if (m.classList.contains('peek')) { snd('note', 79); m.classList.remove('peek'); setTimeout(() => { if (!run) m.classList.add('peek'); }, 900); return; } if (!m.classList.contains('up') || m.classList.contains('hit')) return; m.classList.add('hit'); score++; $('wh-score').textContent = score; snd('pop'); clearTimeout(m._t); m._t = setTimeout(() => m.classList.remove('up', 'hit'), 220); });
      holes.push(h); moles.push(m);
    });
    let score = 0, left = 0, run = false, timer = 0, spawner = 0, best = store('whack') || 0;
    const info = $('wh-info'), go = $('wh-go');
    info.textContent = best ? 'Best ' + best : '30 sec';
    const peek = (on) => moles.forEach((m, i) => m.classList.toggle('peek', on && (i === 1 || i === 4 || i === 6)));
    peek(true);
    function spawn() {
      if (!run) return;
      const free = moles.filter((m) => !m.classList.contains('up'));
      if (free.length) { const m = pick(free); m.classList.remove('hit'); m.classList.add('up'); clearTimeout(m._t); m._t = setTimeout(() => m.classList.remove('up'), 650 + Math.random() * 450 - Math.min(250, score * 8)); }
      spawner = setTimeout(spawn, 420 + Math.random() * 380);
    }
    function tick() {
      left--; info.textContent = left + ' sec';
      if (left <= 3 && left > 0) snd('beep', 76);
      if (left <= 0) {
        run = false; clearInterval(timer); clearTimeout(spawner); moles.forEach((m) => m.classList.remove('up'));
        if (score > best) { best = score; store('whack', best); }
        info.textContent = 'Best ' + best; go.textContent = 'Again'; go.hidden = false; peek(true); snd(score >= 15 ? 'win' : 'beep');
        if (score >= 15) quest('whack'); if (score >= 25) quest('whack25');
      }
    }
    go.addEventListener('click', () => {
      peek(false); score = 0; left = 30; run = true; $('wh-score').textContent = 0; info.textContent = '30 sec'; go.hidden = true;
      clearInterval(timer); timer = setInterval(tick, 1000); spawn(); snd('coin');
    });
  })();

  // ---- Echo (a nine-note memory game)
  (function () {
    const COLORS = ['#ff5d8f', '#4de8ff', '#ffe14d', '#7fe0c8', '#ff8a3d', '#8d78ff', '#ff6b5b', '#a6e36b'], NOTES = [60, 62, 64, 67, 69, 72, 74, 76];
    const pads = [];
    RING.forEach(([r, c], i) => {
      const p = at(btn('epad', 'Pad ' + (i + 1)), T(c) + 6, T(r) + 6); p.style.setProperty('--c', COLORS[i]);
      p.addEventListener('click', () => press(i)); $('ec-pads').appendChild(p); pads.push(p);
    });
    let seq = [], pos = 0, mode = 'idle', timers = [], best = store('echo') || 0;
    const lv = $('ec-lv'), say = $('ec-say'), go = $('ec-go');
    if (best) say.textContent = 'Best ' + best;
    function flash(i, ms) { pads[i].classList.add('lit'); snd('chime', NOTES[i]); timers.push(setTimeout(() => pads[i].classList.remove('lit'), ms || 300)); }
    function show() {
      mode = 'show'; say.textContent = 'Watch'; lv.textContent = seq.length;
      const gap = Math.max(320, 560 - seq.length * 25);
      seq.forEach((i, k) => timers.push(setTimeout(() => flash(i, gap * 0.6), 500 + k * gap)));
      timers.push(setTimeout(() => { mode = 'play'; pos = 0; say.textContent = 'Your turn'; }, 500 + seq.length * gap));
    }
    function press(i) {
      if (mode !== 'play') { if (mode === 'idle') flash(i, 200); return; }
      flash(i, 220);
      if (seq[pos] !== i) {
        mode = 'idle'; snd('buzz'); const reached = seq.length - 1;
        if (reached > best) { best = reached; store('echo', best); }
        say.textContent = 'Oops! Best ' + best; lv.textContent = reached; go.textContent = 'Again'; go.hidden = false; return;
      }
      if (++pos === seq.length) {
        mode = 'wait'; if (seq.length >= 6) quest('echo'); if (seq.length >= 10) quest('echo10');
        timers.push(setTimeout(() => { seq.push((Math.random() * 8) | 0); show(); }, 650));
      }
    }
    go.addEventListener('click', () => { timers.forEach(clearTimeout); timers = []; seq = [(Math.random() * 8) | 0]; go.hidden = true; show(); });
  })();

  // ---- Tic-Tac-Toe against a beatable computer
  (function () {
    const X = '<svg viewBox="0 0 100 100"><path d="M18 18L82 82M82 18L18 82" stroke="#15131a" stroke-width="15" stroke-linecap="round"/></svg>';
    const O = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" stroke="#e0336c" stroke-width="15" fill="none"/></svg>';
    const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    const cells = []; let b, over, busy, score = store('tic') || { w: 0, l: 0, d: 0 };
    for (let i = 0; i < 9; i++) { const c = at(btn('ttt', 'Square ' + (i + 1)), T(i % 3), T((i / 3) | 0)); c.addEventListener('click', () => play(i)); $('tt-grid').appendChild(c); cells.push(c); }
    function winner(bd) { for (const L of LINES) if (bd[L[0]] && bd[L[0]] === bd[L[1]] && bd[L[1]] === bd[L[2]]) return L; return null; }
    function reset() { b = Array(9).fill(''); over = false; busy = false; cells.forEach((c) => { c.className = 'ttt'; c.innerHTML = ''; }); cells[4].innerHTML = '<span><b>You’re X</b>Tap any<br>square</span>'; }
    function put(i, who) { b[i] = who; cells[i].innerHTML = who === 'x' ? X : O; snd('note', who === 'x' ? 72 : 67); }
    function finish(L, who) {
      over = true;
      if (L) L.forEach((i) => cells[i].classList.add('win'));
      if (who === 'x') { score.w++; snd('win'); quest('tic'); } else if (who === 'o') { score.l++; snd('boom'); } else { score.d++; snd('tick'); }
      store('tic', score);
      const head = who === 'x' ? 'You win!' : who === 'o' ? 'CPU wins' : 'Draw';
      let k = 0;
      b.forEach((v, i) => { if (!v) { cells[i].innerHTML = k++ ? '<span>Tap to<br>play again</span>' : '<span><b>' + head + '</b>' + score.w + '&ndash;' + score.l + '&ndash;' + score.d + '</span>'; } });
      if (!k) { const i = L ? [0, 1, 2, 3, 4, 5, 6, 7, 8].find((j) => L.indexOf(j) < 0) : 4; cells[i].innerHTML = '<span><b>' + head + '</b>Tap to replay</span>'; cells[i].classList.remove('win'); }
    }
    function cpu() {
      const free = b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
      const test = (who) => free.find((i) => { const t = b.slice(); t[i] = who; return winner(t); });
      let m = test('o'); if (m === undefined) m = test('x');
      if (m === undefined) m = !b[4] && Math.random() < 0.7 ? 4 : (Math.random() < 0.6 ? free.filter((i) => i % 2 === 0)[0] : undefined);
      if (m === undefined || b[m]) m = pick(free);
      put(m, 'o'); const L = winner(b); if (L) return finish(L, 'o'); if (b.every(Boolean)) finish(null, '');
    }
    function play(i) {
      if (over) { reset(); return; }
      if (busy || b[i]) return;
      if (b.every((v) => !v)) cells[4].innerHTML = '';
      put(i, 'x'); const L = winner(b); if (L) return finish(L, 'x'); if (b.every(Boolean)) return finish(null, '');
      busy = true; setTimeout(() => { busy = false; cpu(); }, 380);
    }
    reset();
  })();

  // ---- Lucky Slots
  (function () {
    const SYM = [['7', '#e0336c'], ['★', '#ffb000'], ['♥', '#ff3d5e'], ['♦', '#2ec8e0'], ['♣', '#36c25a'], ['●', '#7a4dff']];
    const reels = [0, 1, 2].map((c) => { const r = at(el('div', 'reel'), T(c) + 6, 265); for (let k = 0; k < 3; k++) r.appendChild(el('span')); $('sl-reels').appendChild(r); return r; });
    let coins = store('coins'); if (coins == null) coins = 25;
    let bet = 1, spinning = false; const vals = [0, 1, 2];
    const coinsEl = $('sl-coins').firstChild, lastEl = $('sl-last').firstChild, spin = $('sl-spin');
    const showSym = (r, i) => { [i + 5, i, i + 1].forEach((k, n) => { const sp = reels[r].children[n], q = SYM[k % 6]; sp.textContent = q[0]; sp.style.color = q[1]; }); vals[r] = i; };
    [0, 1, 2].forEach((r) => showSym(r, (r + 1) % 6));
    function paint() { coinsEl.textContent = coins; spin.textContent = coins < bet ? (coins ? 'Bet less' : 'Refill') : 'Spin'; store('coins', coins); }
    $('sl-bet').addEventListener('click', () => { if (spinning) return; bet = bet % 3 + 1; $('sl-bet').textContent = 'Bet ' + bet; paint(); });
    spin.addEventListener('click', () => {
      if (spinning) return;
      if (coins === 0) { coins = 25; paint(); snd('coin'); return; }
      if (coins < bet) { bet = 1; $('sl-bet').textContent = 'Bet 1'; paint(); return; }
      coins -= bet; paint(); spinning = true; reels.forEach((r) => r.classList.remove('win'));
      const iv = setInterval(() => [0, 1, 2].forEach((r) => { if (!reels[r]._stop) showSym(r, (Math.random() * 6) | 0); }), 70);
      const out = [0, 1, 2].map(() => (Math.random() < 0.22 ? -1 : (Math.random() * 6) | 0));
      if (out[0] < 0) out[0] = (Math.random() * 6) | 0;
      for (let r = 1; r < 3; r++) if (out[r] < 0) out[r] = out[0];    // a little luck: reels like to match the first
      reels.forEach((r) => { r._stop = false; r.classList.add('spin'); });
      [0, 1, 2].forEach((r) => setTimeout(() => {
        reels[r]._stop = true; reels[r].classList.remove('spin'); showSym(r, out[r]); snd('snap');
        if (r === 2) {
          clearInterval(iv); spinning = false;
          let win = 0;
          if (out[0] === out[1] && out[1] === out[2]) { win = bet * (out[0] === 0 ? 30 : 10); reels.forEach((x) => x.classList.add('win')); snd('fanfare'); quest('slots'); }
          else if (out[0] === out[1] || out[1] === out[2] || out[0] === out[2]) { win = bet * 2; snd('coin'); }
          coins += win; lastEl.textContent = win || '–'; paint();
        }
      }, 650 + r * 320));
    });
    paint();
  })();

  // ---- Reflex
  (function () {
    const b = $('rx-btn'); let state = 'idle', t0 = 0, timer = 0, times = [], best = store('reflex') || 0;
    if (best) $('rx-best').textContent = best;
    const set = (cls, html) => { b.className = cls; b.innerHTML = html; };
    let pressAt = 0;   // the reaction is timed from the press; the result is taken on release, which a twist cancels
    b.addEventListener('pointerdown', () => { pressAt = performance.now(); });
    b.addEventListener('click', () => {
      if (state === 'wait') { clearTimeout(timer); state = 'idle'; set('', 'Too soon!<small>Tap to try again</small>'); snd('buzz'); return; }
      if (state === 'go') {
        const ms = Math.max(1, Math.round((pressAt > t0 ? pressAt : performance.now()) - t0)); state = 'idle';
        times.push(ms); if (times.length > 5) times.shift();
        if (!best || ms < best) { best = ms; store('reflex', best); $('rx-best').textContent = best; }
        $('rx-last').textContent = ms; $('rx-avg').textContent = Math.round(times.reduce((a, c) => a + c, 0) / times.length);
        set('', ms + ' ms<small>' + (ms < 250 ? 'Lightning fast!' : ms < 350 ? 'Great reflexes' : 'Tap to go again') + '</small>');
        snd(ms < 350 ? 'win' : 'tick'); if (ms < 350) quest('reflex'); return;
      }
      state = 'wait'; set('wait', 'Wait for it…'); snd('tick');
      timer = setTimeout(() => { state = 'go'; set('go', 'Tap!'); t0 = performance.now(); snd('beep', 88); }, 1200 + Math.random() * 2600);
    });
  })();

  // ---- Stacker
  (function () {
    const N = 6, cells = [], COLORS = ['#ffe14d', '#7fe0c8', '#4de8ff', '#b9a9ff', '#ffb48a', '#fbf6ec'];
    for (let i = 0; i < 36; i++) { const c = at(el('i', 'sc' + (i < 6 ? ' goal' : '')), G6(i % 6), G6((i / 6) | 0)); $('stk-cells').appendChild(c); cells.push(c); }
    let row, pos, dir, width, run = false, timer = 0, locked;
    const msg = $('stk-msg');
    function paint() {
      cells.forEach((c, i) => { const r = (i / 6) | 0, x = i % 6; const on = locked[r] ? locked[r].has(x) : r === row && x >= pos && x < pos + width; c.classList.toggle('on', on); c.style.setProperty('--c', COLORS[r]); });
    }
    function move() { pos += dir; if (pos + width > N) { pos = N - width; dir = -1; pos--; } if (pos < 0) { pos = 0; dir = 1; pos++; } if (width >= N) pos = 0; paint(); }
    function start() { row = 5; pos = 0; dir = 1; width = 3; locked = {}; run = true; msg.hidden = true; clearInterval(timer); timer = setInterval(move, 190); paint(); snd('coin'); }
    function end(won) {
      run = false; clearInterval(timer); msg.hidden = false;
      msg.firstChild.textContent = won ? 'You win!' : 'Game over'; msg.lastChild.textContent = won ? 'Tap to play again' : 'Reached row ' + (6 - row) + '. Tap to retry';
      snd(won ? 'fanfare' : 'boom'); if (won) quest('stack');
    }
    $('stk-btn').addEventListener('click', () => {
      const C = window.Cube; if (C && C.busy && C.busy()) return;   // the release of a twist is never a drop
      if (!run) { start(); return; }
      const mine = new Set(); for (let x = pos; x < pos + width; x++) mine.add(x);
      const below = locked[row + 1]; const keep = new Set([...mine].filter((x) => !below || below.has(x)));
      if (!keep.size) { locked[row] = mine; paint(); end(false); return; }
      locked[row] = keep; width = keep.size; pos = Math.min(...keep); snd('note', 60 + (5 - row) * 3);
      if (row === 0) { paint(); end(true); return; }
      row--; clearInterval(timer); timer = setInterval(move, Math.max(85, 190 - (5 - row) * 24)); paint();
    });
    locked = {}; row = -1; width = 0; paint();
  })();

  // ============================================================ GARDEN
  // ---- Garden
  (function () {
    const PETALS = ['#ff8fab', '#ffd35c', '#c9a2ff', '#ff7a59', '#7fc8ff', '#ffffff'];
    const plots = [];
    let picked = store('flowers') || 0; $('gd-n').textContent = picked;
    function art(p) {
      const s = p.stage, col = p.color;
      let g = '<ellipse cx="101" cy="160" rx="70" ry="22" fill="#7a5236"/><ellipse cx="101" cy="154" rx="60" ry="14" fill="#8e6343"/>';
      if (s >= 1) g += '<ellipse cx="101" cy="150" rx="9" ry="6" fill="#4a3020"/>';
      if (s >= 2) g += '<path d="M101 150V' + (s >= 3 ? 80 : 118) + '" stroke="#4f9a45" stroke-width="7" stroke-linecap="round"/><path d="M101 132c-18-2-28-12-30-24 14 0 26 8 30 24zM101 124c16-4 26-14 28-26-14 0-24 10-28 26z" fill="#6cbf5e"/>';
      if (s === 3) g += '<ellipse cx="101" cy="72" rx="13" ry="18" fill="' + col + '"/><path d="M90 80c4 6 18 6 22 0" fill="#4f9a45"/>';
      if (s >= 4) { for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g += '<ellipse cx="' + (101 + 24 * Math.cos(a)) + '" cy="' + (70 + 24 * Math.sin(a)) + '" rx="17" ry="17" fill="' + col + '"/>'; } g += '<circle cx="101" cy="70" r="15" fill="#ffcf40"/><circle cx="96" cy="65" r="4" fill="#fff6c9"/>'; }
      return '<svg viewBox="0 0 202 202">' + g + '</svg>';
    }
    function draw(p) {
      p.b.innerHTML = art(p) + (p.stage === 0 ? '<em>+</em>' : p.stage >= 4 ? '<em>tap to pick!</em>' : '') + (p.stage > 0 && p.stage < 4 ? '<div class="bar"><i style="width:' + Math.round(p.t / 6 * 100) + '%"></i></div>' : '');
    }
    RING.forEach(([r, c], i) => {
      const b = at(btn('plot', 'Plot ' + (i + 1)), T(c), T(r)), p = { b, stage: 0, t: 0, color: pick(PETALS) };
      b.addEventListener('click', () => {
        if (p.stage === 0) { p.stage = 1; p.t = 0; p.color = pick(PETALS); snd('note', 64); }
        else if (p.stage >= 4) { p.stage = 0; picked++; store('flowers', picked); $('gd-n').textContent = picked; snd('reveal', 6); if (picked >= 5) quest('garden'); if (picked >= 25) quest('garden25'); }
        else { p.t += 2; snd('pop'); if (p.t >= 6) { p.t = 0; p.stage++; snd('chime', 72 + p.stage * 2); } }
        draw(p);
      });
      $('gd-plots').appendChild(b); plots.push(p); draw(p);
    });
    setInterval(() => plots.forEach((p) => { if (p.stage > 0 && p.stage < 4) { if (++p.t >= 6) { p.t = 0; p.stage++; } draw(p); } }), 1500);
  })();

  // ---- Mochi the pet
  (function () {
    const st = { food: 6, fun: 5, nrg: 7 }; let sleeping = false, blink = false, mood = '';
    const face = $('pt-face'), mochi = $('pt-mochi');
    const clamp = (v) => Math.max(0, Math.min(10, v));
    function render() {
      ['food', 'fun', 'nrg'].forEach((k) => { $('pt-' + k).style.width = st[k] * 10 + '%'; });
      const low = Math.min(st.food, st.fun, st.nrg), happy = low >= 9;
      mood = sleeping ? 'Zzz…' : st.food < 3 ? 'So hungry…' : st.nrg < 3 ? 'Sleepy…' : st.fun < 3 ? 'Bored…' : happy ? 'Super happy!' : low >= 6 ? 'Feeling good' : 'Hello!';
      $('pt-mood').textContent = mood;
      const eyes = sleeping || blink ? '<path d="M100 130q20 14 40 0M200 130q20 14 40 0" stroke="#3b2a22" stroke-width="8" fill="none" stroke-linecap="round"/>'
        : '<ellipse cx="120" cy="128" rx="15" ry="20" fill="#3b2a22"/><ellipse cx="220" cy="128" rx="15" ry="20" fill="#3b2a22"/><circle cx="126" cy="120" r="6" fill="#fff"/><circle cx="226" cy="120" r="6" fill="#fff"/>';
      const mouth = sleeping ? '<ellipse cx="170" cy="180" rx="10" ry="8" fill="#a4473b"/>' : low < 3 ? '<path d="M145 190q25-22 50 0" stroke="#a4473b" stroke-width="8" fill="none" stroke-linecap="round"/>'
        : happy ? '<path d="M140 168q30 44 60 0z" fill="#a4473b"/><path d="M155 182q15 10 30 0" fill="#ff8fab"/>' : '<path d="M145 172q25 22 50 0" stroke="#a4473b" stroke-width="8" fill="none" stroke-linecap="round"/>';
      face.innerHTML = eyes + '<ellipse cx="88" cy="170" rx="24" ry="14" fill="#ff9e9e" opacity=".55"/><ellipse cx="252" cy="170" rx="24" ry="14" fill="#ff9e9e" opacity=".55"/>' + mouth + (sleeping ? '<text x="260" y="70" font-size="44" font-weight="700" fill="#7aa7ff" font-family="sans-serif">z</text><text x="292" y="38" font-size="30" font-weight="700" fill="#7aa7ff" font-family="sans-serif">z</text>' : '');
      if (happy && !sleeping) quest('pet');
    }
    function fx(text, color) { const h = el('div', 'ph', text); h.style.color = color || '#ff5d8f'; at(h, 300 + Math.random() * 120, 200 + Math.random() * 60); $('pt-fx').appendChild(h); setTimeout(() => h.remove(), 1150); }
    function bounce(cls) { mochi.classList.remove('jump', 'squish'); void mochi.offsetWidth; mochi.classList.add(cls); setTimeout(() => mochi.classList.remove(cls), 280); }
    mochi.addEventListener('click', () => { if (sleeping) return; st.fun = clamp(st.fun + 1); bounce('squish'); fx('♥'); snd('note', 76); render(); });
    $('pt-feed').addEventListener('click', () => { if (sleeping) return; st.food = clamp(st.food + 3); bounce('squish'); fx('yum!', '#e0533c'); snd('pop'); render(); });
    $('pt-play').addEventListener('click', () => { if (sleeping) return; if (st.nrg < 1) { fx('tired…', '#7aa7ff'); return; } st.fun = clamp(st.fun + 3); st.nrg = clamp(st.nrg - 1); bounce('jump'); fx('wheee!', '#ff8a65'); snd('note', 79); render(); });
    $('pt-nap').addEventListener('click', () => { if (sleeping) return; sleeping = true; snd('chime', 60); render(); setTimeout(() => { sleeping = false; st.nrg = 10; snd('chime', 72); render(); }, 4000); });
    setInterval(() => { if (!sleeping && !$('f-pet').hidden) { st.food = clamp(st.food - 1); if (Math.random() < 0.6) st.fun = clamp(st.fun - 1); if (Math.random() < 0.4) st.nrg = clamp(st.nrg - 1); render(); } }, 9000);
    setInterval(() => { if (sleeping) return; blink = true; render(); setTimeout(() => { blink = false; render(); }, 160); }, 4200);
    render();
  })();

  // ---- Bubble wrap
  (function () {
    const bubs = []; let left = 36;
    for (let i = 0; i < 36; i++) {
      const b = at(btn('bub', 'Bubble ' + (i + 1)), G6(i % 6), G6((i / 6) | 0));
      b.addEventListener('click', () => {
        if (b.classList.contains('popped')) return;
        b.classList.add('popped'); snd('pop');
        if (--left === 0) { quest('bubble'); snd('fanfare'); setTimeout(() => { bubs.forEach((x) => x.classList.remove('popped')); left = 36; }, 900); }
      });
      $('bb-grid').appendChild(b); bubs.push(b);
    }
  })();

  // ---- Kalimba: free play, or follow the glowing tine through a song
  (function () {
    const X = [60, 120, 180, 300, 360, 420, 540, 600, 660];
    const NOTE = [76, 72, 67, 62, 60, 64, 69, 74, 79], NAME = ['E', 'C', 'G', 'D', 'C', 'E', 'A', 'D', 'G'];
    const SONGS = [['Mary’s Lamb', [64, 62, 60, 62, 64, 64, 64, 62, 62, 62, 64, 67, 67, 64, 62, 60, 62, 64, 64, 64, 64, 62, 62, 64, 62, 60]],
      ['Hot Cross Buns', [64, 62, 60, 64, 62, 60, 60, 60, 60, 60, 62, 62, 62, 62, 64, 62, 60]],
      ['Amazing Grace', [67, 72, 76, 72, 76, 74, 72, 69, 67]]];
    const tines = []; let song = -1, pos = 0;
    const count = $('kl-count');
    function guide() {
      tines.forEach((t) => t.classList.remove('next'));
      if (song < 0) { count.textContent = 'Free play'; return; }
      const name = SONGS[song][0], notes = SONGS[song][1];
      count.textContent = name + ' ' + pos + '/' + notes.length;
      tines[NOTE.indexOf(notes[pos])].classList.add('next');
    }
    X.forEach((x, i) => {
      const len = 440 - Math.abs(4 - i) * 38, t = btn('tine', 'Note ' + NAME[i]);
      at(t, x - 22, 40); t.style.height = len + 'px'; t.appendChild(el('b', null, NAME[i]));
      t.addEventListener('pointerdown', () => {
        snd('chime', NOTE[i]); t.classList.remove('ring'); void t.offsetWidth; t.classList.add('ring');
        if (song >= 0 && NOTE[i] === SONGS[song][1][pos]) {
          if (++pos >= SONGS[song][1].length) {
            const done = SONGS[song][0]; song = -1; pos = 0; guide(); count.textContent = done + ' ✓';
            setTimeout(() => snd('fanfare'), 350); quest('kalimba'); return;
          }
          guide();
        }
      });
      $('kl-tines').appendChild(t); tines.push(t);
    });
    $('kl-song').addEventListener('click', () => { song = song + 1 >= SONGS.length ? -1 : song + 1; pos = 0; guide(); snd('tick'); });
  })();

  // ---- Fortune cookies
  (function () {
    const F = ['A twist in your plans brings a pleasant surprise.', 'You will find what you lost under the third tile.', 'Today, every side of you is the right side.',
      'A small step today becomes a big turn tomorrow.', 'Someone is thinking about you and smiling.', 'Your next idea will be your best one yet.',
      'Good things come to those who scramble.', 'You are one move away from something great.', 'Laughter is the shortest path between two corners.',
      'Water your plants. Then water yourself.', 'The cube does not judge. Neither should you.', 'Adventure is calling. Pick up!',
      'Be the colour you wish to see on the cube.', 'Patience: the flower blooms on its own time.', 'A cozy evening is in your near future.',
      'Your kindness will come back around, like a full rotation.', 'Help is closer than you think. Try the Undo button.', 'Treat yourself to something sweet today.',
      'You will soon solve a puzzle that once seemed impossible.', 'Happiness looks good on you.', 'Trust your gut. It has been right before.', 'A new friend is about to say hello.'];
    const cookie = $('ft-cookie'), slip = $('ft-slip'); let n = store('fortunes') || 0, open = false, last = -1;
    $('ft-n').textContent = n;
    cookie.addEventListener('click', () => {
      if (open) { open = false; cookie.classList.remove('open'); slip.classList.remove('show'); $('ft-hint').hidden = false; $('ft-lucky').textContent = ''; snd('tick'); return; }
      let i; do { i = (Math.random() * F.length) | 0; } while (i === last); last = i;
      open = true; cookie.classList.add('open'); slip.textContent = F[i]; slip.classList.add('show'); $('ft-hint').hidden = true;
      const nums = []; while (nums.length < 4) { const k = 1 + ((Math.random() * 54) | 0); if (nums.indexOf(k) < 0) nums.push(k); }
      $('ft-lucky').textContent = 'Lucky: ' + nums.sort((a, b) => a - b).join(' · ');
      n++; store('fortunes', n); $('ft-n').textContent = n; window.dispatchEvent(new CustomEvent('cubestat', { detail: 'fortune' })); snd('snap'); setTimeout(() => snd('reveal', 4), 120); if (n >= 3) quest('fortune'); if (n >= 20) quest('fortune20');
    });
  })();

  // ---- Lanterns (light them all)
  (function () {
    const face = $('f-lantern'), lans = []; let on = [], solvedNow = false;
    const ART = '<svg viewBox="0 0 202 202"><path d="M101 0v40" stroke="#8a84b8" stroke-width="3"/><circle class="glow" cx="101" cy="110" r="90" fill="url(#lg)"/>' +
      '<rect x="80" y="38" width="42" height="14" rx="4" fill="#2a2450"/><ellipse class="body" cx="101" cy="110" rx="56" ry="62"/>' +
      '<path d="M101 48v124M72 56q-18 54 0 108M130 56q18 54 0 108" stroke="rgba(40,20,60,.35)" stroke-width="3" fill="none"/>' +
      '<rect x="84" y="168" width="34" height="12" rx="4" fill="#2a2450"/><path d="M101 180v16" stroke="#ff8f6b" stroke-width="5" stroke-linecap="round"/></svg>';
    const defs = svgEl('svg', { width: 0, height: 0, style: 'position:absolute' });
    defs.innerHTML = '<defs><radialGradient id="lg"><stop offset="0" stop-color="#ffb048" stop-opacity=".55"/><stop offset="1" stop-color="#ffb048" stop-opacity="0"/></radialGradient></defs>';
    $('lt-grid').appendChild(defs);
    for (let i = 0; i < 9; i++) { const b = at(btn('lan', 'Lantern ' + (i + 1)), T(i % 3), T((i / 3) | 0)); b.innerHTML = ART; b.addEventListener('click', () => press(i)); $('lt-grid').appendChild(b); lans.push(b); }
    const flip = (i) => { const r = (i / 3) | 0, c = i % 3; [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([y, x]) => { if (y >= 0 && y < 3 && x >= 0 && x < 3) on[y * 3 + x] ^= 1; }); };
    const paint = () => lans.forEach((b, i) => b.classList.toggle('lit', !!on[i]));
    function fresh() { on = Array(9).fill(1); let k = 0; while (k < 4 || on.every(Boolean)) { flip((Math.random() * 9) | 0); k++; } solvedNow = false; face.classList.remove('done'); paint(); }
    function press(i) {
      if (solvedNow) { fresh(); snd('tick'); return; }
      flip(i); paint(); snd('chime', on[i] ? 72 : 65);
      if (on.every(Boolean)) { solvedNow = true; face.classList.add('done'); snd('fanfare'); quest('lantern'); }
    }
    fresh();
  })();

  // ============================================================ SPACE
  // ---- Asteroid miner
  (function () {
    const fmt = (n) => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'k' : String(Math.floor(n));
    const UP = [{ name: 'Drill', what: '+1 / sec', base: 15, mul: 1.35, ps: 1, pt: 0 }, { name: 'Laser', what: '+1 / tap', base: 25, mul: 1.6, ps: 0, pt: 1 }, { name: 'Robot', what: '+6 / sec', base: 120, mul: 1.45, ps: 6, pt: 0 }];
    const saved = store('miner') || {}; let ore = saved.ore || 0, all = saved.all || 0; const own = saved.own || [0, 0, 0];
    const ps = () => UP.reduce((a, u, i) => a + u.ps * own[i], 0), pt = () => 1 + UP.reduce((a, u, i) => a + u.pt * own[i], 0);
    const cost = (i) => Math.ceil(UP[i].base * Math.pow(UP[i].mul, own[i]));
    let rot = 0;
    function paint() {
      $('mi-n').textContent = fmt(ore); $('mi-ps').textContent = fmt(ps()); $('mi-pt').textContent = fmt(pt()); $('mi-all').textContent = fmt(all);
      UP.forEach((u, i) => { const b = $('mi-u' + i), html = u.name + '<small>' + u.what + '</small><small>' + fmt(cost(i)) + ' ore · x' + own[i] + '</small>'; if (b._h !== html) { b.innerHTML = html; b._h = html; } b.disabled = ore < cost(i); });
      store('miner', { ore, all, own });
      if (all >= 1000) quest('miner'); if (all >= 100000) quest('miner100k');
    }
    function gain(n) { ore += n; all += n; }
    $('mi-rock').addEventListener('click', () => {
      const n = pt(); gain(n); rot += 17; $('mi-rock').firstChild.style.transform = 'rotate(' + rot + 'deg)'; snd('tick');
      const f = el('div', 'mf', '+' + fmt(n)); f.style.left = 40 + Math.random() * 90 + 'px'; $('mi-fx').appendChild(f); setTimeout(() => f.remove(), 820); paint();
    });
    UP.forEach((u, i) => $('mi-u' + i).addEventListener('click', () => { const c = cost(i); if (ore < c) return; ore -= c; own[i]++; snd('coin'); paint(); }));
    setInterval(() => { const n = ps(); if (n) { gain(n); paint(); } }, 1000);
    paint();
  })();

  // ---- Launch: stop the thrust needle in the green zone to reach orbit
  (function () {
    const rocket = $('ln-rocket'), go = $('ln-go'), st = $('ln-st'), sub = $('ln-sub'), km = $('ln-km'), needle = $('ln-needle');
    const ZONE = [0.72, 0.86];
    let n = store('launches') || 0, mode = 'idle', aim = 0, raf = 0, t0 = 0;
    $('ln-launches').textContent = n;
    const say = (a, b) => { st.textContent = a; sub.textContent = b; };
    const setNeedle = (v) => { needle.style.top = (150 - v * 150).toFixed(1) + 'px'; };
    function swing(t) { if (mode !== 'aim') return; aim = 0.5 - 0.5 * Math.cos((t - t0) / 1000 * 3.6); setNeedle(aim); raf = requestAnimationFrame(swing); }
    function reset() { rocket.style.transition = 'none'; rocket.style.transform = ''; rocket.style.opacity = ''; km.textContent = 0; setNeedle(0); say('Ready', 'Press launch'); go.textContent = 'Launch'; go.disabled = false; mode = 'idle'; }
    function fly(power) {
      mode = 'fly'; go.disabled = true;
      const ok = power >= ZONE[0] && power <= ZONE[1], hot = power > ZONE[1];
      let c = 3; say(String(c), 'countdown'); snd('beep', 69);
      const iv = setInterval(() => {
        if (--c > 0) { say(String(c), 'countdown'); snd('beep', 69); return; }
        clearInterval(iv); say('Liftoff!', 'climbing'); snd('beep', 81); snd('whoosh');
        rocket.classList.add('lit');
        const top = ok ? 400 : Math.round(power * (hot ? 160 : 300)), dur = ok ? 2.8 : 1.6;
        rocket.style.transition = 'transform ' + dur + 's cubic-bezier(.55,0,.85,.4)';
        rocket.style.transform = 'translateY(' + (ok ? -900 : -Math.round(80 + power * 260)) + 'px)';
        const s0 = performance.now(), alt = setInterval(() => { const k = Math.min(1, (performance.now() - s0) / (dur * 1000)); km.textContent = Math.round(top * k * k); if (k >= 1) clearInterval(alt); }, 80);
        setTimeout(() => {
          rocket.classList.remove('lit');
          if (ok) { say('In orbit!', 'perfect thrust'); snd('fanfare'); n++; store('launches', n); $('ln-launches').textContent = n; quest('launch'); }
          else if (hot) { say('Kaboom!', 'too much thrust'); snd('boom'); rocket.style.transition = 'transform .3s, opacity .3s'; rocket.style.opacity = '0'; }
          else { say('Fizzled…', 'not enough thrust'); snd('buzz'); rocket.style.transition = 'transform 1.2s cubic-bezier(.5,0,1,1)'; rocket.style.transform = 'translateY(0)'; }
          setTimeout(reset, ok ? 2400 : 1900);
        }, dur * 1000 + 300);
      }, 700);
    }
    go.addEventListener('click', () => {
      if (mode === 'idle') { mode = 'aim'; t0 = performance.now(); go.textContent = 'Stop'; say('Set thrust', 'Stop in the green'); snd('tick'); raf = requestAnimationFrame(swing); return; }
      if (mode === 'aim') { cancelAnimationFrame(raf); go.textContent = 'Launch'; snd('snap'); fly(aim); }
    });
    setNeedle(0);
  })();

  // ---- Alien translator: every letter gets its own glyph, and the aliens write back
  (function () {
    const pad = $('cm-pad'), out = $('cm-svg'), rsvg = $('cm-rsvg'), cache = {};
    const REPLIES = ['We come in peace. Do you have snacks?', 'Your planet is very blue. Is it cold?', 'Greetings, small cube person!', 'We also enjoy twisting things.',
      'Please send more of those words.', 'Our leader says hello and also hello.', 'Is this the way to the moon?', 'We have seven eyes and all of them like you.',
      'Message received. We love it.', 'Can you teach us the solve?', 'Our spaceship is shaped like a cube too!', 'Ha ha ha. (That is alien laughing.)'];
    let replyT = 0, lastSent = '';
    const P = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]];
    function glyph(ch) {
      if (cache[ch]) return cache[ch];
      let s = ch.charCodeAt(0) * 2654435761 % 4294967296; const r = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
      let d = '', cur = (r() * 9) | 0; d += 'M' + P[cur][0] * 12 + ' ' + P[cur][1] * 18;
      const k = 2 + ((r() * 3) | 0);
      for (let i = 0; i < k; i++) { let nx; do { nx = (r() * 9) | 0; } while (nx === cur); cur = nx; d += (r() < 0.25 ? 'M' : 'L') + P[cur][0] * 12 + ' ' + P[cur][1] * 18; }
      const dot = r() < 0.4 ? P[(r() * 9) | 0] : null;
      return (cache[ch] = { d, dot });
    }
    function write(svg, str, color, k) {
      svg.textContent = ''; let x = 0;
      for (const ch of str) {
        if (ch === ' ') { x += 22 * k; continue; }
        const g = glyph(ch), grp = svgEl('g', { transform: 'translate(' + x + ' 8) scale(' + k + ')' });
        grp.appendChild(svgEl('path', { d: g.d, fill: 'none', stroke: color, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
        if (g.dot) grp.appendChild(svgEl('circle', { cx: g.dot[0] * 12, cy: g.dot[1] * 18 - 8, r: 3.5, fill: '#ff5d8f' }));
        svg.appendChild(grp); x += 38 * k;
      }
    }
    function answer(txt) {
      lastSent = txt; const box = $('cm-in'); box.classList.add('rx'); $('cm-tag').textContent = 'Incoming…'; $('cm-reply').textContent = ''; rsvg.textContent = '';
      snd('beep', 88);
      setTimeout(() => {
        const r = pick(REPLIES); box.classList.remove('rx'); $('cm-tag').textContent = 'They replied:';
        write(rsvg, r.toLowerCase().replace(/[^a-z ]/g, '').slice(0, 26), '#2a1c0c', 0.7);
        $('cm-reply').textContent = '“' + r + '”'; snd('reveal', 5);
        if (txt.split(' ').length >= 3) quest('comms');
      }, 1300);
    }
    function render() {
      const txt = pad.innerText.toLowerCase().replace(/\s+/g, ' ').trim();
      write(out, txt.slice(-18), '#ffb648', 1);
      clearTimeout(replyT);
      if (txt.split(' ').filter(Boolean).length >= 2 && txt !== lastSent) replyT = setTimeout(() => answer(txt), 1600);
    }
    pad.addEventListener('paste', (e) => { e.preventDefault(); const t = (e.clipboardData || { getData: () => '' }).getData('text/plain'); if (t) document.execCommand('insertText', false, t.slice(0, 200)); });
    function caret() {
      const c = window.Cube, sel = getSelection(); if (!c || !sel.rangeCount || !pad.contains(sel.focusNode)) return;
      const f = c.faceIndex($('f-comms')); if (f < 0) return;
      const r = document.createRange(); r.setStart(sel.focusNode, sel.focusOffset); r.collapse(true);
      let pt = null;
      c.measure(f, () => { let rc = r.getClientRects()[0]; if (!rc) rc = pad.getBoundingClientRect(); const fr = pad.parentNode.getBoundingClientRect(); pt = [rc.left - fr.left, rc.top + rc.height / 2 - fr.top]; });
      if (pt) c.reveal(f, pt[0], pt[1]);
    }
    pad.addEventListener('input', () => { render(); caret(); snd('tick'); });
    render();
  })();

  // ---- Stargazer
  (function () {
    const svg = $('sg-svg'), wrap = $('sg-stars'), A = ['Great', 'Little', 'Sleepy', 'Dancing', 'Hungry', 'Lost', 'Golden', 'Shy', 'Brave', 'Wandering', 'Cosmic', 'Tiny'];
    const B = ['Teapot', 'Fox', 'Whale', 'Kite', 'Dragon', 'Cat', 'Toaster', 'Owl', 'Comet', 'Crown', 'Noodle', 'Lighthouse', 'Rubber Duck', 'Snail'];
    let stars = [], lines = [], sel = -1;
    function sky() {
      wrap.textContent = ''; svg.textContent = ''; stars = []; lines = []; sel = -1;
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) {
        const x = T(c) + 30 + ((k * 67 + Math.random() * 40) % 142), y = T(r) + 30 + (k * 60 + Math.random() * 30) % 142, s = 8 + Math.random() * 12;
        const b = at(btn('star', 'Star'), x, y); b.style.setProperty('--s', s + 'px'); b.appendChild(el('i'));
        const id = stars.length; b.addEventListener('click', () => tap(id)); wrap.appendChild(b); stars.push({ x, y, b });
      }
      $('sg-title').textContent = 'Connect the stars'; count();
    }
    function count() { $('sg-n').textContent = lines.length + (lines.length === 1 ? ' line' : ' lines'); }
    function tap(i) {
      if (sel === i) { stars[i].b.classList.remove('sel'); sel = -1; snd('tick'); return; }
      if (sel >= 0 && !lines.some((l) => (l[0] === sel && l[1] === i) || (l[0] === i && l[1] === sel))) {
        const a = stars[sel], b = stars[i];
        svg.appendChild(svgEl('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: 'rgba(143,200,255,.75)', 'stroke-width': 4, 'stroke-linecap': 'round' }));
        lines.push([sel, i]); count(); snd('chime', 72 + (lines.length % 5) * 2);
      } else snd('note', 84);
      if (sel >= 0) stars[sel].b.classList.remove('sel');
      sel = i; stars[i].b.classList.add('sel');
    }
    $('sg-clear').addEventListener('click', () => { sky(); snd('whoosh'); });
    $('sg-nm').addEventListener('click', () => {
      if (lines.length < 2) { $('sg-title').textContent = 'Draw some lines first'; snd('buzz'); return; }
      $('sg-title').textContent = 'The ' + pick(A) + ' ' + pick(B); snd('fanfare'); if (lines.length >= 5) quest('stars');
    });
    sky();
  })();

  // ---- Planet maker
  (function () {
    const PAL = [['#ffcf8a', '#e0894a', '#b5552e', 'desert world'], ['#9be7ff', '#4aa8e0', '#2a5cb5', 'ocean world'], ['#d8b4ff', '#9b6bff', '#5a33b5', 'gas giant'],
      ['#b7f5a8', '#5cc27a', '#2c7a4e', 'jungle world'], ['#ffd0e0', '#ff7aa8', '#c43b6e', 'candy planet'], ['#f2f2f2', '#b8c4d6', '#6f7f99', 'ice world']];
    const SYL = ['ka', 'zo', 'ri', 'xa', 'lu', 'ne', 'mo', 'ta', 'vi', 'qu', 'pe', 'or', 'an', 'el'];
    let pal = 0, rings = true, moons = 1, name = 'Zorilu', bands = 0.5;
    const svg = $('pl-svg');
    function draw() {
      const p = PAL[pal], cx = 360, cy = 360, R = 150;
      let g = '<defs><radialGradient id="plg" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="' + p[0] + '"/><stop offset=".55" stop-color="' + p[1] + '"/><stop offset="1" stop-color="' + p[2] + '"/></radialGradient>' +
        '<clipPath id="plc"><circle cx="' + cx + '" cy="' + cy + '" r="' + R + '"/></clipPath></defs>';
      g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (R + 30) + '" fill="' + p[1] + '" opacity=".12"/>';
      if (rings) g += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="270" ry="64" fill="none" stroke="' + p[0] + '" stroke-width="22" opacity=".8" transform="rotate(-14 360 360)"/>';
      g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="url(#plg)"/>';
      g += '<g clip-path="url(#plc)" opacity=".35">';
      for (let k = 0; k < 5; k++) g += '<rect x="200" y="' + (230 + k * 58 + bands * 20) + '" width="320" height="' + (14 + ((k * 7 + bands * 30) % 18)) + '" fill="' + (k % 2 ? p[2] : '#fff') + '" transform="rotate(-14 360 360)"/>';
      g += '</g>';
      if (rings) g += '<path d="M98 425Q390 484 622 295" fill="none" stroke="' + p[0] + '" stroke-width="22" stroke-linecap="round" opacity=".9"/>';
      const MP = [[120, 300, 26], [610, 420, 20], [150, 440, 15], [600, 290, 13]];
      for (let m = 0; m < moons; m++) g += '<circle cx="' + MP[m][0] + '" cy="' + MP[m][1] + '" r="' + MP[m][2] + '" fill="#dfe6f2"/><circle cx="' + (MP[m][0] + MP[m][2] * .3) + '" cy="' + (MP[m][1] + MP[m][2] * .2) + '" r="' + MP[m][2] * .3 + '" fill="#b9c3d6"/>';
      svg.innerHTML = g;
      $('pl-title').textContent = name; $('pl-kind').textContent = p[3]; $('pl-mn').textContent = moons;
      if (rings && moons >= 3) quest('planet');
    }
    const rename = () => { name = pick(SYL) + pick(SYL) + (Math.random() < 0.5 ? pick(SYL) : ''); name = name[0].toUpperCase() + name.slice(1) + (Math.random() < 0.3 ? ' ' + pick(['Prime', 'IV', 'b', 'Major', 'X']) : ''); };
    $('pl-col').addEventListener('click', () => { pal = (pal + 1) % PAL.length; bands = Math.random(); snd('note', 67); draw(); });
    $('pl-ring').addEventListener('click', () => { rings = !rings; snd('note', rings ? 72 : 64); draw(); });
    $('pl-moon').addEventListener('click', () => { moons = (moons + 1) % 5; snd('pop'); draw(); });
    $('pl-rand').addEventListener('click', () => { pal = (Math.random() * PAL.length) | 0; rings = Math.random() < 0.6; moons = (Math.random() * 5) | 0; bands = Math.random(); rename(); snd('reveal', 5); draw(); });
    draw();
  })();

  // ---- Docking
  (function () {
    const ship = $('dk-ship'), go = $('dk-go'), msg = $('dk-msg');
    let run = false, phase = 0, speed = 1.6, streak = 0, best = store('dock') || 0, raf = 0, last = 0, docking = false;
    $('dk-b').textContent = best;
    const X = () => 360 + 290 * Math.sin(phase);
    function place() { ship.style.left = X().toFixed(1) + 'px'; }
    function loop(t) {
      if (!run) return;
      const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      if (!docking) { phase += dt * speed; place(); }
      raf = requestAnimationFrame(loop);
    }
    function startRun() { run = true; last = 0; speed = 1.6; msg.textContent = 'Press Dock when lined up'; raf = requestAnimationFrame(loop); }
    go.addEventListener('click', () => {
      if (!run) { streak = 0; $('dk-s').textContent = 0; startRun(); snd('coin'); return; }
      if (docking) return;
      docking = true; const off = Math.abs(X() - 360), ok = off < 36;
      ship.classList.add('up'); ship.style.top = ok ? '150px' : '250px'; snd('whoosh');
      setTimeout(() => {
        if (ok) {
          streak++; $('dk-s').textContent = streak; speed += 0.35; msg.textContent = off < 12 ? 'Perfect dock!' : 'Docked!'; snd('win');
          if (streak > best) { best = streak; store('dock', best); $('dk-b').textContent = best; }
          if (streak >= 5) quest('dock'); if (streak >= 10) quest('dock10');
        } else { msg.textContent = 'Missed! Press Dock to retry'; snd('boom'); run = false; cancelAnimationFrame(raf); }
        setTimeout(() => { ship.classList.remove('up'); ship.style.top = '300px'; phase = Math.random() * 6; place(); docking = false; }, 450);
      }, 380);
    });
    place();
  })();
})();
