// Shared helpers for the newer cubes' apps. Each cube file builds its six 720px faces into the stage
// before the engine starts, so the engine finds them like the faces written in index.html.
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const S = () => window.CubeSound || null;
  const K = window.CubeKit = {
    $,
    snd(name, arg) { const s = S(); if (s && s[name]) s[name](arg); },
    sfx(name, arg) { const s = S(); if (s && s.fx) s.fx(name, arg); },
    quest(id) { window.dispatchEvent(new CustomEvent('cubequest', { detail: id })); },
    el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; },
    btn(cls, label, html) { const b = K.el('button', cls); b.type = 'button'; if (label) b.setAttribute('aria-label', label); if (html) b.innerHTML = html; return b; },
    at(e, x, y, w, h) { e.style.left = x + 'px'; e.style.top = y + 'px'; if (w != null) e.style.width = w + 'px'; if (h != null) e.style.height = h + 'px'; return e; },
    T: (c) => 240 * c + 19,                          // a tile's inner edge
    RING: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0], [1, 0]],
    pick: (a) => a[(Math.random() * a.length) | 0],
    shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; },
    store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('cubed.' + k)); localStorage.setItem('cubed.' + k, JSON.stringify(v)); } catch (_) { return null; } },
    face(id, cls, label, html) {
      const f = document.createElement('section'); f.className = 'face ' + cls; f.id = id; f.setAttribute('drawable', ''); f.hidden = true; f.setAttribute('aria-label', label);
      f.innerHTML = html || ''; $('stage').appendChild(f); return f;
    },
    // A frame loop that runs while `on` and pauses itself whenever its face is not on the cube.
    loop(face, fn) {
      let raf = 0, last = 0, on = false;
      const step = (now) => {
        raf = 0; if (!on) return;
        if (face.hidden) { last = 0; raf = requestAnimationFrame(step); return; }
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
        if (fn(dt, now) === false) { on = false; return; }
        raf = requestAnimationFrame(step);
      };
      return {
        start() { if (on) return; on = true; last = 0; if (!raf) raf = requestAnimationFrame(step); },
        stop() { on = false; },
        get on() { return on; }
      };
    },
    // Busy guard: a tap that lands while the cube is turning is not a press.
    busy() { const C = window.Cube; return !!(C && C.busy && C.busy()); },
    float(face, x, y, text, color) { const p = K.at(K.el('div', 'kfloat', text), x, y); if (color) p.style.color = color; face.appendChild(p); setTimeout(() => p.remove(), 1100); }
  };
})();
