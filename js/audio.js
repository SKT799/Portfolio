/* =============================================================================
   AMBIENT MUSIC  —  infinite loop, autostarts the moment the browser allows
   - If CONFIG.music.src is set, loops that audio file.
   - Otherwise synthesizes a generative "space pad" with the Web Audio API
     (a slow, evolving chord through a moving low-pass filter + delay).
   - Floating speaker button mutes/unmutes; choice persists in localStorage.
   ============================================================================= */
(function () {
  "use strict";

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---- synthetic convolution reverb impulse (the "cathedral") ---- */
  function makeReverbIR(ctx, seconds, decay) {
    const rate = ctx.sampleRate;
    const len = Math.max(1, Math.floor(rate * seconds));
    const buf = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay) * 0.5;
      }
    }
    return buf;
  }

  /* ---- generative "Interstellar" organ engine ----
     Pipe-organ voices (additive drawbars) playing a slow swelling chord
     progression, plus the signature arpeggio pulse, drenched in reverb +
     feedback delay, through a limiter so it never clips.                  */
  function buildGenerative(ctx) {
    // final limiter -> destination (keeps the big organ from distorting)
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8; limiter.knee.value = 6;
    limiter.ratio.value = 12; limiter.attack.value = 0.003; limiter.release.value = 0.25;
    limiter.connect(ctx.destination);

    const master = ctx.createGain();
    master.gain.value = 0.0001;          // fade controlled here
    master.connect(limiter);

    // warm tone shaping
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass"; tone.frequency.value = 2200; tone.Q.value = 0.3;

    // big cinematic reverb (wet + dry)
    const reverb = ctx.createConvolver();
    reverb.buffer = makeReverbIR(ctx, 5, 3);
    const revGain = ctx.createGain(); revGain.gain.value = 0.34;
    const dry = ctx.createGain(); dry.gain.value = 0.55;
    tone.connect(dry); dry.connect(master);
    tone.connect(reverb); reverb.connect(revGain); revGain.connect(master);

    // shimmer feedback delay for the arpeggio
    const delay = ctx.createDelay(1.5); delay.delayTime.value = 0.39;
    const fb = ctx.createGain(); fb.gain.value = 0.4;
    const delWet = ctx.createGain(); delWet.gain.value = 0.45;
    delay.connect(fb); fb.connect(delay); delay.connect(delWet); delWet.connect(tone);

    const padBus = ctx.createGain(); padBus.gain.value = 0.55; padBus.connect(tone);
    const arpBus = ctx.createGain(); arpBus.gain.value = 0.5;
    arpBus.connect(tone); arpBus.connect(delay);

    // organ drawbar partials [harmonic, amplitude]
    const PAD_PARTIALS = [[0.5, 0.3], [1, 1], [2, 0.5], [3, 0.3], [4, 0.16]];
    const ARP_PARTIALS = [[1, 1], [2, 0.45], [3, 0.2]];

    function voice(freq, t0, dur, level, bus, atk, rel, partials) {
      const vg = ctx.createGain(); vg.gain.value = 0.0001; vg.connect(bus);
      partials.forEach(([h, a]) => {
        const o = ctx.createOscillator();
        o.type = "sine"; o.frequency.value = freq * h;
        const g = ctx.createGain(); g.gain.value = a;
        o.connect(g); g.connect(vg);
        o.start(t0); o.stop(t0 + dur + rel + 0.06);
      });
      vg.gain.setValueAtTime(0.0001, t0);
      vg.gain.linearRampToValueAtTime(level, t0 + atk);
      vg.gain.setValueAtTime(level, t0 + Math.max(dur, atk + 0.01));
      vg.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(dur, atk + 0.01) + rel);
    }

    // C - Em - Am - F : a wistful, modal, cinematic loop
    const PROG = [
      { root: 130.81, notes: [261.63, 329.63, 392.00] }, // C
      { root: 164.81, notes: [246.94, 329.63, 392.00] }, // Em
      { root: 110.00, notes: [261.63, 329.63, 440.00] }, // Am
      { root: 174.61, notes: [261.63, 349.23, 440.00] }, // F
    ];
    const CHORD_TIME = 11;       // seconds per chord (slow swells)
    const STEP = 0.34;           // arpeggio step
    const PAT = [0, 1, 2, 3, 2, 1];

    let startT = 0, nextStep = 0, step = 0, lastChord = -1;
    let timer = null, playing = false;

    function chordIndexAt(t) {
      const i = Math.floor((t - startT) / CHORD_TIME) % PROG.length;
      return ((i % PROG.length) + PROG.length) % PROG.length;
    }

    function triggerPad(ci, t) {
      const c = PROG[ci];
      voice(c.root, t, CHORD_TIME * 0.92, 0.14, padBus, 4, 3.6, PAD_PARTIALS);
      c.notes.forEach((n, k) =>
        voice(n, t, CHORD_TIME * 0.92, 0.11 - k * 0.015, padBus, 4.5, 3.6, PAD_PARTIALS));
    }

    function triggerArp(t, s) {
      const c = PROG[chordIndexAt(t)];
      const set = [c.root * 2, c.notes[0], c.notes[1], c.notes[2]];
      const f = set[PAT[s % PAT.length] % set.length];
      const accent = s % PAT.length === 0 ? 0.13 : 0.09;
      voice(f, t, 0.16, accent, arpBus, 0.008, 0.55, ARP_PARTIALS);
    }

    function scheduler() {
      const now = ctx.currentTime, look = 0.25;
      const curCi = chordIndexAt(now);
      if (curCi !== lastChord) { lastChord = curCi; triggerPad(curCi, now + 0.02); }
      while (nextStep < now + look) { triggerArp(nextStep, step); step++; nextStep += STEP; }
    }

    return {
      fadeIn(target) {
        const tgt = Math.max(0.0001, target != null ? target : 0.34);
        const now = ctx.currentTime;
        if (!playing) {
          playing = true;
          startT = now; nextStep = now + 0.15; step = 0; lastChord = -1;
          scheduler();
          timer = setInterval(scheduler, 60);
        }
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
        master.gain.exponentialRampToValueAtTime(tgt, now + 3.2); // big intro swell
      },
      setLevel(target) {                     // live volume change (slider)
        const tgt = Math.max(0.0001, target);
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
        master.gain.linearRampToValueAtTime(tgt, now + 0.12);
      },
      fadeOut() {
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
        playing = false;
        if (timer) { clearInterval(timer); timer = null; }
      },
    };
  }

  function init() {
    const C = window.CONFIG || {};
    const cfg = C.music || {};
    const wantDefault = cfg.autostart !== false;

    const saved = localStorage.getItem("music-enabled");
    let enabled = saved === null ? wantDefault : saved === "true";

    const GEN_BASE = 0.34;                  // generative organ "full" level
    let userVol = parseFloat(localStorage.getItem("music-vol"));
    if (!isFinite(userVol)) userVol = 1;    // 0..1 volume from the slider

    // ---- floating control button ----
    const ctrl = document.createElement("div");
    ctrl.className = "sound-ctrl";

    // volume slider (slides out to the left on hover)
    const panel = document.createElement("div");
    panel.className = "vol-panel";
    const slider = document.createElement("input");
    slider.type = "range"; slider.min = "0"; slider.max = "1"; slider.step = "0.01";
    slider.className = "vol-slider";
    slider.setAttribute("aria-label", "Music volume");
    panel.appendChild(slider);

    const btn = document.createElement("button");
    btn.className = "sound-toggle";
    btn.setAttribute("aria-label", "Turn music on or off");
    btn.title = "Music on / off";
    btn.innerHTML =
      '<svg class="snd snd-on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>' +
      '<svg class="snd snd-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M22 9l-5 6M17 9l5 6"/></svg>';

    ctrl.appendChild(panel);
    ctrl.appendChild(btn);
    document.body.appendChild(ctrl);

    function fillSlider(v) { slider.style.setProperty("--val", v * 100 + "%"); }
    slider.value = String(userVol);
    fillSlider(userVol);

    let audioEl = null, ctx = null, gen = null;
    let started = false, armed = false;
    const target = clamp(cfg.volume != null ? cfg.volume : 0.45, 0, 1);

    function setUI() {
      const on = enabled && started;
      btn.classList.toggle("playing", on);
      btn.classList.toggle("muted", !on);
      btn.setAttribute("aria-pressed", String(on));
    }

    function fadeFile(el, to, ms) {
      const from = el.volume, t0 = performance.now();
      (function step(t) {
        const k = Math.min(1, (t - t0) / ms);
        el.volume = clamp(from + (to - from) * k, 0, 1);
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }

    function ensureSource() {
      if (cfg.src) {
        if (!audioEl) {
          audioEl = new Audio(cfg.src);
          audioEl.loop = true;
          audioEl.preload = "auto";
          audioEl.volume = 0;
        }
      } else if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        gen = buildGenerative(ctx);
      }
    }

    async function play() {
      ensureSource();
      try {
        if (audioEl) {
          await audioEl.play();          // rejects if not yet allowed
          fadeFile(audioEl, target * userVol, 2200);
          started = true;
        } else if (ctx) {
          await ctx.resume();
          if (ctx.state === "running") { gen.fadeIn(GEN_BASE * userVol); started = true; }
          else started = false;
        }
      } catch (e) { started = false; }
      setUI();
      return started;
    }

    function stop() {
      if (audioEl) { fadeFile(audioEl, 0, 600); setTimeout(() => audioEl && audioEl.pause(), 650); }
      if (gen) gen.fadeOut();
      started = false;
      setUI();
    }

    // Start on the first real user gesture if autoplay was blocked.
    function armGesture() {
      if (armed) return;
      armed = true;
      const evts = ["pointerdown", "keydown", "touchstart"];
      const handler = () => {
        evts.forEach((e) => window.removeEventListener(e, handler));
        armed = false;
        if (enabled && !started) play();
      };
      evts.forEach((e) => window.addEventListener(e, handler, { passive: true }));
    }

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      enabled = !enabled;
      localStorage.setItem("music-enabled", String(enabled));
      if (enabled) play(); else stop();
    });

    function setVolume(v) {
      userVol = clamp(v, 0, 1);
      localStorage.setItem("music-vol", String(userVol));
      if (enabled && !started) { play(); return; }   // first interaction can start it
      if (audioEl && started) audioEl.volume = target * userVol;
      if (gen && started) gen.setLevel(GEN_BASE * userVol);
    }
    slider.addEventListener("input", () => {
      const v = parseFloat(slider.value);
      fillSlider(v);
      setVolume(v);
    });

    // pause sound when the tab is hidden, resume when back (if enabled)
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { if (started) stop(); }
      else if (enabled && !started) play();
    });

    // let the modal hush the ambient while a video is playing
    window.__duckAudio = function (duck) {
      if (!enabled) return;
      if (duck) { if (started) stop(); }
      else if (!document.hidden && !started) play();
    };

    // ---- satisfying click sound on any click (shares the mute toggle) ----
    let sfxCtx = null;
    function sfx() {
      if (!sfxCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        sfxCtx = new AC();
      }
      if (sfxCtx.state === "suspended") sfxCtx.resume();
      return sfxCtx;
    }
    function clickSound(strong) {
      const ac = sfx(); if (!ac) return;
      const now = ac.currentTime;
      const out = ac.createGain();
      out.gain.value = strong ? 0.16 : 0.1;
      out.connect(ac.destination);
      // tonal blip with a quick downward pitch sweep
      const o = ac.createOscillator();
      o.type = "triangle";
      o.frequency.setValueAtTime(strong ? 880 : 1250, now);
      o.frequency.exponentialRampToValueAtTime(strong ? 380 : 560, now + 0.045);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(1, now + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      o.connect(g); g.connect(out);
      o.start(now); o.stop(now + 0.1);
      // short high-passed noise transient = the "snap"
      const len = Math.floor(ac.sampleRate * 0.03);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const dt = buf.getChannelData(0);
      for (let i = 0; i < len; i++) dt[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const noise = ac.createBufferSource(); noise.buffer = buf;
      const hp = ac.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1800;
      const ng = ac.createGain(); ng.gain.value = 0.45;
      noise.connect(hp); hp.connect(ng); ng.connect(out);
      noise.start(now);
    }
    function hoverSound() {
      const ac = sfx(); if (!ac) return;
      const now = ac.currentTime;
      const out = ac.createGain(); out.gain.value = 0.05; out.connect(ac.destination);
      const o = ac.createOscillator(); o.type = "sine";
      o.frequency.setValueAtTime(2100, now);
      o.frequency.exponentialRampToValueAtTime(1500, now + 0.03);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(1, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      o.connect(g); g.connect(out);
      o.start(now); o.stop(now + 0.06);
    }
    if (cfg.clicks !== false) {
      const CLICKABLE = 'a,button,.project-card,.satellite,.info-pill,.pc-btn,[role="button"],input,label';
      const HOVERABLE = 'a,button,.pc-btn,.satellite,.sound-toggle,.info-pill';
      // satisfying click on any press
      document.addEventListener("pointerdown", (e) => {
        if (!enabled) return; // master mute also silences SFX
        const t = e.target;
        const strong = !!(t && t.closest && t.closest(CLICKABLE));
        clickSound(strong);
      }, true);
      // soft tick when the pointer enters a button / link (mouse only, debounced)
      let lastHover = null;
      document.addEventListener("pointerover", (e) => {
        if (!enabled || e.pointerType === "touch") return;
        const el = e.target && e.target.closest ? e.target.closest(HOVERABLE) : null;
        if (el && el !== lastHover) { lastHover = el; hoverSound(); }
        else if (!el) lastHover = null;
      }, true);
      document.addEventListener("pointerout", (e) => {
        const el = e.target && e.target.closest ? e.target.closest(HOVERABLE) : null;
        if (el === lastHover && (!e.relatedTarget || !el.contains(e.relatedTarget))) lastHover = null;
      }, true);
    }

    setUI();
    if (enabled) {
      play().then((ok) => { if (!ok) armGesture(); });
    }
  }

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init);
  else init();
})();
