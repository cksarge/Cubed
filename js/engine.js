/* hic.js: one small adapter over the two generations of HTML-in-Canvas (WebGL2 only).
 *
 *   current : gl.texElementSubImage2D + canvas.updateElementGeometry   (measured in Chrome 157)
 *   earlier : gl.texElementImage2D, no element geometry                (measured in Chromium 153
 *             with --enable-blink-features=CanvasDrawElement)
 *
 * Markup that works in both: <canvas layoutsubtree content="drawable"> with children marked `drawable`.
 * (earlier needs `layoutsubtree`, current needs content="drawable"; each ignores the other's attributes.)
 * The children must be position:absolute; left:0; top:0 so their layout box sits at the canvas origin.
 *
 * Measured facts the adapter relies on, EARLIER generation:
 *  - gl.texElementImage2D(TEXTURE_2D, RGBA8, el, {width, height}) allocates level 0 itself, at any
 *    size, and re-rasterises the element at that size (crisp, not a scaled bitmap). Without the
 *    options the size is the CSS size times canvas.width / canvas CSS width; devicePixelRatio plays
 *    no part. Row 0 is the top of the element. It raises INVALID_OPERATION on a texStorage2D
 *    texture, so allocate() uses texImage2D there. generateMipmap works afterwards. It also works
 *    outside the paint event (it returns the last painted snapshot).
 *  - UNPACK_FLIP_Y_WEBGL is honoured there, so upload() forces it off for the call.
 *  - Children are hit-testable where CSS puts them. A CSS transform (a matrix3d homography with
 *    transform-origin 0 0) moves the hit area, :hover, clicks, carets, slider drags and selection
 *    drags natively, and does NOT change the element's texture.
 *  - clip-path on the element clips hit testing but ALSO clips the texture, so it is not used.
 *    The clip is made by a "shield": one extra transparent child of the canvas, above the sections,
 *    with a hole (clip-path polygon, evenodd) where the clip rectangle lands on screen.
 *  - pointer-events:none makes a section un-hittable, keeps its texture, and keeps focus, caret
 *    and typing in a focused contenteditable. (visibility:hidden and inert lose focus.)
 *
 * Caveats, EARLIER generation:
 *  - The first paint event's changedElements did not always list every child (seen in both
 *    generations): upload every element once at start, and retry while upload() returns false.
 *  - Every setHit/clearHit that changes something fires a paint event with that element (or the
 *    shield) in event.changedElements, although its picture is unchanged. Re-uploading is correct
 *    and was cheap (0.35 ms for 1440px + mips on SwiftShader); it cannot be told apart from a real
 *    change such as :hover, which arrives in the same frame.
 *  - Outside the clip the event target is the shield (a child of the canvas), not the canvas.
 *    Events still bubble to the canvas; use canvas.contains(e.target) or HIC.isShield(e.target).
 *  - The shield has one hole: only the element given to the latest setHit with a clip is clipped.
 *  - A descendant with its own `pointer-events:auto` stays hittable inside a cleared section.
 *  - On the first setHit/clearHit for a canvas, every other element child of that canvas is made
 *    un-hittable (pointer-events:none), because by default they would all be hit at the origin.
 *    Children added later must be cleared by the caller with clearHit.
 *  - getBoundingClientRect / Range.getClientRects of descendants include the transform while an
 *    element has a hit area. To measure in element px: clearHit, measure, setHit again (same as
 *    with the current generation), or use offsetLeft/offsetTop, which ignore transforms.
 *  - setHit overwrites the element's inline transform, transform-origin and pointer-events.
 */
(function (root) {
  'use strict';
  var G2 = root.WebGL2RenderingContext && root.WebGL2RenderingContext.prototype;
  var C = root.HTMLCanvasElement && root.HTMLCanvasElement.prototype;
  var generation = null;
  if (G2 && C) {
    if (typeof G2.texElementSubImage2D === 'function' && typeof C.updateElementGeometry === 'function') generation = 'current';
    else if (typeof G2.texElementImage2D === 'function') generation = 'earlier';
  }
  var current = generation === 'current';
  // Some builds (measured: Chrome 154, 155, 156) have updateElementGeometry but ignore it for hit testing:
  // children stay hittable where CSS puts them. So the first setHit/clearHit asks the browser itself:
  // does a geometry change move the element's rectangle? If not, hits are placed with a CSS transform
  // instead (as on the earlier generation), with one identity geometry per element so it is hittable at all.
  var hitMode = current ? '' : 'css';   // '' = not probed yet, then 'geometry' or 'css'
  function probe(canvas, el) {
    if (hitMode) return;
    hitMode = 'css';
    try {
      var a = el.getBoundingClientRect();
      canvas.updateElementGeometry(el, { canvasTransform: new DOMMatrix([1, 0, 0, 1, 37, 53]) });
      var b = el.getBoundingClientRect();
      canvas.clearElementGeometry(el);
      if (Math.abs(b.left - a.left - 37) < 1 && Math.abs(b.top - a.top - 53) < 1) hitMode = 'geometry';
    } catch (_) { /* stays 'css' */ }
  }
  function identity(canvas, el) { if (current) { try { canvas.updateElementGeometry(el, { canvasTransform: new DOMMatrix() }); } catch (_) {} } }

  function allocate(gl, size, levels) {
    var T = gl.TEXTURE_2D, t = gl.createTexture();
    gl.bindTexture(T, t);
    if (current) gl.texStorage2D(T, levels || 1, gl.RGBA8, size, size);
    else gl.texImage2D(T, 0, gl.RGBA8, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    return t; // left bound to TEXTURE_2D
  }

  function upload(gl, texture, el, size) {
    var T = gl.TEXTURE_2D, cfg = { width: size, height: size };
    var flip = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);
    try {
      gl.bindTexture(T, texture);
      if (flip) gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      if (current) gl.texElementSubImage2D(T, 0, 0, 0, el, cfg);
      else gl.texElementImage2D(T, gl.RGBA8, el, cfg);
      return true;
    } catch (_) {
      return false; // no snapshot yet: the next paint event brings one
    } finally {
      if (flip) gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    }
  }

  function css(h) { // row-major 3x3 -> CSS matrix3d (column-major 4x4)
    return 'matrix3d(' + [h[0], h[3], 0, h[6], h[1], h[4], 0, h[7], 0, 0, 1, 0, h[2], h[5], 0, h[8]].join(',') + ')';
  }

  // ---- earlier generation: per-canvas state
  var states = root.WeakMap ? new WeakMap() : null;
  function state(canvas, keep) {
    var s = states.get(canvas);
    if (s) return s;
    var sh = canvas.ownerDocument.createElement('div');
    sh.setAttribute('data-hic-shield', ''); sh.setAttribute('aria-hidden', 'true');
    sh.style.cssText = 'position:absolute;left:0;top:0;margin:0;padding:0;border:0;background:none;z-index:2147483647;pointer-events:none;';
    sh.setAttribute('drawable', '');
    for (var k = canvas.firstElementChild; k; k = k.nextElementSibling) { identity(canvas, k); if (k !== keep) k.style.pointerEvents = 'none'; }
    canvas.appendChild(sh); identity(canvas, sh);
    s = { shield: sh, owner: null, hole: '', size: '' };
    states.set(canvas, s);
    return s;
  }
  function shield(canvas, s, el, h, clip) {
    var hole = '';
    if (clip) {
      var pts = [[clip.x, clip.y], [clip.x + clip.w, clip.y], [clip.x + clip.w, clip.y + clip.h], [clip.x, clip.y + clip.h]], q = [];
      for (var i = 0; i < 4; i++) {
        var x = pts[i][0], y = pts[i][1], w = h[6] * x + h[7] * y + h[8];
        if (!(w > 1e-6)) { q = null; break; } // corner behind the eye: no usable polygon, so no clip
        q.push(((h[0] * x + h[1] * y + h[2]) / w).toFixed(2) + 'px ' + ((h[3] * x + h[4] * y + h[5]) / w).toFixed(2) + 'px');
      }
      if (q) hole = 'polygon(evenodd,-1e5px -1e5px,1e5px -1e5px,1e5px 1e5px,-1e5px 1e5px,-1e5px -1e5px,' + q.join(',') + ',' + q[0] + ')';
    }
    if (hole) {
      var size = canvas.clientWidth + 'x' + canvas.clientHeight;
      if (size !== s.size) { s.size = size; s.shield.style.width = canvas.clientWidth + 'px'; s.shield.style.height = canvas.clientHeight + 'px'; }
      if (hole !== s.hole) { s.shield.style.clipPath = hole; }
      if (!s.hole) s.shield.style.pointerEvents = 'auto';
      s.owner = el;
    } else if (s.owner === el || !s.owner) {
      if (s.hole) s.shield.style.pointerEvents = 'none';
      s.owner = null;
    } else return; // another element owns the hole; leave it
    s.hole = hole;
  }

  function setHit(canvas, el, h, clip) {
    probe(canvas, el);
    if (hitMode === 'geometry') {
      var g = { canvasTransform: new DOMMatrix([h[0], h[3], 0, h[6], h[1], h[4], 0, h[7], 0, 0, 1, 0, h[2], h[5], 0, h[8]]) };
      // Measured in Chrome 157:
      //  - canvasClip is in element px. Leaving it out means "not clipped" only if the element has
      //    no clip yet: after a clipped call the old clip stays. So the geometry is cleared first.
      //  - A very large rect (1e4 px and up) made the element un-hittable under perspective.
      //  - Under perspective the clip is applied as the axis-aligned bounding box, in canvas space,
      //    of the projected rect: a point just outside the quad but inside that box still hits the
      //    element. The earlier generation (shield) clips to the exact quad.
      //  - document.elementFromPoint at exactly the same point straight after a geometry change can
      //    return the previous answer (hit-test cache) until the next frame.
      if (clip) { g.canvasClip = new DOMRect(clip.x, clip.y, clip.w, clip.h); el.__hicClip = true; }
      else if (el.__hicClip) { canvas.clearElementGeometry(el); el.__hicClip = false; }
      canvas.updateElementGeometry(el, g);
      return;
    }
    if (!generation) return;
    var s = state(canvas, el), t = css(h), st = el.style;
    if (st.transformOrigin !== '0px 0px') st.transformOrigin = '0 0';
    if (el.__hicT !== t) { st.transform = t; el.__hicT = t; }
    if (el.__hicOn !== true) { st.pointerEvents = 'auto'; el.__hicOn = true; }
    shield(canvas, s, el, h, clip || null);
  }

  function clearHit(canvas, el) {
    probe(canvas, el);
    if (hitMode === 'geometry') { canvas.clearElementGeometry(el); el.__hicClip = false; return; }
    if (!generation) return;
    var s = state(canvas, null), st = el.style;
    if (el.__hicT) { st.transform = ''; el.__hicT = ''; }
    if (el.__hicOn !== false) { st.pointerEvents = 'none'; el.__hicOn = false; }
    if (s.owner === el) shield(canvas, s, el, null, null);
  }

  root.HIC = {
    generation: generation,
    hitMode: function () { return hitMode; },
    allocate: allocate, upload: upload, setHit: setHit, clearHit: clearHit,
    isShield: function (node) { return !!(node && node.hasAttribute && node.hasAttribute('data-hic-shield')); }
  };
})(typeof window !== 'undefined' ? window : this);

// The cube: WebGL scene, twisting, and the link between what is drawn and where the live HTML can be clicked.
(function () {
  'use strict';
  const TITLE = 'Cubed';
  const gateOpts = { title: TITLE, computerOnly: true, theme: 'dark', needs: ['webgl'] };
  if (window.CUBE_MEDIA) { gateOpts.video = window.CUBE_MEDIA.video; gateOpts.poster = window.CUBE_MEDIA.poster; }
  if (window.Unsupported && window.Unsupported.gate(gateOpts)) return;

  const canvas = document.getElementById('stage');
  // Face order: +X, -X, +Y, -Y, +Z, -Z
  let FACES = ['f-beat', 'f-clock', 'f-slide', 'f-mines', 'f-write', 'f-draw'].map((id) => document.getElementById(id));
  const ALLFACES = [...canvas.querySelectorAll('.face')];
  // Theme colours for the room and the cube's plastic. They ease towards ENVgoal when the cube changes.
  const ENV0 = { bgA: [.115, .140, .270], bgB: [.027, .031, .051], gl1: [.070, .016, .050], gl2: [.014, .040, .085], alb: [.020, .021, .027], st: [0, 0, 0] };
  let ENV = JSON.parse(JSON.stringify(ENV0)), ENVgoal = JSON.parse(JSON.stringify(ENV0)), FIN = null, ROOM = null, lastEnv = null;
  function applyEnv(env, quiet) {
    lastEnv = env; const src = ROOM ? Object.assign({}, env, ROOM) : env;
    for (const k in ENV0) ENVgoal[k] = (src[k] || ENV0[k]).slice();
    if (quiet) ENV = JSON.parse(JSON.stringify(ENVgoal));
    invalidate();
  }
  const FACE = 720, TILE = 240, TEX = 1440;
  const HIC = window.HIC;   // adapter over the two generations of the API; chosen by feature, never by version
  canvas.setAttribute('layoutsubtree', '');
  const gl = HIC && HIC.generation ? canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }) : null;
  function fail() { if (window.Unsupported) window.Unsupported.show(gateOpts); }
  if (!gl) { fail(); return; }
  const CURRENT = HIC.generation === 'current';

  // ------------------------------------------------------------------ small maths
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  // 3x3, row-major
  const mul3 = (a, b) => { const o = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]; return o; };
  const mulV = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
  function rotM(axis, t) {
    const c = Math.cos(t), s = Math.sin(t);
    if (axis === 0) return [1, 0, 0, 0, c, -s, 0, s, c];
    if (axis === 1) return [c, 0, s, 0, 1, 0, -s, 0, c];
    return [c, -s, 0, s, c, 0, 0, 0, 1];
  }
  // quaternions [x,y,z,w]
  const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const qaxis = (ax, t) => { const s = Math.sin(t / 2); return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(t / 2)]; };
  const qnorm = (q) => { const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; };
  function qslerp(a, b, t) {
    let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; if (d < 0) { b = b.map((x) => -x); d = -d; }
    if (d > 0.9995) return qnorm([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t]);
    const th = Math.acos(d), s = Math.sin(th), p = Math.sin((1 - t) * th) / s, q = Math.sin(t * th) / s;
    return [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q, a[3] * p + b[3] * q];
  }
  function qM3(q) {
    const x = q[0], y = q[1], z = q[2], w = q[3];
    return [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
  }
  // 4x4, column-major
  function persp(fy, as, n, f) { const t = 1 / Math.tan(fy / 2); return [t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; }
  function lookAt(e, c, u) { const z = norm(sub(e, c)), x = norm(cross(u, z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]; }
  function mul4(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const smooth = (t) => t * t * (3 - 2 * t);
  const settle = (t) => 1 + 2.25 * Math.pow(t - 1, 3) + 1.25 * Math.pow(t - 1, 2);   // lands with a slight overshoot

  // homography: four points to four points, 3x3 row-major
  function homography(src, dst) {
    const A = [];
    for (let i = 0; i < 4; i++) { const x = src[i][0], y = src[i][1], X = dst[i][0], Y = dst[i][1]; A.push([x, y, 1, 0, 0, 0, -X * x, -X * y, X]); A.push([0, 0, 0, x, y, 1, -Y * x, -Y * y, Y]); }
    for (let i = 0; i < 8; i++) {
      let p = i; for (let r = i + 1; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      const t = A[i]; A[i] = A[p]; A[p] = t;
      if (Math.abs(A[i][i]) < 1e-12) return null;
      for (let r = 0; r < 8; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let k = i; k < 9; k++) A[r][k] -= f * A[i][k]; }
    }
    const h = A.map((r, i) => r[8] / r[i]); h.push(1); return h;
  }
  const hMatrix = (h) => new DOMMatrix([h[0], h[3], 0, h[6], h[1], h[4], 0, h[7], 0, 0, 1, 0, h[2], h[5], 0, h[8]]);
  function hInverse(m) {
    const a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5], g = m[6], h = m[7], i = m[8];
    const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C || 1e-12;
    return [A / det, -(b * i - c * h) / det, (b * f - c * e) / det, B / det, (a * i - c * g) / det, -(a * f - c * d) / det, C / det, -(a * h - b * g) / det, (a * e - b * d) / det];
  }
  const hApply = (h, x, y) => { const w = h[6] * x + h[7] * y + h[8]; return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]; };

  // ------------------------------------------------------------------ cube state
  const FD = [
    { n: [1, 0, 0], u: [0, 0, -1], up: [0, 1, 0] }, { n: [-1, 0, 0], u: [0, 0, 1], up: [0, 1, 0] },
    { n: [0, 1, 0], u: [1, 0, 0], up: [0, 0, -1] }, { n: [0, -1, 0], u: [1, 0, 0], up: [0, 0, 1] },
    { n: [0, 0, 1], u: [1, 0, 0], up: [0, 1, 0] }, { n: [0, 0, -1], u: [-1, 0, 0], up: [0, 1, 0] }];
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const cubies = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) if (x || y || z) cubies.push({ home: [x, y, z], pos: [x, y, z], rot: I3.slice(), M: I3, T: [x, y, z] });
  const stickers = [];
  for (let f = 0; f < 6; f++) for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const d = FD[f], h = [0, 1, 2].map((k) => d.n[k] + (c - 1) * d.u[k] + (1 - r) * d.up[k]);
    stickers.push({ f, r, c, cubie: cubies.find((q) => q.home[0] === h[0] && q.home[1] === h[1] && q.home[2] === h[2]), n: d.n, u: d.u, up: d.up, scr: [[0, 0], [0, 0], [0, 0], [0, 0]], ctr: [0, 0, 0], N: [0, 0, 1], facing: false, depth: 0 });
  }
  const HALF = 0.493, RAD = 0.026, HS = 0.481, LIFT = HALF + 0.003;
  const INSET = 0, SHOWN = TILE;   // each sticker shows the whole of its tile

  function applyMove(a, l, q) {
    const R = rotM(a, q * Math.PI / 2).map(Math.round);
    for (const cb of cubies) if (cb.pos[a] === l) { cb.pos = mulV(R, cb.pos).map(Math.round); cb.rot = mul3(R, cb.rot).map(Math.round); }
  }
  function isSolved() {
    const R = cubies[0].rot;
    return cubies.every((cb) => cb.rot.every((v, i) => v === R[i]) && mulV(R, cb.home).every((v, i) => v === cb.pos[i]));
  }
  const NAMES = [['L', 'M', 'R'], ['D', 'E', 'U'], ['B', 'S', 'F']];
  function moveName(m) {
    const q = ((m.q % 4) + 4) % 4; if (!q) return '';
    const plainSign = m.l === 1 ? -1 : 1, s = q === 3 ? -1 : 1;
    return NAMES[m.a][m.l + 1] + (q === 2 ? '2' : s === plainSign ? '' : '′');
  }

  let openTwisted = false;
  let history = [];           // moves since the last solved state
  let queue = [];             // programmatic moves waiting to play
  let turn = null;            // {a,l,angle, anim?:{from,to,t,dur,q,record}, drag?:{...}}
  function record(m) {
    const last = history[history.length - 1];
    if (last && last.a === m.a && last.l === m.l) { last.q = (((last.q + m.q) % 4) + 4) % 4; if (!last.q) history.pop(); }
    else history.push({ a: m.a, l: m.l, q: ((m.q % 4) + 4) % 4 });
    if (isSolved()) history = [];
  }
  function announce(user) {
    const solved = isSolved();
    window.dispatchEvent(new CustomEvent('cubechange', { detail: { moves: history.length, solved, log: history.map(moveName), user: !!user, queued: queue.length } }));
    return solved;
  }
  function commit(a, l, q, rec, user) {
    q = ((q % 4) + 4) % 4; if (!q) return;
    const was = isSolved();
    applyMove(a, l, q);
    if (rec) record({ a, l, q }); else if (isSolved()) history = [];
    const now = announce(user);
    const S = window.CubeSound;
    if (S && rec) { S.snap(); if (now && !was && !queue.length) S.solved(); }
    if (rec && now && !was && !queue.length) { sweep = 0.0001; invalidate(); }
  }
  function enqueue(list, dur, rec) {
    for (const m of list) queue.push({ a: m.a, l: m.l, q: m.q, dur, rec });
    invalidate();
  }
  const inv = (m) => ({ a: m.a, l: m.l, q: (4 - m.q) % 4 });
  const API = {
    scramble() {
      if (queue.length) return;
      const list = []; let pa = -1, pl = 0;
      while (list.length < 18) { const a = (Math.random() * 3) | 0, l = Math.random() < 0.5 ? -1 : 1; if (a === pa && l === pl) continue; list.push({ a, l, q: [1, 3, 2, 1, 3][(Math.random() * 5) | 0] }); pa = a; pl = l; }
      enqueue(list, 0.085, true);
    },
    solve() {
      if (queue.length || !history.length) return;
      const list = history.slice().reverse().map(inv);
      enqueue(list, Math.max(0.035, Math.min(0.13, 2.2 / list.length)), true);
    },
    undo() {
      if (queue.length || !history.length) return;
      enqueue([inv(history[history.length - 1])], 0.16, true);
    },
    toLocal(f, cx, cy) { const r = canvas.getBoundingClientRect(); const h = Hinv[f]; return h ? hApply(h, cx - r.left, cy - r.top) : [0, 0]; },
    measure(f, fn) { const had = bound === f; if (had) HIC.clearHit(canvas, FACES[f]); try { fn(); } finally { if (had && boundArgs) HIC.setHit(canvas, FACES[f], boundArgs.h, boundArgs.clip); touch(); } },
    reveal(f, x, y) {
      const r = Math.max(0, Math.min(2, Math.floor(y / TILE))), c = Math.max(0, Math.min(2, Math.floor(x / TILE)));
      const st = stickers[f * 9 + r * 3 + c];
      const toEye = norm(sub(EYE, st.ctr));
      if (dot(st.N, toEye) > 0.2) return;
      const goal = norm([-0.22, 0.26, 1]), ax = cross(st.N, goal), s = Math.hypot(ax[0], ax[1], ax[2]), ang = Math.atan2(s, dot(st.N, goal));
      const arc = s < 1e-5 ? qaxis([0, 1, 0], ang) : qaxis(norm(ax), ang);
      spin = { from: Q.slice(), to: qnorm(qmul(arc, Q)), t: 0, dur: 0.55 }; vel = [0, 0]; intro = null;
      invalidate();
    },
    toScreen(f, x, y) {
      const r = Math.max(0, Math.min(2, Math.floor(y / TILE))), c = Math.max(0, Math.min(2, Math.floor(x / TILE))), st = stickers[f * 9 + r * 3 + c];
      const x0 = c * TILE + INSET, y0 = r * TILE + INSET, h = homography([[x0, y0], [x0 + SHOWN, y0], [x0 + SHOWN, y0 + SHOWN], [x0, y0 + SHOWN]], st.scr), p = hApply(h, x, y), b = canvas.getBoundingClientRect();
      const top = pick(p[0], p[1]);
      return { x: p[0] + b.left, y: p[1] + b.top, visible: st.facing && top === st };
    },
    state() { return { generation: HIC.generation, hitMode: HIC.hitMode(), rerouted, stickers: stickers.map((s) => ({ f: s.f, r: s.r, c: s.c, facing: s.facing, scr: s.scr, depth: s.depth })), solved: isSolved(), moves: history.length, busy: !!turn || queue.length > 0 || pending, bound, boundKey, scale: quality, size: [canvas.width, canvas.height], frames }; },
    opening(on) {   // the self-played opening: two quiet turns, later undone; never recorded as the visitor's moves
      if (on === openTwisted) return;
      if (on && FACES[4] && FACES[4].id !== 'f-write') return;
      if (on && (history.length || turn || queue.length || drag)) return;
      openTwisted = on;
      const A = { a: 1, l: 1, q: 1 }, B = { a: 0, l: 1, q: 3 };
      enqueue(on ? [A, B] : [inv(B), inv(A)], on ? 0.34 : 0.26, false);
    },
    slot(f, r, c) {   // where a tile sits now: slot index 0..53 (face*9 + row*3 + column) and its quarter turns
      const st = stickers[f * 9 + r * 3 + c], cb = st.cubie, n = mulV(cb.rot, st.n).map(Math.round), up = mulV(cb.rot, st.up).map(Math.round);
      const F = FD.findIndex((d) => d.n[0] === n[0] && d.n[1] === n[1] && d.n[2] === n[2]), d = FD[F];
      const col = dot(cb.pos, d.u) + 1, row = 1 - dot(cb.pos, d.up), du = dot(up, d.up), dr = dot(up, d.u);
      return { index: F * 9 + row * 3 + col, turn: du === 1 ? 0 : dr === 1 ? 1 : du === -1 ? 2 : 3 };
    },
    home(dur) { spin = { from: Q.slice(), to: HOME.slice(), t: 0, dur: dur || 0.9 }; vel = [0, 0]; invalidate(); },
    tick(dt) { fixedDt = dt || 1 / 30; return new Promise((res) => { tickDone = res; invalidate(); }); },
    orbit(dx, dy) { Q = qnorm(qmul(qaxis([1, 0, 0], dy), qmul(qaxis([0, 1, 0], dx), Q))); invalidate(); },
    turn(a, l, q) { enqueue([{ a, l, q }], 0.16, true); },
    still() { pristine = false; sway = 0; },
    quality(q) { quality = q; resize(); },
    faceIndex(el) { return FACES.indexOf(el); },
    busy() { return !!turn || queue.length > 0; },
    // Puts a different set of six faces on the cube (a new themed cube), solved, with its own room colours.
    setTheme(ids, env, quiet) {
      const els = ids.map((id) => document.getElementById(id));
      unbind(); drag = null; canvas.classList.remove('orbit');
      ALLFACES.forEach((el) => { el.hidden = els.indexOf(el) < 0; });
      FACES = els;
      for (let f = 0; f < 6; f++) { dirty[f] = true; Hinv[f] = null; }
      queue = []; turn = null; history = []; openTwisted = false;
      for (const cb of cubies) { cb.pos = cb.home.slice(); cb.rot = I3.slice(); }
      if (env) applyEnv(env, quiet);
      else { spin = null; vel = [0, 0]; intro = { t: 0, dur: 1.3, from: qmul(qaxis([1, 0, 0], 0.15), qaxis([0, 1, 0], -2.4)), to: HOME.slice() }; Q = intro.from.slice(); sweep = 0.0001; }
      announce(false); invalidate();
    },
    // A victory lap: the cube spins round once and a light sweeps over it.
    celebrate() { spin = null; vel = [0, 0]; intro = { t: 0, dur: 1.6, from: qmul(qaxis([1, 0, 0], -0.25), qaxis([0, 1, 0], 3.05)), to: HOME.slice() }; Q = intro.from.slice(); sweep = 0.0001; invalidate(); },
    // The cube's body: null for the room's own dark plastic, or { alb, metal, wood, frost } for a reward finish.
    setFinish(fin) { FIN = fin || null; invalidate(); },
    // The room around the cube: overrides the theme's backdrop colours (null to go back to the theme's).
    setRoom(env) { ROOM = env || null; if (lastEnv) applyEnv(lastEnv, false); },
    view(yaw, pitch) { pristine = false; sway = 0; Q = qmul(qaxis([1, 0, 0], pitch), qaxis([0, 1, 0], yaw)); intro = null; spin = null; invalidate(); }
  };
  window.Cube = API;

  // ------------------------------------------------------------------ camera and layout
  const FLOOR = -2.3, GAP = 0.07, FOV = 27 * Math.PI / 180;
  let EYE = [0, 1.15, 12], VP = null, VPm = null, EYEm = null, cssW = 1, cssH = 1;
  let Q = qmul(qaxis([1, 0, 0], 0.43), qaxis([0, 1, 0], -0.60));
  const HOME = Q.slice();
  let cy = 0, cySet = false;
  function camera() {
    const as = cssW / cssH;
    const dist = 13.3 * Math.max(1, 1.2 / as);
    EYE = [0, 1.7, dist];
    const P = persp(FOV, as, 1, 80), V = lookAt(EYE, [0, cy - 0.6, 0], [0, 1, 0]);
    VP = mul4(P, V);
    const MIR = [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * FLOOR, 0, 1];
    VPm = mul4(VP, MIR); EYEm = [EYE[0], 2 * FLOOR - EYE[1], EYE[2]];
  }
  function project(p) {
    const w = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15];
    return [((VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12]) / w * 0.5 + 0.5) * cssW, (1 - ((VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13]) / w * 0.5 + 0.5)) * cssH, w];
  }
  const SV = new Float32Array(54 * 4 * 13);
  function layout(dt) {
    const Qm = qM3(Q), Rt = turn ? rotM(turn.a, turn.angle) : null;
    let minY = 1e9;
    for (const cb of cubies) {
      let M = cb.rot, p = cb.pos;
      if (turn && cb.pos[turn.a] === turn.l) { M = mul3(Rt, M); p = mulV(Rt, p); }
      cb.M = mul3(Qm, M); cb.T = mulV(Qm, p);
      minY = Math.min(minY, cb.T[1] - 0.5 * (Math.abs(cb.M[3]) + Math.abs(cb.M[4]) + Math.abs(cb.M[5])));
    }
    const target = FLOOR + GAP - minY;
    if (!cySet) { cy = target; cySet = true; } else cy += (target - cy) * (1 - Math.exp(-dt * 16));
    const settling = Math.abs(target - cy) > 0.002;
    camera();   // the camera keeps the cube centred as it rises onto an edge or a corner
    let o = 0;
    for (const s of stickers) {
      const cb = s.cubie, M = cb.M;
      const N = mulV(M, s.n), U = mulV(M, s.u), W = mulV(M, s.up);
      const c = [cb.T[0] + N[0] * LIFT, cb.T[1] + N[1] * LIFT + cy, cb.T[2] + N[2] * LIFT];
      s.ctr = c; s.N = N; s.U = U; s.facing = dot(N, sub(EYE, c)) > 0;
      const sg = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
      for (let k = 0; k < 4; k++) {
        const a = sg[k][0] * HS, b = sg[k][1] * HS;
        const p = [c[0] + U[0] * a + W[0] * b, c[1] + U[1] * a + W[1] * b, c[2] + U[2] * a + W[2] * b];
        const q = project(p); s.scr[k] = [q[0], q[1]]; if (k === 0) s.depth = 0;
        s.depth += q[2] / 4;
        SV[o++] = p[0]; SV[o++] = p[1]; SV[o++] = p[2]; SV[o++] = N[0]; SV[o++] = N[1]; SV[o++] = N[2];
        SV[o++] = (s.c + 0.5 + sg[k][0] * 0.5) / 3; SV[o++] = (s.r + 0.5 - sg[k][1] * 0.5) / 3;
        SV[o++] = sg[k][0]; SV[o++] = sg[k][1]; SV[o++] = U[0]; SV[o++] = U[1]; SV[o++] = U[2];
      }
    }
    return settling;
  }
  function pick(x, y) {
    let best = null;
    for (const s of stickers) {
      if (!s.facing) continue;
      const q = s.scr; let sign = 0, inside = true;
      for (let k = 0; k < 4; k++) {
        const a = q[k], b = q[(k + 1) % 4], cr = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
        if (cr !== 0) { const sg = cr > 0 ? 1 : -1; if (sign && sg !== sign) { inside = false; break; } sign = sg; }
      }
      if (inside && (!best || s.depth < best.depth)) best = s;
    }
    return best;
  }

  // ------------------------------------------------------------------ where the HTML can be clicked
  // Only the tile under the pointer needs a hit area, so the app that owns it is given that tile's
  // on-screen quad as its transform, clipped to the tile. Clicks, hovers, carets and drags then land
  // on the real element, natively.
  const Hinv = [null, null, null, null, null, null];
  let bound = -1, boundArgs = null, boundKey = '', stamp = 0;
  // Chrome 157 caches hit-test results across geometry updates; changing an attribute outside the canvas clears that cache.
  function touch() { document.documentElement.setAttribute('data-hit', ++stamp % 1000); }
  function bind(st, wide) {
    const x0 = st.c * TILE + INSET, y0 = st.r * TILE + INSET;
    const h = homography([[x0, y0], [x0 + SHOWN, y0], [x0 + SHOWN, y0 + SHOWN], [x0, y0 + SHOWN]], st.scr);
    if (!h) return unbind();
    const key = st.f + '|' + wide + '|' + h.map((v) => v.toFixed(5)).join(',');
    if (key === boundKey) return;
    if (bound >= 0 && bound !== st.f) HIC.clearHit(canvas, FACES[bound]);
    // During a press the clip is opened up so drags and selections can run past the tile's edge.
    // With element geometry, a canvasClip also limits which part of the element's picture is refreshed: the rest of the
    // face froze while the pointer rested on one tile. Hover rebinds on every move, so the pointer is always inside the
    // bound tile, and the face needs no clip there. The CSS fallback clips with a shield, which leaves pictures alone.
    const geo = HIC.hitMode() === 'geometry';
    boundArgs = { h, clip: wide ? (geo ? { x: -FACE, y: -FACE, w: FACE * 3, h: FACE * 3 } : null) : (geo ? null : { x: x0, y: y0, w: SHOWN, h: SHOWN }) };
    HIC.setHit(canvas, FACES[st.f], h, boundArgs.clip); touch();
    Hinv[st.f] = hInverse(h); bound = st.f; boundKey = key;
  }
  function unbind() {
    if (bound >= 0) { HIC.clearHit(canvas, FACES[bound]); touch(); }
    bound = -1; boundArgs = null; boundKey = '';
  }

  // ------------------------------------------------------------------ pointer
  const tag = { hidden: true };
  const ptr = { x: -1, y: -1, on: false };
  let rerouted = 0;
  let drag = null, vel = [0, 0], spin = null, intro = { t: 0, dur: 1.5, from: qmul(qaxis([1, 0, 0], 0.2), qaxis([0, 1, 0], -2.1)), to: Q.slice() }, eatClick = false;
  Q = intro.from.slice();
  const rel = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function describe(el) {
    if (!el || el === canvas || !canvas.contains(el) || HIC.isShield(el)) return '';
    let t = el;
    while (t && t.parentNode !== canvas && !/^(BUTTON|INPUT|svg|TIME|H2|OL)$/.test(t.tagName) && !t.isContentEditable) t = t.parentNode;
    if (t && t.isContentEditable) { while (t.parentNode && t.parentNode.isContentEditable) t = t.parentNode; }
    if (!t || t === canvas) return '';
    const name = t.tagName.toLowerCase();
    if (t.isContentEditable) return '<' + name + ' contenteditable>';
    if (name === 'input') return '<input type="' + t.type + '">';
    return '<' + name + '>';
  }
  function hover() {
    if (drag) return;
    const st = ptr.on ? pick(ptr.x, ptr.y) : null;
    if (st) bind(st, false); else unbind();
    canvas.style.cursor = st ? '' : 'grab';
  }
  function startTwist(e) {
    const st = drag.st, p = rel(e), dx = p[0] - drag.x, dy = p[1] - drag.y;
    if (turn || queue.length) { drag.mode = 'dead'; eatClick = true; return; }   // a drag while the cube turns is not a press either
    const cb = st.cubie, nl = mulV(cb.rot, st.n).map(Math.round), pc = [cb.pos[0] + nl[0] * 0.5, cb.pos[1] + nl[1] * 0.5, cb.pos[2] + nl[2] * 0.5];
    const Qm = qM3(Q), base = project(st.ctr);
    let best = null;
    for (let a = 0; a < 3; a++) {
      if (nl[a]) continue;
      const ax = [0, 0, 0]; ax[a] = 1;
      const tw = mulV(Qm, cross(ax, pc)), q = project([st.ctr[0] + tw[0] * 0.01, st.ctr[1] + tw[1] * 0.01, st.ctr[2] + tw[2] * 0.01]);
      const sx = (q[0] - base[0]) / 0.01, sy = (q[1] - base[1]) / 0.01, len = Math.hypot(sx, sy) || 1;
      const score = Math.abs(dx * sx + dy * sy) / len;
      if (!best || score > best.score) best = { a, score, dir: [sx / len, sy / len], len };
    }
    drag.mode = 'twist'; drag.dir = best.dir; drag.len = best.len; drag.last = 0; drag.speed = 0; drag.time = performance.now();
    turn = { a: best.a, l: cb.pos[best.a], angle: 0 };
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    eatClick = true; unbind(); tag.hidden = true;
    const S = window.CubeSound; if (S) S.twist(1);
  }
  window.addEventListener('pointermove', (e) => {
    const p = rel(e); ptr.x = p[0]; ptr.y = p[1]; ptr.on = true;
    if (!drag) { hover(); return; }
    if (e.pointerId !== drag.id) return;
    const dx = p[0] - drag.x, dy = p[1] - drag.y;
    if (drag.mode === 'maybe' && Math.hypot(dx, dy) > 7) startTwist(e);
    if (drag.mode === 'twist') {
      const ang = Math.max(-Math.PI, Math.min(Math.PI, (dx * drag.dir[0] + dy * drag.dir[1]) / drag.len));
      const now = performance.now(); drag.speed = (ang - turn.angle) / Math.max(1, now - drag.time) * 1000 * 0.5 + drag.speed * 0.5; drag.time = now;
      turn.angle = ang; invalidate();
    } else if (drag.mode === 'orbit') {
      const mx = p[0] - drag.px, my = p[1] - drag.py; drag.px = p[0]; drag.py = p[1];
      Q = qnorm(qmul(qaxis([1, 0, 0], my * 0.0085), qmul(qaxis([0, 1, 0], mx * 0.0085), Q)));
      vel = [mx, my]; invalidate();
    }
  }, true);
  window.addEventListener('pointerdown', (e) => {
    const S = window.CubeSound; if (S) S.unlock();
    if (e.button !== 0 || drag) return;
    if (e.target !== canvas && !canvas.contains(e.target)) return;
    const p = rel(e); ptr.x = p[0]; ptr.y = p[1]; ptr.on = true;
    intro = null; spin = null; vel = [0, 0];
    const st = pick(p[0], p[1]);
    if (!st) {
      drag = { mode: 'orbit', id: e.pointerId, px: p[0], py: p[1] };
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      canvas.classList.add('orbit'); unbind(); tag.hidden = true;
      e.preventDefault(); return;
    }
    const face = FACES[st.f], inFace = face.contains(e.target);
    bind(st, true);
    const dom = inFace && !e.shiftKey && e.target.closest('[data-drag],input[type=range],[contenteditable]');
    // Safety net: work out which control sits under the press from the layout alone; if the browser
    // delivered the press somewhere else, the control is driven by hand on release.
    let want = null;
    const lp = hApply(Hinv[st.f], p[0], p[1]);
    API.measure(st.f, () => {
      const fr = face.getBoundingClientRect();
      face.querySelectorAll('button,input,[contenteditable],[data-drag]').forEach((c) => { const r = c.getBoundingClientRect(); if (lp[0] >= r.left - fr.left && lp[0] <= r.right - fr.left && lp[1] >= r.top - fr.top && lp[1] <= r.bottom - fr.top) want = c; });
    });
    const miss = want && !(want === e.target || want.contains(e.target)) ? want : null;
    drag = { mode: dom ? 'dom' : 'maybe', id: e.pointerId, st, x: p[0], y: p[1], stray: !inFace, miss };
    tag.hidden = true;
    if (e.shiftKey) e.preventDefault();
  }, true);
  function release(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null; canvas.classList.remove('orbit');
    if (d.mode === 'twist' && turn) {
      const qt = Math.PI / 2; let q = Math.round(turn.angle / qt);
      if (q === 0 && (Math.abs(turn.angle) > 0.3 || Math.abs(d.speed) > 2.2) && Math.sign(turn.angle) === Math.sign(d.speed || turn.angle)) q = Math.sign(turn.angle);
      const to = q * qt, dist = Math.abs(to - turn.angle);
      turn.anim = { from: turn.angle, to, t: 0, dur: 0.12 + 0.2 * Math.min(1, dist / qt), q, rec: true, user: true };
    } else if (d.miss && d.mode !== 'twist' && d.mode !== 'dead' && e.type === 'pointerup') {
      rerouted++; eatClick = true; setTimeout(() => { eatClick = false; }, 0);
      if (d.miss.focus && d.miss.matches('input,[contenteditable]')) d.miss.focus();
      if (d.miss.matches('button')) { eatClick = false; d.miss.click(); }
    } else if (d.mode === 'maybe' && d.stray && e.type === 'pointerup') {
      // The press began before this tile had its hit area (touch, or a tile that moved under a still pointer).
      const r = canvas.getBoundingClientRect(), t = document.elementFromPoint(e.clientX, e.clientY);
      if (t && t !== canvas && canvas.contains(t) && !HIC.isShield(t)) { if (t.focus) t.focus(); t.click(); }
    }
    invalidate();
  }
  window.addEventListener('pointerup', release, true);
  window.addEventListener('pointercancel', release, true);
  window.addEventListener('click', (e) => { if (eatClick) { eatClick = false; if (canvas.contains(e.target)) { e.stopPropagation(); e.preventDefault(); } } }, true);
  window.addEventListener('pointerdown', () => { eatClick = false; }, true);
  document.documentElement.addEventListener('pointerleave', () => { ptr.on = false; hover(); });
  window.addEventListener('blur', () => { ptr.on = false; if (!drag) { unbind(); tag.hidden = true; } });
  canvas.addEventListener('dragstart', (e) => e.preventDefault());
  // Pressing a button or dragging a tile must not take the caret out of the text, so typing carries on after a twist.
  canvas.addEventListener('mousedown', (e) => { if (!(e.target.closest && e.target.closest('[contenteditable],input'))) e.preventDefault(); });

  // ------------------------------------------------------------------ GL
  function shader(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function program(vs, fs, attribs) {
    const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, '#version 300 es\n' + vs)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;\n' + fs));
    attribs.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); u[info.name] = gl.getUniformLocation(p, info.name); }
    return { p, u };
  }
  const COMMON = `
float box(vec3 d, vec3 c, vec2 hf, float soft){
  float z = dot(d,c); if (z <= 0.) return 0.;
  vec3 ux = normalize(cross(vec3(0.,1.,0.), c)), uy = cross(c, ux);
  vec2 q = abs(vec2(dot(d,ux), dot(d,uy)) / z) - hf;
  return 1. - smoothstep(-soft, soft, max(q.x, q.y));
}
// A small photo studio: one big key softbox, a cool strip to the left, a warm kicker behind.
vec3 env(vec3 d, float r){
  vec3 c = mix(vec3(.010,.011,.016), vec3(.050,.053,.068), smoothstep(-.4, .9, d.y));
  c += vec3(1.,.97,.93) * 2.6 * box(d, normalize(vec3(.30,.82,.48)), vec2(.62,.34), .05 + r);
  c += vec3(.55,.68,1.) * 1.1 * box(d, normalize(vec3(-.92,.22,.30)), vec2(.22,.8), .08 + r);
  c += vec3(.78,.70,1.) * .6 * box(d, normalize(vec3(.62,.12,-.77)), vec2(.2,.7), .1 + r);
  c += vec3(.86,.9,1.) * .55 * box(d, normalize(vec3(-.15,.62,-.77)), vec2(.9,.16), .06 + r);
  c += vec3(.95,.97,1.) * 2.4 * box(d, normalize(vec3(-.42,.36,.83)), vec2(.07,1.4), .05 + r);
  return c;
}
uniform vec3 uBgA, uBgB, uGl1, uGl2, uSt;
vec3 backdrop(vec2 uv, float aspect){
  vec2 p = (uv - vec2(.5,.56)) * vec2(aspect, 1.);
  float r = length(p);
  vec3 c = mix(uBgA, uBgB, smoothstep(0., .92, r));
  vec2 a = p - vec2(-.62,-.20), b = p - vec2(.66,.26);
  c += uGl1 * exp(-dot(a,a) * 3.2) + uGl2 * exp(-dot(b,b) * 2.6);
  if (uSt.x > 0.) {   // a field of stars for the night room
    vec2 g = p * 46., id = floor(g), f = fract(g) - .5;
    float h = fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5453), h2 = fract(h * 91.7);
    vec2 o = vec2(fract(h * 13.1), fract(h * 7.3)) - .5;
    float s = smoothstep(.09 * (.4 + h2), 0., length(f - o * .7)) * step(.86, h);
    c += uSt.x * s * mix(vec3(.75,.82,1.), vec3(1.,.9,.75), h2) * 1.4;
  }
  return c;
}
float dither(vec2 p){ return (fract(52.9829189 * fract(dot(p, vec2(.06711056,.00583715)))) - .5) / 255.; }
vec3 display(vec3 c){ c = max(c, 0.); c = mix(c, 1. - exp(-(c - .7) * 2.2) * .3 + vec3(0.), step(.7, c)); return pow(clamp(c, 0., 1.), vec3(1./2.2)); }
`;
  // display(): linear below .7, soft shoulder above (the mix picks per channel)
  const bodyP = program(`
in vec3 aPos; in vec3 aNor; uniform mat4 uVP, uModel; out vec3 vP, vN, vL;
void main(){ vec4 w = uModel * vec4(aPos,1.); vP = w.xyz; vL = aPos; vN = mat3(uModel) * aNor; gl_Position = uVP * w; }`, COMMON + `
in vec3 vP, vN, vL; uniform vec3 uEye, uAlb; uniform vec4 uFin; uniform float uDim, uFade, uFloor; out vec4 o;
void main(){
  vec3 N = normalize(vN), V = normalize(uEye - vP), R = reflect(-V, N);
  float ndv = max(dot(N,V), 0.), F = .05 + .95 * pow(1. - ndv, 5.);
  vec3 al = abs(vL); float second = al.x + al.y + al.z - max(al.x, max(al.y, al.z)) - min(al.x, min(al.y, al.z));
  float ao = 1. - .55 * smoothstep(.493 - .075, .493 - .005, second);
  vec3 L = normalize(vec3(.30,.82,.48));
  vec3 alb = uAlb;
  if (uFin.y > 0.) {   // wood: rings and grain running through the block
    float ring = sin(length(vL.xz * vec2(1., .35) + vec2(.9, 2.3)) * 46. + sin(vL.y * 9. + vL.x * 4.) * 1.6) * .5 + .5;
    float fib = sin(vL.y * 240. + sin(vL.x * 30.) * 3.) * .5 + .5;
    alb *= 1. - uFin.y * (.38 * ring + .08 * fib);
  }
  vec3 col = alb * ao * (max(dot(N,L),0.) * .78 + .16 + .16 * (N.y * .5 + .5) + vec3(.55,.68,1.) * .22 * max(dot(N, normalize(vec3(-.92,.22,.30))), 0.));
  vec3 tint = mix(vec3(1.), alb / max(max(alb.r, alb.g), max(alb.b, .001)), uFin.x);   // metals colour their reflections
  col += env(R, mix(.10, .035, uFin.x)) * mix(F * 1.1, .35 + .65 * F, uFin.x) * tint * ao * (1. + uFin.x * 1.4);
  col += uFin.z * ao * (vec3(.50,.66,.86) * (.18 + .5 * pow(1. - ndv, 1.6)) + vec3(.9,.95,1.) * smoothstep(.40, .49, second) * .25);   // frosted glass glows at its edges
  col += vec3(.56,.70,1.) * pow(1. - ndv, 2.5) * (.10 + .55 * max(dot(N, normalize(vec3(-.7,.35,-.6))), 0.)) * ao;
  col += pow(max(dot(N, normalize(L + V)), 0.), 90.) * .2 * ao;
  o = vec4(display(col) * uDim * exp(-(vP.y - uFloor) * uFade) + dither(gl_FragCoord.xy), 1.);
}`, ['aPos', 'aNor']);
  const stickP = program(`
in vec3 aPos; in vec3 aNor; in vec2 aUV; in vec2 aQ; in vec3 aU; uniform mat4 uVP; out vec3 vP, vN, vU; out vec2 vUV, vQ;
void main(){ vP = aPos; vN = aNor; vUV = aUV; vQ = aQ; vU = aU; gl_Position = uVP * vec4(aPos,1.); }`, COMMON + `
in vec3 vP, vN, vU; in vec2 vUV, vQ; uniform sampler2D uTex; uniform vec3 uEye; uniform float uDim, uFade, uFloor, uSweep; out vec4 o;
void main(){
  const float rad = .10;
  vec2 q = abs(vQ) - 1. + rad; float sd = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - rad;
  float aa = fwidth(sd), a = 1. - smoothstep(-aa, aa * .25, sd);
  if (a < .004) discard;
  vec3 t = pow(texture(uTex, vUV, -.35).rgb, vec3(2.2));
  // each tile is a slab of glass whose face rolls off towards its edges
  vec3 N0 = normalize(vN), T = normalize(vU), B = cross(N0, T);
  vec2 roll = sign(vQ) * smoothstep(.80, 1., abs(vQ));
  vec3 N = normalize(N0 + (T * roll.x + B * roll.y) * .7), V = normalize(uEye - vP), R = reflect(-V, N);
  float ndv = max(dot(N,V), 0.), F = .045 + .955 * pow(1. - ndv, 5.);
  float key = max(dot(N0, normalize(vec3(.30,.82,.48))), 0.);
  float fill = max(dot(N0, normalize(vec3(.75,.15,.64))), 0.);
  vec3 col = t * (.72 + .30 * key + .10 * fill);
  col *= 1. - .35 * smoothstep(-.06, 0., sd);                       // the screen sinks slightly at its edge
  col += env(R, .02) * min(F, .16) * mix(1., .45, smoothstep(.5, 1., 1. - ndv));   // glass over the screen, kept clear at grazing angles
  float rim = smoothstep(-.040, -.020, sd) * smoothstep(-.002, -.020, sd);
  col += vec3(.85,.9,1.) * rim * (.07 + .6 * F) * (.35 + .65 * key);
  col += vec3(.9,.94,1.) * smoothstep(.86, 1., max(abs(vQ.x), abs(vQ.y))) * max(dot(N, normalize(vec3(-.2,.9,.4))), 0.) * .22;
  if (uSweep > 0.) { float sw = dot(vP, normalize(vec3(.75,.45,.35))) - mix(-3.6, 3.6, uSweep); col += vec3(1.,.96,.88) * exp(-sw * sw * 2.2) * .5; }
  o = vec4((display(col) * uDim * exp(-(vP.y - uFloor) * uFade) + dither(gl_FragCoord.xy)) * a, a);
}`, ['aPos', 'aNor', 'aUV', 'aQ', 'aU']);
  const backP = program(`
in vec2 aPos; out vec2 vUV; void main(){ vUV = aPos * .5 + .5; gl_Position = vec4(aPos, .9999, 1.); }`, COMMON + `
in vec2 vUV; uniform float uAspect; uniform sampler2D uRefl; out vec4 o;
void main(){
  vec2 p = (vUV - vec2(.5,.56)) * vec2(uAspect, 1.);
  vec3 spill = textureLod(uRefl, vec2(.5,.3), 8.).rgb + textureLod(uRefl, vec2(.5,.3), 10.).rgb;
  vec3 c = backdrop(vUV, uAspect) + spill * 7. * exp(-dot(p,p) * 4.5);
  o = vec4(c + dither(gl_FragCoord.xy) * 5., 1.);
}`, ['aPos']);
  const floorP = program(`
in vec2 aPos; uniform mat4 uVP; uniform float uY; out vec3 vP;
void main(){ vP = vec3(aPos.x * 70., uY, aPos.y * 70.); gl_Position = uVP * vec4(vP, 1.); }`, COMMON + `
in vec3 vP; uniform sampler2D uRefl; uniform vec2 uRes; uniform vec3 uEye, uC; uniform float uAspect, uLift; out vec4 o;
vec3 tap(vec2 uv, float lod){ return textureLod(uRefl, uv, lod).rgb; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float d = length(vP.xz - uC.xz);
  float lod = clamp(.0 + d * .5, 0., 5.5);
  vec2 px = exp2(lod) * 1.1 / uRes;
  vec3 refl = (tap(uv, lod) * 2. + tap(uv + px * vec2(1.,.35), lod) + tap(uv - px * vec2(1.,.35), lod) + tap(uv + px * vec2(-.35,1.), lod) + tap(uv - px * vec2(-.35,1.), lod)) / 6.;
  vec3 glow = tap(uv, 6.) * .5 + tap(uv, 7.5) * .5;
  vec3 bg = backdrop(uv, uAspect);
  vec3 V = normalize(uEye - vP);
  float F = .05 + .95 * pow(1. - V.y, 5.);
  float pool = exp(-d * d * .030);
  vec3 col = bg * (1. + .5 * pool) + vec3(.050,.056,.090) * pool;
  col *= 1. - .94 * exp(-d * d * (.16 + uLift * .15)) / (1. + uLift * 0.8);
  col += refl * (.26 + .5 * F) + glow * .5;
  float far = length(vP.xz - uEye.xz);
  col = mix(col, bg, smoothstep(9., 30., far));
  o = vec4(col + dither(gl_FragCoord.xy) * 5., 1.);
}`, ['aPos']);

  // rounded cubie
  const mesh = (function () {
    const pos = [], nor = [], idx = [];
    const g = [-HALF, -HALF + RAD * 0.3, -HALF + RAD * 0.65, -HALF + RAD, HALF - RAD, HALF - RAD * 0.65, HALF - RAD * 0.3, HALF], n = g.length, lim = HALF - RAD;
    for (const d of FD) {
      const base = pos.length / 3;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const p = [0, 1, 2].map((k) => g[i] * d.u[k] + g[j] * d.up[k] + HALF * d.n[k]);
        const q = p.map((v) => Math.max(-lim, Math.min(lim, v))), nn = norm(sub(p, q));
        pos.push(q[0] + nn[0] * RAD, q[1] + nn[1] * RAD, q[2] + nn[2] * RAD); nor.push(nn[0], nn[1], nn[2]);
      }
      for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = base + j * n + i; idx.push(a, a + 1, a + n + 1, a, a + n + 1, a + n); }
    }
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), idx: new Uint16Array(idx) };
  })();
  function vao(setup) { const v = gl.createVertexArray(); gl.bindVertexArray(v); setup(); gl.bindVertexArray(null); return v; }
  function buf(target, data, usage) { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, usage || gl.STATIC_DRAW); return b; }
  const bodyV = vao(() => {
    buf(gl.ARRAY_BUFFER, mesh.pos); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    buf(gl.ARRAY_BUFFER, mesh.nor); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
    buf(gl.ELEMENT_ARRAY_BUFFER, mesh.idx);
  });
  let stickB;
  const stickV = vao(() => {
    stickB = buf(gl.ARRAY_BUFFER, SV, gl.DYNAMIC_DRAW);
    const st = 52; [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 2, 32], [4, 3, 40]].forEach((a) => { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, st, a[2]); });
    const ix = new Uint16Array(54 * 6); for (let i = 0; i < 54; i++) ix.set([i * 4, i * 4 + 3, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 1], i * 6);
    buf(gl.ELEMENT_ARRAY_BUFFER, ix);
  });
  const quadV = vao(() => { buf(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); });
  const floorV = vao(() => { buf(gl.ARRAY_BUFFER, new Float32Array([-1, 1, 1, 1, -1, -1, 1, -1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); });

  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const LEVELS = Math.floor(Math.log2(TEX)) + 1;
  const tex = FACES.map(() => {
    const t = HIC.allocate(gl, TEX, LEVELS);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    return t;
  });
  const dirty = FACES.map(() => true), ready = FACES.map(() => false);
  // A face whose DOM just changed is re-uploaded every frame for a short while, so its games keep moving on the
  // cube even when a paint event does not list it (hover, presses and twists all change hit areas, not pictures).
  const hot = [0, 0, 0, 0, 0, 0];
  new MutationObserver((list) => {
    const now = performance.now();
    for (const m of list) {
      const t = m.target.nodeType === 1 ? m.target : m.target.parentNode;
      if (!t || (m.type === 'attributes' && t.classList && t.classList.contains('face'))) continue;   // the engine's own hit-area styles
      const face = t.closest && t.closest('.face'), f = FACES.indexOf(face);
      if (f >= 0) { hot[f] = now + 120; invalidate(); }
    }
  }).observe(canvas, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'd', 'fill', 'cx', 'cy', 'x1', 'y1', 'x2', 'y2', 'points', 'transform', 'opacity', 'aria-pressed', 'hidden'] });
  function upload(f) {
    if (!HIC.upload(gl, tex[f], FACES[f], TEX)) return;   // no snapshot yet; the next paint event brings one
    gl.generateMipmap(gl.TEXTURE_2D);
    dirty[f] = false; ready[f] = true;
  }
  ALLFACES.forEach((el) => HIC.clearHit(canvas, el));

  // reflection target
  let rT = null, rF = null, rD = null, rW = 0, rH = 0;
  function reflTarget(w, h) {
    if (w === rW && h === rH) return;
    rW = w; rH = h;
    if (rT) { gl.deleteTexture(rT); gl.deleteRenderbuffer(rD); gl.deleteFramebuffer(rF); }
    rT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, rT);
    gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    rD = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rD); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    rF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, rF);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, rT, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rD);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  const M16 = new Float32Array(16);
  function envU(P) { const u = P.u; if (u.uBgA) gl.uniform3fv(u.uBgA, ENV.bgA); if (u.uBgB) gl.uniform3fv(u.uBgB, ENV.bgB); if (u.uGl1) gl.uniform3fv(u.uGl1, ENV.gl1); if (u.uGl2) gl.uniform3fv(u.uGl2, ENV.gl2); if (u.uSt) gl.uniform3fv(u.uSt, ENV.st); }
  let sweep = 0;   // 0 = off, otherwise the 0..1 progress of the light that crosses the cube when it is solved
  function drawCube(vp, eye, dim, fade) {
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true);
    gl.useProgram(bodyP.p); gl.uniformMatrix4fv(bodyP.u.uVP, false, vp); gl.uniform3fv(bodyP.u.uEye, eye); gl.uniform1f(bodyP.u.uDim, dim); gl.uniform1f(bodyP.u.uFade, fade); gl.uniform1f(bodyP.u.uFloor, FLOOR); gl.uniform3fv(bodyP.u.uAlb, FIN ? FIN.alb : ENV.alb); if (bodyP.u.uFin) gl.uniform4fv(bodyP.u.uFin, FIN ? [FIN.metal || 0, FIN.wood || 0, FIN.frost || 0, 0] : [0, 0, 0, 0]);
    gl.bindVertexArray(bodyV);
    for (const cb of cubies) {
      const m = cb.M, t = cb.T;
      M16[0] = m[0]; M16[1] = m[3]; M16[2] = m[6]; M16[3] = 0; M16[4] = m[1]; M16[5] = m[4]; M16[6] = m[7]; M16[7] = 0; M16[8] = m[2]; M16[9] = m[5]; M16[10] = m[8]; M16[11] = 0; M16[12] = t[0]; M16[13] = t[1] + cy; M16[14] = t[2]; M16[15] = 1;
      gl.uniformMatrix4fv(bodyP.u.uModel, false, M16);
      gl.drawElements(gl.TRIANGLES, mesh.idx.length, gl.UNSIGNED_SHORT, 0);
    }
    gl.useProgram(stickP.p); gl.uniformMatrix4fv(stickP.u.uVP, false, vp); gl.uniform3fv(stickP.u.uEye, eye); gl.uniform1f(stickP.u.uDim, dim); gl.uniform1f(stickP.u.uSweep, sweep); gl.uniform1f(stickP.u.uFade, fade); gl.uniform1f(stickP.u.uFloor, FLOOR); gl.uniform1i(stickP.u.uTex, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.bindVertexArray(stickV); gl.activeTexture(gl.TEXTURE0);
    for (let f = 0; f < 6; f++) { if (!ready[f]) continue; gl.bindTexture(gl.TEXTURE_2D, tex[f]); gl.drawElements(gl.TRIANGLES, 54, gl.UNSIGNED_SHORT, f * 54 * 2); }
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
  function render() {
    const W = canvas.width, H = canvas.height, as = W / H;
    gl.bindBuffer(gl.ARRAY_BUFFER, stickB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, SV);
    // 1. the cube mirrored in the floor, at half size
    reflTarget(Math.max(2, W >> 1), Math.max(2, H >> 1));
    gl.bindFramebuffer(gl.FRAMEBUFFER, rF); gl.viewport(0, 0, rW, rH);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.frontFace(gl.CW); drawCube(VPm, EYEm, 1, 1.9); gl.frontFace(gl.CCW);
    gl.bindTexture(gl.TEXTURE_2D, rT); gl.generateMipmap(gl.TEXTURE_2D);
    // 2. the room
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST);
    gl.useProgram(backP.p); envU(backP); gl.uniform1f(backP.u.uAspect, as); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, rT); gl.uniform1i(backP.u.uRefl, 0); gl.bindVertexArray(quadV); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(floorP.p); envU(floorP); gl.uniformMatrix4fv(floorP.u.uVP, false, VP); gl.uniform1f(floorP.u.uY, FLOOR); gl.uniform2f(floorP.u.uRes, W, H);
    gl.uniform3fv(floorP.u.uEye, EYE); gl.uniform3f(floorP.u.uC, 0, cy, 0); gl.uniform1f(floorP.u.uAspect, as); gl.uniform1f(floorP.u.uLift, Math.max(0, cy - FLOOR - GAP - 1.5));
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, rT); gl.uniform1i(floorP.u.uRefl, 0);
    gl.bindVertexArray(floorV); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    // 3. the cube
    drawCube(VP, EYE, 1, 0);
    gl.bindVertexArray(null);
  }

  // ------------------------------------------------------------------ frame loop (runs only while something changes)
  let pristine = !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), sway = 0, swayT = 0;
  window.addEventListener('pointerdown', () => { pristine = false; }, true);
  window.addEventListener('keydown', () => { pristine = false; }, true);
  let pending = false, last = 0, frames = 0, quality = 1, slow = 0, fixedDt = 0, tickDone = null;
  function invalidate() { if (!pending) { pending = true; canvas.requestPaint(); } }
  function resize() {
    const r = canvas.getBoundingClientRect(); cssW = Math.max(1, r.width); cssH = Math.max(1, r.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const s = Math.min(dpr, Math.sqrt(5.2e6 / (cssW * cssH))) * quality;
    const w = Math.max(2, Math.round(cssW * s)), h = Math.max(2, Math.round(cssH * s));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    camera(); invalidate();
  }
  new ResizeObserver(resize).observe(canvas);
  window.addEventListener('resize', resize);

  function step(dt) {
    let busy = false;
    if (intro) { intro.t += dt / intro.dur; const k = Math.min(1, intro.t); Q = qslerp(intro.from, intro.to, ease(k)); if (k >= 1) intro = null; busy = true; }
    if (spin) { spin.t += dt / spin.dur; const k = Math.min(1, spin.t); Q = qslerp(spin.from, spin.to, smooth(k)); if (k >= 1) spin = null; busy = true; }
    if (!drag && (Math.abs(vel[0]) > 0.05 || Math.abs(vel[1]) > 0.05)) {
      const k = dt * 60;
      Q = qnorm(qmul(qaxis([1, 0, 0], vel[1] * 0.0085 * k), qmul(qaxis([0, 1, 0], vel[0] * 0.0085 * k), Q)));
      const f = Math.exp(-dt * 4.5); vel = [vel[0] * f, vel[1] * f]; busy = true;
    }
    if (!turn && queue.length && !(drag && drag.mode === 'twist')) {
      const m = queue.shift(), q = m.q === 3 ? -1 : m.q;
      turn = { a: m.a, l: m.l, angle: 0, anim: { from: 0, to: q * Math.PI / 2, t: 0, dur: m.dur * (m.q === 2 ? 1.5 : 1), q, rec: m.rec, user: false } };
      const S = window.CubeSound; if (S && m.dur > 0.07 && m.rec) S.twist(m.q === 2 ? 2 : 1);
    }
    if (turn && turn.anim) {
      const an = turn.anim; an.t += dt / an.dur; const k = Math.min(1, an.t);
      turn.angle = an.from + (an.to - an.from) * (an.user ? settle(k) : smooth(k));
      if (k >= 1) { const t = turn; turn = null; commit(t.a, t.l, an.q, an.rec, an.user); }
      busy = true;
    }
    if (queue.length) busy = true;
    { let d = 0; const k = 1 - Math.exp(-dt * 2.5);
      for (const key in ENV) for (let i = 0; i < 3; i++) { const g = ENVgoal[key][i], v = ENV[key][i]; if (Math.abs(g - v) > 0.0005) { ENV[key][i] = v + (g - v) * k; d = 1; } else ENV[key][i] = g; }
      if (d) busy = true; }
    if (sweep > 0) { sweep += dt / 0.9; if (sweep >= 1) sweep = 0; busy = true; }
    // a slow sway while nobody has touched it yet; it eases out for good at the first press or key
    const want = pristine && !intro && !spin && !(ptr.on && pick(ptr.x, ptr.y)) ? 1 : 0;
    sway += (want - sway) * (1 - Math.exp(-dt * 3));
    if (sway > 0.003) { swayT += dt * sway; Q = qnorm(qmul(qaxis([0, 1, 0], 0.085 * 0.7 * Math.cos(swayT * 0.7) * dt * sway), Q)); busy = true; }
    return busy;
  }
  canvas.onpaint = (e) => {
    pending = false; frames++;
    const now = performance.now(); let dt = (now - last) / 1000; last = now;
    const idle = dt > 0.1; if (idle) dt = 1 / 60;
    if (fixedDt) dt = fixedDt;
    if (e && e.changedElements) for (const el of e.changedElements) { const f = FACES.indexOf(el); if (f >= 0) dirty[f] = true; }
    if (!VP) resize();
    let busy = step(Math.min(dt, 0.05));
    if (layout(dt)) busy = true;
    for (let f = 0; f < 6; f++) { if (hot[f] > now) { dirty[f] = true; busy = true; } if (dirty[f]) upload(f); }
    if (ready.indexOf(false) >= 0 || dirty.indexOf(true) >= 0) busy = true;
    render();
    if (!drag) hover();
    if (busy) {
      // step the resolution down if this machine cannot keep up
      if (!idle && !fixedDt) { slow = dt > 0.03 ? slow + 1 : Math.max(0, slow - 0.25); if (slow > 24 && quality > 0.5) { quality *= 0.8; slow = 0; resize(); } }
      if (!fixedDt) invalidate();
    }
    if (tickDone) { const f = tickDone; tickDone = null; f(busy); }
  };
  gl.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail(); });
  resize();
  announce(false);
  try {
    const pad = document.getElementById('pad'), r = document.createRange(); r.selectNodeContents(pad); r.collapse(false);
    pad.focus({ preventScroll: true }); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
  } catch (_) {}
})();
