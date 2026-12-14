// The Snow Day cube: Penguin Slide, Ski Slalom, Snowball Toss, Snowflake Maker, Snowman, Aurora.
(function () {
  'use strict';
  const K = window.CubeKit, { el, btn, at, T, pick, store, snd, sfx, quest, face } = K;
  const G6 = (i) => 240 * (i >> 1) + 19 + (i & 1) * 108;
  const PENGUIN = '<svg viewBox="0 0 100 110"><ellipse cx="50" cy="104" rx="30" ry="6" fill="rgba(30,60,110,.25)"/><path d="M50 6C24 6 14 34 14 62s14 44 36 44 36-16 36-44S76 6 50 6z" fill="#1d2a4a"/><path d="M50 30c-16 0-24 18-24 36s10 32 24 32 24-14 24-32-8-36-24-36z" fill="#fbfdff"/>' +
    '<path d="M14 60q-12 14-6 28 10-8 12-20zM86 60q12 14 6 28-10-8-12-20z" fill="#1d2a4a"/><circle cx="38" cy="36" r="6" fill="#fff"/><circle cx="62" cy="36" r="6" fill="#fff"/><circle cx="39" cy="37" r="3.4" fill="#1d2a4a"/><circle cx="61" cy="37" r="3.4" fill="#1d2a4a"/><path d="M42 46h16l-8 10z" fill="#ffb02e"/><ellipse cx="32" cy="50" rx="5" ry="3" fill="#ffb3c7"/><ellipse cx="68" cy="50" rx="5" ry="3" fill="#ffb3c7"/><path d="M30 104h14l-4-6zM56 104h14l-10-6z" fill="#ffb02e"/></svg>';

  // ============================================================ Penguin Slide
  (function () {
    const LV = ['#..#../F...../.#...#/..#P.#/#..#..', '#...../.....F/....P./...#.#/..#.#.', '.#.#.#/F...../.#P.../....#./.##...', '.##..F/.#..../#....#/#P.##./#.....', '.....#/....##/.....F/#..#../#P#...', '#.##.P/#...../..#.#./....../F#....', '...F../....#./#.#..#/.P..../.....#', '....../##...F/.#...#/..#.../.....P', 'F.#..P/...#../#...../..##../......', '..#.../...#.#/.#..../....../.F#..P',
      '.F...P/....../...#.#/#...##/.###..', '#P#.../..#..#/...#../##..../#...F.', 'P#..#./...##./..#.../..F..#/##..#.', '..##.#/#..#.P/#...../....##/..#F..', '..F.../....../.#..../...##./..#.P.', '##..../F#..#./...##./...#../#..#P.', 'F....#/##.#../#.#.../.P#.../....#.', '#....#/#..#.#/...#../..#P#F/.....#', '..F..#/#...../.#..../....../...##P', '.#..../....##/....../F..#../..#.#P'];
    const PAR = [2, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9, 10];
    const ROCK = '<svg viewBox="0 0 94 94"><path d="M10 80q-6-30 14-48 16-16 34-10 26 6 28 36 2 18-8 24z" fill="#8a9bb8"/><path d="M14 46q8-22 30-26 22-2 34 14-20-6-36 0t-28 12z" fill="#fff"/><path d="M26 70q14 6 30 2" stroke="#6a7b98" stroke-width="5" fill="none" stroke-linecap="round"/></svg>';
    const FISHI = '<svg viewBox="0 0 94 94"><ellipse cx="47" cy="78" rx="30" ry="7" fill="rgba(30,60,110,.18)"/><path d="M70 46l18-14v28z" fill="#ff8a3d"/><ellipse cx="44" cy="46" rx="30" ry="18" fill="#ffb02e"/><circle cx="28" cy="42" r="5" fill="#fff"/><circle cx="27" cy="42" r="2.6" fill="#1d2a4a"/><path d="M44 34q8 12 0 24" stroke="#ff8a3d" stroke-width="4" fill="none"/></svg>';
    const f = face('f-penguin', 'snw', 'Penguin Slide',
      '<div class="chip2" id="pg-lvl"><button type="button" id="pg-prev" aria-label="Previous level">‹</button><span>Level <b id="pg-n">1</b></span><button type="button" id="pg-next" aria-label="Next level">›</button></div>' +
      '<div class="chip2" id="pg-mv"><span>Moves <b id="pg-m">0</b></span><small id="pg-par"></small></div>' +
      '<button class="k" id="pg-reset" type="button">Restart</button><div id="pg-board"></div><div id="pg-pen">' + PENGUIN + '</div><div id="pg-win"><b>Fish!</b><span id="pg-ws"></span></div>');
    const board = K.$('pg-board'), pen = K.$('pg-pen'), cells = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { const b = at(btn('ice', 'Ice'), G6(c), G6(r + 1)); b.addEventListener('click', () => tap(r, c)); board.appendChild(b); cells.push(b); }
    let prog = store('penguin') || { at: 0, max: 0 }, g = [], pr = 0, pc = 0, moves = 0, moving = false, won = false;
    function load(i) {
      prog.at = Math.max(0, Math.min(Math.min(19, prog.max), i)); store('penguin', prog);
      g = LV[prog.at].split('/').map((row) => row.split('')); moves = 0; won = false; f.classList.remove('won');
      g.forEach((row, r) => row.forEach((ch, c) => { const b = cells[r * 6 + c]; b.className = 'ice' + (ch === '#' ? ' rock' : ch === 'F' ? ' fish' : ''); b.innerHTML = ch === '#' ? ROCK : ch === 'F' ? FISHI : ''; if (ch === 'P') { pr = r; pc = c; } }));
      pen.style.transition = 'none'; put(); void pen.offsetWidth; pen.style.transition = '';
      K.$('pg-n').textContent = prog.at + 1; K.$('pg-m').textContent = 0; K.$('pg-par').textContent = 'Best route ' + PAR[prog.at];
      K.$('pg-prev').disabled = prog.at === 0; K.$('pg-next').disabled = prog.at >= Math.min(19, prog.max);
    }
    function put() { pen.style.transform = 'translate(' + (G6(pc) - 3) + 'px,' + (G6(pr + 1) - 14) + 'px)'; }
    function tap(r, c) {
      if (moving || won || K.busy()) return;
      if (r !== pr && c !== pc) { snd('tick'); pen.classList.remove('huh'); void pen.offsetWidth; pen.classList.add('huh'); return; }
      if (r === pr && c === pc) return;
      const dr = Math.sign(r - pr), dc = Math.sign(c - pc); let rr = pr, cc = pc, n = 0;
      while (rr + dr >= 0 && rr + dr < 5 && cc + dc >= 0 && cc + dc < 6 && g[rr + dr][cc + dc] !== '#') { rr += dr; cc += dc; n++; }
      if (!n) { snd('tick'); return; }
      moving = true; moves++; K.$('pg-m').textContent = moves; pen.style.transitionDuration = (0.08 * n + 0.08) + 's'; pr = rr; pc = cc; put(); sfx('swish');
      pen.classList.toggle('flip', dc > 0);
      setTimeout(() => {
        moving = false; sfx('crunch');
        if (g[pr][pc] === 'F') {
          won = true; f.classList.add('won'); snd('fanfare'); const lv = prog.at + 1;
          K.$('pg-ws').textContent = moves <= PAR[prog.at] ? 'Perfect route!' : 'Cleared in ' + moves + ' moves';
          prog.max = Math.max(prog.max, Math.min(19, lv)); if (lv >= 10) quest('penguin'); if (lv >= 20) { quest('penguin20'); prog.max = 19; } store('penguin', prog);
          setTimeout(() => { if (lv < 20) load(lv); else K.$('pg-ws').textContent = 'All 20 levels done!'; }, 1500);
        }
      }, (0.08 * n + 0.08) * 1000);
    }
    K.$('pg-reset').addEventListener('click', () => { snd('tick'); load(prog.at); });
    K.$('pg-prev').addEventListener('click', () => { snd('tick'); load(prog.at - 1); });
    K.$('pg-next').addEventListener('click', () => { snd('tick'); load(prog.at + 1); });
    load(prog.at);
  })();

  // ============================================================ Ski Slalom
  (function () {
    const SKIER = '<svg viewBox="0 0 100 120"><path d="M30 8v104M70 8v104" stroke="#1d2a4a" stroke-width="8" stroke-linecap="round"/><path d="M34 70q16 10 32 0V44q-16-8-32 0z" fill="#e8303a"/><path d="M34 44q-14 4-20 22M66 44q14 4 20 22" stroke="#e8303a" stroke-width="9" stroke-linecap="round"/>' +
      '<circle cx="50" cy="30" r="16" fill="#ffd9c0"/><path d="M34 26q0-18 16-18t16 18z" fill="#3a6ff0"/><circle cx="50" cy="8" r="6" fill="#fff"/><rect x="36" y="26" width="28" height="10" rx="5" fill="#1d2a4a"/><rect x="40" y="28" width="8" height="5" rx="2" fill="#7fe0ff"/><rect x="52" y="28" width="8" height="5" rx="2" fill="#7fe0ff"/><path d="M14 66l-6 40M86 66l6 40" stroke="#6a7b98" stroke-width="3"/></svg>';
    const TREE = '<svg viewBox="0 0 80 110"><path d="M40 4L8 70h64z" fill="#2c6e49"/><path d="M40 30L4 96h72z" fill="#245c3c"/><path d="M40 4L24 36q16 6 32 0z" fill="#fff"/><rect x="34" y="94" width="12" height="14" fill="#6b4a35"/></svg>';
    const f = face('f-ski', 'snw', 'Ski Slalom',
      '<div id="sk-snow"></div><div id="sk-gates"></div><div id="sk-trail"></div><div id="sk-skier">' + SKIER + '</div>' +
      '<button class="skz" id="sk-l" type="button" aria-label="Left"><i>‹</i></button><button class="skz" id="sk-r" type="button" aria-label="Right"><i>›</i></button>' +
      '<div class="chip2" id="sk-score"><span>Gates <b id="sk-n">0</b></span></div>' +
      '<div class="tl" id="sk-card"><b id="sk-title">Ski Slalom</b><span id="sk-sub">Tap left or right to steer through every gate</span><button class="k" id="sk-go" type="button">Go</button></div>');
    const LX = [120, 360, 600], skier = K.$('sk-skier'), gw = K.$('sk-gates');
    let lane = 1, sx = 360, gates = [], run = false, passed = 0, speed = 230, nextY = 0, best = store('ski') || 0, lean = 0;
    for (let i = 0; i < 8; i++) { const t = el('i', 'sktree'); t.innerHTML = TREE; at(t, i % 2 ? 668 : -28, 90 * i); K.$('sk-snow').appendChild(t); }
    const trees = [...K.$('sk-snow').children];
    function gate(y) {
      const l = (gates.length && Math.random() < .7) ? Math.max(0, Math.min(2, gates[gates.length - 1].l + (Math.random() < .5 ? -1 : 1))) : (Math.random() * 3) | 0;
      const d = el('div', 'gate ' + (passed % 2 ? 'blue' : 'red')); d.innerHTML = '<i></i><i></i><u></u>'; gw.appendChild(d);
      const o = { l, y, el: d, judged: false }; d.style.left = (LX[l] - 95) + 'px'; gates.push(o); return o;
    }
    const lp = K.loop(f, (dt) => {
      sx += (LX[lane] - sx) * Math.min(1, dt * 16); lean = (LX[lane] - sx) / 240;
      skier.style.transform = 'translate(' + (sx - 50).toFixed(1) + 'px,96px) rotate(' + (-lean * 30).toFixed(1) + 'deg)';
      if (!run) return false;
      const dy = speed * dt;
      trees.forEach((t, i) => { let y = parseFloat(t.style.top) - dy; if (y < -120) y += 720; t.style.top = y.toFixed(1) + 'px'; });
      gates.forEach((o) => { o.y -= dy; o.el.style.transform = 'translateY(' + o.y.toFixed(1) + 'px)'; });
      nextY -= dy; if (nextY <= 0) { gate(760); nextY = Math.max(190, 330 - passed * 3); }
      gates.forEach((o) => {
        if (!o.judged && o.y <= 150) {
          o.judged = true;
          if (Math.abs(sx - LX[o.l]) < 70) { passed++; o.el.classList.add('ok'); K.$('sk-n').textContent = passed; speed = Math.min(640, 230 + passed * 10); snd('note', 72 + (passed % 8) * 2); if (passed >= 25) quest('ski'); if (passed >= 50) quest('ski50'); }
          else crash();
        }
      });
      gates = gates.filter((o) => { if (o.y < -140) { o.el.remove(); return false; } return true; });
      const tr = el('i'); at(tr, sx - 20, 210); K.$('sk-trail').appendChild(tr); if (K.$('sk-trail').children.length > 14) K.$('sk-trail').firstChild.remove();
      [...K.$('sk-trail').children].forEach((t) => { t.style.top = (parseFloat(t.style.top) - dy) + 'px'; });
    });
    function crash() {
      run = false; skier.classList.add('crash'); snd('boom'); sfx('crunch');
      if (passed > best) { best = passed; store('ski', best); }
      setTimeout(() => { K.$('sk-title').textContent = passed + ' gates'; K.$('sk-sub').textContent = passed >= best ? 'New best!' : 'Best ' + best + '. Have another run!'; K.$('sk-go').textContent = 'Again'; K.$('sk-card').hidden = false; }, 700);
    }
    function steer(d) { if (!run) return; const n = Math.max(0, Math.min(2, lane + d)); if (n !== lane) { lane = n; sfx('swish'); lp.start(); } }
    K.$('sk-l').addEventListener('click', () => steer(-1));
    K.$('sk-r').addEventListener('click', () => steer(1));
    K.$('sk-go').addEventListener('click', () => {
      gates.forEach((o) => o.el.remove()); gates = []; K.$('sk-trail').textContent = ''; passed = 0; speed = 230; nextY = 120; lane = 1; run = true;
      skier.classList.remove('crash'); K.$('sk-n').textContent = 0; K.$('sk-card').hidden = true; snd('coin'); lp.start();
    });
    K.$('sk-sub').textContent = best ? 'Best ' + best + ' gates. Tap left or right to steer.' : 'Tap left or right to steer through every gate';
    lp.start();
  })();

  // ============================================================ Snowball Toss
  (function () {
    const TGT = ['<svg viewBox="0 0 150 150"><circle cx="75" cy="104" r="40" fill="#fff"/><circle cx="75" cy="56" r="30" fill="#fff"/><circle cx="64" cy="50" r="4" fill="#1d2a4a"/><circle cx="86" cy="50" r="4" fill="#1d2a4a"/><path d="M75 58l20 6-20 2z" fill="#ff8a3d"/><path d="M52 32h46l-6-30H58z" fill="#1d2a4a"/><rect x="46" y="28" width="58" height="8" rx="4" fill="#1d2a4a"/><path d="M50 80q25 10 50 0v10q-25 10-50 0z" fill="#e8303a"/><circle cx="75" cy="104" r="40" fill="none" stroke="#c9d8ef" stroke-width="3"/></svg>',
      PENGUIN.replace('viewBox="0 0 100 110"', 'viewBox="-25 -20 150 150"'),
      '<svg viewBox="0 0 150 150"><g fill="#d9dde6" stroke="#8a93a8" stroke-width="3"><rect x="20" y="96" width="36" height="48" rx="4"/><rect x="57" y="96" width="36" height="48" rx="4"/><rect x="94" y="96" width="36" height="48" rx="4"/><rect x="38" y="46" width="36" height="48" rx="4"/><rect x="76" y="46" width="36" height="48" rx="4"/><rect x="57" y="-2" width="36" height="46" rx="4"/></g><g fill="#e8303a"><rect x="20" y="110" width="36" height="12"/><rect x="57" y="110" width="36" height="12"/><rect x="94" y="110" width="36" height="12"/><rect x="38" y="60" width="36" height="12"/><rect x="76" y="60" width="36" height="12"/><rect x="57" y="12" width="36" height="12"/></g></svg>'];
    const f = face('f-toss', 'snw', 'Snowball Toss',
      '<div id="ts-fence"></div><div id="ts-tgt"></div><div id="ts-aims"><i></i><i></i><i></i></div><div id="ts-balls"></div>' +
      '<div id="ts-kid"><svg viewBox="0 0 160 180"><ellipse cx="80" cy="172" rx="60" ry="8" fill="rgba(80,0,20,.2)"/><path d="M44 170v-60q0-30 36-30t36 30v60z" fill="#2f6fdf"/><path d="M44 120h72" stroke="#ffe14d" stroke-width="8"/><circle cx="80" cy="56" r="34" fill="#ffd9c0"/><path d="M44 52q0-38 36-38t36 38z" fill="#e8303a"/><circle cx="80" cy="12" r="12" fill="#fff"/><path d="M44 52h72" stroke="#fff" stroke-width="10" stroke-linecap="round"/><circle cx="68" cy="64" r="4" fill="#1d2a4a"/><circle cx="92" cy="64" r="4" fill="#1d2a4a"/><path d="M72 78q8 6 16 0" stroke="#1d2a4a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M116 120l22-34" stroke="#2f6fdf" stroke-width="16" stroke-linecap="round"/><circle cx="140" cy="82" r="14" fill="#fff"/></svg></div>' +
      '<div class="tl" id="ts-hits"><b id="ts-n">0</b><span>hits</span><small id="ts-best"></small></div>' +
      '<div class="tl" id="ts-side"><div id="ts-left"></div><button class="k" id="ts-go" type="button">Play</button></div>' +
      '<button class="tsz" type="button" aria-label="Throw left"></button><button class="tsz" type="button" aria-label="Throw middle"></button><button class="tsz" type="button" aria-label="Throw right"></button><div id="ts-say">Tap a lane to throw. Aim ahead: snowballs take a moment!</div>');
    const tgt = K.$('ts-tgt'), CX = [120, 360, 600];
    let run = false, tx = 100, dir = 1, speed = 150, hits = 0, left = 12, flying = null, best = store('toss') || 0, kind = 0;
    const zs = [...f.querySelectorAll('.tsz')]; zs.forEach((z, i) => { at(z, i * 240, 0, 240, 470); z.addEventListener('click', () => throwAt(i)); });
    function dress() { kind = (kind + 1) % TGT.length; tgt.innerHTML = TGT[kind]; }
    function balls() { K.$('ts-left').innerHTML = '<i></i>'.repeat(left); }
    const lp = K.loop(f, (dt) => {
      tx += dir * speed * dt; if (tx > 570) { tx = 570; dir = -1; } if (tx < 0) { tx = 0; dir = 1; }
      tgt.style.transform = 'translateX(' + tx.toFixed(1) + 'px)';
      if (flying) {
        const b = flying; b.t = Math.min(1, b.t + dt / 0.72); const e = b.t;
        const x = 345 + (b.x - 345) * e, y = 560 + (110 - 560) * e - Math.sin(e * Math.PI) * 140, s = 1 - e * 0.5;
        b.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + s.toFixed(2) + ')';
        if (b.t >= 1) land(b);
      }
      if (!run && !flying) return false;
    });
    function throwAt(i) {
      if (!run || flying || K.busy()) return;
      left--; balls(); const e = el('i', 'ball'); K.$('ts-balls').appendChild(e); flying = { el: e, x: CX[i] - 15, t: 0, i }; sfx('swish');
      const a = K.$('ts-aims').children[i]; a.classList.remove('on'); void a.offsetWidth; a.classList.add('on');
    }
    function land(b) {
      flying = null; const hit = Math.abs(tx + 75 - CX[b.i]) < 74;
      b.el.classList.add('splat'); setTimeout(() => b.el.remove(), 600); sfx('crunch');
      if (hit) {
        hits++; K.$('ts-n').textContent = hits; speed += 22; snd('coin'); tgt.classList.remove('hit'); void tgt.offsetWidth; tgt.classList.add('hit');
        K.float(f, CX[b.i] - 30, 60, pick(['Bonk!', 'Splat!', 'Got it!', 'Direct hit!']), '#fff');
        if (hits >= 10) quest('toss10'); setTimeout(dress, 380);
      }
      if (left <= 0) end();
    }
    function end() {
      run = false; if (hits > best) { best = hits; store('toss', best); } K.$('ts-best').textContent = 'Best ' + best;
      K.$('ts-go').textContent = 'Again'; K.$('ts-go').hidden = false; K.$('ts-say').textContent = hits + ' out of 12! ' + (hits >= 8 ? 'Snowball sniper.' : 'Lead the target a little more.'); K.$('ts-say').hidden = false; snd(hits >= 8 ? 'fanfare' : 'win');
    }
    K.$('ts-go').addEventListener('click', () => { run = true; hits = 0; left = 12; speed = 150; balls(); K.$('ts-n').textContent = 0; K.$('ts-go').hidden = true; K.$('ts-say').hidden = true; snd('coin'); lp.start(); });
    dress(); balls(); K.$('ts-best').textContent = best ? 'Best ' + best : 'out of 12';
    new MutationObserver(() => { if (!f.hidden) lp.start(); }).observe(f, { attributes: true, attributeFilter: ['hidden'] });
  })();

  // ============================================================ Snowflake Maker
  (function () {
    const R = 470, A = Math.PI / 6, sx = Math.sin(A), cy = Math.cos(A);
    const W = 'M0 0L' + (-R * sx).toFixed(1) + ' ' + (-R * cy).toFixed(1) + 'A' + R + ' ' + R + ' 0 0 1 ' + (R * sx).toFixed(1) + ' ' + (-R * cy).toFixed(1) + 'Z';
    // cut spots in wedge space (apex at 0,0, pointing up): five down each edge, four down the middle, three on the rim
    const spots = [];
    [0.3, 0.44, 0.58, 0.72, 0.86].forEach((d) => { spots.push({ x: -R * d * sx, y: -R * d * cy, a: -A, e: 1 }); spots.push({ x: R * d * sx, y: -R * d * cy, a: A, e: 1 }); });
    [0.38, 0.55, 0.72, 0.88].forEach((d) => spots.push({ x: 0, y: -R * d, a: 0, e: 0 }));
    [-0.6, 0, 0.6].forEach((k) => { const t = k * A; spots.push({ x: R * Math.sin(t), y: -R * Math.cos(t), a: t, e: 2 }); });
    const SH = [null, (s) => s.e === 0 ? 'M0-22L22 0 0 22-22 0Z' : 'M0-30L30 0 0 30Z', (s) => 'M-20 0a20 20 0 1 0 40 0a20 20 0 1 0-40 0Z', (s) => s.e === 0 ? 'M0-24L7-7 24 0 7 7 0 24-7 7-24 0-7-7Z' : 'M-18-18h36v36h-36Z'];
    const f = face('f-flake', 'snw', 'Snowflake Maker',
      '<div class="tl" id="fk-info"><b>Fold. Cut. Unfold.</b><span><b id="fk-n">0</b> cuts · tap the dots</span></div>' +
      '<svg id="fk-svg" viewBox="0 0 720 720"><defs><mask id="fk-m" maskUnits="userSpaceOnUse" x="-600" y="-600" width="1200" height="1200"><path d="' + W + '" fill="#fff"/><g id="fk-cuts" fill="#000"></g></mask>' +
      '<g id="fk-paper"><path d="' + W + '" fill="#fff" mask="url(#fk-m)"/></g></defs>' +
      '<g id="fk-fold" transform="translate(240 700)"><use href="#fk-paper"/><path d="' + W + '" fill="none" stroke="rgba(160,190,255,.6)" stroke-width="3" stroke-dasharray="10 8"/></g>' +
      '<g id="fk-open" transform="translate(360 360) scale(.66)"></g></svg><div id="fk-dots"></div>' +
      '<button class="k fkk" id="fk-unfold" type="button">Unfold</button><button class="k fkk" id="fk-rand" type="button">Surprise</button><button class="k fkk" id="fk-clear" type="button">Clear</button>');
    const op = K.$('fk-open'), uses = [];
    for (let k = 0; k < 6; k++) { const u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#fk-paper'); op.appendChild(u); uses.push(u); }
    const cuts = store('flake') || Array(spots.length).fill(0);
    let open = false, made = store('flakes') || 0;
    const dots = spots.map((s, i) => { const b = at(btn('fkd', 'Cut spot'), 240 + s.x - 26, 700 + s.y - 26); b.addEventListener('click', () => { cuts[i] = (cuts[i] + 1) % SH.length; sfx('crunch'); paint(); }); K.$('fk-dots').appendChild(b); return b; });
    function paint() {
      K.$('fk-cuts').innerHTML = spots.map((s, i) => cuts[i] ? '<path transform="translate(' + s.x.toFixed(1) + ' ' + s.y.toFixed(1) + ') rotate(' + (s.a * 180 / Math.PI).toFixed(1) + ')" d="' + SH[cuts[i]](s) + '"/>' : '').join('');
      const n = cuts.filter(Boolean).length; K.$('fk-n').textContent = n; dots.forEach((d, i) => d.classList.toggle('on', !!cuts[i])); store('flake', cuts);
    }
    function fan(to, ms) {
      const t0 = performance.now(), from = open ? 1 : 0;
      const step = (now) => { const k = Math.min(1, (now - t0) / ms), e = from + (to - from) * (1 - Math.pow(1 - k, 3)); uses.forEach((u, i) => u.setAttribute('transform', 'rotate(' + (i * 60 * e).toFixed(2) + ')')); op.setAttribute('opacity', Math.min(1, e * 3).toFixed(2)); if (k < 1) requestAnimationFrame(step); else if (!to) f.classList.remove('open'); };
      requestAnimationFrame(step);
    }
    K.$('fk-unfold').addEventListener('click', () => {
      open = !open; if (open) { f.classList.add('open'); fan(1, 900); sfx('sparkle'); const n = cuts.filter(Boolean).length; if (n >= 12) quest('flake'); if (n >= 6) { made++; store('flakes', made); if (made >= 5) quest('flake5'); } }
      else { fan(0, 500); snd('tick'); }
      K.$('fk-unfold').textContent = open ? 'Fold' : 'Unfold';
    });
    K.$('fk-rand').addEventListener('click', () => { for (let i = 0; i < cuts.length; i++) cuts[i] = Math.random() < .7 ? 1 + ((Math.random() * 3) | 0) : 0; sfx('crunch'); snd('reveal', 6); paint(); });
    K.$('fk-clear').addEventListener('click', () => { cuts.fill(0); paint(); sfx('swish'); if (open) { open = false; fan(0, 400); K.$('fk-unfold').textContent = 'Unfold'; } });
    op.setAttribute('opacity', 0); paint();
  })();

  // ============================================================ Snowman
  (function () {
    const HATS = ['<path d="M-60-8h120v14h-120z" fill="#1d2a4a"/><path d="M-40-8v-66h80v66z" fill="#1d2a4a"/><path d="M-40-26h80v12h-80z" fill="#e8303a"/>', '<path d="M-58 6q0-70 58-70t58 70z" fill="#e8303a"/><path d="M-60 0h120v16h-120z" fill="#fff" rx="8"/><circle cx="0" cy="-66" r="16" fill="#fff"/><path d="M-30-30l20-10M10-46l24 10" stroke="#ffb3b3" stroke-width="7"/>', '<path d="M-44 4l-6-54 26 24L0-60l24 34 26-24-6 54z" fill="#ffd23f"/><circle cx="0" cy="-60" r="6" fill="#4de8ff"/><circle cx="-50" cy="-50" r="5" fill="#ff5d8f"/><circle cx="50" cy="-50" r="5" fill="#ff5d8f"/>', '<path d="M-66 20q0-60 66-60t66 60" stroke="#ff5d8f" stroke-width="10" fill="none"/><circle cx="-62" cy="30" r="22" fill="#ff8fb3"/><circle cx="62" cy="30" r="22" fill="#ff8fb3"/>', ''];
    const SCARF = ['#e8303a', '#2f6fdf', '#ffd23f', '#7a5cf0', '#2fa77a', null];
    const NOSE = ['<path d="M0-4l44 10-44 8z" fill="#ff8a3d"/><path d="M14 0l-2 8M26 3l-2 6" stroke="#d9580a" stroke-width="2"/>', '<circle cx="4" cy="2" r="10" fill="#e8303a"/><circle cx="1" cy="-1" r="3" fill="#fff" opacity=".6"/>', '<path d="M-6-8h20l-4 20h-12z" fill="#8a5a2a"/><path d="M-6-2h20M-4 4h16" stroke="#6b4320" stroke-width="2"/>'];
    const FACE = ['<circle cx="-18" cy="-14" r="6"/><circle cx="18" cy="-14" r="6"/><circle cx="-24" cy="18" r="4"/><circle cx="-12" cy="25" r="4"/><circle cx="0" cy="27" r="4"/><circle cx="12" cy="25" r="4"/><circle cx="24" cy="18" r="4"/>',
      '<circle cx="-18" cy="-14" r="6"/><circle cx="18" cy="-14" r="6"/><ellipse cx="0" cy="24" rx="10" ry="12"/>', '<path d="M-26-14h14" stroke="#1d2a4a" stroke-width="6" stroke-linecap="round"/><circle cx="18" cy="-14" r="6"/><path d="M-20 20q20 14 40 0" stroke="#1d2a4a" stroke-width="6" fill="none" stroke-linecap="round"/>', '<path d="M-26-10q8-10 16 0M10-10q8-10 16 0" stroke="#1d2a4a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-18 18q18 16 36 0z" fill="#1d2a4a"/><ellipse cx="-34" cy="6" rx="8" ry="5" fill="#ffb3c7"/><ellipse cx="34" cy="6" rx="8" ry="5" fill="#ffb3c7"/>'];
    const ARMS = ['<path d="M-80 20L-170-40M-140-20l-20-30M80 20L170-40M140-20l20-30" stroke="#6b4320" stroke-width="9" stroke-linecap="round" fill="none"/>', '<path d="M-80 20L-160-20M80 20L160-20" stroke="#6b4320" stroke-width="9" stroke-linecap="round"/><circle cx="-168" cy="-26" r="20" fill="#2f6fdf"/><circle cx="168" cy="-26" r="20" fill="#2f6fdf"/><path d="M-182-40l-8-14M182-40l8-14" stroke="#2f6fdf" stroke-width="12" stroke-linecap="round"/>', '<path d="M-80 20L-160 70M80 20L160-60" stroke="#6b4320" stroke-width="9" stroke-linecap="round"/><path d="M160-60l14-20M160-60l22-6" stroke="#6b4320" stroke-width="7" stroke-linecap="round"/>', ''];
    const f = face('f-snowman', 'snw', 'Snowman',
      '<div id="sm-flakes"></div><svg id="sm-svg" viewBox="0 0 400 700"><ellipse cx="200" cy="672" rx="170" ry="20" fill="rgba(0,40,20,.3)"/><g id="sm-arms" transform="translate(200 360)"></g>' +
      '<circle cx="200" cy="560" r="118" fill="url(#smg)"/><circle cx="200" cy="370" r="92" fill="url(#smg)"/><circle cx="200" cy="200" r="72" fill="url(#smg)"/>' +
      '<defs><radialGradient id="smg" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#eef4ff"/><stop offset="1" stop-color="#c9d8ef"/></radialGradient></defs>' +
      '<g fill="#1d2a4a"><circle cx="200" cy="340" r="9"/><circle cx="200" cy="380" r="9"/><circle cx="200" cy="420" r="9"/></g><g id="sm-scarf"><path d="M140 268q60 28 120 0v26q-60 28-120 0z"/><path d="M228 284l30 80-26 6-20-74z"/></g>' +
      '<g id="sm-face" transform="translate(200 200)" fill="#1d2a4a"></g><g id="sm-nose" transform="translate(200 206)"></g><g id="sm-hat" transform="translate(200 140)"></g></svg>' +
      '<button class="k smk" id="sm-b0" type="button"><svg viewBox="0 0 60 60"><rect x="8" y="40" width="44" height="8" rx="4" fill="#1d2a4a"/><rect x="16" y="10" width="28" height="32" rx="3" fill="#1d2a4a"/><rect x="16" y="30" width="28" height="6" fill="#e8303a"/></svg><span>Hat</span></button><button class="k smk" id="sm-b1" type="button"><svg viewBox="0 0 60 60"><path d="M8 22q22 12 44 0v12q-22 12-44 0z" fill="#e8303a"/><path d="M36 34l8 22-10 2-6-22z" fill="#c21f2a"/></svg><span>Scarf</span></button><button class="k smk" id="sm-b2" type="button"><svg viewBox="0 0 60 60"><path d="M8 50L50 12M36 24l2-12M30 30l-12-4" stroke="#6b4320" stroke-width="6" stroke-linecap="round"/></svg><span>Arms</span></button>' +
      '<button class="k smk" id="sm-b3" type="button"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" fill="#fff" stroke="#c9d8ef" stroke-width="3"/><circle cx="22" cy="24" r="4" fill="#1d2a4a"/><circle cx="38" cy="24" r="4" fill="#1d2a4a"/><path d="M20 36q10 10 20 0" stroke="#1d2a4a" stroke-width="4" fill="none" stroke-linecap="round"/></svg><span>Face</span></button><button class="k smk" id="sm-b4" type="button"><svg viewBox="0 0 60 60"><path d="M8 24l46 8-46 10z" fill="#ff8a3d"/><path d="M24 26l-2 12M38 29l-2 6" stroke="#d9580a" stroke-width="3"/></svg><span>Nose</span></button><button class="k smk" id="sm-b5" type="button"><svg viewBox="0 0 60 60"><g stroke="#1f4a32" stroke-width="4" stroke-linecap="round"><path d="M30 6v48M9 18l42 24M9 42l42-24"/><path d="M24 10l6 6 6-6M24 50l6-6 6 6"/></g></svg><span>Let it snow</span></button>');
    const s = store('snowman') || [0, 0, 0, 0, 0];
    const LEN = [HATS.length, SCARF.length, ARMS.length, FACE.length, NOSE.length];
    for (let i = 0; i < 40; i++) { const d = el('i'); d.style.left = (i * 53) % 720 + 'px'; d.style.animationDelay = -(i * 0.37 % 6) + 's'; d.style.animationDuration = 5 + (i % 5) + 's'; K.$('sm-flakes').appendChild(d); }
    function paint() {
      K.$('sm-hat').innerHTML = HATS[s[0]]; const sc = SCARF[s[1]]; K.$('sm-scarf').style.display = sc ? '' : 'none'; if (sc) K.$('sm-scarf').setAttribute('fill', sc);
      K.$('sm-arms').innerHTML = ARMS[s[2]]; K.$('sm-face').innerHTML = FACE[s[3]]; K.$('sm-nose').innerHTML = NOSE[s[4]]; store('snowman', s);
    }
    [0, 1, 2, 3, 4].forEach((i) => K.$('sm-b' + i).addEventListener('click', () => { s[i] = (s[i] + 1) % LEN[i]; sfx('crunch'); snd('note', 67 + i * 2); paint(); const g = K.$('sm-svg'); g.classList.remove('wig'); void g.getBoundingClientRect(); g.classList.add('wig'); }));
    K.$('sm-b5').addEventListener('click', () => { f.classList.toggle('blizzard'); sfx('whoosh'); });
    paint();
  })();

  // ============================================================ Aurora
  (function () {
    const CHORD = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67], [62, 65, 69, 72], [64, 67, 71, 74]];
    const HUE = [[124, 255, 178], [90, 230, 255], [178, 140, 255], [255, 130, 220], [140, 255, 120], [120, 180, 255]];
    const f = face('f-aurora', 'snw', 'Aurora',
      '<div id="au-stars"></div><div id="au-sky"></div><svg id="au-land" viewBox="0 0 720 720"><path d="M0 560l90-80 70 50 110-120 90 90 80-60 120 110 80-70 80 60v240H0z" fill="#241a4a"/><path d="M0 620l120-40 140 30 160-50 160 40 140-20v140H0z" fill="#170f33"/>' +
      '<g fill="#0f0a24"><path d="M60 660l24-70 24 70z"/><path d="M100 666l18-54 18 54z"/><path d="M560 664l26-80 26 80z"/><path d="M610 668l18-56 18 56z"/><path d="M320 672l14-40 14 40z"/></g></svg><div id="au-cells"></div><div id="au-tip">Tap the sky to paint the northern lights</div>');
    const sky = K.$('au-sky');
    for (let i = 0; i < 60; i++) { const s = el('i'); at(s, (i * 131) % 710, (i * 71) % 500); s.style.opacity = .25 + (i % 4) * .2; s.style.animationDelay = -(i % 7) * .5 + 's'; K.$('au-stars').appendChild(s); }
    [[1, 220, 200, -6], [3, 120, 120, 8]].forEach(([c, x, y, t]) => { const rb = el('div', 'ribbon keep'); rb.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:420px;--c:' + HUE[c].join(',') + ';--t:' + t + 'deg'; rb.innerHTML = '<i></i><i></i><i></i>'; sky.appendChild(rb); });
    let painted = 0;
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
      const b = at(btn('auc', 'Sky'), G6(c), G6(r)); K.$('au-cells').appendChild(b);
      b.addEventListener('click', () => {
        const ch = CHORD[c], oct = (5 - r) >= 3 ? 12 : 0, [hr, hg, hb] = HUE[c];
        ch.forEach((m, k) => setTimeout(() => snd('chime', m + oct), k * 70));
        const w = 300 + Math.random() * 160, x = G6(c) + 47 - w / 2, y = G6(r) - 60;
        const rb = el('div', 'ribbon'); rb.style.cssText = 'left:' + x.toFixed(0) + 'px;top:' + y + 'px;width:' + w.toFixed(0) + 'px;--c:' + hr + ',' + hg + ',' + hb + ';--t:' + (Math.random() * 20 - 10).toFixed(1) + 'deg';
        rb.innerHTML = '<i></i><i></i><i></i>'; sky.appendChild(rb); setTimeout(() => rb.remove(), 6500);
        const live = sky.querySelectorAll('.ribbon:not(.keep)'); if (live.length > 12) live[0].remove();
        painted++; K.$('au-tip').hidden = true;
      });
    }
  })();
})();
