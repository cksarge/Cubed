// The Kitchen cube: Order Up, Pancake Flip, Sushi Belt, Spice Match, Fridge Poetry, Egg Timer.
(function () {
  'use strict';
  const K = window.CubeKit, { el, btn, at, T, RING, pick, shuffle, store, snd, sfx, quest, face } = K;

  // ============================================================ art
  const ING = {
    bunb: '<svg viewBox="0 0 200 50"><path d="M14 10h172c0 22-16 34-36 34H50C30 44 14 32 14 10z" fill="#e39a3b"/><path d="M14 10h172" stroke="#f6c071" stroke-width="7" stroke-linecap="round"/></svg>',
    bunt: '<svg viewBox="0 0 200 80"><path d="M10 70C10 26 50 6 100 6s90 20 90 64z" fill="#e8a040"/><path d="M10 70h180" stroke="#c87a22" stroke-width="8" stroke-linecap="round"/><path d="M40 36q60-34 120 0" stroke="#f8c678" stroke-width="9" fill="none" stroke-linecap="round" opacity=".7"/><g fill="#fff6dc"><ellipse cx="62" cy="34" rx="6" ry="3.5" transform="rotate(-20 62 34)"/><ellipse cx="94" cy="22" rx="6" ry="3.5"/><ellipse cx="128" cy="28" rx="6" ry="3.5" transform="rotate(18 128 28)"/><ellipse cx="80" cy="46" rx="6" ry="3.5" transform="rotate(10 80 46)"/><ellipse cx="114" cy="48" rx="6" ry="3.5" transform="rotate(-12 114 48)"/><ellipse cx="148" cy="46" rx="6" ry="3.5" transform="rotate(25 148 46)"/></g></svg>',
    patty: '<svg viewBox="0 0 200 50"><rect x="10" y="6" width="180" height="38" rx="19" fill="#6a3219"/><path d="M30 16q10 6 20 0t20 0 20 0 20 0 20 0 20 0 20 0" stroke="#8d4a26" stroke-width="5" fill="none"/><path d="M26 34h148" stroke="#4a210f" stroke-width="5" stroke-linecap="round" stroke-dasharray="18 12"/></svg>',
    cheese: '<svg viewBox="0 0 200 50"><path d="M8 8h184v12l-10 8-12-6-8 20-10-20-30 4-12 18-12-18-34-2-10 16-10-18-20 4-16-10z" fill="#ffc82e"/><path d="M8 8h184" stroke="#ffe17a" stroke-width="6" stroke-linecap="round"/></svg>',
    lettuce: '<svg viewBox="0 0 200 50"><path d="M6 18q12-14 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0q8 10 0 16-12 12-24 0t-24 0-24 0-24 0-24 0-24 0-24 0-24 0q-10-8 0-16z" fill="#5fbf3f"/><path d="M14 24q12-8 24 0t24 0 24 0 24 0 24 0 24 0 24 0" stroke="#a6e36b" stroke-width="4" fill="none"/></svg>',
    tomato: '<svg viewBox="0 0 200 50"><g fill="#e8402f"><rect x="12" y="10" width="84" height="30" rx="15"/><rect x="104" y="10" width="84" height="30" rx="15"/></g><g fill="#ff8a6e"><rect x="20" y="16" width="68" height="18" rx="9"/><rect x="112" y="16" width="68" height="18" rx="9"/></g><g fill="#ffe0a3"><circle cx="38" cy="25" r="3"/><circle cx="54" cy="25" r="3"/><circle cx="70" cy="25" r="3"/><circle cx="130" cy="25" r="3"/><circle cx="146" cy="25" r="3"/><circle cx="162" cy="25" r="3"/></g></svg>',
    onion: '<svg viewBox="0 0 200 50"><g fill="none" stroke="#b37ac9" stroke-width="6"><ellipse cx="56" cy="25" rx="42" ry="14"/><ellipse cx="144" cy="25" rx="42" ry="14"/></g><g fill="none" stroke="#efe0f5" stroke-width="5"><ellipse cx="56" cy="25" rx="30" ry="8"/><ellipse cx="144" cy="25" rx="30" ry="8"/></g></svg>'
  };
  const INAME = { patty: 'Patty', cheese: 'Cheese', lettuce: 'Lettuce', tomato: 'Tomato', onion: 'Onion' };

  // ============================================================ Order Up
  (function () {
    const f = face('f-order', 'kit', 'Order Up',
      '<div id="or-ticket"><header><b>Order</b><span id="or-no">Ready?</span></header><ol id="or-list"></ol><footer><span id="or-streak">Best 0</span><i id="or-bar"><u></u></i></footer></div>' +
      '<div id="or-plate"><div id="or-stack"></div><button class="k" id="or-go" type="button">Open</button></div>');
    const keys = {}, spots = [[0, 1], [0, 2], [1, 2], [2, 2], [2, 1]];
    Object.keys(INAME).forEach((k, i) => {
      const [r, c] = spots[i], b = at(btn('k ork', INAME[k], ING[k] + '<span>' + INAME[k] + '</span>'), T(c), T(r), 202, 202);
      b.addEventListener('click', () => add(k)); f.appendChild(b); keys[k] = b;
    });
    const list = K.$('or-list'), stack = K.$('or-stack'), bar = K.$('or-bar').firstChild, go = K.$('or-go');
    let order = [], step = 0, run = false, streak = 0, best = store('order') || 0, tLeft = 0, tAll = 1, no = 0;
    K.$('or-streak').textContent = 'Best ' + best;
    const lp = K.loop(f, (dt) => {
      tLeft -= dt; bar.style.width = Math.max(0, 100 * tLeft / tAll) + '%';
      bar.classList.toggle('low', tLeft < tAll * 0.3);
      if (tLeft <= 0) { over('Too slow!'); return false; }
    });
    function layer(k, i) { const d = el('div', 'lay ' + k); d.innerHTML = ING[k]; d.style.bottom = (18 + i * 17) + 'px'; d.style.zIndex = i + 1; return d; }
    function drawStack(n) {
      stack.textContent = ''; stack.appendChild(layer('bunb', 0));
      for (let i = 0; i < n; i++) stack.appendChild(layer(order[i], i + 1));
      if (n === order.length && order.length) { const t = layer('bunt', n + 1); t.classList.add('top'); stack.appendChild(t); }
    }
    function newOrder() {
      no++; const n = Math.min(7, 3 + Math.floor(streak / 2)), ks = Object.keys(INAME);
      order = []; for (let i = 0; i < n; i++) { let k; do k = pick(ks); while (k === order[i - 1]); order.push(k); }
      step = 0; tAll = tLeft = n * Math.max(0.85, 2.1 - streak * 0.09) + 1.6;
      list.innerHTML = order.slice().reverse().map((k) => '<li>' + ING[k] + '<span>' + INAME[k] + '</span></li>').join('');
      K.$('or-no').textContent = '#' + no; drawStack(0); lp.start();
    }
    function mark() { [...list.children].reverse().forEach((li, i) => li.classList.toggle('done', i < step)); }
    function add(k) {
      if (!run) { snd('pop'); keys[k].classList.remove('bump'); void keys[k].offsetWidth; keys[k].classList.add('bump'); return; }
      if (k !== order[step]) { snd('buzz'); tLeft -= 1.5; f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); return; }
      step++; snd('note', 60 + step * 2); mark(); drawStack(step);
      if (step === order.length) {
        lp.stop(); streak++; sfx('sizzle', 0.25); snd('coin');
        K.$('or-streak').textContent = 'Streak ' + streak;
        if (streak > best) { best = streak; store('order', best); }
        if (streak >= 5) quest('order'); if (streak >= 15) quest('order15');
        K.float(f, 300, 230, 'Order up!', '#fff4d6');
        setTimeout(() => { if (run) newOrder(); }, 700);
      }
    }
    function over(msg) {
      run = false; lp.stop(); snd('boom'); f.classList.remove('live');
      K.$('or-no').textContent = msg; K.$('or-streak').textContent = 'Served ' + streak + ' · best ' + best;
      go.textContent = 'Again'; go.hidden = false; bar.style.width = '0%'; f.classList.add('idle');
    }
    go.addEventListener('click', () => { run = true; streak = 0; no = 0; go.hidden = true; f.classList.add('live'); f.classList.remove('idle'); K.$('or-streak').textContent = 'Streak 0'; snd('coin'); newOrder(); });
    order = ['patty', 'cheese']; drawStack(2); order = [];
    f.classList.add('idle');
    list.innerHTML = '<li class="hint">Tap open, then build each burger from the bottom up before the bar runs out.</li>';
  })();

  // ============================================================ Pancake Flip
  (function () {
    const f = face('f-pancake', 'kit', 'Pancake Flip',
      '<div class="tl" id="pc-plate"><div id="pc-pile"></div><b id="pc-n">0</b><span>stacked</span></div>' +
      '<div class="tl" id="pc-meter"><span>Underside</span><i><u class="zone"></u><u id="pc-mk"></u></i><em id="pc-lives"></em></div>' +
      '<div id="pc-pan"><div id="pc-cake"><div id="pc-top"></div><div id="pc-bub"></div></div><div id="pc-smoke"></div></div>' +
      '<div class="tl" id="pc-best"><span>Perfect flips</span><b id="pc-perf">0</b><small id="pc-bst"></small></div>' +
      '<button class="k" id="pc-go" type="button">Pour</button>');
    const pan = K.$('pc-pan'), cake = K.$('pc-cake'), top = K.$('pc-top'), bub = K.$('pc-bub'), mk = K.$('pc-mk'), go = K.$('pc-go');
    for (let i = 0; i < 14; i++) { const b = el('i'); const a = i * 2.4, r = 30 + (i * 37) % 80; at(b, 150 + Math.cos(a) * r - 7, 150 + Math.sin(a) * r * .8 - 7); b.dataset.at = (0.15 + (i / 14) * 0.6).toFixed(2); bub.appendChild(b); }
    const STOPS = [[0, [246, 232, 186]], [0.45, [244, 214, 140]], [0.88, [222, 150, 52]], [1.1, [140, 76, 28]], [1.35, [46, 30, 22]]];
    const col = (p) => { let a = STOPS[0], b = STOPS[STOPS.length - 1]; for (let i = 0; i < STOPS.length - 1; i++) if (p >= STOPS[i][0] && p <= STOPS[i + 1][0]) { a = STOPS[i]; b = STOPS[i + 1]; break; } if (p > b[0]) a = b; const k = b[0] === a[0] ? 0 : (p - a[0]) / (b[0] - a[0]); return 'rgb(' + a[1].map((v, i) => Math.round(v + (b[1][i] - v) * k)).join(',') + ')'; };
    let run = false, side = 0, p = 0, upper = 0, rate = 0.25, lives = 3, pile = 0, perfect = 0, perfRun = 0, flipping = false, cakeOn = false, ok = true;
    let best = store('pancake') || 0;
    const lp = K.loop(f, (dt) => {
      if (!cakeOn || flipping) return;
      p += rate * dt; paint();
      if (p > 1.38) { cakeOn = false; f.classList.add('smoke'); sfx('sizzle', 0.9); K.float(f, 270, 300, 'Burnt!', '#3a2416'); setTimeout(() => f.classList.remove('smoke'), 1100); lose(); }
    });
    function paint() {
      cake.style.setProperty('--rim', col(p)); top.style.background = side ? col(upper) : 'radial-gradient(circle at 40% 35%,#fbf0cf,#f3e2b0)';
      mk.style.bottom = Math.min(100, p / 1.38 * 100) + '%';
      [...bub.children].forEach((b) => b.classList.toggle('on', side === 0 && p > +b.dataset.at && p < +b.dataset.at + 0.7));
    }
    function lives_() { K.$('pc-lives').innerHTML = [0, 1, 2].map((k) => '<i class="' + (k < lives ? 'on' : '') + '"></i>').join(''); }
    function pour() { if (!run) return; side = 0; p = 0; ok = true; cakeOn = true; rate = (0.24 + Math.min(0.22, pile * 0.022)) * (0.88 + Math.random() * 0.24); cake.className = 'pour'; paint(); sfx('sizzle', 0.6); }
    function grade(v) { return v < 0.62 ? ['Raw!', 0] : v < 0.8 ? ['Good', 1] : v <= 0.96 ? ['Perfect!', 2] : v <= 1.12 ? ['A bit dark', 1] : ['Burnt!', 0]; }
    function flip() {
      if (!run || !cakeOn || flipping) { if (!run && !flipping) { cake.className = ''; void cake.offsetWidth; cake.className = 'hop'; sfx('flip'); } return; }
      const [word, g] = grade(p); flipping = true; sfx('flip');
      K.float(f, 270, 120, word, g === 2 ? '#fff' : g ? '#5a3410' : '#b3261e');
      if (g === 2) { perfect++; perfRun++; snd('note', 76 + Math.min(8, perfRun)); if (perfRun >= 3) quest('flip'); } else perfRun = 0;
      K.$('pc-perf').textContent = perfRun; if (!g) ok = false;
      cake.className = side === 0 ? 'flip' : 'off';
      setTimeout(() => {
        flipping = false;
        if (side === 0) { upper = p; side = 1; p = 0.15; cake.className = ''; paint(); return; }
        cakeOn = false; cake.className = 'gone';
        if (ok) { pile++; K.$('pc-n').textContent = pile; drawPile(); snd('pop'); if (pile >= 10) quest('stack10'); if (pile > best) { best = pile; store('pancake', best); K.$('pc-bst').textContent = 'Best stack ' + best; } setTimeout(pour, 650); }
        else lose();
      }, 520);
    }
    function drawPile() { const pl = K.$('pc-pile'); pl.innerHTML = ''; for (let i = 0; i < Math.min(pile, 9); i++) { const c = el('i'); c.style.bottom = i * 9 + 'px'; pl.appendChild(c); } }
    function lose() {
      lives--; perfRun = 0; K.$('pc-perf').textContent = 0; lives_(); snd('buzz');
      if (lives <= 0) { run = false; lp.stop(); go.textContent = 'Again'; go.hidden = false; cake.className = 'gone'; K.$('pc-n').textContent = pile; return; }
      setTimeout(pour, 900);
    }
    pan.addEventListener('click', flip);
    go.addEventListener('click', () => { run = true; lives = 3; pile = 0; perfRun = 0; K.$('pc-n').textContent = 0; K.$('pc-perf').textContent = 0; drawPile(); lives_(); go.hidden = true; lp.start(); pour(); });
    K.$('pc-bst').textContent = best ? 'Best stack ' + best : 'Flip when golden';
    lives_(); side = 1; upper = 0.9; p = 0.9; paint(); side = 0; [...bub.children].forEach((b) => b.classList.remove('on'));
    top.style.background = col(0.9); cake.className = 'idle';
  })();

  // ============================================================ Sushi Belt
  const DISH = {
    salmon: { n: 'Salmon', s: '<svg viewBox="0 0 120 80"><ellipse cx="60" cy="50" rx="42" ry="18" fill="#fffaf0"/><path d="M14 40q4-20 46-20t46 20q-2 10-46 10T14 40z" fill="#ff8a50"/><path d="M30 28l10 20M50 24l8 26M70 24l6 26M90 28l4 20" stroke="#ffd2b4" stroke-width="5" stroke-linecap="round"/></svg>' },
    tuna: { n: 'Tuna', s: '<svg viewBox="0 0 120 80"><ellipse cx="60" cy="50" rx="42" ry="18" fill="#fffaf0"/><path d="M14 40q4-20 46-20t46 20q-2 10-46 10T14 40z" fill="#d8283f"/><path d="M26 34q34-12 70 0" stroke="#f0627a" stroke-width="5" fill="none" stroke-linecap="round"/></svg>' },
    tamago: { n: 'Tamago', s: '<svg viewBox="0 0 120 80"><ellipse cx="60" cy="54" rx="42" ry="16" fill="#fffaf0"/><rect x="16" y="20" width="88" height="30" rx="10" fill="#ffd23f"/><rect x="16" y="20" width="88" height="10" rx="5" fill="#ffe680"/><rect x="50" y="16" width="20" height="50" rx="3" fill="#1f2a22"/></svg>' },
    maki: { n: 'Maki', s: '<svg viewBox="0 0 120 80"><g><circle cx="36" cy="44" r="26" fill="#1f2a22"/><circle cx="36" cy="44" r="20" fill="#fffaf0"/><circle cx="36" cy="44" r="9" fill="#ff8a50"/><circle cx="40" cy="40" r="4" fill="#7fd3a0"/></g><g><circle cx="84" cy="44" r="26" fill="#1f2a22"/><circle cx="84" cy="44" r="20" fill="#fffaf0"/><circle cx="84" cy="44" r="9" fill="#7fd36b"/></g></svg>' },
    ebi: { n: 'Shrimp', s: '<svg viewBox="0 0 120 80"><ellipse cx="60" cy="52" rx="42" ry="17" fill="#fffaf0"/><path d="M18 42q8-22 54-20 22 2 30 14l12-12 2 22-16 4q-10 6-30 6-44 0-52-14z" fill="#ff9a7a"/><path d="M34 30v18M50 26v22M66 26v22M82 30v16" stroke="#fff1e8" stroke-width="5" stroke-linecap="round"/></svg>' },
    onigiri: { n: 'Onigiri', s: '<svg viewBox="0 0 120 80"><path d="M60 6c10 0 46 52 46 62 0 8-8 10-46 10S14 76 14 68C14 58 50 6 60 6z" fill="#fffaf0"/><rect x="38" y="48" width="44" height="30" rx="5" fill="#1f2a22"/><circle cx="60" cy="30" r="4" fill="#e85a7a"/></svg>' }
  };
  (function () {
    const f = face('f-sushi', 'kit', 'Sushi Belt',
      '<div id="su-belt"><i id="su-slats"></i></div><div id="su-plates"></div>' +
      '<div class="tl" id="su-life"><span>Table</span><b id="su-tab">7</b><em id="su-hearts"></em></div>' +
      '<div class="tl" id="su-msg"><span id="su-say">Grab what the order needs</span><button class="k" id="su-go" type="button">Open</button></div>' +
      '<div class="tl" id="su-score"><b id="su-n">0</b><span id="su-best">orders</span></div>');
    const slots = [1, 2].map(() => null);
    const card = [0, 1, 2].map((c) => { const d = at(el('div', 'tl su-want'), T(c), T(0)); f.appendChild(d); return d; });
    const plates = [], go = K.$('su-go'), tray = K.$('su-plates');
    let run = false, lives = 3, served = 0, speed = 110, want = [], x0 = 0, best = store('sushi') || 0;
    K.$('su-best').textContent = best ? 'orders · best ' + best : 'orders served';
    for (let i = 0; i < 4; i++) {
      const p = btn('plate', 'Plate'); p.addEventListener('click', () => grab(p)); tray.appendChild(p); plates.push(p);
    }
    const MENU = ['salmon', 'tamago', 'maki'];
    const RIMS = ['#e64a4a', '#3a6fd8', '#f2b62c', '#2fa77a'];
    function dress(p) { const k = rollDish(); p.dataset.k = k; p.innerHTML = '<i></i>' + DISH[k].s; p.style.setProperty('--rim', pick(RIMS)); p.classList.remove('taken', 'bad'); }
    function rollDish() {
      const need = want.filter((w) => w.left > 0);
      if (run && need.length && Math.random() < 0.45) return pick(need).k;
      return pick(Object.keys(DISH));
    }
    function showWant() {
      card.forEach((d, i) => { const w = want[i]; d.className = 'tl su-want' + (w ? '' : ' empty') + (w && !w.left ? ' done' : ''); d.innerHTML = w ? DISH[w.k].s + '<b>' + (w.left ? '×' + w.left : '✓') + '</b><span>' + DISH[w.k].n + '</span>' : run ? '' : DISH[MENU[i]].s + '<span>' + DISH[MENU[i]].n + '</span>'; if (!w && !run) d.classList.add('menu'); });
    }
    function newOrder() {
      const ks = shuffle(Object.keys(DISH)), n = served < 2 ? 2 : 3;
      want = ks.slice(0, n).map((k) => ({ k, left: 1 + ((Math.random() * (served > 3 ? 3 : 2)) | 0) }));
      K.$('su-tab').textContent = 1 + ((Math.random() * 12) | 0); showWant();
    }
    const lp = K.loop(f, (dt) => {
      x0 = (x0 + speed * dt) % 240;
      K.$('su-slats').style.transform = 'translateX(' + (x0 - 240) + 'px)';
      plates.forEach((p, i) => {
        const x = ((x0 + i * 240) % 960) - 220;
        if (x < -200 && !p._wrap) { p._wrap = 1; dress(p); } else if (x >= -200) p._wrap = 0;
        p.style.transform = 'translateX(' + x + 'px)';
      });
    });
    function grab(p) {
      if (K.busy() || p.classList.contains('taken')) return;
      if (!run) { snd('pop'); return; }
      const w = want.find((v) => v.k === p.dataset.k && v.left > 0);
      if (!w) { p.classList.add('bad'); snd('buzz'); lives--; hearts(); K.$('su-say').textContent = 'Not on the order!'; if (lives <= 0) end(); return; }
      w.left--; p.classList.add('taken'); snd('note', 72 + (3 - w.left) * 3); showWant();
      if (want.every((v) => !v.left)) {
        served++; speed = Math.min(260, 110 + served * 16); K.$('su-n').textContent = served; snd('coin');
        K.$('su-say').textContent = pick(['Itadakimasu!', 'Order up!', 'Delicious!', 'Arigato!']);
        if (served >= 8) quest('sushi8');
        if (served > best) { best = served; store('sushi', best); }
        setTimeout(() => { if (run) newOrder(); }, 500);
      }
    }
    function hearts() { K.$('su-hearts').innerHTML = [0, 1, 2].map((i) => '<i class="' + (i < lives ? 'on' : '') + '"></i>').join(''); }
    function end() { run = false; speed = 60; go.textContent = 'Again'; go.hidden = false; K.$('su-say').textContent = 'Closed! ' + served + ' served'; K.$('su-best').textContent = 'orders · best ' + best; want = []; showWant(); }
    go.addEventListener('click', () => { run = true; lives = 3; served = 0; speed = 110; hearts(); K.$('su-n').textContent = 0; go.hidden = true; K.$('su-say').textContent = 'Grab what the order needs'; newOrder(); plates.forEach(dress); snd('coin'); });
    hearts(); plates.forEach(dress); showWant(); speed = 60;
    new MutationObserver(() => { if (!f.hidden) lp.start(); else lp.stop(); }).observe(f, { attributes: true, attributeFilter: ['hidden'] });
  })();

  // ============================================================ Spice Match
  (function () {
    const SP = [['Paprika', '#d8432b'], ['Turmeric', '#f2b81c'], ['Basil', '#5aa144'], ['Pepper', '#3a3330'], ['Cinnamon', '#9a5a2f'], ['Saffron', '#ff8a2a'], ['Lavender', '#a585d6'], ['Sea salt', '#f4f1ea'], ['Sumac', '#8c1f3a'], ['Matcha', '#9cc45a']];
    const f = face('f-spice', 'kit', 'Spice Match', '<div class="tl" id="sp-mid"><span>Tries</span><b id="sp-n">0</b><small id="sp-best"></small><button class="k" id="sp-go" type="button" hidden>New rack</button></div>');
    const jars = [];
    RING.forEach(([r, c], i) => {
      const j = at(btn('jar', 'Spice jar ' + (i + 1)), T(c), T(r), 202, 202);
      j.innerHTML = '<i class="glass"><u class="fill"></u><em></em></i><i class="lid"></i><span class="tag">?</span>';
      j.addEventListener('click', () => tap(i)); f.appendChild(j); jars.push(j);
    });
    let deal = [], open = [], got = 0, tries = 0, lock = false, best = store('spice') || 0;
    function fresh() {
      const four = shuffle(SP.slice()).slice(0, 4); deal = shuffle(four.concat(four));
      jars.forEach((j, i) => { j.className = 'jar'; j.style.setProperty('--sp', deal[i][1]); j.querySelector('.tag').textContent = '?'; });
      open = []; got = 0; tries = 0; K.$('sp-n').textContent = 0; K.$('sp-go').hidden = true; K.$('sp-best').textContent = best ? 'Best ' + best : 'Find the pairs';
    }
    function tap(i) {
      const j = jars[i];
      if (lock || j.classList.contains('open') || j.classList.contains('got')) return;
      j.classList.add('open'); j.querySelector('.tag').textContent = deal[i][0]; snd('pop'); open.push(i);
      if (open.length < 2) return;
      tries++; K.$('sp-n').textContent = tries;
      const [a, b] = open; open = [];
      if (deal[a] === deal[b]) {
        [a, b].forEach((k) => { jars[k].classList.add('got'); }); got++; snd('chime', 72 + got * 2);
        if (got === 4) {
          snd('fanfare'); K.$('sp-go').hidden = false; if (!best || tries < best) { best = tries; store('spice', best); }
          K.$('sp-best').textContent = tries <= 4 ? 'Flawless!' : tries <= 8 ? 'Sharp nose!' : 'All matched';
          if (tries <= 8) quest('spice'); if (tries <= 6) quest('spice6');
        }
      } else {
        lock = true; setTimeout(() => { [a, b].forEach((k) => { jars[k].classList.remove('open'); jars[k].querySelector('.tag').textContent = '?'; }); lock = false; snd('tick'); }, 850);
      }
    }
    K.$('sp-go').addEventListener('click', () => { snd('reveal', 4); fresh(); });
    fresh();
  })();

  // ============================================================ Fridge Poetry
  (function () {
    const WORDS = ('the a my your sweet hot cold moon soup love dream is and toast dances whispers butter midnight golden like tiny heart sings pickle forever under noodle sleepy with sky spicy melts jelly you we ocean in of fluffy waffle stars ' +
      'secret morning cookie lemon honey sugar falls slowly kiss wild soft garlic cinnamon bakes always never tonight remember dragon picnic yes oh beneath burnt crumbs sauce sparkle velvet thunder cozy').split(' ');
    const TINT = ['', '', '', 'y', 'p', 'm', '', 'b'];
    const f = face('f-poetry', 'kit', 'Fridge Poetry',
      '<i id="po-handle"></i><div id="po-poem"></div><span id="po-hint">Tap words below to write a fridge poem</span>' +
      '<div class="po-btns"><button class="mag tool" id="po-mix" type="button">Shuffle</button><button class="mag tool" id="po-clr" type="button">Clear</button></div><div id="po-bank"></div>');
    const poem = K.$('po-poem'), bank = K.$('po-bank');
    let saved = store('poem') || [];
    function mag(w, where) {
      const m = btn('mag ' + (TINT[(w.length * 7 + w.charCodeAt(0)) % TINT.length] || ''), w); m.textContent = w;
      m.style.setProperty('--r', ((w.charCodeAt(0) * 13 + w.length * 7) % 9 - 4) * 0.7 + 'deg');
      m.addEventListener('click', () => move(m)); where.appendChild(m); return m;
    }
    // Layout is worked out by measuring text, so it also works while the face is off the cube (and not laid out).
    const cx = document.createElement('canvas').getContext('2d');
    const wid = (w, px) => { cx.font = '500 ' + px + 'px Fraunces, Georgia, serif'; return cx.measureText(w).width + 32 + 12; };
    function rows(words, px, width) { let r = 1, x = 0; for (const w of words) { const d = wid(w, px); if (x + d > width) { r++; x = 0; } x += d; } return words.length ? r : 0; }
    const fitsPoem = (words) => rows(words, 40, 630) <= 5;
    function fill() {
      bank.textContent = ''; const used = new Set([...poem.children].map((m) => m.textContent)); const pool = shuffle(WORDS.filter((w) => !used.has(w))), pick = [];
      for (const w of pool) { pick.push(w); if (rows(pick, 34, 660) > 3) { pick.pop(); break; } }
      pick.forEach((w) => mag(w, bank));
    }
    function save() { store('poem', [...poem.children].map((m) => m.textContent)); K.$('po-hint').hidden = poem.children.length > 0; }
    function move(m) {
      if (m.parentNode === bank) {
        if (!fitsPoem([...poem.children].map((x) => x.textContent).concat(m.textContent))) { snd('buzz'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); return; }
        poem.appendChild(m); snd('note', 64 + (poem.children.length % 8) * 2); if (bank.children.length < 5) fill();
      } else { m.remove(); snd('tick'); if (rows([...bank.children].map((x) => x.textContent).concat(m.textContent), 34, 660) <= 3) bank.appendChild(m); }
      save();
    }
    K.$('po-mix').addEventListener('click', () => { snd('reveal', 6); fill(); });
    K.$('po-clr').addEventListener('click', () => { poem.textContent = ''; snd('whoosh'); save(); fill(); });
    if (!saved.length) saved = ['sweet', 'moon', 'melts', 'like', 'butter'];
    saved.forEach((w) => mag(w, poem));
    fill(); save();
    if (document.fonts) document.fonts.load('500 40px Fraunces').then(fill, () => {});   // refit once the web font is in
  })();

  // ============================================================ Egg Timer
  (function () {
    const EGG = 'M165 18C250 18 312 160 312 258C312 352 248 408 165 408S18 352 18 258C18 160 80 18 165 18Z';
    const f = face('f-egg', 'kit', 'Egg Timer',
      '<button class="k ek" id="eg-m" type="button"><b>+1</b><span>minute</span></button><button class="k ek" id="eg-s" type="button"><b>+10</b><span>seconds</span></button>' +
      '<button class="k ek" id="eg-c" type="button"><b>Clear</b></button><button class="k ek go" id="eg-go" type="button"><b>Start</b></button>' +
      '<button id="eg-egg" type="button" aria-label="Egg timer"><svg viewBox="-10 -10 350 440">' +
      '<path class="trk" d="' + EGG + '" transform="translate(165 213) scale(1.07) translate(-165 -213)"/><path id="eg-ring" d="' + EGG + '" pathLength="100" transform="translate(165 213) scale(1.07) translate(-165 -213)"/>' +
      '<g id="eg-chick"><ellipse cx="165" cy="190" rx="70" ry="64" fill="#ffd93b"/><ellipse cx="140" cy="140" rx="10" ry="6" fill="#ffd93b" transform="rotate(-30 140 140)"/><circle cx="142" cy="180" r="8" fill="#26222b"/><circle cx="188" cy="180" r="8" fill="#26222b"/><path d="M155 198l10 12 10-12z" fill="#ff8a2a"/><circle cx="126" cy="204" r="9" fill="#ff9aa2" opacity=".7"/><circle cx="204" cy="204" r="9" fill="#ff9aa2" opacity=".7"/></g>' +
      '<g id="eg-low"><path d="M18 258C18 352 82 408 165 408S312 352 312 258L280 236 250 262 220 236 190 262 165 238 140 262 110 236 80 262 50 236z" fill="#fffaf0"/></g>' +
      '<g id="eg-up"><path d="M165 18C250 18 312 160 312 258L280 236 250 262 220 236 190 262 165 238 140 262 110 236 80 262 50 236 18 258C18 160 80 18 165 18Z" fill="#fffaf0"/>' +
      '<g id="eg-eyes"><path class="sl" d="M112 160q14 12 28 0M190 160q14 12 28 0"/><g class="aw"><circle cx="126" cy="158" r="11"/><circle cx="204" cy="158" r="11"/><circle cx="130" cy="154" r="4" fill="#fff"/><circle cx="208" cy="154" r="4" fill="#fff"/></g></g>' +
      '<ellipse cx="100" cy="196" rx="16" ry="9" fill="#ffb3b3" opacity=".75"/><ellipse cx="230" cy="196" rx="16" ry="9" fill="#ffb3b3" opacity=".75"/></g>' +
      '<text id="eg-t" x="165" y="338" text-anchor="middle">3:00</text></svg></button>');
    const ring = K.$('eg-ring'), tx = K.$('eg-t'), go = K.$('eg-go');
    let total = 180, left = 180, run = false, done = false, cl = 0, lastS = -1;
    const fmt = (s) => { s = Math.ceil(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    function paint() {
      tx.textContent = fmt(left); ring.style.strokeDasharray = (total ? 100 * left / total : 0) + ' 100';
      f.classList.toggle('run', run); f.classList.toggle('low', run && left <= 10); f.classList.toggle('done', done);
      go.firstChild.textContent = run ? 'Pause' : 'Start';
    }
    const lp = K.loop(f, (dt) => {
      left = Math.max(0, left - dt); const s = Math.ceil(left);
      if (s !== lastS) { lastS = s; if (s <= 5 && s > 0) snd('tick'); }
      if (left <= 0) { run = false; ring_(); paint(); return false; }
      paint();
    });
    // A timer keeps counting while the face is off the cube, so it is ticked from the clock, not only from frames.
    let wall = 0; setInterval(() => { if (run && f.hidden) { const now = performance.now(); left = Math.max(0, left - (now - (wall || now)) / 1000); wall = now; if (left <= 0) { run = false; ring_(); paint(); } } else wall = performance.now(); }, 250);
    function ring_() { done = true; cl = 0; sfx('cluck'); snd('win'); const c = setInterval(() => { if (!done || ++cl > 5) { clearInterval(c); return; } sfx('cluck'); }, 1300); }
    function add(s) { if (done) clear(); left = Math.min(3599, left + s); total = run ? Math.max(total, left) : left; snd('tick'); paint(); }
    function clear() { run = false; done = false; lp.stop(); left = 0; total = 0; paint(); }
    function toggle() {
      if (done) { done = false; left = total = 180; paint(); snd('pop'); return; }
      if (!left) { add(180); }
      run = !run; if (run) { lp.start(); snd('beep', 84); } else { lp.stop(); snd('beep', 72); } paint();
    }
    K.$('eg-m').addEventListener('click', () => add(60));
    K.$('eg-s').addEventListener('click', () => add(10));
    K.$('eg-c').addEventListener('click', () => { clear(); snd('tick'); });
    go.addEventListener('click', toggle);
    K.$('eg-egg').addEventListener('click', toggle);
    paint();
  })();
})();
