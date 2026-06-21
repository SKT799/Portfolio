/* =============================================================================
   COSMIC BACKGROUND  —  pure Canvas 2D, zero dependencies
   Animations bundled here:
     (1) Parallax depth starfield with twinkle
     (2) Black hole: event horizon + photon ring + spiralling accretion disk
     (3) Gravitational drift of nearby stars toward the hole
     (4) Periodic shooting stars / comets
     (5) Constellation cursor network (GitHub-stars vibe)
   ============================================================================= */
(function () {
  "use strict";

  const canvas = document.getElementById("space-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);
  let stars = [];
  let accretion = [];
  let shooting = [];
  let hole = { x: 0, y: 0, r: 0 };
  let scrollY = 0;
  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };

  const COLORS = ["#ffffff", "#ffd9a8", "#c9b8ff", "#a8e7ff", "#ffe9a8"];
  const PALETTE = ["#ff7a18", "#a855f7", "#21d4fd", "#ffd60a"];

  function rand(a, b) { return a + Math.random() * (b - a); }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    // Black hole sits upper-right on wide screens, upper-center on mobile
    hole.x = W < 760 ? W * 0.5 : W * 0.72;
    hole.y = W < 760 ? H * 0.24 : H * 0.34;
    hole.r = Math.max(38, Math.min(W, H) * (W < 760 ? 0.085 : 0.072));

    buildStars();
    buildAccretion();
  }

  function buildStars() {
    const density = reduced ? 9000 : 4200;
    const count = Math.min(520, Math.floor((W * H) / density));
    stars = [];
    for (let i = 0; i < count; i++) {
      const depth = Math.random();            // 0 = far, 1 = near
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        z: depth,
        r: depth * 1.6 + 0.3,
        base: rand(0.25, 0.9),
        tw: rand(0.002, 0.02),
        tp: Math.random() * Math.PI * 2,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        bright: Math.random() > 0.86,         // bright stars join constellations
      });
    }
  }

  function buildAccretion() {
    accretion = [];
    const n = reduced ? 120 : 320;
    for (let i = 0; i < n; i++) accretion.push(newAccretionParticle());
  }

  function newAccretionParticle() {
    const angle = Math.random() * Math.PI * 2;
    const dist = rand(hole.r * 1.15, hole.r * 3.6);
    const tilt = 0.42; // squash the disk to fake a 3D viewing angle
    return {
      a: angle,
      d: dist,
      speed: rand(0.004, 0.014) * (1 + (hole.r * 2 - dist) / hole.r * 0.4),
      tilt,
      size: rand(0.6, 2.2),
      color: PALETTE[(Math.random() * PALETTE.length) | 0],
      life: rand(0.3, 1),
    };
  }

  function spawnShootingStar() {
    const edge = Math.random();
    const startX = rand(0, W);
    const startY = rand(0, H * 0.4);
    const ang = rand(Math.PI * 0.12, Math.PI * 0.32);
    shooting.push({
      x: startX, y: startY,
      vx: Math.cos(ang) * rand(7, 12),
      vy: Math.sin(ang) * rand(7, 12),
      len: rand(120, 260),
      life: 1,
      color: PALETTE[(Math.random() * PALETTE.length) | 0],
    });
  }

  /* ----- drawing ----- */
  function drawStars() {
    const px = (mouse.x - W / 2) * 0.012;
    const py = (mouse.y - H / 2) * 0.012;
    for (const s of stars) {
      s.tp += s.tw;
      const tw = s.base + Math.sin(s.tp) * 0.25;

      // parallax from mouse + scroll, scaled by depth
      let x = s.x + px * (s.z * 4 + 1);
      let y = s.y + py * (s.z * 4 + 1) - scrollY * 0.04 * (s.z + 0.2);
      // wrap vertically so the field never empties on long scroll
      y = ((y % H) + H) % H;

      // gravitational pull toward the black hole
      const dx = hole.x - x, dy = hole.y - y;
      const dist2 = dx * dx + dy * dy;
      const pull = (hole.r * hole.r * 6) / (dist2 + 4000);
      if (pull > 0.02) { x += dx * pull * 0.02; y += dy * pull * 0.02; }

      s.sx = x; s.sy = y; s.ca = tw; // cache for constellation

      ctx.beginPath();
      ctx.globalAlpha = Math.max(0, Math.min(1, tw));
      ctx.fillStyle = s.color;
      ctx.arc(x, y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawBlackHole() {
    const { x, y, r } = hole;

    // outer glow halo
    const halo = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 4.2);
    halo.addColorStop(0, "rgba(168,85,247,0.28)");
    halo.addColorStop(0.4, "rgba(45,123,255,0.12)");
    halo.addColorStop(1, "rgba(5,1,13,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, r * 4.2, 0, Math.PI * 2);
    ctx.fill();

    // accretion disk particles (behind half)
    drawAccretion(x, y, r, true);

    // event horizon
    ctx.beginPath();
    ctx.fillStyle = "#02000a";
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    // photon ring (glowing rim)
    const ring = ctx.createRadialGradient(x, y, r * 0.82, x, y, r * 1.18);
    ring.addColorStop(0, "rgba(0,0,0,0)");
    ring.addColorStop(0.7, "rgba(255,122,24,0.0)");
    ring.addColorStop(0.86, "rgba(255,170,40,0.9)");
    ring.addColorStop(0.95, "rgba(33,212,253,0.55)");
    ring.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ring;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.18, 0, Math.PI * 2);
    ctx.fill();

    // accretion disk particles (front half)
    drawAccretion(x, y, r, false);
  }

  function drawAccretion(x, y, r, back) {
    ctx.globalCompositeOperation = "lighter";
    for (const p of accretion) {
      p.a += p.speed;
      p.d -= 0.05;                       // slowly spiral inward
      if (p.d < r * 1.05) Object.assign(p, newAccretionParticle());

      const sinA = Math.sin(p.a);
      const isBack = sinA < 0;
      if (isBack !== back) continue;

      const px = x + Math.cos(p.a) * p.d;
      const py = y + sinA * p.d * p.tilt;
      const depthFade = 0.5 + Math.abs(sinA) * 0.5;
      const sz = p.size * (1 + (r * 3.6 - p.d) / (r * 3.6));

      ctx.globalAlpha = p.life * depthFade * 0.9;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(px, py, sz, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  function drawConstellation() {
    if (!mouse.active) return;
    const reach = 150;
    const near = [];
    for (const s of stars) {
      if (!s.bright || s.sx == null) continue;
      const dx = s.sx - mouse.x, dy = s.sy - mouse.y;
      const d = Math.hypot(dx, dy);
      if (d < reach) near.push({ s, d });
    }
    for (const { s, d } of near) {
      const alpha = (1 - d / reach) * 0.6;
      ctx.strokeStyle = `rgba(33,212,253,${alpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(mouse.x, mouse.y);
      ctx.lineTo(s.sx, s.sy);
      ctx.stroke();

      // highlight the linked star
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,214,10,${alpha + 0.2})`;
      ctx.arc(s.sx, s.sy, s.r + 1, 0, Math.PI * 2);
      ctx.fill();
    }
    // links between near stars
    for (let i = 0; i < near.length; i++) {
      for (let j = i + 1; j < near.length; j++) {
        const a = near[i].s, b = near[j].s;
        const dd = Math.hypot(a.sx - b.sx, a.sy - b.sy);
        if (dd < 90) {
          ctx.strokeStyle = `rgba(168,85,247,${(1 - dd / 90) * 0.4})`;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      }
    }
  }

  function drawShooting() {
    for (let i = shooting.length - 1; i >= 0; i--) {
      const s = shooting[i];
      s.x += s.vx; s.y += s.vy; s.life -= 0.012;
      if (s.life <= 0 || s.x > W + 50 || s.y > H + 50) { shooting.splice(i, 1); continue; }
      const tailX = s.x - s.vx * (s.len / 10);
      const tailY = s.y - s.vy * (s.len / 10);
      const g = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
      g.addColorStop(0, "rgba(255,255,255,0)");
      g.addColorStop(1, s.color);
      ctx.strokeStyle = g;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
      // head
      ctx.beginPath();
      ctx.fillStyle = "#fff";
      ctx.arc(s.x, s.y, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  let lastShoot = 0;
  function frame(t) {
    // smooth cursor follow
    mouse.x += (mouse.tx - mouse.x) * 0.12;
    mouse.y += (mouse.ty - mouse.y) * 0.12;

    ctx.clearRect(0, 0, W, H);
    drawStars();
    drawBlackHole();
    drawConstellation();
    drawShooting();

    if (!reduced && t - lastShoot > rand(2600, 6000)) {
      lastShoot = t;
      spawnShootingStar();
    }
    requestAnimationFrame(frame);
  }

  /* ----- events ----- */
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", () => { scrollY = window.scrollY || window.pageYOffset; }, { passive: true });
  window.addEventListener("mousemove", (e) => {
    mouse.tx = e.clientX; mouse.ty = e.clientY; mouse.active = true;
  });
  window.addEventListener("mouseleave", () => { mouse.active = false; });
  window.addEventListener("touchmove", (e) => {
    if (e.touches[0]) { mouse.tx = e.touches[0].clientX; mouse.ty = e.touches[0].clientY; mouse.active = true; }
  }, { passive: true });

  // In 3D mode this classic background stays dormant; space3d.js calls
  // window.__startClassicSpace() if the WebGL engine cannot start.
  let started = false;
  function start() {
    if (started) return;
    started = true;
    resize();
    // seed a first shooting star shortly after load
    setTimeout(spawnShootingStar, 1400);
    requestAnimationFrame(frame);
  }
  window.__startClassicSpace = start;
  if (!document.documentElement.classList.contains("mode-3d")) start();
})();
