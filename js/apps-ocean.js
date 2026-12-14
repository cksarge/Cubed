// The Ocean cube: Gone Fishin', Sonar Hunt, Pearl Merge, Lighthouse, Aquarium, Crab Race.
(function () {
  'use strict';
  const K = window.CubeKit, { el, btn, at, T, pick, shuffle, store, snd, sfx, quest, face } = K;
  const G6 = (i) => 240 * (i >> 1) + 19 + (i & 1) * 108;   // six cells across, two per tile

  // ============================================================ fish art (all face left)
  const fishSVG = (b, s, extra, eye) => '<svg viewBox="0 0 120 70"><path d="M96 35L119 12q-6 23 0 46z" fill="' + s + '"/><path d="M48 13q14-16 34-3l-4 10z" fill="' + s + '"/><ellipse cx="56" cy="35" rx="46" ry="23" fill="' + b + '"/>' +
    '<path d="M14 40q42 26 86 0q-40 14-86 0z" fill="#fff" opacity=".28"/>' + (extra || '') + '<path d="M56 30q8 10 0 18" stroke="rgba(0,0,0,.22)" stroke-width="3" fill="none"/><circle cx="27" cy="30" r="' + (eye || 6.5) + '" fill="#fff"/><circle cx="26" cy="30" r="' + ((eye || 6.5) * .5) + '" fill="#1a1a2a"/></svg>';
  const FISH = [
    { n: 'Sardine', r: 0, s: fishSVG('#9fb6c9', '#6f8aa3', '<path d="M24 30h64" stroke="#4d6d8c" stroke-width="4"/>') },
    { n: 'Mackerel', r: 0, s: fishSVG('#4fa1a0', '#2d6f74', '<path d="M40 16l6 14M54 13l6 15M68 14l6 14M82 18l5 12" stroke="#1d4a52" stroke-width="5" stroke-linecap="round"/>') },
    { n: 'Old boot', r: 0, junk: 1, s: '<svg viewBox="0 0 120 70"><path d="M44 4h34v36q0 6 6 8l26 8q6 2 6 8v2H16q-6 0-6-6V48q0-6 6-8l22-4V4z" fill="#6b4a35"/><path d="M10 62h106" stroke="#3a2516" stroke-width="7" stroke-linecap="round"/><path d="M44 12h34M44 22h34" stroke="#8d6a4f" stroke-width="4"/><path d="M54 30l12-6M54 36l12-6" stroke="#e8d8b8" stroke-width="3"/><path d="M90 46q6-14 14-6" stroke="#5fbf3f" stroke-width="4" fill="none"/></svg>' },
    { n: 'Sea bass', r: 0, s: fishSVG('#7c8f6a', '#56683f', '<path d="M30 38q30 8 62-2" stroke="#c9d6a3" stroke-width="4" fill="none"/>') },
    { n: 'Clownfish', r: 1, s: fishSVG('#ff7a2a', '#e2521a', '<path d="M38 14q-6 21 0 42M64 12q-6 23 0 46M88 18q-4 17 0 34" stroke="#fff" stroke-width="8" fill="none"/>') },
    { n: 'Pufferfish', r: 1, s: '<svg viewBox="0 0 120 70"><path d="M92 35l24-18v36z" fill="#d9a84a"/><g stroke="#8a6a20" stroke-width="3"><path d="M50 4v8M70 6l-2 8M30 8l4 7M18 22l7 4M86 14l-5 6M50 66v-8M72 64l-3-8M30 62l4-7M86 58l-5-6"/></g><circle cx="52" cy="35" r="29" fill="#f2c95a"/><path d="M30 42q22 16 44 0q-22 10-44 0z" fill="#fff6d6"/><circle cx="38" cy="28" r="7" fill="#fff"/><circle cx="37" cy="28" r="3.6" fill="#1a1a2a"/><ellipse cx="26" cy="42" rx="5" ry="3" fill="#e2706a"/></svg>' },
    { n: 'Tuna', r: 1, s: fishSVG('#2f4f8a', '#1d3361', '<path d="M18 40q40 16 84-2" stroke="#d6e2ff" stroke-width="5" fill="none"/><g fill="#ffd23f"><path d="M80 52l4 6 4-6zM88 50l4 6 4-6z"/></g>') },
    { n: 'Octopus', r: 1, s: '<svg viewBox="0 0 120 70"><g stroke="#d9567a" stroke-width="8" stroke-linecap="round" fill="none"><path d="M40 40q-16 10-12 24M52 44q-6 12 0 22M66 44q6 12 0 22M78 40q16 10 12 24"/></g><ellipse cx="60" cy="28" rx="30" ry="24" fill="#ef6f94"/><circle cx="50" cy="28" r="6" fill="#fff"/><circle cx="72" cy="28" r="6" fill="#fff"/><circle cx="50" cy="29" r="3" fill="#1a1a2a"/><circle cx="72" cy="29" r="3" fill="#1a1a2a"/><circle cx="62" cy="12" r="3" fill="#ffb3c7"/><circle cx="74" cy="16" r="2.4" fill="#ffb3c7"/></svg>' },
    { n: 'Swordfish', r: 2, s: '<svg viewBox="0 0 120 70"><path d="M2 32l30 1v4z" fill="#5b6f96"/>' + fishSVG('#4e6fae', '#2f4a82', '', 5).replace('<svg viewBox="0 0 120 70">', '').replace('</svg>', '') + '</svg>' },
    { n: 'Anglerfish', r: 2, s: fishSVG('#3e3552', '#2a2338', '<path d="M30 14q-4-14 14-14" stroke="#2a2338" stroke-width="3" fill="none"/><circle cx="44" cy="2" r="6" fill="#fff59a"/><path d="M12 44l6-4 4 6 6-5 4 6 6-5" stroke="#fff" stroke-width="3" fill="none"/>') },
    { n: 'Golden koi', r: 2, s: fishSVG('#ffcf3f', '#ff9d1c', '<circle cx="62" cy="28" r="8" fill="#fff6d6"/><circle cx="80" cy="38" r="6" fill="#ff7a2a"/>') },
    { n: 'Moonfish', r: 3, s: fishSVG('#dfe6ff', '#a9b6ff', '<path d="M60 20a12 12 0 1 0 10 18a10 10 0 1 1-10-18z" fill="#8d78ff"/><circle cx="86" cy="26" r="2" fill="#fff"/><circle cx="40" cy="48" r="2" fill="#fff"/>') }
  ];
  const RAR = ['Common', 'Uncommon', 'Rare', 'Legendary'], WEIGHT = [22, 9, 5, 1.4], WINDOW = [950, 760, 600, 480];

  // ============================================================ Gone Fishin'
  (function () {
    const f = face('f-fish', 'ocn', "Gone Fishin'",
      '<div id="fi-sky"><i id="fi-sun"></i><i class="bird" style="left:330px;top:70px"></i><i class="bird" style="left:380px;top:50px;transform:scale(.7)"></i></div><div id="fi-sea"><i></i><i></i><i></i></div>' +
      '<div class="tl" id="fi-log"><header><b>Fish log</b><span id="fi-cnt">0 / 12</span></header><div id="fi-grid"></div></div>' +
      '<svg id="fi-line" viewBox="0 0 720 720"><path id="fi-rod" d="M716 716L596 470" /><path id="fi-str" d=""/></svg>' +
      '<button id="fi-bob" type="button" aria-label="Bobber"><i></i></button>' +
      '<div id="fi-say"></div>' +
      '<button class="k" id="fi-go" type="button">Cast</button>' +
      '<div id="fi-card" hidden><div class="pic"></div><b></b><span></span><em></em></div>');
    const grid = K.$('fi-grid'), bob = K.$('fi-bob'), go = K.$('fi-go'), card = K.$('fi-card'), say = K.$('fi-say'), str = K.$('fi-str');
    const log = store('fishlog') || {};
    FISH.forEach((s, i) => { const d = el('i', 'mini'); d.innerHTML = s.s; d.title = s.n; grid.appendChild(d); });
    let st = 'idle', bx = 300, by = 400, t1 = 0, t2 = 0, nib = 0, cur = null;
    function paintLog() { const n = Object.keys(log).length; [...grid.children].forEach((d, i) => d.classList.toggle('got', !!log[FISH[i].n])); K.$('fi-cnt').textContent = n + ' / 12'; if (n >= 8) quest('fish8'); }
    function place(x, y) { bx = x; by = y; bob.style.transform = 'translate(' + (x - 30) + 'px,' + (y - 30) + 'px)'; str.setAttribute('d', 'M596 470Q' + ((596 + x) / 2) + ' ' + (Math.max(y, 470) + 40) + ' ' + x + ' ' + (y - 14)); }
    function msg(t) { say.textContent = t; say.classList.remove('show'); void say.offsetWidth; say.classList.add('show'); }
    function clear() { clearTimeout(t1); clearTimeout(t2); clearInterval(nib); bob.className = ''; f.classList.remove('bite'); }
    function cast() {
      if (st === 'show') { card.hidden = true; }
      clear(); st = 'cast'; go.textContent = 'Reel'; snd('whoosh');
      const x = 130 + Math.random() * 380, y = 300 + Math.random() * 150;
      bob.className = 'fly'; place(x, y);
      t1 = setTimeout(() => { bob.className = 'float'; sfx('splash'); st = 'wait';
        nib = setInterval(() => { if (Math.random() < 0.5) { bob.classList.remove('nib'); void bob.offsetWidth; bob.classList.add('nib'); sfx('drip'); } }, 700);
        t2 = setTimeout(bite, 1600 + Math.random() * 3200); }, 650);
    }
    function roll() { let tot = 0; FISH.forEach((s) => tot += WEIGHT[s.r]); let r = Math.random() * tot; for (const s of FISH) { r -= WEIGHT[s.r]; if (r <= 0) return s; } return FISH[0]; }
    function bite() {
      clearInterval(nib); cur = roll(); st = 'bite'; bob.className = 'bite'; f.classList.add('bite'); sfx('splash', 1); snd('beep', 88);
      t2 = setTimeout(() => { if (st !== 'bite') return; clear(); st = 'idle'; go.textContent = 'Cast'; msg(pick(['It got away!', 'Too slow!', 'Snapped the line!'])); snd('buzz'); }, WINDOW[cur.r]);
    }
    function reel() {
      if (st === 'wait') { clear(); st = 'idle'; go.textContent = 'Cast'; msg('Too soon! It swam off'); snd('buzz'); return; }
      if (st !== 'bite') return;
      clear(); st = 'show'; go.textContent = 'Cast again';
      const isNew = !log[cur.n], cm = cur.junk ? 30 : Math.round((cur.r + 1) * (14 + Math.random() * 26));
      if (!log[cur.n] || cm > log[cur.n]) log[cur.n] = cm; store('fishlog', log); paintLog();
      card.querySelector('.pic').innerHTML = cur.s; card.querySelector('b').textContent = cur.n;
      card.querySelector('span').textContent = cur.junk ? 'Well, it counts.' : cm + ' cm';
      const em = card.querySelector('em'); em.textContent = (isNew ? 'New! · ' : '') + RAR[cur.r]; em.className = 'r' + cur.r;
      card.hidden = false; card.className = 'r' + cur.r; sfx('splash', 1);
      if (cur.r >= 2) { snd('fanfare'); quest('rare'); } else snd('win');
      bob.className = 'float'; place(330, 470);
    }
    go.addEventListener('click', () => { if (st === 'idle' || st === 'show') cast(); else reel(); });
    bob.addEventListener('click', () => { if (st === 'wait' || st === 'bite') reel(); else if (st === 'idle') cast(); });
    card.addEventListener('click', () => { card.hidden = true; st = 'idle'; go.textContent = 'Cast'; snd('tick'); });
    bob.className = 'float'; place(330, 470); paintLog();
  })();

  // ============================================================ Sonar Hunt
  (function () {
    const f = face('f-sonar', 'ocn', 'Sonar Hunt',
      '<div id="so-grid"></div><div class="tl" id="so-pings"><span>Pings</span><b id="so-n">0</b><small id="so-best"></small></div>' +
      '<div class="tl" id="so-found"><span>Treasure</span><div id="so-chests"></div></div>' +
      '<button class="k" id="so-go" type="button"><b>New dive</b><span>Find 3 chests</span></button>');
    const CHEST = '<svg viewBox="0 0 80 64"><rect x="6" y="26" width="68" height="34" rx="6" fill="#b8782f"/><path d="M6 30q0-24 34-24t34 24z" fill="#d99a45"/><rect x="6" y="26" width="68" height="8" fill="#7a4a18"/><rect x="33" y="22" width="14" height="18" rx="3" fill="#ffd23f"/><path d="M18 8v52M62 8v52" stroke="#7a4a18" stroke-width="5"/><circle cx="58" cy="14" r="3" fill="#fff8c0"/></svg>';
    const grid = K.$('so-grid'), cells = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
      const b = at(btn('sc6', 'Cell'), G6(c), G6(r)); b.addEventListener('click', () => ping(r, c)); grid.appendChild(b); cells.push(b);
    }
    let chests = [], found = 0, pings = 0, done = false, best = store('sonar') || 0;
    function fresh() {
      const all = shuffle([...Array(24).keys()]); chests = all.slice(0, 3).map((i) => ({ r: (i / 6) | 0, c: i % 6, got: false }));
      cells.forEach((b) => { b.className = 'sc6'; b.innerHTML = ''; }); found = 0; pings = 0; done = false; paint();
      K.$('so-best').textContent = best ? 'Best ' + best : 'Fewer is better';
    }
    function paint() { K.$('so-n').textContent = pings; K.$('so-chests').innerHTML = chests.map((c) => '<i class="' + (c.got ? 'on' : '') + '">' + CHEST + '</i>').join(''); }
    function ping(r, c) {
      const b = cells[r * 6 + c];
      if (done || b.classList.contains('hit')) { if (done) snd('tick'); return; }
      pings++; const left = chests.filter((h) => !h.got);
      const hit = left.find((h) => h.r === r && h.c === c);
      b.classList.add('hit');
      if (hit) {
        hit.got = true; found++; b.classList.add('chest'); b.innerHTML = CHEST; snd('coin'); sfx('ping', 93);
        if (found === 3) {
          done = true; snd('fanfare'); if (!best || pings < best) { best = pings; store('sonar', best); }
          K.$('so-best').textContent = pings <= 7 ? 'Master diver!' : pings <= 10 ? 'Great dive!' : 'All found';
          if (pings <= 10) quest('sonar'); if (pings <= 7) quest('sonar7');
        }
      } else {
        const d = Math.min(...left.map((h) => Math.max(Math.abs(h.r - r), Math.abs(h.c - c))));
        b.innerHTML = '<b>' + d + '</b>'; b.dataset.d = d; sfx('ping', 86 - d * 3);
        const ring = el('i', 'ring'); const s = (2 * d + 1) * 108 - 14; at(ring, G6(c) + 47 - s / 2, G6(r) + 47 - s / 2, s, s); grid.appendChild(ring); setTimeout(() => ring.remove(), 1200);
      }
      paint();
    }
    K.$('so-go').addEventListener('click', () => { snd('reveal', 5); fresh(); });
    fresh();
  })();

  // ============================================================ Pearl Merge
  (function () {
    const ART = [
      '<svg viewBox="0 0 80 80"><path d="M40 70L12 34q-4-20 28-26 32 6 28 26z" fill="#ff9cb0"/><path d="M40 70L22 22M40 70L40 12M40 70L58 22M40 70L30 16M40 70L50 16" stroke="#e86f8a" stroke-width="3"/><rect x="30" y="64" width="20" height="10" rx="4" fill="#e86f8a"/></svg>',
      '<svg viewBox="0 0 80 80"><path d="M8 44q32-40 64 0q-32 34-64 0z" fill="#8d78ff"/><path d="M8 44q32-26 64 0" stroke="#5d47d0" stroke-width="4" fill="none"/><path d="M20 38q20-14 40 0" stroke="#b9acff" stroke-width="4" fill="none"/><path d="M14 46q26 22 52 0" stroke="#5d47d0" stroke-width="3" fill="none"/></svg>',
      '<svg viewBox="0 0 80 80"><path d="M6 46q34 30 68 0z" fill="#4fb0c6"/><path d="M6 46q34-40 68 0z" fill="#7fd6e6"/><circle cx="40" cy="42" r="16" fill="#fbf7ff"/><circle cx="35" cy="37" r="5" fill="#fff"/><circle cx="40" cy="42" r="16" fill="none" stroke="#e7defa" stroke-width="2"/></svg>',
      '<svg viewBox="0 0 80 80"><path d="M10 60L6 22l18 16 16-26 16 26 18-16-4 38z" fill="#ffd23f"/><rect x="10" y="58" width="60" height="12" rx="4" fill="#f2a516"/><circle cx="40" cy="12" r="5" fill="#ff5d8f"/><circle cx="6" cy="22" r="4" fill="#7fe0c8"/><circle cx="74" cy="22" r="4" fill="#7fe0c8"/><circle cx="40" cy="64" r="4" fill="#fbf7ff"/><circle cx="24" cy="64" r="3" fill="#fbf7ff"/><circle cx="56" cy="64" r="3" fill="#fbf7ff"/></svg>',
      '<svg viewBox="0 0 80 80"><path d="M40 6v70" stroke="#f2a516" stroke-width="7" stroke-linecap="round"/><path d="M16 10v18q0 12 24 12t24-12V10" stroke="#ffd23f" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M16 4l-5 10h10zM64 4l-5 10h10zM40 0l-5 10h10z" fill="#ffd23f"/><circle cx="40" cy="40" r="6" fill="#4de8ff"/></svg>'
    ];
    const NAMES = ['Shell', 'Clam', 'Pearl', 'Crown', 'Trident'], PTS = [1, 5, 25, 125, 625];
    const f = face('f-pearl', 'ocn', 'Pearl Merge',
      '<div class="tl" id="pm-next"><span>Next</span><i id="pm-nx"></i><small id="pm-nn"></small></div>' +
      '<div class="tl" id="pm-score"><b id="pm-s">0</b><span>score</span><small id="pm-hint">Three alike merge</small></div>' +
      '<div class="tl" id="pm-side"><small id="pm-best"></small><button class="k" id="pm-new" type="button">New tide</button></div><div id="pm-board"></div>');
    const board = K.$('pm-board'), cells = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const b = at(btn('pc6', 'Sand'), G6(c), G6(r + 2)); b.addEventListener('click', () => put(r * 6 + c)); board.appendChild(b); cells.push(b); }
    const saved = store('pearl') || {};
    let g = saved.g && saved.g.length === 24 ? saved.g : Array(24).fill(-1), next = saved.next != null ? saved.next : 0, score = saved.score || 0, best = saved.best || 0, busyM = false;
    const roll = () => { const r = Math.random(); return r < 0.04 ? 2 : r < 0.26 ? 1 : 0; };
    function save() { store('pearl', { g, next, score, best }); }
    function paint() {
      cells.forEach((b, i) => { const v = g[i]; if (b._v !== v) { b._v = v; b.innerHTML = v >= 0 ? ART[v] : ''; b.className = 'pc6' + (v >= 0 ? ' t' + v : ''); } });
      K.$('pm-nx').innerHTML = ART[next]; K.$('pm-nn').textContent = NAMES[next]; K.$('pm-s').textContent = score; K.$('pm-best').textContent = 'Best ' + best;
      const full = g.every((v) => v >= 0); f.classList.toggle('over', full); K.$('pm-hint').textContent = full ? "Tide's out!" : 'Three alike merge';
    }
    function group(i, v) { const seen = new Set([i]), st = [i]; while (st.length) { const k = st.pop(), r = (k / 6) | 0, c = k % 6; [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([y, x]) => { const j = y * 6 + x; if (y >= 0 && y < 4 && x >= 0 && x < 6 && !seen.has(j) && g[j] === v) { seen.add(j); st.push(j); } }); } return [...seen]; }
    function put(i) {
      if (busyM || g[i] >= 0 || K.busy()) { if (g[i] >= 0) snd('tick'); return; }
      g[i] = next; next = roll(); score += PTS[g[i]]; snd('pop'); paint(); merge(i, 0);
    }
    function merge(i, chain) {
      const v = g[i], grp = group(i, v);
      if (v >= 4 || grp.length < 3) { if (score > best) best = score; save(); paint(); busyM = false; return; }
      busyM = true;
      const ir = (i / 6) | 0, ic = i % 6;
      grp.forEach((j) => { if (j === i) return; const b = cells[j], r = (j / 6) | 0, c = j % 6; b.style.transform = 'translate(' + (G6(ic) - G6(c)) + 'px,' + (G6(ir + 2) - G6(r + 2)) + 'px) scale(.6)'; b.style.opacity = '0'; });
      setTimeout(() => {
        grp.forEach((j) => { if (j !== i) { g[j] = -1; cells[j].style.transform = ''; cells[j].style.opacity = ''; } });
        g[i] = v + 1; score += PTS[v + 1] * (grp.length - 2) * (chain + 1);
        snd('chime', 72 + v * 4 + chain * 2); if (v + 1 >= 2) sfx('sparkle');
        K.float(f, G6(ic) - 20, G6(ir + 2) - 10, NAMES[v + 1] + '!', '#fff');
        if (v + 1 === 3) quest('crown'); if (v + 1 === 4) quest('trident');
        paint(); cells[i].classList.add('born'); setTimeout(() => cells[i].classList.remove('born'), 300);
        merge(i, chain + 1);
      }, 220);
    }
    K.$('pm-new').addEventListener('click', () => { g = Array(24).fill(-1); next = 0; score = 0; snd('whoosh'); save(); paint(); });
    paint();
  })();

  // ============================================================ Lighthouse
  (function () {
    const f = face('f-light', 'ocn', 'Lighthouse',
      '<div id="lh-stars"></div><i id="lh-moon"></i><div id="lh-fog"></div><svg id="lh-beam" viewBox="0 0 720 720"><defs><linearGradient id="lhg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff6c2" stop-opacity=".85"/><stop offset="1" stop-color="#fff6c2" stop-opacity="0"/></linearGradient></defs><g id="lh-rot"><path d="M360 520L290 -120h140z" fill="url(#lhg)"/></g></svg>' +
      '<div id="lh-ships"></div><div id="lh-shore"><i class="rock" style="left:60px"></i><i class="rock" style="left:560px"></i><i class="rock sm" style="left:200px"></i><i class="rock sm" style="left:470px"></i></div>' +
      '<div id="lh-tower"><i class="lamp"></i></div>' +
      '<div class="tl" id="lh-saved"><b id="lh-n">0</b><span>ships saved</span><em id="lh-lives"></em></div>' +
      '<div class="tl" id="lh-side"><small id="lh-best"></small><button class="k" id="lh-go" type="button">Light up</button></div><div id="lh-say">Tap a ship to swing the beam onto it</div>');
    const SHIP = '<svg viewBox="0 0 120 90"><path d="M58 6v56" stroke="#3b3a48" stroke-width="4"/><path d="M60 10l38 44H60z" fill="#e9e4f4"/><path d="M56 16L24 54h32z" fill="#d6d0e6"/><path d="M8 62h104l-16 22H22z" fill="#7a4a2e"/><path d="M8 62h104" stroke="#5a3420" stroke-width="5"/><circle cx="40" cy="72" r="4" fill="#ffe28a"/><circle cx="60" cy="72" r="4" fill="#ffe28a"/><circle cx="80" cy="72" r="4" fill="#ffe28a"/></svg>';
    const rot = K.$('lh-rot'), wrap = K.$('lh-ships');
    let ang = 0, target = 0, aim = null, ships = [], run = false, saved = 0, lives = 3, spawnT = 0, best = store('light') || 0;
    for (let i = 0; i < 40; i++) { const s = el('i'); at(s, (i * 157) % 700 + 10, (i * 97) % 230 + 10); s.style.opacity = .3 + (i % 5) * .14; K.$('lh-stars').appendChild(s); }
    const angTo = (x, y) => Math.atan2(x - 360, 520 - y) * 180 / Math.PI;
    function lives_() { K.$('lh-lives').innerHTML = [0, 1, 2].map((i) => '<i class="' + (i < lives ? 'on' : '') + '"></i>').join(''); }
    function spawn() {
      const b = btn('ship', 'Ship'); b.innerHTML = SHIP + '<u></u>'; wrap.appendChild(b);
      const s = { el: b, x: 70 + Math.random() * 520, y: -40, vx: (Math.random() - .5) * 18, v: 16 + Math.min(26, saved * 1.4) + Math.random() * 8, lit: 0, safe: false, dead: false };
      b.addEventListener('click', () => { if (!run || s.safe || s.dead) return; aim = s; snd('tick'); });
      ships.push(s);
    }
    const lp = K.loop(f, (dt) => {
      if (aim && !aim.safe && !aim.dead) target = Math.max(-72, Math.min(72, angTo(aim.x + 50, aim.y + 40)));
      const d = target - ang; ang += Math.sign(d) * Math.min(Math.abs(d), 110 * dt); rot.setAttribute('transform', 'rotate(' + ang.toFixed(1) + ' 360 520)');
      if (!run) return;
      spawnT -= dt; if (spawnT <= 0 && ships.filter((s) => !s.safe && !s.dead).length < 2 + Math.min(2, saved / 5 | 0)) { spawn(); spawnT = Math.max(1.6, 4.2 - saved * 0.15); }
      ships.forEach((s) => {
        if (s.dead) return;
        if (s.safe) { s.y -= 60 * dt; s.x += s.vx * dt * 3; s.el.style.opacity = Math.max(0, (s.y + 60) / 200); if (s.y < -100) { s.dead = true; s.el.remove(); } }
        else {
          s.y += s.v * dt; s.x = Math.max(20, Math.min(600, s.x + s.vx * dt));
          const inBeam = Math.abs(angTo(s.x + 50, s.y + 40) - ang) < 9;
          s.lit = inBeam ? s.lit + dt : Math.max(0, s.lit - dt * 0.5);
          s.el.classList.toggle('lit', inBeam); s.el.style.setProperty('--p', Math.min(1, s.lit / 0.9));
          if (s.lit >= 0.9) { s.safe = true; saved++; K.$('lh-n').textContent = saved; sfx('horn'); s.el.classList.add('safe'); if (aim === s) aim = null; if (saved > best) { best = saved; store('light', best); } if (saved >= 15) quest('ships15'); }
          else if (s.y > 400) { s.dead = true; s.el.classList.add('wreck'); sfx('splash', 1); snd('boom'); lives--; lives_(); if (aim === s) aim = null; setTimeout(() => s.el.remove(), 900); if (lives <= 0) end(); }
        }
        s.el.style.transform = 'translate(' + s.x.toFixed(1) + 'px,' + s.y.toFixed(1) + 'px)';
      });
      ships = ships.filter((s) => !s.dead || s.el.isConnected);
    });
    function end() { run = false; K.$('lh-go').hidden = false; K.$('lh-go').textContent = 'Again'; K.$('lh-say').textContent = 'Saved ' + saved + ' ships · best ' + best; K.$('lh-say').hidden = false; K.$('lh-best').textContent = 'Best ' + best; f.classList.remove('live'); }
    K.$('lh-go').addEventListener('click', () => {
      ships.forEach((s) => s.el.remove()); ships = []; run = true; saved = 0; lives = 3; spawnT = 0.3; aim = null; lives_(); K.$('lh-n').textContent = 0;
      K.$('lh-go').hidden = true; K.$('lh-say').hidden = true; f.classList.add('live'); snd('coin'); lp.start();
    });
    K.$('lh-best').textContent = best ? 'Best ' + best : 'Guide ships home';
    lives_();
    // idle: the beam sweeps slowly
    let sweep = 0; setInterval(() => { if (!run && !f.hidden) { sweep += 1; target = Math.sin(sweep / 4) * 60; lp.start(); } }, 400);
  })();

  // ============================================================ Aquarium
  (function () {
    const COLS = [['#ff7a2a', '#ffd23f'], ['#4de8ff', '#2f6fdf'], ['#ff5d8f', '#ffd0dc'], ['#a6e36b', '#2fa77a'], ['#ffe14d', '#ff8a3d'], ['#b9a9ff', '#6a4ce0'], ['#ffffff', '#ff6b5b']];
    const f = face('f-aqua', 'ocn', 'Aquarium',
      '<div id="aq-light"></div><div id="aq-sand"></div><svg id="aq-deco" viewBox="0 0 720 720">' +
      '<g fill="#2fa77a"><path d="M70 700q-30-120 10-220 20 110 0 220z"/><path d="M110 700q10-150 50-230-6 130-30 230z" fill="#46c08a"/><path d="M640 700q30-140-6-260-30 130-14 260z"/><path d="M600 700q-14-110 20-180 0 100-4 180z" fill="#46c08a"/></g>' +
      '<g transform="translate(300 556)"><rect x="0" y="40" width="120" height="110" fill="#c9a7ff"/><rect x="-12" y="0" width="40" height="150" fill="#b48cf5"/><rect x="92" y="0" width="40" height="150" fill="#b48cf5"/><path d="M-12 0h8v-12h8v12h8v-12h8v12h8M92 0h8v-12h8v12h8v-12h8v12h8" stroke="#b48cf5" stroke-width="0" fill="#b48cf5"/><rect x="-12" y="-12" width="10" height="14" fill="#b48cf5"/><rect x="6" y="-12" width="10" height="14" fill="#b48cf5"/><rect x="92" y="-12" width="10" height="14" fill="#b48cf5"/><rect x="110" y="-12" width="10" height="14" fill="#b48cf5"/><path d="M42 150v-46a18 18 0 0 1 36 0v46z" fill="#4a2f7a"/><rect x="0" y="16" width="10" height="20" rx="5" fill="#4a2f7a"/><rect x="110" y="16" width="10" height="20" rx="5" fill="#4a2f7a"/></g>' +
      '<g fill="#ff8fab"><circle cx="230" cy="690" r="14"/><circle cx="500" cy="694" r="10" fill="#ffd23f"/><circle cx="540" cy="684" r="7" fill="#fff"/></g></svg>' +
      '<div id="aq-bubbles"><i style="left:356px;animation-delay:0s"></i><i style="left:370px;animation-delay:1.1s"></i><i style="left:350px;animation-delay:2.2s"></i><i style="left:120px;animation-delay:.6s"></i><i style="left:620px;animation-delay:1.7s"></i></div>' +
      '<div id="aq-food"></div><div id="aq-fish"></div>' +
      '<button class="k aqk" id="aq-feed" type="button"><svg viewBox="0 0 60 60"><rect x="14" y="18" width="32" height="38" rx="6" fill="#ff8a3d"/><rect x="12" y="8" width="36" height="12" rx="4" fill="#3a2a24"/><circle cx="24" cy="36" r="3" fill="#fff"/><circle cx="34" cy="44" r="3" fill="#fff"/><circle cx="36" cy="30" r="3" fill="#fff"/></svg>Feed</button>' +
      '<button class="k aqk" id="aq-add" type="button"><svg viewBox="0 0 60 60"><path d="M30 10v40M10 30h40" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></svg>Fish</button>');
    const tank = K.$('aq-fish'), food = K.$('aq-food');
    const mk = (c1, c2) => '<svg viewBox="0 0 120 70"><path d="M92 35L118 10q-8 25 0 50z" fill="' + c2 + '"/><path d="M50 12q20-16 36 2l-10 8z" fill="' + c2 + '"/><path d="M56 56q12 14 26 2l-8-8z" fill="' + c2 + '"/><ellipse cx="56" cy="35" rx="44" ry="25" fill="' + c1 + '"/><path d="M60 14q-10 21 0 42" stroke="' + c2 + '" stroke-width="7" fill="none" opacity=".8"/><path d="M18 44q14 6 26 0" stroke="#1a1a2a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="28" cy="30" r="8" fill="#fff"/><circle cx="26" cy="30" r="4.4" fill="#1a1a2a"/><circle cx="24" cy="28" r="1.6" fill="#fff"/></svg>';
    let fish = [], pellets = [];
    const saved = store('aqua') || [{ c: 0, s: 1 }, { c: 1, s: 1 }, { c: 2, s: 0.9 }];
    function add(d) {
      if (fish.length >= 7) return;
      const b = btn('afish', 'Fish'); b.innerHTML = '<i>' + mk(...COLS[d.c % COLS.length]) + '</i>'; tank.appendChild(b);
      const o = { el: b, c: d.c, s: d.s, x: 80 + Math.random() * 480, y: 80 + Math.random() * 300, vx: 30, vy: 0, tx: 300, ty: 200, face: 1, trick: 0, wait: 0 };
      b.addEventListener('click', () => { if (o.trick > 0) return; o.trick = 0.8; b.classList.remove('spin'); void b.offsetWidth; b.classList.add(pick(['spin', 'leap'])); sfx('drip', 80 + Math.random() * 10); snd('note', pick([72, 76, 79, 84])); bubble(o.x + 60, o.y + 20); });
      newTarget(o); fish.push(o);
    }
    function newTarget(o) { o.tx = 40 + Math.random() * 520; o.ty = 60 + Math.random() * 380; }
    function save() { store('aqua', fish.map((o) => ({ c: o.c, s: +o.s.toFixed(2) }))); }
    function bubble(x, y) { const b = el('i', 'pop'); at(b, x, y); food.appendChild(b); setTimeout(() => b.remove(), 900); }
    const lp = K.loop(f, (dt) => {
      pellets.forEach((p) => { p.y = Math.min(640, p.y + 40 * dt); p.age += dt; p.el.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)'; });
      pellets = pellets.filter((p) => { if (p.age > 9 || p.eaten) { p.el.remove(); return false; } return true; });
      fish.forEach((o) => {
        o.trick = Math.max(0, o.trick - dt);
        let tx = o.tx, ty = o.ty, sp = 50;
        let near = null, nd = 1e9; pellets.forEach((p) => { const d = Math.hypot(p.x - (o.x + 20), p.y - (o.y + 30)); if (d < nd) { nd = d; near = p; } });
        if (near) { tx = near.x - 20; ty = near.y - 30; sp = 120; if (nd < 26 * o.s) { near.eaten = true; o.s = Math.min(1.6, o.s + 0.05); sfx('drip', 90); save(); } }
        const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy);
        if (!near && d < 20) { newTarget(o); }
        o.vx += (dx / (d || 1) * sp - o.vx) * Math.min(1, dt * 1.6); o.vy += (dy / (d || 1) * sp * 0.6 - o.vy) * Math.min(1, dt * 1.6);
        o.x += o.vx * dt; o.y += o.vy * dt; o.x = Math.max(10, Math.min(560, o.x)); o.y = Math.max(30, Math.min(490, o.y));
        if (Math.abs(o.vx) > 6) o.face = o.vx < 0 ? 1 : -1;
        o.el.style.transform = 'translate(' + o.x.toFixed(1) + 'px,' + o.y.toFixed(1) + 'px) scale(' + (o.s * o.face).toFixed(3) + ',' + o.s.toFixed(3) + ')';
      });
    });
    K.$('aq-feed').addEventListener('click', () => {
      for (let i = 0; i < 6; i++) { const p = { el: el('i', 'pel'), x: 120 + Math.random() * 480, y: 20 + Math.random() * 30, age: 0 }; food.appendChild(p.el); pellets.push(p); }
      sfx('drip', 84); setTimeout(() => sfx('drip', 88), 90);
    });
    K.$('aq-add').addEventListener('click', () => { if (fish.length >= 7) { snd('buzz'); return; } add({ c: (Math.random() * COLS.length) | 0, s: 0.75 }); save(); sfx('splash'); K.$('aq-add').disabled = fish.length >= 7; });
    saved.forEach(add); K.$('aq-add').disabled = fish.length >= 7;
    new MutationObserver(() => { if (!f.hidden) lp.start(); else lp.stop(); }).observe(f, { attributes: true, attributeFilter: ['hidden'] });
  })();

  // ============================================================ Crab Race
  (function () {
    const CRABS = [['Pinchy', '#e8402f', '#ff8a6e'], ['Sandy', '#f29a1c', '#ffd27a'], ['Clawdia', '#7a5cf0', '#b9a9ff']];
    const crab = (c1, c2) => '<svg viewBox="0 0 150 110"><g class="legs" stroke="' + c1 + '" stroke-width="7" stroke-linecap="round" fill="none"><path d="M40 70l-22 14-6 18M48 76l-16 18-2 14M102 76l16 18 2 14M110 70l22 14 6 18"/></g>' +
      '<g stroke="' + c1 + '" stroke-width="8" stroke-linecap="round" fill="none"><path d="M36 54L18 40M114 54l18-14"/></g><path d="M4 34q4-24 22-22l-6 10 12 0q0 18-18 20z" fill="' + c1 + '"/><path d="M146 34q-4-24-22-22l6 10-12 0q0 18 18 20z" fill="' + c1 + '"/>' +
      '<ellipse cx="75" cy="66" rx="44" ry="30" fill="' + c1 + '"/><ellipse cx="75" cy="58" rx="30" ry="14" fill="' + c2 + '" opacity=".6"/><path d="M62 40V20M88 40V20" stroke="' + c1 + '" stroke-width="6"/><circle cx="62" cy="18" r="10" fill="#fff"/><circle cx="88" cy="18" r="10" fill="#fff"/><circle cx="63" cy="19" r="5" fill="#1a1a2a"/><circle cx="87" cy="19" r="5" fill="#1a1a2a"/><path d="M64 78q11 8 22 0" stroke="#1a1a2a" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
    const f = face('f-crab', 'ocn', 'Crab Race', '<div id="cr-lanes"><i></i><i></i><i></i></div><i id="cr-finish"></i><div id="cr-crabs"></div><div id="cr-msg"><b id="cr-big">Pick a crab!</b><span id="cr-sub">Then tap it to cheer it on</span><button class="k" id="cr-go" type="button" hidden>Race again</button></div>');
    const crabs = CRABS.map(([n, a, b2], i) => {
      const b = btn('crab', n); b.innerHTML = crab(a, b2) + '<u>' + n + '</u><em>You</em>'; at(b, 24, T(i) + 20); K.$('cr-crabs').appendChild(b);
      const o = { el: b, n, x: 0, v: 0, boost: 0, burst: 0 }; b.addEventListener('click', () => tap(i)); return o;
    });
    let st = 'pick', mine = -1, streak = store('crabs') || 0, cd = 0, winner = -1;
    const big = K.$('cr-big'), sub = K.$('cr-sub'), go = K.$('cr-go');
    const lp = K.loop(f, (dt) => {
      if (st === 'count') { cd -= dt; const n = Math.ceil(cd); if (n !== +big.dataset.n && n > 0) { big.dataset.n = n; big.textContent = n; snd('beep', 76); } if (cd <= 0) { st = 'race'; big.textContent = 'Go!'; snd('beep', 88); setTimeout(() => { if (st === 'race') K.$('cr-msg').classList.add('hide'); }, 500); } return; }
      if (st !== 'race') return false;
      crabs.forEach((c, i) => {
        if (i === mine) { c.boost *= Math.pow(0.25, dt); c.v = 46 + c.boost; }
        else { c.burst -= dt; if (c.burst <= 0) { c.burst = 0.4 + Math.random() * 0.8; c.boost = 25 + Math.random() * 70; } c.v = 48 + c.boost; }
        c.x += c.v * dt; c.el.style.transform = 'translateX(' + c.x.toFixed(1) + 'px)';
        if (c.x >= 490 && winner < 0) winner = i;
      });
      if (winner >= 0) { finish(); return false; }
    });
    function tap(i) {
      if (st === 'pick') {
        mine = i; crabs.forEach((c, k) => c.el.classList.toggle('mine', k === i)); snd('pop'); start(); return;
      }
      if (st === 'race' && i === mine) { const c = crabs[i]; c.boost = Math.min(150, c.boost + 20); snd('tick'); c.el.classList.remove('cheer'); void c.el.offsetWidth; c.el.classList.add('cheer'); }
      else if (st === 'race') snd('tick');
    }
    function start() {
      st = 'count'; cd = 3; winner = -1; big.dataset.n = 0; sub.textContent = 'Tap ' + crabs[mine].n + ' as fast as you can!'; go.hidden = true; K.$('cr-msg').classList.remove('hide');
      crabs.forEach((c) => { c.x = 0; c.boost = 0; c.burst = 0; c.el.style.transform = ''; }); f.classList.add('racing'); lp.start();
    }
    function finish() {
      st = 'done'; f.classList.remove('racing'); const won = winner === mine;
      streak = won ? streak + 1 : 0; store('crabs', streak); if (streak >= 3) quest('crab3');
      big.textContent = won ? 'You win!' : crabs[winner].n + ' wins'; sub.textContent = won ? (streak > 1 ? streak + ' wins in a row!' : 'What a sprint!') : 'Cheer harder next time';
      K.$('cr-msg').classList.remove('hide'); go.hidden = false; won ? snd('fanfare') : snd('buzz'); crabs[winner].el.classList.add('champ');
    }
    go.addEventListener('click', () => { st = 'pick'; crabs.forEach((c) => { c.x = 0; c.el.style.transform = ''; c.el.classList.remove('mine', 'champ'); }); big.textContent = 'Pick a crab!'; sub.textContent = 'Then tap it to cheer it on'; go.hidden = true; snd('tick'); });
  })();
})();
