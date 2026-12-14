// Cubed: the game around the cube. Themes, quests, stars, speed-solve races.
(function () {
  'use strict';
  const C = window.Cube; if (!C) return;   // the browser cannot show the cube; the "not supported" page is up instead
  const $ = (id) => document.getElementById(id);
  const S = () => window.CubeSound || null;
  const snd = (n, a) => { const s = S(); if (s && s[n]) s[n](a); };
  const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" fill="currentColor"/></svg>';

  const THEMES = [
    { id: 'classic', name: 'Studio', blurb: 'Everyday apps: write, draw, make beats, sweep mines, slide.', need: 0,
      faces: ['f-beat', 'f-clock', 'f-slide', 'f-mines', 'f-write', 'f-draw'], colors: ['#1d1b24', '#101a3e', '#43379c', '#4fb09c', '#f1ece1', '#e04a83'],
      accent: '#7fe0c8', logo: ['#7fe0c8', '#ff5d8f', '#ffe14d', '#8d78ff', '#ece8df', '#4fb09c'], bg: '#151a38',
      env: { bgA: [.115, .140, .270], bgB: [.027, .031, .051], gl1: [.070, .016, .050], gl2: [.014, .040, .085], alb: [.020, .021, .027] },
      quests: [['solve', 'Solve it after a scramble'], ['mines', 'Win a round of Mines'], ['slide', 'Solve the sliding puzzle'], ['draw', 'Draw three doodles']],
      guide: [['Beat', 'Toggle pads and press play. Twisting rearranges the groove!'], ['Clock', 'Always on time, even upside down.'], ['Slide', 'Tap a number to slide it into the gap. Put 1 to 8 in order.'],
        ['Mines', 'Tap to dig, right-click to flag. Clear the field.'], ['Write', 'Click and type. Words follow the tiles.'], ['Draw', 'Pick an ink and doodle.']] },
    { id: 'arcade', name: 'Arcade', blurb: 'Quick-fire games: whack, echo, slots, stack and more.', need: 0,
      faces: ['f-whack', 'f-reflex', 'f-slots', 'f-stack', 'f-tic', 'f-echo'], colors: ['#f0552e', '#ffdc3a', '#3248d8', '#e64382', '#f1ece1', '#24222d'],
      accent: '#ff7a52', logo: ['#f0552e', '#ffdc3a', '#3248d8', '#e64382', '#f1ece1', '#7fe0c8'], bg: '#2a0c3c', env: { bgA: [.19, .05, .29], bgB: [.03, .01, .06], gl1: [.17, .0, .15], gl2: [.0, .10, .16], alb: [.03, .014, .05] },
      quests: [['solve', 'Solve it after a scramble'], ['whack', 'Whack 15 blobs in one round'], ['tic', 'Beat the CPU at Tic-Tac-Toe'], ['slots', 'Hit three of a kind']],
      guide: [['Whack-a-Blob', 'Press Play, then bop blobs for 30 seconds.'], ['Reflex', 'Wait for green, then tap. How fast are you?'], ['Lucky Slots', 'Spin for coins. Three alike pays big.'],
        ['Stacker', 'Tap to drop the bar. Stack it to the top.'], ['Tic-Tac-Toe', 'You are X. Outsmart the CPU.'], ['Echo', 'Watch the pads light up, then play them back.']] },
    { id: 'garden', name: 'Garden', blurb: 'Slow and cozy: grow flowers, care for Mochi, pop bubbles.', need: 2,
      faces: ['f-pet', 'f-fortune', 'f-garden', 'f-bubble', 'f-lantern', 'f-kalimba'], colors: ['#ffc9b8', '#cf3229', '#a9cf8f', '#b4e0e8', '#ffb048', '#c4824c'],
      accent: '#ffb48a', logo: ['#ffb48a', '#8fb98b', '#ffd35c', '#ff8fab', '#fbf5ea', '#c4824c'], bg: '#43312a', env: { bgA: [.34, .25, .19], bgB: [.08, .06, .05], gl1: [.15, .09, .03], gl2: [.05, .12, .05], alb: [.50, .45, .40] },
      quests: [['solve', 'Solve it after a scramble'], ['pet', 'Make Mochi super happy'], ['lantern', 'Light every lantern'], ['garden', 'Pick five flowers']],
      guide: [['Mochi', 'Feed, play and nap. Fill every bar.'], ['Fortune', 'Crack a cookie, read your fortune.'], ['Garden', 'Plant seeds, tap to water, pick the blooms.'],
        ['Bubble Wrap', 'Pop. Every. Single. One.'], ['Lanterns', 'Each tap flips a lantern and its neighbours. Light them all.'], ['Kalimba', 'Play freely, or pick a song and follow the glow.']] },
    { id: 'space', name: 'Space', blurb: 'Mine asteroids, launch rockets, dock ships, talk to aliens.', need: 5,
      faces: ['f-miner', 'f-stars', 'f-launch', 'f-comms', 'f-dock', 'f-planet'], colors: ['#6a4ce0', '#18265e', '#4f9bff', '#ffb648', '#e9edf5', '#16707a'],
      accent: '#4f9bff', logo: ['#6a4ce0', '#4f9bff', '#ffb648', '#e9edf5', '#16707a', '#ffd35c'], bg: '#0a1430', env: { bgA: [.035, .075, .18], bgB: [.004, .006, .02], gl1: [.02, .07, .13], gl2: [.09, .03, .15], alb: [.012, .014, .024] },
      quests: [['solve', 'Solve it after a scramble'], ['miner', 'Mine 1,000 ore'], ['dock', 'Dock five ships in a row'], ['launch', 'Launch a rocket']],
      guide: [['Asteroid Miner', 'Tap the rock, buy upgrades, get rich.'], ['Stargazer', 'Connect stars, then name your constellation.'], ['Launch', 'Stop the thrust needle in the green to reach orbit.'],
        ['Translator', 'Type a message. The aliens write back!'], ['Docking', 'Press Dock when the ship is under the port.'], ['Planet Maker', 'Design a world: colours, rings, moons.']] }
  ];
  const byId = (id) => THEMES.find((t) => t.id === id) || THEMES[0];

  // ------------------------------------------------------------ saved progress
  const KEY = 'cubed.game';
  let save = {}; try { save = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) {}
  save.stars = save.stars || {}; save.best = save.best || {};
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (_) {} };
  const starCount = () => Object.values(save.stars).reduce((a, l) => a + l.length, 0);
  const has = (tid, q) => (save.stars[tid] || []).indexOf(q) >= 0;

  let theme = byId(save.theme);
  if (starCount() < theme.need) theme = THEMES[0];

  // ------------------------------------------------------------ toast and confetti
  const toast = $('toast'); let toastT = 0;
  function say(html, ms) { toast.innerHTML = html; toast.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('show'), ms || 3200); }
  const cv = $('confetti'), cx = cv.getContext('2d'); let bits = [], raf = 0;
  function confetti(n, colors) {
    const w = innerWidth, h = innerHeight; cv.width = w * devicePixelRatio; cv.height = h * devicePixelRatio; cx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    const cols = colors || theme.colors.concat(['#ffd54a', '#ffffff']);
    for (let i = 0; i < n; i++) bits.push({ x: w / 2 + (Math.random() - .5) * w * .3, y: h * .45, vx: (Math.random() - .5) * 16, vy: -6 - Math.random() * 14, r: Math.random() * 6, vr: (Math.random() - .5) * .4, s: 6 + Math.random() * 8, c: cols[(Math.random() * cols.length) | 0], life: 1 });
    if (!raf) raf = requestAnimationFrame(tickC);
  }
  function tickC() {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    bits = bits.filter((b) => b.life > 0 && b.y < innerHeight + 40);
    for (const b of bits) { b.vy += .42; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.r += b.vr; b.life -= .006; cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.globalAlpha = Math.min(1, b.life * 2); cx.fillStyle = b.c; cx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); cx.restore(); }
    raf = bits.length ? requestAnimationFrame(tickC) : 0;
    if (!raf) cx.clearRect(0, 0, innerWidth, innerHeight);
  }

  // ------------------------------------------------------------ quests
  function drawQuests(popId) {
    const ol = $('quests'); ol.textContent = '';
    let got = 0;
    theme.quests.forEach(([id, text]) => { const li = document.createElement('li'); li.innerHTML = '<i>' + STAR + '</i><span></span>'; li.lastChild.textContent = text; if (has(theme.id, id)) { got++; li.className = 'done' + (id === popId ? ' pop' : ''); } ol.appendChild(li); });
    $('q-n').textContent = got + ' / ' + theme.quests.length + ' \u2605'; $('q-cube').textContent = theme.name;
    $('star-n').textContent = $('mn-star-n').textContent = starCount();
  }
  function award(id) {
    const q = theme.quests.find((x) => x[0] === id);
    if (!q || has(theme.id, id)) return;
    const before = starCount();
    (save.stars[theme.id] = save.stars[theme.id] || []).push(id); persist();
    drawQuests(id); snd('fanfare'); confetti(90);
    const opened = THEMES.filter((t) => t.need > before && t.need <= starCount());
    say(STAR + '<span>Quest complete: <b>' + q[1] + '</b>' + (opened.length ? ' · ' + opened.map((t) => t.name).join(', ') + ' cube unlocked!' : '') + '</span>', opened.length ? 5000 : 3200);
  }
  window.addEventListener('cubequest', (e) => award(e.detail));

  // ------------------------------------------------------------ themes
  function applyTheme(t, quiet) {
    theme = t; save.theme = t.id; persist();
    const s = S(); if (s && s.beat && s.beat.playing) { s.beat.stop(); const p = $('bt-play'); if (p) { p.setAttribute('aria-pressed', 'false'); p.setAttribute('aria-label', 'Play'); } }
    if (document.activeElement && document.activeElement.blur && document.activeElement.isContentEditable) document.activeElement.blur();
    resetting = true; try { C.setTheme(t.faces, t.env, quiet); } finally { resetting = false; }
    document.body.style.setProperty('--accent', t.accent);
    t.logo.forEach((c, i) => document.body.style.setProperty('--c' + i, c));
    $('guide-title').textContent = 'On the ' + t.name + ' cube';
    $('guide').innerHTML = t.guide.map((g, i) => '<div class="gf"><img src="media/faces/' + t.faces[i] + '.webp" alt="" loading="lazy"><b>' + g[0] + '</b><span>' + g[1] + '</span></div>').join('');
    drawQuests(); resetRace();
    if (!quiet) { snd('reveal', 8); say('<span>Welcome to the <b>' + t.name + '</b> cube</span>', 2200); }
  }

  // ------------------------------------------------------------ the race
  let resetting = false;   // true while the cube is put back to solved by the game itself (new race, new cube)
  let race = 'idle', t0 = 0, moves = 0, tRaf = 0;
  const fmt = (ms) => { const s = ms / 1000, m = Math.floor(s / 60); return m + ':' + (s % 60 < 10 ? '0' : '') + (s % 60).toFixed(1); };
  function bestLine() { const b = save.best[theme.id]; return b ? 'Best ' + fmt(b.t) + ' · ' + b.m + ' moves' : 'Scramble, then race to solve'; }
  function setRace(st, sub) {
    race = st; $('race').classList.toggle('live', st === 'racing');
    $('r-sub').textContent = sub; $('r-scr').disabled = st === 'scrambling';
    $('r-scr').lastChild.textContent = st === 'racing' || st === 'ready' ? 'Restart' : 'Scramble';
  }
  function resetRace() { cancelAnimationFrame(tRaf); $('r-time').textContent = '0:00.0'; moves = 0; setRace('idle', bestLine()); }
  function clock() { $('r-time').textContent = fmt(performance.now() - t0); tRaf = requestAnimationFrame(clock); }
  const raw = { scramble: C.scramble, solve: C.solve, undo: C.undo };
  C.scramble = function () {
    if (C.busy()) return;
    const s = S(); if (s) s.unlock();
    cancelAnimationFrame(tRaf); moves = 0; $('r-time').textContent = '0:00.0';
    race = 'idle';   // the clean-up below reports a solved cube; it is not a finished race
    if (C.state().moves) { resetting = true; try { C.setTheme(theme.faces, theme.env, true); } finally { resetting = false; } }   // start each race from a clean cube
    setRace('scrambling', 'Scrambling…'); raw.scramble();
  };
  C.solve = function () {
    if (race === 'racing' || race === 'ready') { cancelAnimationFrame(tRaf); setRace('idle', 'Solved for you. No record this time!'); }
    raw.solve();
  };
  C.undo = function () { if (race === 'racing' && C.state().moves) moves++; raw.undo(); };
  window.addEventListener('cubechange', (e) => {
    const d = e.detail || {};
    if (resetting) return;
    if (race === 'scrambling' && !d.user && !d.queued) { setRace('ready', 'Your first twist starts the clock!'); say('<span>Scrambled! <b>Twist a tile</b> to start the clock.</span>', 2600); return; }
    if (race === 'ready' && d.user) { race = 'racing'; t0 = performance.now(); moves = 0; setRace('racing', 'Go go go!'); clock(); }
    if (race === 'racing' && d.user) { moves++; $('r-sub').textContent = moves + (moves === 1 ? ' move' : ' moves'); }
    if (race === 'racing' && d.solved) finish();
  });
  function finish() {
    cancelAnimationFrame(tRaf);
    const ms = performance.now() - t0, prev = save.best[theme.id], rec = !prev || ms < prev.t;
    if (rec) { save.best[theme.id] = { t: Math.round(ms), m: moves }; persist(); }
    $('r-time').textContent = fmt(ms); setRace('idle', bestLine());
    $('win-time').textContent = fmt(ms);
    $('win-info').innerHTML = '<b>' + moves + '</b> moves on the ' + theme.name + ' cube' + (rec ? '<br><span class="rec">★ New personal best!</span>' : '<br>Best: ' + fmt(prev.t));
    setTimeout(() => { open('m-win'); confetti(220); snd('fanfare'); }, 500);
    award('solve');
  }
  $('r-scr').addEventListener('click', () => C.scramble());
  $('r-undo').addEventListener('click', () => C.undo());
  $('r-solve').addEventListener('click', () => C.solve());
  $('win-again').addEventListener('click', () => { close(); C.scramble(); });
  $('win-cubes').addEventListener('click', () => { close(); openMenu(); });

  // ------------------------------------------------------------ modals
  let openM = null;
  function open(id) { close(); openM = $(id); openM.hidden = false; const f = openM.querySelector('.card.on,.cta,button'); if (f) f.focus({ preventScroll: true }); }
  function close() { if (openM) { openM.hidden = true; openM = null; } }
  document.querySelectorAll('.modal').forEach((m) => {
    m.addEventListener('click', (e) => { if (e.target === m || (e.target.closest && e.target.closest('[data-close]'))) { close(); if (m.id === 'm-help' && !save.seen) { save.seen = 1; persist(); } } });
  });
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (openM) { close(); e.stopPropagation(); } else if (!menu.hidden && starCount() >= theme.need) { closeMenu(); e.stopPropagation(); }
  }, true);

  const LOCK = '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
  const TOTAL = THEMES.reduce((a, t) => a + t.quests.length, 0);

  // ------------------------------------------------------------ main menu: the shelf of cubes, shown on arrival and from the logo
  const menu = $('menu'); let fresh = true;
  function buildCards() {
    const n = starCount(), wrap = $('cards'); wrap.textContent = '';
    THEMES.forEach((t, i) => {
      const locked = n < t.need, got = Math.min(t.quests.length, (save.stars[t.id] || []).length), b = save.best[t.id];
      const card = document.createElement('button'); card.type = 'button';
      card.className = 'card' + (t === theme ? ' on' : '') + (locked ? ' locked' : '');
      card.style.setProperty('--bg', t.bg); card.style.setProperty('--a', t.accent); card.style.setProperty('--i', i);
      card.setAttribute('aria-label', t.name + ' cube' + (locked ? ', locked' : ''));
      let pips = ''; for (let k = 0; k < t.quests.length; k++) pips += '<i class="' + (k < got ? 'on' : '') + '"></i>';
      card.innerHTML = (t === theme && !locked ? '<span class="tagp">' + (fresh ? 'Last played' : 'Playing') + '</span>' : '') +
        '<div class="pic"><img src="media/cubes/' + t.id + '.webp" alt="" draggable="false">' + (locked ? '<div class="lock"><i>' + LOCK + '</i>Earn ' + t.need + ' ★<br>to unlock</div>' : '<span class="play">' + (t === theme && !fresh ? 'Resume' : 'Play') + '<svg viewBox="0 0 24 24"><path d="M8 5.5l11 6.5-11 6.5z" fill="currentColor"/></svg></span>') + '</div>' +
        '<div class="plaque"><h4>' + t.name + '</h4><p>' + t.blurb + '</p><div class="meta"><span class="pips">' + pips + '</span><span>' + (b ? 'Best ' + fmt(b.t) : 'No time yet') + '</span></div></div>';
      card.addEventListener('click', () => {
        if (locked) { snd('buzz'); say('<span>Earn <b>' + (t.need - n) + ' more ★</b> to unlock the ' + t.name + ' cube. Try the quests!</span>'); return; }
        const s = S(); if (s) s.unlock();
        closeMenu(); if (t !== theme) applyTheme(t, false); else C.home(0.8);
        if (!save.seen) setTimeout(() => open('m-help'), 1300);
      });
      wrap.appendChild(card);
    });
  }
  function openMenu() { close(); buildCards(); menu.hidden = false; document.body.classList.add('in-menu'); const c = menu.querySelector('.card.on') || menu.querySelector('.card'); if (c) c.focus({ preventScroll: true }); }
  function closeMenu() { menu.hidden = true; document.body.classList.remove('in-menu'); fresh = false; }
  $('brand').addEventListener('click', () => { snd('pop'); openMenu(); });
  $('mn-help').addEventListener('click', () => open('m-help'));
  $('b-help').addEventListener('click', () => open('m-help'));

  // ------------------------------------------------------------ stars: every quest on every cube, and what they unlock
  function openStars() {
    const n = starCount(); $('st-n').textContent = n; $('st-of').textContent = 'of ' + TOTAL;
    $('st-fill').style.width = (100 * n / TOTAL) + '%';
    $('st-marks').innerHTML = THEMES.filter((t) => t.need).map((t) => '<span class="' + (n >= t.need ? 'on' : '') + '" style="left:' + (100 * t.need / TOTAL) + '%">' + t.name + ' · ' + t.need + '★</span>').join('');
    $('st-list').innerHTML = THEMES.map((t) => {
      const locked = n < t.need, got = (save.stars[t.id] || []).length;
      return '<section class="sc-cube' + (locked ? ' locked' : '') + '" style="--a:' + t.accent + '"><header><i></i><h4>' + t.name + '</h4><span>' + (locked ? LOCK + 'Unlocks at ' + t.need + ' ★' : got + ' / ' + t.quests.length) + '</span></header><ul>' +
        t.quests.map((q) => '<li class="' + (has(t.id, q[0]) ? 'done' : '') + '"><i>' + STAR + '</i>' + q[1] + '</li>').join('') + '</ul></section>';
    }).join('');
    rb.disabled = !n; open('m-stars');
  }
  // Reset: a second tap within four seconds confirms. Best times and the games' own scores are kept.
  const rb = $('st-reset'); let armT = 0;
  const disarm = () => { clearTimeout(armT); rb.classList.remove('armed'); rb.lastChild.textContent = 'Reset stars'; };
  rb.addEventListener('click', () => {
    if (!starCount()) { snd('buzz'); return; }
    if (!rb.classList.contains('armed')) { rb.classList.add('armed'); rb.lastChild.textContent = 'Tap again to reset all stars'; snd('tick'); armT = setTimeout(disarm, 4000); return; }
    disarm(); save.stars = {}; persist(); drawQuests(); openStars(); snd('boom');
    say('<span>Stars reset. Every quest is ready to earn again.</span>');
    if (theme.need > 0) applyTheme(THEMES[0], true);   // the cube in play is locked again
  });
  $('stars').addEventListener('click', openStars);
  $('mn-stars').addEventListener('click', openStars);

  // ------------------------------------------------------------ sound toggle (kept in step with the Studio cube's own button)
  const sbs = [$('b-sound'), $('mn-sound')];
  sbs.forEach((sb) => sb.addEventListener('click', () => { const s = S(); if (!s) return; s.unlock(); s.muted = !s.muted; window.dispatchEvent(new Event('soundchange')); }));
  window.addEventListener('soundchange', () => { const s = S(); sbs.forEach((sb) => sb.setAttribute('aria-pressed', !(s && s.muted))); });

  // ------------------------------------------------------------ start
  applyTheme(theme, true);
  openMenu();
})();
