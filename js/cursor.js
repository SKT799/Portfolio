/* =============================================================================
   SPACESHIP CURSOR
   A grey rocket that chases the pointer with a little inertia, trailing a
   burning-fuel exhaust (canvas flame particles) from its engine — matching the
   coursework rocket. Mouse devices only; native cursor kept on touch / reduced
   motion.
   ============================================================================= */
(function () {
  "use strict";

  function init() {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return; // keep the native cursor

    document.documentElement.classList.add("custom-cursor");

    // ---- the grey spaceship (nose at local 20,2; points "up") ----
    const S = 0.8;                        // ship scale (1 = original, 0.8 = 20% smaller)
    const NOSE_X = 20 * S, NOSE_Y = 2 * S;
    const ship = document.createElement("div");
    ship.id = "cursor-ship";
    ship.style.width = 40 * S + "px";
    ship.style.height = 56 * S + "px";
    ship.style.transformOrigin = NOSE_X + "px " + NOSE_Y + "px";
    ship.innerHTML =
      '<svg viewBox="0 0 40 56" width="100%" height="100%" aria-hidden="true">' +
      '<path d="M20 2 C29 13 30 33 27 43 L13 43 C10 33 11 13 20 2 Z" fill="#cdd2e0" stroke="#7e8498" stroke-width="1.4"/>' +
      '<path d="M20 2 C26 12 28 30 27 43 L20 43 Z" fill="#aab0c2"/>' +
      '<circle cx="20" cy="19" r="4.6" fill="#0a0418" stroke="#21d4fd" stroke-width="1.6"/>' +
      '<circle cx="20" cy="19" r="1.9" fill="#5fe0ff"/>' +
      '<path d="M13 33 L4 47 L13 42 Z" fill="#8b90a3"/>' +
      '<path d="M27 33 L36 47 L27 42 Z" fill="#8b90a3"/>' +
      '<path d="M15.5 43 H24.5 L22 49 H18 Z" fill="#5c6175"/>' +
      "</svg>";
    document.body.appendChild(ship);

    // ---- flame trail canvas ----
    const cv = document.createElement("canvas");
    cv.id = "cursor-canvas";
    document.body.appendChild(cv);
    const ctx = cv.getContext("2d");
    let W, H, DPR;
    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = W * DPR; cv.height = H * DPR;
      cv.style.width = W + "px"; cv.style.height = H + "px";
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    // geometry: ship rotated so it points up-left
    const ANGLE = -40 * Math.PI / 180;
    const backX = -Math.sin(ANGLE), backY = Math.cos(ANGLE); // nose->nozzle dir in world
    const NOZZLE = 47 * S;                                    // px from nose to engine

    let mx = W / 2, my = H / 2, sx = mx, sy = my, px = mx, py = my;
    let moving = 0, burst = 0, shown = false;
    const parts = [];
    const MAX = 240;

    window.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; ship.style.opacity = "1"; }
    });
    document.addEventListener("mouseleave", () => { shown = false; ship.style.opacity = "0"; });
    window.addEventListener("mousedown", () => {
      burst = 12; ship.classList.add("thrust");
      setTimeout(() => ship.classList.remove("thrust"), 170);
    });
    // ship "powers up" over interactive elements
    window.addEventListener("pointerover", (e) => {
      const t = e.target;
      const hot = !!(t && t.closest && t.closest('a,button,.pc-btn,.satellite,.cw-chip,input,label,.sound-toggle,[role="button"]'));
      ship.classList.toggle("hot", hot);
    }, true);

    function spawn(n, big) {
      const nx = sx + backX * NOZZLE, ny = sy + backY * NOZZLE;
      for (let i = 0; i < n; i++) {
        const a = (Math.random() - 0.5) * 0.7;
        const dx = backX * Math.cos(a) - backY * Math.sin(a);
        const dy = backX * Math.sin(a) + backY * Math.cos(a);
        const sp = (0.5 + Math.random() * 1.5) * (big ? 1.9 : 1);
        parts.push({
          x: nx + (Math.random() - 0.5) * 3,
          y: ny + (Math.random() - 0.5) * 3,
          vx: dx * sp, vy: dy * sp,
          life: 1, size: (1.6 + Math.random() * 2.6 * (big ? 1.6 : 1)) * S,
        });
        if (parts.length > MAX) parts.shift();
      }
    }

    function frame() {
      sx += (mx - sx) * 0.4; sy += (my - sy) * 0.4;
      const vx = mx - px, vy = my - py; px = mx; py = my;
      moving = moving * 0.85 + Math.hypot(vx, vy) * 0.15;

      ship.style.transform =
        `translate(${sx - NOSE_X}px, ${sy - NOSE_Y}px) rotate(${ANGLE}rad)`;

      if (shown) {
        spawn(1 + Math.min(6, Math.round(moving * 0.5)), false);
        if (burst > 0) { spawn(6, true); burst--; }
      }

      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy *= 0.96; p.life -= 0.045;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        const a = p.life, r = (p.size * p.life) * 3;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        g.addColorStop(0, `rgba(255,255,235,${a})`);
        g.addColorStop(0.3, `rgba(255,213,10,${a * 0.8})`);
        g.addColorStop(0.7, `rgba(255,122,24,${a * 0.5})`);
        g.addColorStop(1, "rgba(255,60,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
