/* CubeSound: synthesised Web Audio for the cube demo. No samples, no dependencies. */
(function () {
  'use strict';

  var VOICES = ['kick', 'snare', 'hat', 'bass', 'bell'];
  var STEPS = 12;
  var SWING = 0.12; // fraction of a sixteenth that off-steps are delayed
  // A minor pentatonic, one fixed note per step so any pattern stays in key.
  var BASS_NOTES = [33, 33, 45, 33, 36, 33, 40, 38, 33, 45, 43, 40];
  var BELL_NOTES = [69, 76, 72, 79, 81, 76, 72, 74, 76, 84, 79, 72];
  var DEFAULT = [
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0], // kick
    [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], // snare
    [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1], // hat
    [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0], // bass
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0]  // bell
  ];
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var mtof = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };

  /* Builds the whole graph on any BaseAudioContext (live or offline). */
  function build(ctx) {
    var sr = ctx.sampleRate;
    var G = function (v, dest) {
      var g = ctx.createGain(); g.gain.value = v; if (dest) g.connect(dest); return g;
    };
    var F = function (type, freq, q, dest) {
      var f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
      if (dest) f.connect(dest); return f;
    };
    var shaper = function (fn, dest) {
      var w = ctx.createWaveShaper(), c = new Float32Array(2049);
      for (var i = 0; i < c.length; i++) c[i] = fn(i / 1024 - 1);
      w.curve = c; if (dest) w.connect(dest); return w;
    };

    // ---- master: bus -> gentle compressor -> trim -> soft ceiling -> mute gain
    var out = G(1, ctx.destination);
    var CEIL = 0.68; // about -3.3 dBFS absolute ceiling
    var ceiling = shaper(function (x) { return CEIL * Math.tanh(2 * x / CEIL); }, out);
    var trim = G(0.5 * 0.62, ceiling); // the shaper curve spans an input range of +-2
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 14; comp.ratio.value = 2.5;
    comp.attack.value = 0.012; comp.release.value = 0.18;
    comp.connect(trim);
    var bus = G(1, comp);

    // ---- reverb: generated impulse (darkening, exponentially decaying noise)
    var irLen = Math.floor(sr * 1.7), ir = ctx.createBuffer(2, irLen, sr);
    for (var ch = 0; ch < 2; ch++) {
      var d = ir.getChannelData(ch), lp = 0;
      for (var i = 0; i < irLen; i++) {
        var p = i / irLen, k = 0.55 - 0.45 * p; // one-pole lowpass closes over time
        lp += k * ((Math.random() * 2 - 1) - lp);
        d[i] = lp * Math.exp(-5.2 * p) * Math.min(1, i / (sr * 0.004));
      }
    }
    var conv = ctx.createConvolver(); conv.buffer = ir; conv.connect(G(0.9, bus));
    var rev = F('highpass', 280, 0.5, conv);

    // ---- shared sources and helpers
    var noiseBuf = ctx.createBuffer(1, sr * 2, sr), nd = noiseBuf.getChannelData(0);
    for (var n = 0; n < nd.length; n++) nd[n] = Math.random() * 2 - 1;

    var envGain = function (t, peak, a, dec, dest) { // attack/decay envelope gain
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
      if (dest) g.connect(dest); return g;
    };
    var tone = function (type, f, t, dur, dest, f2, glide) {
      var o = ctx.createOscillator(); o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + glide);
      o.connect(dest); o.start(t); o.stop(t + dur + 0.03); return o;
    };
    var noise = function (t, dur, dest) {
      var s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      s.connect(dest); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.03); return s;
    };
    var sweep = function (param, t, a, b, dur) {
      param.setValueAtTime(a, t); param.exponentialRampToValueAtTime(b, t + dur);
    };

    // ---- sequencer voices
    var drums = G(0.9, bus);
    var kickSat = shaper(function (x) { return Math.tanh(1.6 * x) / Math.tanh(1.6); }, G(0.62, drums));

    function kick(t) {
      var g = envGain(t, 0.9, 0.003, 0.3, kickSat);
      tone('sine', 142, t, 0.32, g, 46, 0.11);
      noise(t, 0.012, F('lowpass', 2200, 0.5, envGain(t, 0.07, 0.001, 0.01, kickSat)));
    }
    function snare(t) {
      var body = envGain(t, 0.3, 0.002, 0.12, drums);
      tone('triangle', 205, t, 0.13, body, 172, 0.06);
      tone('sine', 318, t, 0.07, envGain(t, 0.1, 0.002, 0.06, drums));
      var ng = envGain(t, 0.26, 0.002, 0.17, drums);
      ng.connect(G(0.18, rev));
      noise(t, 0.18, F('highpass', 900, 0.5, F('bandpass', 2300, 0.7, ng)));
    }
    function hat(t, step) {
      var vel = (step % 4 === 0 ? 1 : step % 2 === 0 ? 0.72 : 0.5) * rnd(0.82, 1);
      var g = envGain(t, 0.105 * vel, 0.001, 0.03 + 0.02 * vel, drums);
      noise(t, 0.06, F('highpass', 7200, 0.7, F('lowpass', 12500, 0.5, g)));
    }
    function bass(t, step) {
      var f = mtof(BASS_NOTES[step % STEPS]);
      var lp = F('lowpass', 900, 1.2, envGain(t, 0.36, 0.006, 0.26, bus));
      sweep(lp.frequency, t, 1000, 240, 0.2);
      tone('sawtooth', f, t, 0.28, G(0.42, lp));
      tone('sine', f, t, 0.28, G(0.8, lp));
    }
    function bell(t, step, level, freq) { // two-operator FM, gentle index decay
      var f = freq || mtof(BELL_NOTES[step % STEPS]), dur = 0.9;
      var g = envGain(t, level || 0.1, 0.004, dur, bus);
      g.connect(G(0.5, rev));
      var car = tone('sine', f, t, dur, g);
      var idx = envGain(t, f * 1.7, 0.002, 0.35);
      tone('sine', f * 3.5, t, dur, idx); idx.connect(car.frequency);
      tone('sine', f * 2, t, 0.3, envGain(t, (level || 0.1) * 0.25, 0.004, 0.28, bus));
    }
    var voice = [kick, snare, hat, bass, bell];

    // ---- interface sounds
    var ui = G(1, bus);

    function pluck(t, f, level, dec, send) { // soft rounded pluck
      var lp = F('lowpass', f * 5, 0.6, envGain(t, level, 0.004, dec, ui));
      sweep(lp.frequency, t, f * 6, f * 1.6, dec * 0.7);
      if (send) lp.connect(envGain(t, level * send, 0.004, dec, rev));
      tone('triangle', f, t, dec, lp);
      tone('sine', f * 2.005, t, dec, G(0.3, lp));
    }

    var fx = {
      twist: function (t, quarters) { // machined "shhk": swept band of noise plus a faint body
        var q = quarters === 2 ? 2 : 1, dur = 0.15 * q, v = rnd(0.92, 1.08);
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.3, t + 0.018);
        g.gain.setTargetAtTime(0.14, t + 0.018, 0.03);
        g.gain.setTargetAtTime(0.0001, t + dur * 0.6, dur * 0.12);
        g.connect(ui); g.connect(G(0.1, rev));
        var bp = F('bandpass', 2000, 1.1, F('lowpass', 6500, 0.5, g));
        sweep(bp.frequency, t, 1500 * v, 3300 * v, dur);
        noise(t, dur + 0.1, bp);
        tone('triangle', 168 * v, t, 0.07, envGain(t, 0.09, 0.004, 0.06, ui), 120 * v, 0.06);
      },
      snap: function (t) { // damped low "thock"
        var v = rnd(0.94, 1.06);
        tone('sine', 150 * v, t, 0.09, envGain(t, 0.42, 0.002, 0.08, ui), 78 * v, 0.045);
        tone('triangle', 330 * v, t, 0.04, F('lowpass', 900, 0.5, envGain(t, 0.1, 0.002, 0.03, ui)));
        var ng = envGain(t, 0.1, 0.001, 0.014, ui);
        ng.connect(G(0.2, rev));
        noise(t, 0.02, F('lowpass', 1500 * v, 0.5, ng));
      },
      tick: function (t) {
        var v = rnd(0.97, 1.03);
        tone('sine', 1500 * v, t, 0.03, envGain(t, 0.035, 0.003, 0.022, ui), 1050 * v, 0.02);
      },
      reveal: function (t, n) {
        n = Math.max(1, Math.min(36, n | 0));
        var count = n < 2 ? 1 : n < 5 ? 2 : n < 10 ? 3 : n < 20 ? 4 : 5;
        var scale = [72, 76, 79, 81, 84, 88], base = n < 2 ? (Math.random() < 0.5 ? 0 : 1) : 0;
        for (var i = 0; i < count; i++) {
          pluck(t + i * 0.045, mtof(scale[base + i]), 0.085 - 0.006 * i, 0.16, i === count - 1 ? 0.5 : 0.2);
        }
      },
      flag: function (t) {
        tone('sine', mtof(76), t, 0.07, envGain(t, 0.06, 0.004, 0.06, ui));
        tone('sine', mtof(81), t + 0.07, 0.1, envGain(t + 0.07, 0.06, 0.004, 0.09, ui));
      },
      boom: function (t) { // dull low thud, well under 400 ms
        tone('sine', 96, t, 0.34, envGain(t, 0.55, 0.004, 0.3, ui), 38, 0.22);
        var lp = F('lowpass', 520, 0.5, envGain(t, 0.22, 0.004, 0.2, ui));
        sweep(lp.frequency, t, 700, 160, 0.2);
        noise(t, 0.24, lp);
      },
      win: function (t) {
        [72, 76, 79, 84].forEach(function (m, i) {
          pluck(t + i * 0.085, mtof(m), 0.1, i === 3 ? 0.55 : 0.3, 0.6);
        });
      },
      note: function (t, m) { pluck(t, mtof(m), 0.1, 0.45, 0.45); },
      chime: function (t, m) { bell(t, 0, 0.12, mtof(m)); },
      pop: function (t) {
        var v = rnd(0.85, 1.2);
        tone('sine', 900 * v, t, 0.06, envGain(t, 0.22, 0.001, 0.05, ui), 220 * v, 0.05);
        noise(t, 0.03, F('bandpass', 1800 * v, 1.2, envGain(t, 0.25, 0.001, 0.025, ui)));
      },
      coin: function (t) {
        tone('square', mtof(83), t, 0.07, F('lowpass', 3000, 0.5, envGain(t, 0.05, 0.002, 0.07, ui)));
        tone('square', mtof(88), t + 0.07, 0.22, F('lowpass', 3000, 0.5, envGain(t + 0.07, 0.05, 0.002, 0.22, ui)));
      },
      beep: function (t, m) { tone('triangle', mtof(m || 81), t, 0.14, envGain(t, 0.1, 0.004, 0.13, ui)); },
      buzz: function (t) { tone('sawtooth', 98, t, 0.3, F('lowpass', 700, 1, envGain(t, 0.16, 0.004, 0.28, ui)), 70, 0.3); },
      whoosh: function (t) {
        var g = envGain(t, 0.28, 0.5, 1.4, ui); g.connect(G(0.3, rev));
        var bp = F('bandpass', 400, 0.9, g); sweep(bp.frequency, t, 250, 2600, 1.6);
        noise(t, 1.9, bp);
        tone('sawtooth', 55, t, 1.8, F('lowpass', 220, 0.7, envGain(t, 0.12, 0.4, 1.4, ui)));
      },
      fanfare: function (t) {
        [60, 64, 67, 72, 76, 79, 84].forEach(function (m, i) { pluck(t + i * 0.06, mtof(m), 0.09, i === 6 ? 0.9 : 0.3, 0.6); });
      },
      solved: function (t) { // C major ninth, slow bloom into the reverb
        [48, 55, 64, 71, 74].forEach(function (m, i) {
          var t0 = t + i * 0.045, f = mtof(m), g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(0.085 - i * 0.006, t0 + 0.28);
          g.gain.setTargetAtTime(0.0001, t0 + 0.45, 0.24);
          g.connect(ui); g.connect(G(0.7, rev));
          var lp = F('lowpass', 1800, 0.5, g);
          tone('triangle', f * 1.002, t0, 1.6, lp);
          tone('sine', f * 0.998, t0, 1.6, lp);
          tone('sine', f * 2, t0, 1.6, G(0.15, lp));
        });
      }
    };

    return {
      ctx: ctx, out: out, fx: fx, voice: voice,
      // Plays one sequencer step at time t; dur is the sixteenth length (for swing).
      playStep: function (pattern, step, t, dur, remap) {
        var when = t + (step % 2 ? dur * SWING : 0);
        for (var r = 0; r < voice.length; r++) { var s = remap ? remap(r, step) : step; if (pattern[r][s]) voice[r](when, s); }
        return when;
      }
    };
  }

  // ---- live state
  var ctx = null, E = null, isMuted = false, timer = null, nextTime = 0, nextStep = 0, pending = [];
  var now = function () { return ctx.currentTime + 0.006; };
  var play = function (name, arg) {
    try { if (E) E.fx[name](now(), arg); } catch (e) { /* never throw into the UI */ }
  };
  var row = function (v) { return typeof v === 'number' ? v : VOICES.indexOf(v); };

  function schedule() {
    if (!E || !beat.playing) return;
    try {
      var t = ctx.currentTime;
      if (nextTime < t) nextTime = t + 0.03; // fell behind (background tab): resync
      while (nextTime < t + 0.1) {
        var dur = 60 / beat.bpm / 4, step = nextStep;
        var when = E.playStep(beat.pattern, step, nextTime, dur, typeof beat.remap === 'function' ? beat.remap : null);
        pending.push(setTimeout(notify, Math.max(0, (when - ctx.currentTime) * 1000), step));
        nextTime += dur; nextStep = (nextStep + 1) % STEPS;
      }
      if (pending.length > 64) pending.splice(0, 32);
    } catch (e) { /* ignore */ }
  }
  function notify(step) {
    if (step >= 0 && !beat.playing) return;
    try { if (typeof beat.onstep === 'function') beat.onstep(step); } catch (e) { /* ignore */ }
  }

  var beat = {
    voices: VOICES.slice(),
    steps: STEPS,
    pattern: DEFAULT.map(function (r) { return Uint8Array.from(r); }),
    bpm: 104,
    playing: false,
    onstep: null,
    remap: null,   // optional (voice row, step) -> the stored step to play at that moment
    setBpm: function (n) {
      n = Number(n);
      if (isFinite(n)) beat.bpm = Math.min(160, Math.max(60, n));
      return beat.bpm;
    },
    play: function () {
      if (!E || beat.playing) return;
      try { if (ctx.state === 'suspended') ctx.resume(); } catch (e) { /* ignore */ }
      beat.playing = true; nextStep = 0; nextTime = ctx.currentTime + 0.06;
      timer = setInterval(schedule, 25); schedule();
    },
    stop: function () {
      if (!beat.playing) return;
      beat.playing = false;
      clearInterval(timer); timer = null;
      pending.forEach(clearTimeout); pending = [];
      notify(-1);
    },
    trigger: function (v, step) {
      var r = row(v);
      try { if (E && E.voice[r]) E.voice[r](now(), ((step | 0) % STEPS + STEPS) % STEPS); } catch (e) { /* ignore */ }
    },
    toggle: function (v, step) {
      var r = row(v), p = beat.pattern[r];
      step = step | 0;
      if (!p || step < 0 || step >= STEPS) return 0;
      p[step] = p[step] ? 0 : 1;
      if (p[step] && !beat.playing) beat.trigger(r, step);
      return p[step];
    }
  };

  window.CubeSound = {
    unlock: function () {
      try {
        if (!ctx) {
          var AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          ctx = new AC({ latencyHint: 'interactive' });
          E = build(ctx);
          E.out.gain.value = isMuted ? 0 : 1;
        }
        if (ctx.state === 'suspended') ctx.resume();
      } catch (e) { /* audio unavailable: stay silent */ }
    },
    get muted() { return isMuted; },
    set muted(v) {
      isMuted = !!v;
      if (!E) return;
      try {
        var g = E.out.gain, t = ctx.currentTime;
        g.cancelScheduledValues(t); g.setValueAtTime(g.value, t);
        g.linearRampToValueAtTime(isMuted ? 0 : 1, t + 0.03);
      } catch (e) { /* ignore */ }
    },
    twist: function (quarters) { play('twist', quarters); },
    snap: function () { play('snap'); },
    tick: function () { play('tick'); },
    reveal: function (n) { play('reveal', n); },
    flag: function () { play('flag'); },
    boom: function () { play('boom'); },
    win: function () { play('win'); },
    solved: function () { play('solved'); },
    note: function (m) { play('note', m); },
    chime: function (m) { play('chime', m); },
    pop: function () { play('pop'); },
    coin: function () { play('coin'); },
    beep: function (m) { play('beep', m); },
    buzz: function () { play('buzz'); },
    whoosh: function () { play('whoosh'); },
    fanfare: function () { play('fanfare'); },
    beat: beat,
    // For offline rendering and tests: builds the same graph on any BaseAudioContext.
    _build: build
  };
})();
