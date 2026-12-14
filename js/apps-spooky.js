// The Spooky cube (cute, not scary): Potion Lab, Ghost Cups, Flashlight, Pumpkin Carver, Crystal Ball, Haunted Organ.
(function () {
  'use strict';
  const K = window.CubeKit, { el, btn, at, T, pick, shuffle, store, snd, sfx, quest, face } = K;
  const G6 = (i) => 240 * (i >> 1) + 19 + (i & 1) * 108;
  const GHOST = '<svg viewBox="0 0 100 110"><path d="M10 50a40 40 0 0 1 80 0v52l-13-10-14 10-13-10-13 10-14-10-13 10z" fill="#fbf8ff"/><path d="M10 50a40 40 0 0 1 80 0v6a40 40 0 0 0-80 0z" fill="#fff"/><ellipse cx="36" cy="48" rx="7" ry="10" fill="#2a1a3a"/><ellipse cx="64" cy="48" rx="7" ry="10" fill="#2a1a3a"/><circle cx="38" cy="44" r="2.6" fill="#fff"/><circle cx="66" cy="44" r="2.6" fill="#fff"/><ellipse cx="50" cy="68" rx="7" ry="8" fill="#2a1a3a"/><ellipse cx="24" cy="62" rx="6" ry="4" fill="#ffb3d0"/><ellipse cx="76" cy="62" rx="6" ry="4" fill="#ffb3d0"/></svg>';

  // ============================================================ Potion Lab
  (function () {
    const ING = [['Dragon fire', '#e8303a', 'r'], ['Sun syrup', '#ffd23f', 'y'], ['Moon dew', '#3a6ff0', 'b']];
    const C = [[1, 1, 1], [1, 0, 0], [1, 1, 0], [1, .5, 0], [.163, .373, .6], [.5, 0, .5], [0, .66, .2], [.2, .094, 0]];
    function ryb(n) {   // counts of red, yellow, blue -> a paint-like mix (RYB cube)
      const m = Math.max(...n); if (!m) return [52, 40, 64];
      const [r, y, b] = n.map((v) => v / m), o = [0, 0, 0];
      for (let i = 0; i < 8; i++) { const w = (i & 1 ? r : 1 - r) * (i & 2 ? y : 1 - y) * (i & 4 ? b : 1 - b); for (let k = 0; k < 3; k++) o[k] += w * C[i][k]; }
      return o.map((v) => Math.round(v * 235 + 10));
    }
    const css = (c) => 'rgb(' + c.join(',') + ')';
    const BOTTLE = (c) => '<svg viewBox="0 0 100 130"><rect x="38" y="4" width="24" height="16" rx="4" fill="#a8743e"/><path d="M40 20h20v18q30 12 30 46a40 40 0 0 1-80 0q0-34 30-46z" fill="rgba(255,255,255,.35)" stroke="#fff" stroke-width="4"/><path d="M14 84a36 36 0 0 0 72 0q0-10-4-16H18q-4 6-4 16z" fill="' + c + '"/><ellipse cx="34" cy="70" rx="6" ry="14" fill="rgba(255,255,255,.5)"/></svg>';
    const f = face('f-potion', 'spk', 'Potion Lab',
      '<div class="tl" id="po2-want"><span>Brew this</span><div id="po2-flask"><i id="po2-tc"></i></div><b id="po2-name"></b></div>' +
      '<div class="tl" id="po2-res"><div id="po2-stars"><i></i><i></i><i></i></div><span id="po2-say">Add drops, then brew</span></div>' +
      '<button class="k" id="po2-brew" type="button">Brew</button>' +
      '<button class="k" id="po2-empty" type="button"><svg viewBox="0 0 40 40"><path d="M8 12h24l-3 22H11zM5 12h30M15 12V7h10v5" stroke="currentColor" stroke-width="3.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>Empty</button>' +
      '<div class="tl" id="po2-drops"><b id="po2-n">0</b><span>of 9 drops</span><div id="po2-pips"></div></div>' +
      '<div id="po2-pot"><div id="po2-liq"><i></i><i></i><i></i><i></i></div><svg viewBox="0 0 400 300"><path d="M40 70h320q10 0 8 12-12 140-128 176H160C44 222 32 82 32 82q-2-12 8-12z" fill="#2a2238"/><rect x="24" y="52" width="352" height="36" rx="18" fill="#3a3050"/><path d="M110 254l-24 40M290 254l24 40" stroke="#2a2238" stroke-width="18" stroke-linecap="round"/><path d="M60 110q8 80 80 120" stroke="rgba(255,255,255,.12)" stroke-width="12" fill="none" stroke-linecap="round"/></svg><div id="po2-steam"><i></i><i></i><i></i></div></div>');
    ING.forEach(([n, c], i) => { const b = at(btn('k bottle', n, BOTTLE(c) + '<span>' + n + '</span>'), T(i), T(2), 202, 202); b.addEventListener('click', () => drop(i)); f.appendChild(b); });
    let mix = [0, 0, 0], want = [1, 1, 0], perfRun = 0, done = false;
    const NAMES = { ry: 'Pumpkin punch', yb: 'Toad tonic', rb: 'Bat brew', ryb: "Witch's stew" };
    function newTarget() {
      do want = [0, 1, 2].map(() => (Math.random() * 4) | 0); while (want.filter(Boolean).length < 2 || (want[0] === want[1] && want[1] === want[2]));
      const key = 'ryb'.split('').filter((_, i) => want[i]).join(''); K.$('po2-name').textContent = NAMES[key];
      K.$('po2-tc').style.background = css(ryb(want)); mix = [0, 0, 0]; done = false; paint();
      [...K.$('po2-stars').children].forEach((s) => s.className = ''); K.$('po2-say').textContent = 'Add drops, then brew'; K.$('po2-brew').textContent = 'Brew';
    }
    function paint() {
      const n = mix[0] + mix[1] + mix[2]; K.$('po2-liq').style.background = css(ryb(mix)); K.$('po2-n').textContent = n;
      K.$('po2-pips').innerHTML = mix.map((v, i) => '<i style="background:' + ING[i][1] + '"></i>'.repeat(v)).join('');
      f.classList.toggle('filled', n > 0);
    }
    function drop(i) {
      if (done) { newTarget(); }
      if (mix[0] + mix[1] + mix[2] >= 9) { snd('buzz'); return; }
      mix[i]++; paint(); sfx('drip', 70 + i * 5); const s = K.$('po2-pot'); s.classList.remove('plop'); void s.offsetWidth; s.classList.add('plop');
    }
    function brew() {
      if (done) { newTarget(); snd('tick'); return; }
      if (!(mix[0] + mix[1] + mix[2])) { snd('buzz'); return; }
      const a = ryb(mix), b = ryb(want), d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      const m1 = Math.max(...mix), m2 = Math.max(...want), exact = mix.every((v, i) => Math.abs(v / m1 - want[i] / m2) < 1e-6);
      const stars = exact ? 3 : d < 34 ? 2 : d < 80 ? 1 : 0; done = true;
      [...K.$('po2-stars').children].forEach((s, i) => setTimeout(() => { s.className = i < stars ? 'on' : ''; if (i < stars) snd('note', 72 + i * 4); }, 180 * i));
      K.$('po2-say').textContent = exact ? 'Perfect potion!' : ['Yuck! Swamp water', 'Close-ish', 'So close!'][stars];
      K.$('po2-brew').textContent = 'Next';
      if (exact) { perfRun++; sfx('sparkle'); quest('potion'); if (perfRun >= 3) quest('potion3'); f.classList.add('glow'); setTimeout(() => f.classList.remove('glow'), 1200); } else { perfRun = 0; if (!stars) snd('buzz'); }
    }
    K.$('po2-brew').addEventListener('click', brew);
    K.$('po2-empty').addEventListener('click', () => { if (done) { newTarget(); return; } mix = [0, 0, 0]; paint(); sfx('splash'); });
    newTarget();
  })();

  // ============================================================ Ghost Cups
  (function () {
    const CUP = '<svg viewBox="0 0 180 180"><path d="M66 24q0-22 24-22t24 22" stroke="#43375c" stroke-width="9" fill="none"/><path d="M14 150Q14 18 90 18t76 132z" fill="#2e2540"/><path d="M40 140Q42 50 90 34" stroke="rgba(255,255,255,.13)" stroke-width="14" fill="none" stroke-linecap="round"/>' +
      '<rect x="4" y="138" width="172" height="30" rx="15" fill="#43375c"/><path d="M30 168q0 12 8 12t8-12M120 168q0 16 9 16t9-16M80 168q0 7 6 7t6-7" fill="#8fe36b"/><path d="M14 168h152" stroke="#8fe36b" stroke-width="6" stroke-linecap="round"/><path d="M120 60q14 16 10 40" stroke="rgba(255,255,255,.08)" stroke-width="8" fill="none" stroke-linecap="round"/></svg>';
    const f = face('f-cups', 'spk', 'Ghost Cups',
      '<div class="tl" id="gc-round"><span>Round</span><b id="gc-n">0</b></div><div class="tl" id="gc-msg"><b id="gc-say">Follow the ghost</b></div><div class="tl" id="gc-best"><span>Best</span><b id="gc-b">0</b></div>' +
      '<div id="gc-floor"></div><div id="gc-ghost">' + GHOST + '</div><div id="gc-cups"></div>' +
      '<i class="cdl" style="left:60px"></i><i class="cdl" style="left:600px"></i><button class="k" id="gc-go" type="button">Play</button>');
    const SX = [T(0) + 11, T(1) + 11, T(2) + 11], Y = 290, gh = K.$('gc-ghost');
    const cups = [0, 1, 2].map((i) => { const b = btn('gcup', 'Cauldron ' + (i + 1), CUP); K.$('gc-cups').appendChild(b); b.addEventListener('click', () => choose(i)); return { el: b, slot: i, x: SX[i], y: Y, lift: 0 }; });
    let ghostCup = 1, round = 0, best = store('cups') || 0, st = 'idle', swaps = [], sw = null, dur = 0.4;
    K.$('gc-b').textContent = best;
    function place() { cups.forEach((c) => { c.el.style.transform = 'translate(' + c.x.toFixed(1) + 'px,' + (c.y - c.lift).toFixed(1) + 'px)'; }); const g = cups[ghostCup]; gh.style.transform = 'translate(' + (g.x + 40).toFixed(1) + 'px,' + (Y + 50) + 'px)'; }
    const lp = K.loop(f, (dt) => {
      if (st !== 'shuffle') return false;
      if (!sw) { if (!swaps.length) { st = 'pick'; K.$('gc-say').textContent = "Where's the ghost?"; f.classList.add('pick'); return false; } const [a, b] = swaps.shift(); sw = { a: cups.find((c) => c.slot === a), b: cups.find((c) => c.slot === b), t: 0 }; sfx('swish'); }
      sw.t = Math.min(1, sw.t + dt / dur); const e = sw.t < .5 ? 2 * sw.t * sw.t : 1 - Math.pow(-2 * sw.t + 2, 2) / 2;
      const xa = SX[sw.a.slot], xb = SX[sw.b.slot], arc = Math.sin(sw.t * Math.PI) * 60;
      sw.a.x = xa + (xb - xa) * e; sw.a.y = Y - arc; sw.b.x = xb + (xa - xb) * e; sw.b.y = Y + arc * 0.5;
      if (sw.t >= 1) { const s = sw.a.slot; sw.a.slot = sw.b.slot; sw.b.slot = s; sw.a.y = sw.b.y = Y; sw = null; }
      place();
    });
    function lift(c, on) { c.el.classList.toggle('up', on); }
    function startRound() {
      st = 'show'; f.classList.remove('pick'); K.$('gc-say').textContent = 'Watch closely…'; K.$('gc-go').hidden = true;
      cups.forEach((c) => { c.x = SX[c.slot]; c.y = Y; lift(c, false); }); ghostCup = (Math.random() * 3) | 0; place();
      gh.classList.add('show'); lift(cups[ghostCup], true); sfx('ghost');
      setTimeout(() => {
        lift(cups[ghostCup], false); setTimeout(() => {
          gh.classList.remove('show');
          const n = 3 + round * 2; swaps = []; for (let i = 0; i < n; i++) { const a = (Math.random() * 3) | 0; let b; do b = (Math.random() * 3) | 0; while (b === a); swaps.push([a, b]); }
          dur = Math.max(0.17, 0.46 - round * 0.04); st = 'shuffle'; K.$('gc-say').textContent = 'Shuffling…'; lp.start();
        }, 350);
      }, 1100);
    }
    function choose(i) {
      if (st !== 'pick') { if (st === 'idle') snd('tick'); return; }
      st = 'reveal'; f.classList.remove('pick'); gh.classList.add('show'); place();
      lift(cups[i], true);
      if (i === ghostCup) {
        round++; K.$('gc-n').textContent = round; sfx('ghost'); snd('note', 72 + Math.min(12, round)); K.$('gc-say').textContent = pick(['Boo! Found it', 'Gotcha, ghost!', 'Sharp eyes!']);
        if (round > best) { best = round; store('cups', best); K.$('gc-b').textContent = best; }
        if (round >= 6) quest('cups'); if (round >= 10) quest('cups10');
        setTimeout(() => { lift(cups[i], false); setTimeout(startRound, 400); }, 1000);
      } else {
        snd('buzz'); setTimeout(() => lift(cups[ghostCup], true), 300); K.$('gc-say').textContent = 'It was over here!';
        setTimeout(() => { st = 'idle'; cups.forEach((c) => lift(c, false)); gh.classList.remove('show'); K.$('gc-go').textContent = 'Try again'; K.$('gc-go').hidden = false; round = 0; K.$('gc-n').textContent = 0; }, 1500);
      }
    }
    K.$('gc-go').addEventListener('click', () => { round = 0; K.$('gc-n').textContent = 0; snd('coin'); startRound(); });
    place();
  })();

  // ============================================================ Flashlight
  (function () {
    const f = face('f-flash', 'spk', 'Flashlight',
      '<svg id="fl-scene" viewBox="0 0 720 720"><circle cx="560" cy="130" r="70" fill="#f4f1e8"/><circle cx="586" cy="116" r="66" fill="#8c8a96"/>' +
      '<path d="M0 560q180-60 360-10t360-20v190H0z" fill="#5b5966"/><path d="M0 610q200-40 400 0t320-10v120H0z" fill="#4a4855"/>' +
      '<g fill="#77757f"><path d="M70 600v-90a40 40 0 0 1 80 0v90z"/><path d="M290 560v-70a34 34 0 0 1 68 0v70z"/><path d="M520 610v-100a44 44 0 0 1 88 0v100z"/></g><g fill="#5b5966"><rect x="100" y="520" width="20" height="44"/><rect x="88" y="534" width="44" height="14"/></g>' +
      '<path d="M640 560V300M640 380l-50-50M640 350l40-40M640 430l-30-20" stroke="#3e3c48" stroke-width="14" stroke-linecap="round" fill="none"/><path d="M60 300V140M60 200l30-36M60 240l-26-20" stroke="#3e3c48" stroke-width="12" stroke-linecap="round" fill="none"/></svg>' +
      '<div id="fl-ghosts"></div><div id="fl-dark"></div><div id="fl-eyes"></div><div id="fl-cells"></div>' +
      '<div class="chip" id="fl-score"><b id="fl-n">0</b> caught</div><div class="chip" id="fl-time"><b id="fl-t">30</b> sec</div>' +
      '<div class="tl" id="fl-mid"><b id="fl-title">Ghost hunt</b><span id="fl-sub">Shine your torch where the eyes glint</span><button class="k" id="fl-go" type="button">Start</button></div>');
    const dark = K.$('fl-dark'), cells = [];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const b = at(btn('flc', 'Shine'), G6(c), G6(r)); b.addEventListener('click', () => shine(r, c)); K.$('fl-cells').appendChild(b); cells.push(b); }
    let run = false, left = 30, n = 0, ghosts = [], spawnT = 0, lx = 360, ly = 360, glow = 0, best = store('flash') || 0, cool = 0;
    const lp = K.loop(f, (dt) => {
      glow = Math.max(0, glow - dt * 1.6); cool = Math.max(0, cool - dt);
      const rad = 40 + glow * 150;
      dark.style.background = 'radial-gradient(circle at ' + lx + 'px ' + ly + 'px,rgba(255,240,190,' + (glow * .25).toFixed(2) + ') 0,transparent ' + rad.toFixed(0) + 'px,rgba(12,10,22,' + (run ? .94 : .6) + ') ' + (rad + 50).toFixed(0) + 'px)';
      if (!run) { if (glow <= 0) return false; return; }
      left -= dt; K.$('fl-t').textContent = Math.max(0, Math.ceil(left));
      spawnT -= dt;
      if (spawnT <= 0 && ghosts.length < 3) { spawnGhost(); spawnT = Math.max(0.5, 1.2 - n * 0.03); }
      ghosts.forEach((g) => { g.life -= dt; if (g.life <= 0 && !g.caught) { g.body.remove(); g.eyes.remove(); g.gone = true; } });
      ghosts = ghosts.filter((g) => !g.gone);
      if (left <= 0) end();
    });
    function spawnGhost() {
      let r, c, k = 0; do { r = (Math.random() * 6) | 0; c = (Math.random() * 6) | 0; k++; } while (k < 20 && ghosts.some((g) => Math.abs(g.r - r) < 2 && Math.abs(g.c - c) < 2));
      const x = G6(c) - 6, y = G6(r) - 10, body = at(el('div', 'flg'), x, y), eyes = at(el('div', 'fle'), x, y);
      body.innerHTML = GHOST; eyes.innerHTML = '<i></i><i></i>'; K.$('fl-ghosts').appendChild(body); K.$('fl-eyes').appendChild(eyes);
      ghosts.push({ r, c, body, eyes, life: 2.3 + Math.random() * 0.6 });
    }
    function shine(r, c) {
      if (cool > 0) return;
      lx = G6(c) + 47; ly = G6(r) + 47; glow = 1; cool = 0.25; lp.start(); sfx('swish');
      if (!run) return;
      const hit = ghosts.filter((g) => !g.caught && Math.abs(g.r - r) <= 1 && Math.abs(g.c - c) <= 1);
      if (!hit.length) { left -= 1; K.float(f, lx - 30, ly - 40, '−1s', '#ff8a8a'); return; }
      hit.forEach((g) => { g.caught = true; g.body.classList.add('caught'); g.eyes.remove(); setTimeout(() => { g.body.remove(); g.gone = true; }, 700); n++; });
      K.$('fl-n').textContent = n; sfx('ghost'); snd('coin');
      if (n >= 10) quest('ghosts'); if (n >= 20) quest('ghosts20');
    }
    function end() {
      run = false; ghosts.forEach((g) => { g.body.remove(); g.eyes.remove(); }); ghosts = []; if (n > best) { best = n; store('flash', best); }
      K.$('fl-title').textContent = n + ' ghosts!'; K.$('fl-sub').textContent = 'Best ' + best + '. Wasted light costs a second.'; K.$('fl-go').textContent = 'Again'; K.$('fl-mid').hidden = false; f.classList.remove('live'); snd('win');
    }
    K.$('fl-go').addEventListener('click', () => { run = true; left = 30; n = 0; spawnT = 0.6; K.$('fl-n').textContent = 0; K.$('fl-mid').hidden = true; f.classList.add('live'); sfx('howl'); lp.start(); });
    lp.start();
  })();

  // ============================================================ Pumpkin Carver
  (function () {
    const EYES = ['M-50 38L0-48 50 38Z', 'M-46 0a46 46 0 1 0 92 0a46 46 0 1 0-92 0Z', 'M0-52L14-16 52-14 22 10 32 48 0 26-32 48-22 10-52-14-14-16Z', 'M20-48A50 50 0 1 0 20 48 38 38 0 1 1 20-48Z', 'M0 44L-44 0A24 24 0 0 1 0-28 24 24 0 0 1 44 0Z', 'M-52-20L52-36 40 30-40 34Z'];
    const NOSE = ['M-26 24L0-24 26 24Z', 'M0 26L-28-8A14 14 0 0 1 0-20 14 14 0 0 1 28-8Z', 'M-22 0a22 22 0 1 0 44 0a22 22 0 1 0-44 0Z', ''];
    const MOUTH = ['M-140-20Q0 110 140-20Q90 20 60 14L46 34 24 16-10 18-30 38-50 18-90 20Z', 'M-140-10L-110 30-80-4-50 40-20 0 10 40 40 0 70 40 100-4 130 30 140-10Q0 70-140-10Z',
      'M-46 0a46 56 0 1 0 92 0a46 56 0 1 0-92 0Z', 'M-120 10Q0 60 120-30Q60 60-120 10Z', 'M-140-20H140Q100 60 0 60T-140-20ZM-90-20L-74 20-58-20ZM58-20L74 20 90-20Z', 'M-140 0Q-105-40-70 0T0 0 70 0 140 0Q105 50 70 20T0 30-70 20-140 0Z'];
    const f = face('f-pumpkin', 'spk', 'Pumpkin Carver',
      '<svg id="pk-svg" viewBox="0 0 600 560"><defs><radialGradient id="pkg" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#ffa64d"/><stop offset=".7" stop-color="#ff7a1a"/><stop offset="1" stop-color="#d9580a"/></radialGradient>' +
      '<filter id="pkb"><feGaussianBlur stdDeviation="8"/></filter></defs>' +
      '<path d="M300 92q-10-60 30-86l18 12q-30 20-22 76z" fill="#4a7a2a"/><path d="M330 30q40-20 70 10-30-6-60 4z" fill="#6aa83a"/>' +
      '<ellipse cx="160" cy="320" rx="150" ry="215" fill="url(#pkg)"/><ellipse cx="440" cy="320" rx="150" ry="215" fill="url(#pkg)"/><ellipse cx="300" cy="316" rx="170" ry="226" fill="url(#pkg)"/>' +
      '<path d="M230 100q-50 210 0 440M370 100q50 210 0 440M120 140q-60 180 0 360M480 140q60 180 0 360" stroke="#d9580a" stroke-width="7" fill="none" opacity=".55"/>' +
      '<g id="pk-cut"><path id="pk-le" transform="translate(190 250)"/><path id="pk-re" transform="translate(410 250) scale(-1 1)"/><path id="pk-no" transform="translate(300 340)"/><path id="pk-mo" transform="translate(300 430)"/></g>' +
      '<g id="pk-glow" filter="url(#pkb)" opacity="0"><use href="#pk-le"/><use href="#pk-re"/><use href="#pk-no"/><use href="#pk-mo"/></g></svg>' +
      '<button class="pks" id="pk-b0" type="button" aria-label="Left eye"></button><button class="pks" id="pk-b1" type="button" aria-label="Right eye"></button><button class="pks" id="pk-b2" type="button" aria-label="Nose"></button><button class="pks" id="pk-b3" type="button" aria-label="Mouth"></button>' +
      '<button class="k pkk" id="pk-light" type="button"><svg viewBox="0 0 40 50"><path d="M20 4q10 12 6 20a7 7 0 0 1-12 0q-4-8 6-20z" fill="#ffd23f"/><rect x="12" y="26" width="16" height="20" rx="3" fill="#fbf5ea"/></svg><span>Light</span></button>' +
      '<button class="k pkk" id="pk-rand" type="button"><svg viewBox="0 0 40 40"><rect x="5" y="5" width="30" height="30" rx="7" fill="none" stroke="currentColor" stroke-width="3.5"/><circle cx="14" cy="14" r="3" fill="currentColor"/><circle cx="26" cy="26" r="3" fill="currentColor"/><circle cx="20" cy="20" r="3" fill="currentColor"/></svg><span>Surprise</span></button>' +
      '<div id="pk-hint">Tap the eyes, nose and mouth to carve</div>');
    const saved = store('pumpkin') || { s: [0, 0, 0, 0], lit: false };
    const s = saved.s, sets = [EYES, EYES, NOSE, MOUTH], ids = ['pk-le', 'pk-re', 'pk-no', 'pk-mo'];
    let lit = saved.lit;
    function paint() { ids.forEach((id, i) => K.$(id).setAttribute('d', sets[i][s[i] % sets[i].length])); f.classList.toggle('lit', lit); K.$('pk-light').lastChild.textContent = lit ? 'Blow out' : 'Light'; store('pumpkin', { s, lit }); }
    [0, 1, 2, 3].forEach((i) => K.$('pk-b' + i).addEventListener('click', () => { s[i] = (s[i] + 1) % sets[i].length; sfx('crunch'); paint(); K.$('pk-hint').hidden = true; }));
    K.$('pk-light').addEventListener('click', () => { lit = !lit; lit ? sfx('sparkle') : sfx('swish'); paint(); });
    K.$('pk-rand').addEventListener('click', () => { s[0] = (Math.random() * EYES.length) | 0; s[1] = Math.random() < .7 ? s[0] : (Math.random() * EYES.length) | 0; s[2] = (Math.random() * NOSE.length) | 0; s[3] = (Math.random() * MOUTH.length) | 0; sfx('crunch'); snd('reveal', 4); paint(); });
    paint();
  })();

  // ============================================================ Crystal Ball
  (function () {
    const ANS = ['The spirits say yes', 'Ask again after midnight', 'The bats say no', 'Absolutely, boo!', 'The mist is too thick', 'Without a doubt', 'Not in this lifetime', 'A ghost whispers maybe', 'Signs point to spooky yes', 'The cat says no', 'Yes, but bring snacks', 'Very likely', 'Hmm. Unclear. Very foggy.', 'Count on it', 'The moon says wait', 'Doubtful, darling'];
    const f = face('f-ball', 'spk', 'Crystal Ball',
      '<i class="cdl big" style="left:70px"></i><i class="cdl big" style="left:590px"></i><div id="cb-cloth"></div>' +
      '<div id="cb-stand"></div><button id="cb-ball" type="button" aria-label="Crystal ball"><i class="mist a"></i><i class="mist b"></i><i class="mist c"></i><span id="cb-ans">Ask me anything</span><u></u></button>' +
      '<div id="cb-tip">Ask a yes-or-no question, then touch the ball</div>');
    const ball = K.$('cb-ball'), ans = K.$('cb-ans');
    let n = store('ball') || 0, busy = false, last = -1;
    ball.addEventListener('click', () => {
      if (busy) return; busy = true; f.classList.add('ask'); ans.classList.add('fade'); sfx('ghost'); snd('whoosh');
      setTimeout(() => {
        let i; do i = (Math.random() * ANS.length) | 0; while (i === last); last = i;
        ans.textContent = ANS[i]; ans.classList.remove('fade'); f.classList.remove('ask'); sfx('sparkle'); busy = false;
        n++; store('ball', n); if (n >= 13) quest('ball13');
      }, 1900);
    });
  })();

  // ============================================================ Haunted Organ
  (function () {
    const CH = [['Am', [57, 60, 64]], ['Dm', [62, 65, 69]], ['E', [56, 59, 64]], ['F', [53, 57, 60]], ['C', [55, 60, 64]], ['G', [55, 59, 62]]];
    let pipes = ''; for (let i = 0; i < 15; i++) { const h = 60 + Math.round(130 * Math.pow(1 - Math.abs(i - 7) / 8, 1.4)); pipes += '<rect class="pp" x="' + (40 + i * 44) + '" y="' + (215 - h) + '" width="30" height="' + h + '" rx="6"/><rect x="' + (38 + i * 44) + '" y="' + (205 - h) + '" width="34" height="12" rx="4" fill="#8a6a2a"/>'; }
    const f = face('f-organ', 'spk', 'Haunted Organ',
      '<svg id="og-pipes" viewBox="0 0 720 240"><rect x="20" y="212" width="680" height="22" rx="8" fill="#3a2440"/>' + pipes + '</svg><div id="og-notes"></div>' +
      '<button class="k ogfx" id="og-door" type="button"><svg viewBox="0 0 60 60"><path d="M14 56V12q0-8 8-8h16q8 0 8 8v44" fill="#6b4a35"/><path d="M14 56V12q0-8 8-8h16q8 0 8 8v44z" fill="none" stroke="#2a1a14" stroke-width="3"/><circle cx="38" cy="32" r="3" fill="#ffd23f"/><path d="M8 56h44" stroke="#2a1a14" stroke-width="4" stroke-linecap="round"/></svg>Creak</button>' +
      '<button class="k ogfx" id="og-wolf" type="button"><svg viewBox="0 0 60 60"><circle cx="40" cy="18" r="13" fill="#fff6c2"/><path d="M8 56l6-22 4-12 6 8 8-2 6 6 4 22z" fill="#c9b8e0"/><path d="M16 22l-2-10 6 6z" fill="#c9b8e0"/></svg>Howl</button>' +
      '<button class="k ogfx" id="og-bats" type="button"><svg viewBox="0 0 60 60"><path d="M30 26q-4-6-10-4-6-8-16-4 6 4 4 12 6-4 10 0 4-4 8 2 0-4 4-6zm0 0q4-6 10-4 6-8 16-4-6 4-4 12-6-4-10 0-4-4-8 2 0-4-4-6z" fill="#c9b8e0"/><circle cx="27" cy="27" r="1.6" fill="#ff5d5d"/><circle cx="33" cy="27" r="1.6" fill="#ff5d5d"/></svg>Bats</button>');
    CH.forEach(([n, notes], i) => {
      const b = at(btn('ogk' + (i % 2 ? ' dk' : ''), n + ' chord'), G6(i), T(2), 94, 202); b.innerHTML = '<b>' + n + '</b><i></i>'; f.appendChild(b);
      b.addEventListener('click', () => {
        notes.forEach((m, k) => sfx('organ', m)); sfx('organ', notes[0] - 12);
        const pp = [...f.querySelectorAll('.pp')]; pp.forEach((p) => p.classList.remove('on')); [i, i + 4, i + 8, 14 - i].forEach((k) => { const p = pp[k]; if (p) { p.classList.add('on'); setTimeout(() => p.classList.remove('on'), 600); } });
        const g = el('div', 'ogn'); g.innerHTML = GHOST; at(g, G6(i) + 12, 470); K.$('og-notes').appendChild(g); setTimeout(() => g.remove(), 1800);
      });
    });
    K.$('og-door').addEventListener('click', () => sfx('creak'));
    K.$('og-wolf').addEventListener('click', () => sfx('howl'));
    K.$('og-bats').addEventListener('click', () => { sfx('bats'); const w = el('div', 'batfly'); w.innerHTML = '<i></i><i></i><i></i>'; f.appendChild(w); setTimeout(() => w.remove(), 1600); });
  })();
})();
