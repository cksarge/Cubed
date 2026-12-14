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
      gold: [['mines3', 'Win 3 rounds of Mines'], ['slide3', 'Solve the sliding puzzle 3 times'], ['draw10', 'Draw ten doodles'], ['silver', 'Earn a silver speed medal here']],
      guide: [['Beat', 'Toggle pads and press play. Twisting rearranges the groove!'], ['Clock', 'Always on time, even upside down.'], ['Slide', 'Tap a number to slide it into the gap. Put 1 to 8 in order.'],
        ['Mines', 'Tap to dig, right-click to flag. Clear the field.'], ['Write', 'Click and type. Words follow the tiles.'], ['Draw', 'Pick an ink and doodle.']] },
    { id: 'arcade', name: 'Arcade', blurb: 'Quick-fire games: whack, echo, slots, stack and more.', need: 0,
      faces: ['f-whack', 'f-reflex', 'f-slots', 'f-stack', 'f-tic', 'f-echo'], colors: ['#f0552e', '#ffdc3a', '#3248d8', '#e64382', '#f1ece1', '#24222d'],
      accent: '#ff7a52', logo: ['#f0552e', '#ffdc3a', '#3248d8', '#e64382', '#f1ece1', '#7fe0c8'], bg: '#2a0c3c', env: { bgA: [.19, .05, .29], bgB: [.03, .01, .06], gl1: [.17, .0, .15], gl2: [.0, .10, .16], alb: [.03, .014, .05] },
      quests: [['solve', 'Solve it after a scramble'], ['whack', 'Whack 15 blobs in one round'], ['tic', 'Beat the CPU at Tic-Tac-Toe'], ['slots', 'Hit three of a kind']],
      gold: [['whack25', 'Whack 25 blobs in one round'], ['echo10', 'Repeat a 10-note Echo'], ['stack', 'Stack Stacker to the top'], ['reflex', 'React in under 350 ms']],
      guide: [['Whack-a-Blob', 'Press Play, then bop blobs for 30 seconds.'], ['Reflex', 'Wait for green, then tap. How fast are you?'], ['Lucky Slots', 'Spin for coins. Three alike pays big.'],
        ['Stacker', 'Tap to drop the bar. Stack it to the top.'], ['Tic-Tac-Toe', 'You are X. Outsmart the CPU.'], ['Echo', 'Watch the pads light up, then play them back.']] },
    { id: 'garden', name: 'Garden', blurb: 'Slow and cozy: grow flowers, care for Mochi, pop bubbles.', need: 2,
      faces: ['f-pet', 'f-fortune', 'f-garden', 'f-bubble', 'f-lantern', 'f-kalimba'], colors: ['#ffc9b8', '#cf3229', '#a9cf8f', '#b4e0e8', '#ffb048', '#c4824c'],
      accent: '#ffb48a', logo: ['#ffb48a', '#8fb98b', '#ffd35c', '#ff8fab', '#fbf5ea', '#c4824c'], bg: '#43312a', env: { bgA: [.34, .25, .19], bgB: [.08, .06, .05], gl1: [.15, .09, .03], gl2: [.05, .12, .05], alb: [.50, .45, .40] },
      quests: [['solve', 'Solve it after a scramble'], ['pet', 'Make Mochi super happy'], ['lantern', 'Light every lantern'], ['garden', 'Pick five flowers']],
      gold: [['bubble', 'Pop every bubble on the sheet'], ['kalimba', 'Play a whole song on the kalimba'], ['garden25', 'Pick 25 flowers'], ['fortune20', 'Crack 20 fortune cookies']],
      guide: [['Mochi', 'Feed, play and nap. Fill every bar.'], ['Fortune', 'Crack a cookie, read your fortune.'], ['Garden', 'Plant seeds, tap to water, pick the blooms.'],
        ['Bubble Wrap', 'Pop. Every. Single. One.'], ['Lanterns', 'Each tap flips a lantern and its neighbours. Light them all.'], ['Kalimba', 'Play freely, or pick a song and follow the glow.']] },
    { id: 'space', name: 'Space', blurb: 'Mine asteroids, launch rockets, dock ships, talk to aliens.', need: 5,
      faces: ['f-miner', 'f-stars', 'f-launch', 'f-comms', 'f-dock', 'f-planet'], colors: ['#6a4ce0', '#18265e', '#4f9bff', '#ffb648', '#e9edf5', '#16707a'],
      accent: '#4f9bff', logo: ['#6a4ce0', '#4f9bff', '#ffb648', '#e9edf5', '#16707a', '#ffd35c'], bg: '#0a1430', env: { bgA: [.035, .075, .18], bgB: [.004, .006, .02], gl1: [.02, .07, .13], gl2: [.09, .03, .15], alb: [.012, .014, .024] },
      quests: [['solve', 'Solve it after a scramble'], ['miner', 'Mine 1,000 ore'], ['dock', 'Dock five ships in a row'], ['launch', 'Launch a rocket']],
      gold: [['miner100k', 'Mine 100,000 ore'], ['dock10', 'Dock ten ships in a row'], ['stars', 'Draw a five-line constellation'], ['planet', 'Make a ringed planet with 3 moons']],
      guide: [['Asteroid Miner', 'Tap the rock, buy upgrades, get rich.'], ['Stargazer', 'Connect stars, then name your constellation.'], ['Launch', 'Stop the thrust needle in the green to reach orbit.'],
        ['Translator', 'Type a message. The aliens write back!'], ['Docking', 'Press Dock when the ship is under the port.'], ['Planet Maker', 'Design a world: colours, rings, moons.']] },
    { id: 'kitchen', name: 'Kitchen', blurb: 'Flip pancakes, build burgers, grab sushi off the belt.', need: 8,
      faces: ['f-order', 'f-pancake', 'f-sushi', 'f-spice', 'f-poetry', 'f-egg'], colors: ['#e8452c', '#ffd23f', '#6fd0ae', '#f5ead2', '#2f2e34', '#d21f43'],
      accent: '#ff8a64', logo: ['#e8452c', '#ffd23f', '#6fd0ae', '#f5ead2', '#d21f43', '#8a5a3a'], bg: '#3a1a12', env: { bgA: [.30, .12, .07], bgB: [.06, .02, .015], gl1: [.16, .06, .0], gl2: [.02, .10, .07], alb: [.035, .022, .018] },
      quests: [['solve', 'Solve it after a scramble'], ['order', 'Serve 5 burgers in a row'], ['flip', 'Land 3 perfect flips in a row'], ['spice', 'Match the spices in 8 tries or fewer']],
      gold: [['order15', 'Serve 15 burgers in a row'], ['stack10', 'Stack 10 pancakes in one game'], ['sushi8', 'Serve 8 sushi orders in one shift'], ['spice6', 'Match the spices in 6 tries or fewer']],
      guide: [['Order Up', 'Tap Open. Build each burger from the bottom up before the bar runs out.'], ['Pancake Flip', 'Pour, then tap the pan when the underside is golden. Twice!'], ['Sushi Belt', 'Grab the plates the order needs. Wrong plates cost a life.'],
        ['Spice Match', 'Open two jars at a time. Find the four pairs.'], ['Fridge Poetry', 'Tap words to stick them on the fridge.'], ['Egg Timer', 'Set the time and start. The egg hatches when it is done.']] },
    { id: 'ocean', name: 'Ocean', blurb: 'Go fishing, hunt treasure by sonar, merge pearls, race crabs.', need: 11,
      faces: ['f-fish', 'f-sonar', 'f-pearl', 'f-light', 'f-aqua', 'f-crab'], colors: ['#ff8a3d', '#1d5e2c', '#f2dcaa', '#0f2560', '#22b5b0', '#ff6f61'],
      accent: '#4fd6c8', logo: ['#ff6f61', '#0f2560', '#f2dcaa', '#2fa77a', '#22b5b0', '#ff8a3d'], bg: '#08304a', env: { bgA: [.03, .17, .25], bgB: [.005, .03, .06], gl1: [.0, .12, .14], gl2: [.12, .05, .04], alb: [.012, .03, .04] },
      quests: [['solve', 'Solve it after a scramble'], ['rare', 'Catch a rare fish'], ['sonar', 'Find all the treasure in 10 pings'], ['crown', 'Merge a crown']],
      gold: [['fish8', 'Log 8 kinds of fish'], ['sonar7', 'Find all the treasure in 7 pings'], ['trident', 'Merge a trident'], ['crab3', 'Win 3 crab races in a row']],
      guide: [["Gone Fishin'", 'Cast, wait for the bite, then reel in fast. Collect all 12.'], ['Sonar Hunt', 'Each ping shows how far the nearest chest is. Find all three.'], ['Pearl Merge', 'Place shells. Three alike merge: shell, clam, pearl, crown.'],
        ['Lighthouse', 'Tap a ship to swing the beam onto it before it hits the rocks.'], ['Aquarium', 'Feed your fish to grow them. Tap one for a trick.'], ['Crab Race', 'Pick a crab, then tap it like mad to cheer it on.']] },
    { id: 'spooky', name: 'Spooky', blurb: 'Brew potions, hunt ghosts, carve pumpkins. More cute than scary.', need: 14,
      faces: ['f-potion', 'f-cups', 'f-flash', 'f-pumpkin', 'f-ball', 'f-organ'], colors: ['#5cc43f', '#f0761f', '#8a8896', '#3a2470', '#a5142a', '#efe4cc'],
      accent: '#ff9a3c', logo: ['#f0761f', '#3a2470', '#5cc43f', '#efe4cc', '#a5142a', '#8a8896'], bg: '#1c0f2e', env: { bgA: [.13, .06, .22], bgB: [.02, .01, .04], gl1: [.16, .07, .0], gl2: [.04, .12, .03], alb: [.025, .016, .035] },
      quests: [['solve', 'Solve it after a scramble'], ['potion', 'Brew a perfect potion'], ['cups', 'Win 6 rounds of Ghost Cups in a row'], ['ghosts', 'Catch 10 ghosts in one hunt']],
      gold: [['potion3', 'Brew 3 perfect potions in a row'], ['cups10', 'Win 10 rounds of Ghost Cups in a row'], ['ghosts20', 'Catch 20 ghosts in one hunt'], ['ball13', 'Consult the crystal ball 13 times']],
      guide: [['Potion Lab', 'Add drops to match the colour, then brew. Ratios matter!'], ['Ghost Cups', 'Watch which cauldron hides the ghost. Follow it through the shuffle.'], ['Flashlight', 'Shine your torch where the eyes glint. Missing costs a second.'],
        ['Pumpkin Carver', 'Tap the eyes, nose and mouth to carve. Then light the candle.'], ['Crystal Ball', 'Ask a yes-or-no question and touch the ball.'], ['Haunted Organ', 'Play spooky chords. Doors creak, wolves howl, bats fly.']] },
    { id: 'snow', name: 'Snow Day', blurb: 'Slide penguins, ski the slalom, cut snowflakes, paint the aurora.', need: 18,
      faces: ['f-penguin', 'f-ski', 'f-toss', 'f-flake', 'f-snowman', 'f-aurora'], colors: ['#86cdf2', '#eef4fb', '#d81e4a', '#1a2d6e', '#2c6e49', '#3a2a9a'],
      accent: '#9fdcff', logo: ['#86cdf2', '#2c6e49', '#d81e4a', '#fbfdff', '#1a2d6e', '#8a6cff'], bg: '#0f2448', env: { bgA: [.10, .17, .30], bgB: [.02, .03, .07], gl1: [.05, .02, .16], gl2: [.0, .12, .12], alb: [.05, .06, .08] },
      quests: [['solve', 'Solve it after a scramble'], ['penguin', 'Clear Penguin Slide level 10'], ['ski', 'Ski through 25 gates in one run'], ['flake', 'Unfold a snowflake with 12 cuts']],
      gold: [['penguin20', 'Clear all 20 Penguin Slide levels'], ['ski50', 'Ski through 50 gates in one run'], ['toss10', 'Hit 10 snowballs in one round'], ['flake5', 'Unfold 5 snowflakes']],
      guide: [['Penguin Slide', 'Tap a square in line with the penguin. It slides until it hits a rock. Stop on the fish!'], ['Ski Slalom', 'Tap left or right to steer into every gate. It gets faster.'], ['Snowball Toss', 'Tap a lane to throw. Snowballs take a moment, so aim ahead.'],
        ['Snowflake Maker', 'Tap the dots to cut the folded paper, then unfold it.'], ['Snowman', 'Dress your snowman: hat, scarf, arms, face and nose.'], ['Aurora', 'Tap the sky to paint the northern lights.']] },
  ];
  const byId = (id) => THEMES.find((t) => t.id === id) || THEMES[0];

  // ------------------------------------------------------------ rewards: what stars buy besides new cubes
  // Every star counts, gold ones too. Each option unlocks at a star total.
  const FINISHES = [
    { id: 'classic', name: 'Classic black', need: 0, sw: 'radial-gradient(circle at 35% 30%,#4a4858,#121118 70%)', v: null },
    { id: 'white', name: 'Snow white', need: 4, sw: 'radial-gradient(circle at 35% 30%,#ffffff,#c9c8d2 75%)', v: { alb: [.62, .62, .64] } },
    { id: 'wood', name: 'Maple wood', need: 10, sw: 'repeating-radial-gradient(circle at 20% 110%,#c98a4a 0 6px,#a8692a 6px 9px)', v: { alb: [.42, .21, .08], wood: 1 } },
    { id: 'frost', name: 'Frosted glass', need: 20, sw: 'radial-gradient(circle at 35% 30%,#ffffff,#bcd6f0 45%,#7a9cc8)', v: { alb: [.22, .30, .40], frost: 1 } },
    { id: 'gold', name: 'Solid gold', need: 32, sw: 'radial-gradient(circle at 35% 30%,#fff3b0,#f5b90f 45%,#8a5a00)', v: { alb: [.75, .48, .10], metal: 1 }, all: true }
  ];
  const ROOMS = [
    { id: 'own', name: "Cube's own", need: 0, sw: 'linear-gradient(135deg,#2a2f5a,#0b0c14)', v: null },
    { id: 'sunset', name: 'Sunset', need: 6, sw: 'linear-gradient(160deg,#ffb36b,#d8456a 55%,#3a1240)', v: { bgA: [.46, .17, .11], bgB: [.07, .02, .06], gl1: [.34, .12, .0], gl2: [.12, .0, .14] } },
    { id: 'neon', name: 'Neon arcade', need: 12, sw: 'linear-gradient(160deg,#ff3df0,#3a0a6a 50%,#00e0ff)', v: { bgA: [.12, .02, .22], bgB: [.01, .0, .03], gl1: [.38, .0, .32], gl2: [.0, .30, .38] } },
    { id: 'stars', name: 'Starry night', need: 19, sw: 'radial-gradient(circle at 30% 30%,#fff 0 1.5px,transparent 2px) 0 0/12px 12px,linear-gradient(#0e1638,#020308)', v: { bgA: [.035, .05, .14], bgB: [.0, .0, .012], gl1: [.03, .03, .12], gl2: [.07, .02, .10], st: [1, 0, 0] } },
    { id: 'aurora', name: 'Aurora', need: 26, sw: 'linear-gradient(160deg,#7cffb2,#1a6a6a 45%,#5a2aa8)', v: { bgA: [.04, .18, .16], bgB: [.0, .02, .03], gl1: [.0, .30, .16], gl2: [.20, .05, .34] } }
  ];
  const SOUNDS = [
    { id: 'classic', name: 'Classic click', need: 0 }, { id: 'wood', name: 'Wooden', need: 2 }, { id: 'bubbly', name: 'Bubbly', need: 7 },
    { id: 'retro', name: 'Retro arcade', need: 14 }, { id: 'xylo', name: 'Xylophone', need: 24 }
  ];
  const PARTIES = [
    { id: 'confetti', name: 'Confetti', need: 0 }, { id: 'fireworks', name: 'Fireworks', need: 5 }, { id: 'balloons', name: 'Balloons', need: 9 },
    { id: 'snow', name: 'Snowfall', need: 17 }, { id: 'spin', name: 'Victory spin', need: 28 }
  ];
  const RANKS = [['Fresh Cube', 0], ['Twister', 4], ['Solver', 12], ['Cube Wizard', 24], ['Grand Cubemaster', 40]];
  const rankOf = (n) => { let r = 0; RANKS.forEach((k, i) => { if (n >= k[1]) r = i; }); return r; };
  const MEDALS = [['gold', 'Gold', 90000], ['silver', 'Silver', 240000], ['bronze', 'Bronze', Infinity]];
  const medalOf = (ms) => ms == null ? null : MEDALS.find((m) => ms <= m[2]);
  const MEDAL = (m) => !m ? '' : '<i class="medal ' + m[0] + '" title="' + m[1] + ' medal"></i>';
  const TROPHIES = [
    ['ten', 'Starstruck', 'Earn 10 stars'], ['all', 'Collector', 'Unlock every cube'], ['tour', 'Globetrotter', 'Play all eight cubes'],
    ['master', 'Perfectionist', 'Finish every gold quest on a cube'], ['gold', 'Speed demon', 'Win a gold speed medal'], ['quick', 'Quick hands', 'Win a race in under 30 moves'],
    ['twist', 'Twist addict', 'Make 1,000 twists'], ['cookie', 'Fortune hunter', 'Crack 50 fortune cookies'],
    ['owl', 'Night owl', 'Play after midnight', 1], ['bird', 'Early bird', 'Play at sunrise', 1], ['undo', 'Second thoughts', 'Undo 50 moves', 1],
    ['marathon', 'Marathon', 'Finish a race that took over 10 minutes', 1], ['party', 'Party animal', 'Throw every kind of win party', 1]
  ];
  const isFree = (o) => TEST || (o.all ? starCount() >= 32 : total() >= o.need);
  function trophy(id) {
    if (save.troph[id]) return; const t = TROPHIES.find((x) => x[0] === id); if (!t) return;
    save.troph[id] = Date.now(); persist();
    setTimeout(() => { say('<i class="trophy-ic"></i><span>Trophy: <b>' + t[1] + '</b> · ' + t[2] + '</span>', 4200); snd('fx', 'sparkle'); }, toast.classList.contains('show') ? 3300 : 0);
  }
  function newRewards(a, b) {
    const out = [];
    [[FINISHES, 'finish'], [ROOMS, 'room'], [SOUNDS, 'twist sound'], [PARTIES, 'win party']].forEach(([list, what]) => list.forEach((o) => { if (!o.all && o.need > a && o.need <= b) out.push(o.name + ' ' + what); }));
    return out;
  }
  function applyLook() {
    const fin = FINISHES.find((o) => o.id === save.look.finish && isFree(o)) || FINISHES[0], room = ROOMS.find((o) => o.id === save.look.room && isFree(o)) || ROOMS[0];
    if (C.setFinish) C.setFinish(fin.v); if (C.setRoom) C.setRoom(room.v);
    const snd0 = SOUNDS.find((o) => o.id === save.look.sound && isFree(o)) || SOUNDS[0], s = S(); if (s) s.twistStyle = snd0.id;
  }

  // ------------------------------------------------------------ saved progress
  // Test mode, for trying everything out: type  no_fun_mode = true  in the browser console (false to leave).
  // It plays on a separate save, so real progress is never touched, and unlocks every cube, reward and gold quest.
  const TEST = (() => { try { return localStorage.getItem('cubed.testmode') === '1'; } catch (_) { return false; } })();
  Object.defineProperty(window, 'no_fun_mode', { configurable: true, get: () => TEST, set: (v) => {
    try { if (v) localStorage.setItem('cubed.testmode', '1'); else localStorage.removeItem('cubed.testmode'); } catch (_) {}
    if (!!v !== TEST) location.reload();
  } });
  const KEY = TEST ? 'cubed.game.test' : 'cubed.game';
  let save = {}; try { save = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) {}
  if (TEST) save.seen = 1;
  save.stars = save.stars || {}; save.best = save.best || {}; save.gold = save.gold || {}; save.troph = save.troph || {};
  save.look = Object.assign({ finish: 'classic', room: 'own', sound: 'classic', party: 'confetti' }, save.look || {});
  save.stat = Object.assign({ twists: 0, undos: 0, played: {}, parties: {} }, save.stat || {});
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (_) {} };
  const starCount = () => Object.values(save.stars).reduce((a, l) => a + l.length, 0);
  const goldCount = () => Object.values(save.gold).reduce((a, l) => a + l.length, 0);
  const total = () => starCount() + goldCount();   // what rewards and ranks count: every star, gold ones too
  const has = (tid, q) => (save.stars[tid] || []).indexOf(q) >= 0;
  const hasGold = (tid, q) => (save.gold[tid] || []).indexOf(q) >= 0;
  const mastery = (t) => TEST || t.quests.every((q) => has(t.id, q[0]));           // all four quests done: the gold ones appear
  const mastered = (t) => mastery(t) && t.gold.every((q) => hasGold(t.id, q[0]));

  const open_ = (t) => TEST || starCount() >= t.need;   // is this cube unlocked?
  let theme = byId(save.theme);
  if (!open_(theme)) theme = THEMES[0];

  // ------------------------------------------------------------ toast and confetti
  const toast = $('toast'); let toastT = 0;
  function say(html, ms) { toast.innerHTML = html; toast.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('show'), ms || 3200); }
  // Particles for quests and win parties: confetti, fireworks, balloons, snow. One canvas over everything.
  const cv = $('confetti'), cx = cv.getContext('2d'); let bits = [], raf = 0;
  function fit() { const w = innerWidth, h = innerHeight; if (cv.width !== Math.round(w * devicePixelRatio)) { cv.width = w * devicePixelRatio; cv.height = h * devicePixelRatio; } cx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); }
  const go = () => { if (!raf) { lastC = 0; raf = requestAnimationFrame(tickC); } };
  const palette = () => theme.colors.concat(['#ffd54a', '#ffffff']);
  function confetti(n, colors) {
    fit(); const w = innerWidth, h = innerHeight, cols = colors || palette();
    for (let i = 0; i < n; i++) bits.push({ k: 'c', x: w / 2 + (Math.random() - .5) * w * .3, y: h * .45, vx: (Math.random() - .5) * 16, vy: -6 - Math.random() * 14, r: Math.random() * 6, vr: (Math.random() - .5) * .4, s: 6 + Math.random() * 8, c: cols[(Math.random() * cols.length) | 0], life: 1 });
    go();
  }
  function fireworks() {
    fit(); const w = innerWidth, h = innerHeight, cols = ['#ffd54a', '#ff5d8f', '#4de8ff', '#7fe0c8', '#b9a9ff', '#ffffff', '#ff8a3d'];
    for (let i = 0; i < 8; i++) setTimeout(() => { bits.push({ k: 'r', x: w * (.15 + Math.random() * .7), y: h + 10, vx: (Math.random() - .5) * 2, vy: -Math.sqrt(.32 * h * (.5 + Math.random() * .3)), c: cols[(Math.random() * cols.length) | 0], life: 1 }); go(); }, i * 330 + Math.random() * 120);
  }
  function burst(x, y, c) {
    const n = 60, alt = ['#ffffff', '#ffd54a'][(Math.random() * 2) | 0];
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, v = 3 + Math.random() * 4.5; bits.push({ k: 'f', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: Math.random() < .2 ? alt : c, life: 1, px: x, py: y }); }
    snd('fx', 'crackle');
  }
  function balloons() {
    fit(); const w = innerWidth, h = innerHeight, cols = ['#ff5d8f', '#ffd54a', '#4de8ff', '#7fe0c8', '#b9a9ff', '#ff8a3d', '#ff6b5b'];
    for (let i = 0; i < 22; i++) bits.push({ k: 'b', x: w * Math.random(), y: h + 60 + Math.random() * h * .7, vy: -(2.2 + Math.random() * 2), ph: Math.random() * 6, s: 26 + Math.random() * 16, c: cols[i % cols.length], life: 1 });
    go(); snd('fx', 'sparkle');
  }
  function snowfall() {
    fit(); const w = innerWidth, h = innerHeight;
    for (let i = 0; i < 160; i++) bits.push({ k: 's', x: w * Math.random(), y: -20 - Math.random() * h * .9, vy: 1 + Math.random() * 1.8, ph: Math.random() * 6, s: 2 + Math.random() * 4.5, life: 1 });
    go(); snd('fx', 'sparkle');
  }
  // The simulation steps at a fixed 60 per second whatever the screen's refresh rate; drawing happens once per frame.
  let lastC = 0, accC = 0;
  function step(b, add) {
    if (b.k === 'c') { b.vy += .42; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.r += b.vr; b.life -= .006; }
    else if (b.k === 'r') { b.x += b.vx; b.y += b.vy; b.vy += .16; if (b.vy > -1.5 && b.life > 0) { b.life = 0; add.push(b); } }
    else if (b.k === 'f') { b.px = b.x; b.py = b.y; b.vx *= .97; b.vy = b.vy * .97 + .06; b.x += b.vx; b.y += b.vy; b.life -= .012; }
    else if (b.k === 'b') { b.ph += .03; b.y += b.vy; if (b.y < -b.s * 3) b.life = 0; }
    else if (b.k === 's') { b.ph += .02; b.y += b.vy; b.x += Math.sin(b.ph) * .6; if (b.y > innerHeight) b.life = 0; }
  }
  function draw(b) {
    cx.save();
    if (b.k === 'c') { cx.translate(b.x, b.y); cx.rotate(b.r); cx.globalAlpha = Math.max(0, Math.min(1, b.life * 2)); cx.fillStyle = b.c; cx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); }
    else if (b.k === 'r') { cx.fillStyle = b.c; cx.globalAlpha = .9; cx.beginPath(); cx.arc(b.x, b.y, 3, 0, 7); cx.fill(); cx.globalAlpha = .35; cx.fillRect(b.x - 1.5, b.y, 3, 22); }
    else if (b.k === 'f') { cx.strokeStyle = b.c; cx.globalAlpha = Math.max(0, b.life); cx.lineWidth = 2.6; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(b.px - b.vx * 2, b.py - b.vy * 2); cx.lineTo(b.x, b.y); cx.stroke(); }
    else if (b.k === 'b') {
      const x = b.x + Math.sin(b.ph) * 18;
      cx.strokeStyle = 'rgba(255,255,255,.6)'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(x, b.y + b.s * 1.1); cx.quadraticCurveTo(x + Math.sin(b.ph * 2) * 10, b.y + b.s * 2, x, b.y + b.s * 3); cx.stroke();
      cx.fillStyle = b.c; cx.beginPath(); cx.ellipse(x, b.y, b.s * .82, b.s, 0, 0, 7); cx.fill(); cx.beginPath(); cx.moveTo(x - 5, b.y + b.s + 6); cx.lineTo(x + 5, b.y + b.s + 6); cx.lineTo(x, b.y + b.s - 2); cx.fill();
      cx.fillStyle = 'rgba(255,255,255,.45)'; cx.beginPath(); cx.ellipse(x - b.s * .3, b.y - b.s * .35, b.s * .16, b.s * .28, -.5, 0, 7); cx.fill();
    }
    else if (b.k === 's') { cx.globalAlpha = .9; cx.fillStyle = '#fff'; cx.shadowColor = 'rgba(200,230,255,.9)'; cx.shadowBlur = 6; cx.beginPath(); cx.arc(b.x, b.y, b.s, 0, 7); cx.fill(); }
    cx.restore();
  }
  function tickC(now) {
    const W = innerWidth, H = innerHeight; cx.clearRect(0, 0, W, H);
    if (!lastC || now - lastC > 250) lastC = now - 1000 / 60;   // first frame, or back from a hidden tab
    accC += now - lastC; lastC = now;
    let n = Math.min(6, Math.floor(accC / (1000 / 60))); accC -= n * (1000 / 60); if (accC > 1000 / 60) accC = 0;
    const add = [];
    while (n-- > 0) for (const b of bits) step(b, add);
    add.forEach((r) => burst(r.x, r.y, r.c));
    bits = bits.filter((b) => b.life > 0 && b.y < H + 120 && b.y > -H * 2);
    for (const b of bits) draw(b);
    raf = bits.length ? requestAnimationFrame(tickC) : 0;
    if (!raf) { cx.clearRect(0, 0, W, H); lastC = 0; accC = 0; }
  }
  function party(kind) {
    kind = kind || save.look.party;
    if (kind === 'fireworks') { fireworks(); confetti(40); }
    else if (kind === 'balloons') balloons();
    else if (kind === 'snow') snowfall();
    else if (kind === 'spin') { if (C.celebrate) C.celebrate(); confetti(80, ['#ffd54a', '#ffffff', '#fff1a8']); }
    else confetti(220);
    if (!save.stat.parties[kind]) { save.stat.parties[kind] = 1; persist(); if (Object.keys(save.stat.parties).length >= 5) trophy('party'); }
  }

  // ------------------------------------------------------------ quests
  function drawQuests(popId) {
    const ol = $('quests'); ol.textContent = '';
    let got = 0;
    const row = (text, done, cls) => { const li = document.createElement('li'); li.innerHTML = '<i>' + STAR + '</i><span></span>'; li.lastChild.textContent = text; li.className = (done ? 'done' : '') + (cls ? ' ' + cls : ''); ol.appendChild(li); return li; };
    theme.quests.forEach(([id, text]) => { const d = has(theme.id, id); if (d) got++; row(text, d, id === popId ? 'pop' : ''); });
    const gm = mastery(theme);
    if (gm) theme.gold.forEach(([id, text]) => { const d = hasGold(theme.id, id); if (d) got++; row(text, d, 'gold' + (id === popId ? ' pop' : '')); });
    $('q-n').textContent = got + ' / ' + (theme.quests.length + (gm ? theme.gold.length : 0)) + ' \u2605'; $('q-cube').textContent = theme.name;
    $('sheet').classList.toggle('golden', gm);
    $('star-n').textContent = $('mn-star-n').textContent = total();
  }
  function award(id) {
    const before = total(), stBefore = starCount();
    const q = theme.quests.find((x) => x[0] === id), g = theme.gold.find((x) => x[0] === id);
    let text, gold = false;
    if (q && !has(theme.id, id)) { (save.stars[theme.id] = save.stars[theme.id] || []).push(id); text = q[1]; }
    else if (g && mastery(theme) && !hasGold(theme.id, id)) { (save.gold[theme.id] = save.gold[theme.id] || []).push(id); text = g[1]; gold = true; }
    else return;
    persist(); drawQuests(id); snd('fanfare'); confetti(90, gold ? ['#ffd54a', '#fff1a8', '#f5b90f', '#ffffff'] : null);
    const opened = THEMES.filter((t) => t.need > stBefore && t.need <= starCount()), extra = [];
    if (opened.length) extra.push(opened.map((t) => t.name).join(', ') + ' cube unlocked!');
    if (!gold && !TEST && mastery(theme)) extra.push('Gold quests revealed!');
    if (gold && mastered(theme)) { extra.push('Cube mastered!'); trophy('master'); }
    const news = newRewards(before, total()); if (news.length) extra.push('New: ' + news.join(', '));
    say(STAR + '<span>' + (gold ? 'Gold quest' : 'Quest complete') + ': <b>' + text + '</b>' + (extra.length ? ' · ' + extra.join(' · ') : '') + '</span>', extra.length ? 5200 : 3200);
    const r0 = rankOf(before), r1 = rankOf(total()); if (r1 !== r0) setTimeout(() => say('<span>Rank up! You are now a <b>' + RANKS[r1][0] + '</b></span>', 3600), 5400);
    if (THEMES.every((t) => starCount() >= t.need)) trophy('all');
    if (starCount() >= 10) trophy('ten');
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
    drawQuests(); resetRace(); applyLook();
    if (!save.stat.played[t.id]) { save.stat.played[t.id] = 1; persist(); }
    if (THEMES.every((x) => save.stat.played[x.id])) trophy('tour');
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
  C.undo = function () { if (race === 'racing' && C.state().moves) moves++; if (C.state().moves && !C.busy()) { save.stat.undos++; persist(); if (save.stat.undos >= 50) trophy('undo'); } raw.undo(); };
  window.addEventListener('cubechange', (e) => {
    const d = e.detail || {};
    if (resetting) return;
    if (race === 'scrambling' && !d.user && !d.queued) { setRace('ready', 'Your first twist starts the clock!'); say('<span>Scrambled! <b>Twist a tile</b> to start the clock.</span>', 2600); return; }
    if (race === 'ready' && d.user) { race = 'racing'; t0 = performance.now(); moves = 0; setRace('racing', 'Go go go!'); clock(); }
    if (race === 'racing' && d.user) { moves++; $('r-sub').textContent = moves + (moves === 1 ? ' move' : ' moves'); }
    if (d.user) { save.stat.twists++; if (save.stat.twists % 25 === 0) persist(); if (save.stat.twists >= 1000) trophy('twist'); }
    if (race === 'racing' && d.solved) finish();
  });
  function finish() {
    cancelAnimationFrame(tRaf);
    const ms = performance.now() - t0, prev = save.best[theme.id], rec = !prev || ms < prev.t;
    if (rec) { save.best[theme.id] = { t: Math.round(ms), m: moves }; persist(); }
    $('r-time').textContent = fmt(ms); setRace('idle', bestLine());
    $('win-time').textContent = fmt(ms);
    const md = medalOf(ms), mdPrev = medalOf(prev && prev.t);
    $('win-info').innerHTML = '<b>' + moves + '</b> moves on the ' + theme.name + ' cube' + (rec ? '<br><span class="rec">★ New personal best!</span>' : '<br>Best: ' + fmt(prev.t)) +
      '<div class="medal-line">' + MEDAL(md) + '<span><b>' + md[1] + ' medal</b>' + (md[0] === 'bronze' ? ' · silver under ' + fmt(MEDALS[1][2]) : md[0] === 'silver' ? ' · gold under ' + fmt(MEDALS[0][2]) : ' · top speed!') + '</span></div>';
    setTimeout(() => { open('m-win'); party(); snd('fanfare'); }, 500);
    award('solve');
    if (md[0] !== 'bronze') award('silver');
    if (md[0] === 'gold') trophy('gold');
    if (moves < 30) trophy('quick');
    if (ms > 600000) trophy('marathon');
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
    if (openM) { close(); e.stopPropagation(); } else if (!menu.hidden && open_(theme)) { closeMenu(); e.stopPropagation(); }
  }, true);

  const LOCK = '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
  const TOTAL = THEMES.reduce((a, t) => a + t.quests.length, 0);

  // ------------------------------------------------------------ main menu: the shelf of cubes, shown on arrival and from the logo
  const menu = $('menu'); let fresh = true;
  function buildCards() {
    const n = starCount(), wrap = $('cards'); wrap.textContent = '';
    THEMES.forEach((t, i) => {
      const locked = !open_(t), got = Math.min(t.quests.length, (save.stars[t.id] || []).length), b = save.best[t.id];
      const card = document.createElement('button'); card.type = 'button';
      card.className = 'card' + (t === theme ? ' on' : '') + (locked ? ' locked' : '') + (!locked && mastered(t) ? ' mastered' : '');
      card.style.setProperty('--bg', t.bg); card.style.setProperty('--a', t.accent); card.style.setProperty('--i', i);
      card.setAttribute('aria-label', t.name + ' cube' + (locked ? ', locked' : ''));
      let pips = ''; for (let k = 0; k < t.quests.length; k++) pips += '<i class="' + (k < got ? 'on' : '') + '"></i>';
      if (mastery(t)) { const gg = (save.gold[t.id] || []).length; pips += '<u></u>'; for (let k = 0; k < t.gold.length; k++) pips += '<i class="g' + (k < gg ? ' on' : '') + '"></i>'; }
      card.innerHTML = (t === theme && !locked ? '<span class="tagp">' + (fresh ? 'Last played' : 'Playing') + '</span>' : '') +
        '<div class="pic"><img src="media/cubes/' + t.id + '.webp" alt="" draggable="false">' + (locked ? '<div class="lock"><i>' + LOCK + '</i>Earn ' + t.need + ' ★<br>to unlock</div>' : '<span class="play">' + (t === theme && !fresh ? 'Resume' : 'Play') + '<svg viewBox="0 0 24 24"><path d="M8 5.5l11 6.5-11 6.5z" fill="currentColor"/></svg></span>') + '</div>' +
        '<div class="plaque"><h4>' + t.name + '</h4><p>' + t.blurb + '</p><div class="meta"><span class="pips">' + pips + '</span><span class="bt">' + (b ? MEDAL(medalOf(b.t)) + fmt(b.t) : 'No time yet') + '</span></div></div>';
      card.addEventListener('click', () => {
        if (locked) { snd('buzz'); say('<span>Earn <b>' + (t.need - n) + ' more ★</b> to unlock the ' + t.name + ' cube. Try the quests!</span>'); return; }
        const s = S(); if (s) s.unlock();
        closeMenu(); if (t !== theme) applyTheme(t, false); else C.home(0.8);
        if (!save.seen) setTimeout(() => open('m-help'), 1300);
      });
      wrap.appendChild(card);
    });
  }
  function openMenu() { close(); buildCards(); drawRank(); menu.hidden = false; document.body.classList.add('in-menu'); const c = menu.querySelector('.card.on') || menu.querySelector('.card'); if (c) c.focus({ preventScroll: true }); }
  function closeMenu() { menu.hidden = true; document.body.classList.remove('in-menu'); fresh = false; }
  $('brand').addEventListener('click', () => { snd('pop'); openMenu(); });
  $('mn-help').addEventListener('click', () => open('m-help'));
  $('b-help').addEventListener('click', () => open('m-help'));

  // ------------------------------------------------------------ stars: every quest on every cube, and what they unlock
  function openStars() {
    const n = starCount(), gn = goldCount(); $('st-n').textContent = n; $('st-of').innerHTML = 'of ' + TOTAL + (gn ? ' <em>+ ' + gn + ' gold</em>' : '');
    $('st-fill').style.width = (100 * n / TOTAL) + '%';
    $('st-marks').innerHTML = THEMES.filter((t) => t.need).map((t) => '<span class="' + (n >= t.need ? 'on' : '') + '" style="left:' + (100 * t.need / TOTAL) + '%">' + t.name + '<br>' + t.need + '★</span>').join('');
    $('st-list').innerHTML = THEMES.map((t) => {
      const locked = !open_(t), got = (save.stars[t.id] || []).length, gm = mastery(t), b = save.best[t.id];
      const li = (q, done, cls) => '<li class="' + (done ? 'done' : '') + (cls ? ' ' + cls : '') + '"><i>' + STAR + '</i>' + q[1] + '</li>';
      return '<section class="sc-cube' + (locked ? ' locked' : '') + (mastered(t) ? ' mastered' : '') + '" style="--a:' + t.accent + '"><header><i></i><h4>' + t.name + '</h4>' + (b && !locked ? '<em class="bt">' + MEDAL(medalOf(b.t)) + fmt(b.t) + '</em>' : '') + '<span>' + (locked ? LOCK + 'Unlocks at ' + t.need + ' ★' : (gm ? got + (save.gold[t.id] || []).length + ' / ' + (t.quests.length + t.gold.length) : got + ' / ' + t.quests.length)) + '</span></header><ul>' +
        t.quests.map((q) => li(q, has(t.id, q[0]))).join('') +
        (locked ? '' : gm ? t.gold.map((q) => li(q, hasGold(t.id, q[0]), 'gold')).join('') : '<li class="hint">Finish all four to reveal 4 gold quests</li>') + '</ul></section>';
    }).join('');
    rb.disabled = !n; open('m-stars');
  }
  // Reset: a second tap within four seconds confirms. Best times and the games' own scores are kept.
  const rb = $('st-reset'); let armT = 0;
  const disarm = () => { clearTimeout(armT); rb.classList.remove('armed'); rb.lastChild.textContent = 'Reset stars'; };
  rb.addEventListener('click', () => {
    if (!starCount()) { snd('buzz'); return; }
    if (!rb.classList.contains('armed')) { rb.classList.add('armed'); rb.lastChild.textContent = 'Tap again to reset all stars'; snd('tick'); armT = setTimeout(disarm, 4000); return; }
    disarm(); save.stars = {}; save.gold = {}; persist(); applyLook(); drawRank(); drawQuests(); openStars(); snd('boom');
    say('<span>Stars reset. Every quest is ready to earn again.</span>');
    if (!open_(theme)) applyTheme(THEMES[0], true);   // the cube in play is locked again
  });
  $('stars').addEventListener('click', openStars);
  $('mn-stars').addEventListener('click', openStars);

  // ------------------------------------------------------------ rewards sheet: rank, finish, room, twist sound, win party, trophies
  function drawRank() {
    const n = total(), r = rankOf(n), next = RANKS[r + 1];
    const html = '<i class="rk-ic r' + r + '"></i><span><b>' + RANKS[r][0] + '</b><small>' + (next ? (next[1] - n) + ' ★ to ' + next[0] : 'Top rank!') + '</small></span>';
    $('mn-rank').innerHTML = html; return { n, r, next };
  }
  function opts(el, list, key, preview) {
    el.innerHTML = '';
    list.forEach((o) => {
      const free = isFree(o), b = document.createElement('button'); b.type = 'button';
      b.className = 'opt' + (save.look[key] === o.id ? ' on' : '') + (free ? '' : ' locked');
      b.innerHTML = '<i class="sw ' + key + '-' + o.id + '"' + (o.sw ? ' style="background:' + o.sw + '"' : '') + '></i><b>' + o.name + '</b><small>' + (free ? (save.look[key] === o.id ? 'On' : 'Use') : LOCK + (o.all ? 'All 32 ★' : o.need + ' ★')) + '</small>';
      b.addEventListener('click', () => {
        if (!free) { snd('buzz'); say('<span>Earn <b>' + (o.all ? 'every star on every cube' : (o.need - total()) + ' more ★') + '</b> to unlock ' + o.name + '.</span>'); return; }
        save.look[key] = o.id; persist(); applyLook(); preview(o); opts(el, list, key, preview);
      });
      el.appendChild(b);
    });
  }
  function openStyle() {
    const { n, r, next } = drawRank();
    $('rk-name').textContent = RANKS[r][0]; $('rk-ic').className = 'rk-ic r' + r;
    $('rk-sub').textContent = next ? n + ' ★ · ' + (next[1] - n) + ' more to become a ' + next[0] : n + ' ★ · the highest rank there is';
    $('rk-fill').style.width = (next ? 100 * (n - RANKS[r][1]) / (next[1] - RANKS[r][1]) : 100) + '%';
    $('rk-steps').innerHTML = RANKS.map((k, i) => '<i class="' + (i <= r ? 'on' : '') + '" title="' + k[0] + ' · ' + k[1] + ' ★"></i>').join('');
    opts($('o-finish'), FINISHES, 'finish', () => { snd('snap'); C.home(0.8); });
    opts($('o-room'), ROOMS, 'room', () => snd('whoosh'));
    opts($('o-sound'), SOUNDS, 'sound', () => { snd('twist', 1); setTimeout(() => snd('twist', 2), 260); });
    opts($('o-party'), PARTIES, 'party', (o) => party(o.id));
    const got = TROPHIES.filter((t) => save.troph[t[0]]).length; $('tr-n').textContent = got + ' / ' + TROPHIES.length;
    $('trophies').innerHTML = TROPHIES.map((t) => { const g = save.troph[t[0]], hid = t[3] && !g; return '<div class="tro' + (g ? ' got' : '') + '"><i class="trophy-ic"></i><b>' + (hid ? 'Hidden trophy' : t[1]) + '</b><small>' + (hid ? 'Keep playing!' : t[2]) + '</small></div>'; }).join('');
    open('m-style');
  }
  $('b-style').addEventListener('click', openStyle);
  $('mn-style').addEventListener('click', openStyle);
  $('mn-rank').addEventListener('click', openStyle);
  window.addEventListener('cubestat', (e) => { if (e.detail === 'fortune') { let n = 0; try { n = +JSON.parse(localStorage.getItem('cubed.fortunes')) || 0; } catch (_) {} if (n >= 50) trophy('cookie'); } });
  function clockTrophies() { const h = new Date().getHours(); if (h < 4) trophy('owl'); else if (h >= 5 && h < 7) trophy('bird'); }
  setInterval(clockTrophies, 60000);

  // ------------------------------------------------------------ sound toggle (kept in step with the Studio cube's own button)
  const sbs = [$('b-sound'), $('mn-sound')];
  sbs.forEach((sb) => sb.addEventListener('click', () => { const s = S(); if (!s) return; s.unlock(); s.muted = !s.muted; window.dispatchEvent(new Event('soundchange')); }));
  window.addEventListener('soundchange', () => { const s = S(); sbs.forEach((sb) => sb.setAttribute('aria-pressed', !(s && s.muted))); });

  // ------------------------------------------------------------ start
  applyTheme(theme, true);
  openMenu();
  if (TEST) { const b = document.createElement('button'); b.id = 'testmode'; b.type = 'button'; b.title = 'Leave test mode (no_fun_mode = false)'; b.textContent = 'Test mode'; b.addEventListener('click', () => { window.no_fun_mode = false; }); document.body.appendChild(b); console.info('Cubed test mode is on: everything is unlocked, on a separate save. Type  no_fun_mode = false  to leave.'); }
  else console.info('Cubed: type  no_fun_mode = true  to unlock everything for testing (uses a separate save).');
  setTimeout(() => { clockTrophies(); if (starCount() >= 10) trophy('ten'); if (THEMES.every((t) => starCount() >= t.need)) trophy('all'); if (THEMES.some(mastered)) trophy('master'); }, 2500);
})();
