/* =============================================================================
   SPACE3D  —  full-3D "dive through space" engine
   -----------------------------------------------------------------------------
   The page becomes a journey: every section is a floating STATION in deep
   space. Scrolling warps the camera deeper (warp streaks + FOV kick), parks at
   each station so its content can be read (tall sections scroll internally),
   then jumps to the next. A WebGL universe (Three.js, loaded from CDN as a
   classic script) surrounds everything:

     · star tunnel + cosmic dust + distant galaxies
     · HERO ........... sun + black hole with live accretion disk
     · ABOUT .......... purple nebula + floating astronaut (3D human)
     · EXPERIENCE ..... ringed gas planet with two orbiting moons
     · RESEARCH ....... ice planet + moon + glowing data crystals
     · PROJECTS ....... asteroid belt + ring of seven project worlds
     · SKILLS ......... miniature solar system (4 planets)
     · EDUCATION ...... banded gas giant + moon + artificial satellite
     · CERTS .......... golden star cluster
     · AWARDS ......... rotating pulsar beams
     · OFF-WORLD ...... comets with ion tails
     · CONTACT ........ wormhole portal
     plus a companion spaceship flying beside the camera, occasional
     fly-by ships, a sci-fi HUD and a clickable station rail.

   Fallback: if THREE failed to load (offline / blocked CDN) the .mode-3d class
   is removed and the original 2D site boots untouched.
   ============================================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  if (!root.classList.contains("mode-3d")) return;

  function bail() {
    root.classList.remove("mode-3d");
    if (window.__startClassicSpace) window.__startClassicSpace();
  }

  if (!window.THREE) { bail(); return; }
  var THREE = window.THREE;

  /* ======================================================================
     CONSTANTS
     ====================================================================== */
  var IDS = ["hero", "about", "experience", "publications", "projects",
             "skills", "education", "certifications", "awards", "beyond", "contact"];
  var NAMES = ["LAUNCH PAD", "ORIGIN", "TRAJECTORY", "RESEARCH", "INVENTIONS",
               "ARSENAL", "FOUNDATIONS", "CREDENTIALS", "ACCOLADES", "OFF-WORLD", "TRANSMISSION"];
  var N = IDS.length;

  var GAP_W   = 140;   // world units between stations (WebGL)
  var GAP_CSS = 1500;  // css px of depth between stations (DOM panels)
  var TRAVEL  = 950;   // scroll px consumed by one warp jump
  var MOBILE  = window.innerWidth < 760;
  var TOTAL_D = (N - 1) * GAP_W;

  var secs = IDS.map(function (id) { return document.getElementById(id); });
  if (secs.some(function (s) { return !s; })) { bail(); return; }

  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp  = function (a, b, t) { return a + (b - a) * t; };
  var rand  = function (a, b) { return a + Math.random() * (b - a); };
  var easeInOutCubic = function (p) {
    return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  };

  /* ======================================================================
     DOM ENGINE — wrap each section in a fixed 3D panel
     ====================================================================== */
  var mainEl = document.querySelector("main");
  var footer = document.querySelector(".footer");
  if (footer) footer.remove();   // no footer in the 3D experience
  var st = [];

  var viewport = document.createElement("div");
  viewport.id = "warp-viewport";
  secs.forEach(function (sec) {
    var panel = document.createElement("div");
    panel.className = "warp-panel off";
    var inner = document.createElement("div");
    inner.className = "warp-inner";
    inner.appendChild(sec);
    panel.appendChild(inner);
    viewport.appendChild(panel);
    st.push({ sec: sec, panel: panel, inner: inner, off: true, arrived: false,
              start: 0, dwell: 0, holdIn: 0, overflow: 0, baseTop: 0, h: 0 });
  });
  document.body.appendChild(viewport);

  var track = document.createElement("div");
  track.id = "warp-track";
  document.body.appendChild(track);

  /* ---------- station rail ---------- */
  var rail = document.createElement("nav");
  rail.id = "station-rail";
  rail.setAttribute("aria-label", "Stations");
  var railBtns = NAMES.map(function (name, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", name);   // bubbles only — no visible text
    b.addEventListener("click", function () { warpTo(i); });
    rail.appendChild(b);
    return b;
  });
  document.body.appendChild(rail);

  /* nav link lookup for active-state syncing */
  var navLinks = {};
  Array.prototype.forEach.call(document.querySelectorAll(".nav-links a"), function (a) {
    var h = a.getAttribute("href") || "";
    if (h.charAt(0) === "#") navLinks[h.slice(1)] = a;
  });

  /* ======================================================================
     SCROLL MATH
     ====================================================================== */
  var totalScroll = 1;

  function layout() {
    var VH = window.innerHeight;
    var acc = 0;
    st.forEach(function (s, i) {
      var h = s.inner.scrollHeight;
      s.h = h;
      s.baseTop = h <= VH ? Math.max(0, (VH - h) / 2) : 72;
      s.overflow = Math.max(0, h - (VH - 144));
      var hold = VH * (i === 0 ? 0.7 : 0.55);
      s.holdIn = hold * 0.5;
      s.dwell = hold + s.overflow;
      s.start = acc;
      acc += s.dwell;
      if (i < N - 1) acc += TRAVEL;
    });
    totalScroll = acc;
    track.style.height = (acc + VH) + "px";
  }

  /* scroll position -> fractional station depth */
  function locate(s) {
    for (var i = 0; i < N; i++) {
      var de = st[i].start + st[i].dwell;
      if (s <= de) return i;
      if (i < N - 1 && s <= de + TRAVEL) return i + easeInOutCubic((s - de) / TRAVEL);
    }
    return N - 1;
  }

  /* ---------- programmatic warp (nav / rail / anchor clicks) ---------- */
  var anim = null;
  var pendingWarp = -1;                 // station a warp is flying toward
  var roDirty = false;                  // relayout requested while warping
  function cancelAnim() {
    if (anim) { cancelAnimationFrame(anim); anim = null; }
    pendingWarp = -1;
  }
  function animateScrollTo(target) {
    cancelAnim();
    var from = window.pageYOffset || 0;
    var dist = target - from;
    if (Math.abs(dist) < 2) return;
    var dur = clamp(500 + Math.abs(dist) * 0.35, 700, 2400);
    var t0 = performance.now();
    (function step(now) {
      var p = clamp((now - t0) / dur, 0, 1);
      window.scrollTo(0, from + dist * easeInOutCubic(p));
      if (p < 1) { anim = requestAnimationFrame(step); }
      else {
        anim = null;
        pendingWarp = -1;
        if (roDirty) { roDirty = false; relayout(); }
      }
    })(t0);
  }
  function warpTo(i) {
    animateScrollTo(st[i].start + Math.min(st[i].holdIn, st[i].dwell * 0.3));
    pendingWarp = i;                    // set after: animateScrollTo resets it
  }
  ["wheel", "touchstart"].forEach(function (ev) {
    window.addEventListener(ev, cancelAnim, { passive: true });
  });
  window.addEventListener("keydown", function (e) {
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].indexOf(e.key) >= 0) cancelAnim();
  });

  /* intercept in-page anchors and turn them into warps */
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) !== "#") return;
    var idx = IDS.indexOf(href.slice(1));
    if (idx < 0) return;
    e.preventDefault();
    warpTo(idx);
  });

  /* ======================================================================
     THREE — renderer, scene, camera
     ====================================================================== */
  var renderer, scene, camera;
  var ticks = [];                       // per-frame animation callbacks
  function addTick(fn) { ticks.push(fn); }

  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch (e) { bail(); return; }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MOBILE ? 1.5 : 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  // slightly dimmed scene so the content panels stay the visual focus
  renderer.toneMappingExposure = 0.88;
  renderer.domElement.id = "gl-stage";
  document.body.appendChild(renderer.domElement);

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05010d);
  scene.fog = new THREE.FogExp2(0x05010d, 0.0042);

  camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 2600);
  scene.add(camera);

  scene.add(new THREE.HemisphereLight(0x9a86ff, 0x0a0418, 0.55));
  var dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
  dirLight.position.set(50, 80, 60);
  scene.add(dirLight);

  /* ======================================================================
     TEXTURE HELPERS  (all procedural — zero asset files)
     ====================================================================== */
  function canvasTex(w, h, draw) {
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    var t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  var glowCache = {};
  function glowTex(color) {
    if (glowCache[color]) return glowCache[color];
    var t = canvasTex(256, 256, function (ctx) {
      var g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      g.addColorStop(0, "rgba(255,255,255,0.95)");
      g.addColorStop(0.22, color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    });
    glowCache[color] = t;
    return t;
  }

  function makeGlow(color, sx, sy, opacity) {
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex(color), transparent: true, opacity: opacity == null ? 0.6 : opacity,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    sp.scale.set(sx, sy || sx, 1);
    return sp;
  }

  var dotTex = canvasTex(64, 64, function (ctx) {
    var g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.4, "rgba(255,255,255,0.55)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  });

  var nebulaTex = canvasTex(256, 256, function (ctx) {
    for (var i = 0; i < 12; i++) {
      var x = rand(60, 196), y = rand(60, 196), r = rand(30, 95);
      var g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(255,255,255,0.16)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    }
  });

  function planetTexture(base, dark, light, opts) {
    opts = opts || {};
    return canvasTex(512, 256, function (ctx, w, h) {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      if (opts.bands !== false) {
        for (var i = 0; i < 22; i++) {
          var y = Math.random() * h, bh = 4 + Math.random() * 22;
          ctx.fillStyle = Math.random() < 0.5 ? dark : light;
          ctx.globalAlpha = 0.08 + Math.random() * 0.2;
          ctx.beginPath();
          for (var x = 0; x <= w; x += 16) {
            var yy = y + Math.sin(x * 0.02 + i) * 6;
            if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
          }
          for (var x2 = w; x2 >= 0; x2 -= 16) {
            ctx.lineTo(x2, y + bh + Math.sin(x2 * 0.025 + i * 1.7) * 6);
          }
          ctx.closePath();
          ctx.fill();
        }
      }
      for (var j = 0; j < 900; j++) {
        ctx.globalAlpha = Math.random() * 0.08;
        ctx.fillStyle = Math.random() < 0.5 ? dark : light;
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 2.2, 0, 7);
        ctx.fill();
      }
      if (opts.craters) {
        for (var k = 0; k < 26; k++) {
          var r = 2 + Math.random() * 9, cx = Math.random() * w, cy = Math.random() * h;
          ctx.globalAlpha = 0.18; ctx.fillStyle = dark;
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
          ctx.globalAlpha = 0.12; ctx.fillStyle = light;
          ctx.beginPath(); ctx.arc(cx - r * 0.25, cy - r * 0.25, r * 0.7, 0, 7); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    });
  }

  /* concentric ring stripes for Saturn-style rings (planar-mapped) */
  function ringsTexture(color) {
    return canvasTex(512, 512, function (ctx) {
      ctx.translate(256, 256);
      for (var r = 150; r < 254; r += rand(3, 9)) {
        ctx.globalAlpha = rand(0.06, 0.4);
        ctx.strokeStyle = color;
        ctx.lineWidth = rand(1, 5);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
  }

  /* ======================================================================
     OBJECT BUILDERS
     ====================================================================== */
  function makePlanet(opts) {
    var g = new THREE.Group();
    var tex = planetTexture(opts.base, opts.dark, opts.light, opts);
    var mesh = new THREE.Mesh(
      new THREE.SphereGeometry(opts.r, MOBILE ? 32 : 48, MOBILE ? 20 : 32),
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.92, metalness: 0.04,
        // self-lit: no dark "shadowed" half on planets
        emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.55,
      })
    );
    g.add(mesh);
    if (opts.atmosphere) g.add(makeGlow(opts.atmosphere, opts.r * 3.6, opts.r * 3.6, 0.32));
    if (opts.ring) {
      var ring = new THREE.Mesh(
        new THREE.RingGeometry(opts.r * 1.5, opts.r * 2.55, 72),
        new THREE.MeshBasicMaterial({
          map: ringsTexture(opts.ring), transparent: true, side: THREE.DoubleSide,
          depthWrite: false, opacity: 0.9,
        })
      );
      ring.rotation.x = opts.ringTilt == null ? 1.25 : opts.ringTilt;
      g.add(ring);
    }
    var spin = opts.spin == null ? 0.05 : opts.spin;
    addTick(function (t, dt) { mesh.rotation.y += spin * dt; });
    return g;
  }

  function addMoon(parent, opts) {
    var pivot = new THREE.Group();
    pivot.rotation.x = opts.tilt == null ? 0.35 : opts.tilt;
    pivot.rotation.y = opts.phase || Math.random() * Math.PI * 2;
    var moonTex = planetTexture(opts.color || "#cfc9e0", "#8d86a8", "#efeaf8", { bands: false, craters: true });
    var moon = new THREE.Mesh(
      new THREE.SphereGeometry(opts.r, 20, 14),
      new THREE.MeshStandardMaterial({
        map: moonTex,
        roughness: 1,
        // self-lit like the planets — no dark half
        emissive: 0xffffff, emissiveMap: moonTex, emissiveIntensity: 0.55,
      })
    );
    moon.position.x = opts.dist;
    pivot.add(moon);
    parent.add(pivot);
    addTick(function (t, dt) { pivot.rotation.y += opts.speed * dt; });
    return pivot;
  }

  /* irregular rock geometry (deterministic displacement, no face tearing) */
  function rockGeo() {
    var g = new THREE.IcosahedronGeometry(1, 1);
    var pos = g.attributes.position;
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      var n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
      var s = 0.72 + (n - Math.floor(n)) * 0.55;
      pos.setXYZ(i, x * s, y * s, z * s);
    }
    g.computeVertexNormals();
    return g;
  }
  var rockMat = new THREE.MeshStandardMaterial({ color: 0x8a7f76, roughness: 1, flatShading: true });

  function asteroidBelt(count, rMin, rMax, thick) {
    var mesh = new THREE.InstancedMesh(rockGeo(), rockMat, count);
    var dummy = new THREE.Object3D();
    for (var i = 0; i < count; i++) {
      var a = Math.random() * Math.PI * 2;
      var r = rand(rMin, rMax);
      dummy.position.set(Math.cos(a) * r, rand(-thick, thick), Math.sin(a) * r * 0.55);
      dummy.rotation.set(rand(0, 6), rand(0, 6), rand(0, 6));
      dummy.scale.setScalar(rand(0.5, 2.1));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    return mesh;
  }

  /* ---------- astronaut (the 3D human) ---------- */
  function makeAstronaut() {
    var g = new THREE.Group();
    var suit = new THREE.MeshStandardMaterial({ color: 0xeceef8, roughness: 0.55 });
    var grey = new THREE.MeshStandardMaterial({ color: 0xb9bdd4, roughness: 0.7 });
    var accent = new THREE.MeshStandardMaterial({ color: 0xff7a18, roughness: 0.5 });
    var visorMat = new THREE.MeshStandardMaterial({
      color: 0x0a1a2a, metalness: 1, roughness: 0.08,
      emissive: 0x123c55, emissiveIntensity: 0.8,
    });

    var torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.0, 1.4, 6, 16), suit);
    torso.position.y = 0.2;
    g.add(torso);

    var backpack = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.1, 0.85), grey);
    backpack.position.set(0, 0.4, -1.05);
    g.add(backpack);

    var helmet = new THREE.Mesh(new THREE.SphereGeometry(0.92, 24, 18), suit);
    helmet.position.y = 2.05;
    g.add(helmet);
    var visor = new THREE.Mesh(new THREE.SphereGeometry(0.74, 24, 18), visorMat);
    visor.scale.set(1, 0.82, 0.78);
    visor.position.set(0, 2.05, 0.34);
    g.add(visor);

    var chest = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.7, 0.2), grey);
    chest.position.set(0, 0.55, 0.95);
    g.add(chest);
    [0xff5a5a, 0x3cff8e, 0x21d4fd].forEach(function (c, i) {
      var led = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.14, 0.06),
        new THREE.MeshBasicMaterial({ color: c })
      );
      led.position.set(-0.26 + i * 0.26, 0.55, 1.08);
      g.add(led);
    });

    function arm(side) {
      var pivot = new THREE.Group();
      pivot.position.set(1.18 * side, 1.05, 0);
      pivot.rotation.z = 0.95 * side;
      pivot.rotation.x = -0.3;
      var upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.95, 4, 10), suit);
      upper.position.y = -0.55;
      pivot.add(upper);
      var elbow = new THREE.Group();
      elbow.position.y = -1.15;
      elbow.rotation.z = 0.5 * side;
      elbow.rotation.x = -0.4;
      var fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.8, 4, 10), suit);
      fore.position.y = -0.5;
      elbow.add(fore);
      var glove = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), accent);
      glove.position.y = -1.0;
      elbow.add(glove);
      pivot.add(elbow);
      return pivot;
    }
    g.add(arm(1));
    g.add(arm(-1));

    function leg(side, bend) {
      var hip = new THREE.Group();
      hip.position.set(0.5 * side, -1.35, 0);
      hip.rotation.x = bend;
      var upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.05, 4, 10), suit);
      upper.position.y = -0.6;
      hip.add(upper);
      var knee = new THREE.Group();
      knee.position.y = -1.25;
      knee.rotation.x = -0.7;
      var lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.95, 4, 10), suit);
      lower.position.y = -0.55;
      knee.add(lower);
      var boot = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.4, 0.85), accent);
      boot.position.set(0, -1.15, 0.15);
      knee.add(boot);
      hip.add(knee);
      return hip;
    }
    g.add(leg(1, 0.5));
    g.add(leg(-1, 0.22));

    return g;
  }

  /* ---------- spaceship ---------- */
  function makeShip(scale) {
    var g = new THREE.Group();
    var hull = new THREE.Group();
    var white = new THREE.MeshStandardMaterial({ color: 0xe8eaf6, roughness: 0.35, metalness: 0.55 });
    var dark = new THREE.MeshStandardMaterial({ color: 0x2a2440, roughness: 0.6, metalness: 0.4 });
    var orange = new THREE.MeshStandardMaterial({ color: 0xff7a18, roughness: 0.5, emissive: 0x331200 });

    var body = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.05, 4.4, 18), white);
    hull.add(body);
    var nose = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.7, 18), white);
    nose.position.y = 3.05;
    hull.add(nose);
    var canopy = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 16, 12),
      new THREE.MeshStandardMaterial({
        color: 0x0a2733, metalness: 0.9, roughness: 0.1,
        emissive: 0x21d4fd, emissiveIntensity: 0.9,
      })
    );
    canopy.scale.set(1, 1.25, 0.9);
    canopy.position.set(0, 1.35, 0.55);
    hull.add(canopy);
    for (var k = 0; k < 3; k++) {
      var finPivot = new THREE.Group();
      finPivot.rotation.y = (k / 3) * Math.PI * 2;
      var fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.7, 1.1), orange);
      fin.position.set(0, -1.5, 1.15);
      fin.rotation.x = -0.3;
      finPivot.add(fin);
      hull.add(finPivot);
    }
    var nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.78, 0.8, 16), dark);
    nozzle.position.y = -2.55;
    hull.add(nozzle);
    var flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.46, 2.2, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffb058, transparent: true, opacity: 0.85,
        blending: THREE.AdditiveBlending, depthWrite: false,
      })
    );
    flame.rotation.x = Math.PI;
    flame.position.y = -3.55;
    hull.add(flame);
    var light = new THREE.PointLight(0xff9038, 1.1, 26);
    light.position.y = -3.2;
    hull.add(light);

    hull.rotation.x = -Math.PI / 2;     /* nose now faces -Z (forward) */
    g.add(hull);
    g.scale.setScalar(scale || 1);
    return { group: g, flame: flame, light: light };
  }

  /* ---------- artificial satellite ---------- */
  function makeSatellite() {
    var g = new THREE.Group();
    var metal = new THREE.MeshStandardMaterial({ color: 0xc9cde4, metalness: 0.8, roughness: 0.35 });
    var panelMat = new THREE.MeshStandardMaterial({
      color: 0x16336e, metalness: 0.6, roughness: 0.3,
      emissive: 0x1a3fa0, emissiveIntensity: 0.5,
    });
    var body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.9), metal);
    g.add(body);
    [-1, 1].forEach(function (s) {
      var wing = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.06, 1.1), panelMat);
      wing.position.x = s * 2.15;
      g.add(wing);
    });
    var dish = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.4, 16, 1, true), metal);
    dish.position.set(0, 0.85, 0.3);
    dish.rotation.x = -0.9;
    g.add(dish);
    var antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 6), metal);
    antenna.position.y = 1.2;
    g.add(antenna);
    var beacon = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xff5a5a }));
    beacon.position.y = 1.95;
    g.add(beacon);
    addTick(function (t) { beacon.material.color.setHex(Math.sin(t * 5) > 0 ? 0xff5a5a : 0x551111); });
    return g;
  }

  function makeNebula(colors, count, spread) {
    var g = new THREE.Group();
    for (var i = 0; i < count; i++) {
      var c = colors[i % colors.length];
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: nebulaTex, color: c, transparent: true, opacity: rand(0.05, 0.16),
        blending: THREE.AdditiveBlending, depthWrite: false, rotation: rand(0, Math.PI * 2),
      }));
      sp.position.set(rand(-spread, spread), rand(-spread, spread) * 0.6, rand(-spread, spread) * 0.5);
      var s = rand(spread * 0.7, spread * 1.6);
      sp.scale.set(s, s * rand(0.6, 1), 1);
      g.add(sp);
    }
    addTick(function (t, dt) { g.rotation.z += dt * 0.01; });
    return g;
  }

  function makeStarCluster(color, count, spread) {
    var g = new THREE.Group();
    for (var i = 0; i < count; i++) {
      var sp = makeGlow(color, rand(1.5, 5), rand(1.5, 5), rand(0.4, 0.9));
      var r = Math.pow(Math.random(), 0.5) * spread;
      var a = rand(0, Math.PI * 2), b = rand(-1, 1);
      sp.position.set(Math.cos(a) * r, b * spread * 0.55, Math.sin(a) * r * 0.7);
      g.add(sp);
    }
    g.add(makeGlow(color, spread * 3.4, spread * 3.4, 0.3));
    addTick(function (t, dt) { g.rotation.y += dt * 0.05; });
    return g;
  }

  function makePulsar() {
    var g = new THREE.Group();
    var core = new THREE.Mesh(new THREE.SphereGeometry(2.2, 20, 14),
      new THREE.MeshBasicMaterial({ color: 0xfff6da }));
    g.add(core);
    g.add(makeGlow("#ffd60a", 26, 26, 0.85));
    var beams = new THREE.Group();
    [1, -1].forEach(function (s) {
      var beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 2.6, 90, 12, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xfff2c0, transparent: true, opacity: 0.32,
          blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
        })
      );
      beam.position.y = s * 45;
      if (s < 0) beam.rotation.x = Math.PI;
      beams.add(beam);
    });
    beams.rotation.z = 0.5;
    g.add(beams);
    addTick(function (t, dt) {
      beams.rotation.y += dt * 1.4;
      core.scale.setScalar(1 + Math.sin(t * 6) * 0.12);
    });
    return g;
  }

  function makeComets(center, count) {
    var g = new THREE.Group();
    g.position.copy(center);
    var comets = [];
    for (var i = 0; i < count; i++) {
      var c = new THREE.Group();
      var head = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 8),
        new THREE.MeshBasicMaterial({ color: 0xeafaff }));
      c.add(head);
      c.add(makeGlow("#a8e7ff", 7, 7, 0.85));
      var tail = new THREE.Mesh(
        new THREE.ConeGeometry(0.9, 24, 10, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0x6fd9ff, transparent: true, opacity: 0.3,
          blending: THREE.AdditiveBlending, depthWrite: false,
        })
      );
      tail.position.y = 12;
      var tailPivot = new THREE.Group();
      tailPivot.add(tail);
      c.add(tailPivot);
      g.add(c);
      comets.push({
        g: c, tail: tailPivot,
        a: rand(26, 46), b: rand(12, 22),
        w: rand(0.12, 0.3) * (Math.random() < 0.5 ? 1 : -1),
        ph: rand(0, Math.PI * 2), tiltY: rand(-0.4, 0.4),
      });
    }
    var up = new THREE.Vector3(0, 1, 0);
    var vel = new THREE.Vector3();
    addTick(function (t) {
      comets.forEach(function (c) {
        var th = c.ph + t * c.w;
        c.g.position.set(Math.cos(th) * c.a, Math.sin(th) * c.b * 0.6, Math.sin(th + c.tiltY) * c.b);
        vel.set(-Math.sin(th) * c.a * c.w, Math.cos(th) * c.b * 0.6 * c.w, Math.cos(th + c.tiltY) * c.b * c.w);
        vel.normalize().negate();
        c.tail.quaternion.setFromUnitVectors(up, vel);
      });
    });
    return g;
  }

  function makeWormhole() {
    var g = new THREE.Group();
    var rings = [];
    for (var k = 0; k < 9; k++) {
      var ring = new THREE.Mesh(
        new THREE.TorusGeometry(31 - k * 2.7, 0.4, 10, 64),
        new THREE.MeshBasicMaterial({
          color: k % 2 ? 0xa855f7 : 0x21d4fd, transparent: true, opacity: 0.55 - k * 0.035,
          blending: THREE.AdditiveBlending, depthWrite: false,
        })
      );
      ring.position.z = -k * 7;
      g.add(ring);
      rings.push(ring);
    }
    /* swirling particle disk at the mouth */
    var swirlN = MOBILE ? 180 : 380;
    var swirlPos = new Float32Array(swirlN * 3);
    var swirlDat = [];
    for (var i = 0; i < swirlN; i++) {
      swirlDat.push({ a: rand(0, Math.PI * 2), r: rand(8, 30) });
    }
    var swirlGeo = new THREE.BufferGeometry();
    swirlGeo.setAttribute("position", new THREE.BufferAttribute(swirlPos, 3));
    var swirl = new THREE.Points(swirlGeo, new THREE.PointsMaterial({
      color: 0x9fd8ff, size: 1.1, map: dotTex, transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    }));
    swirl.frustumCulled = false;
    g.add(swirl);
    g.add(makeGlow("#21d4fd", 46, 46, 0.5));
    var light = new THREE.PointLight(0x21d4fd, 1.6, 220);
    g.add(light);
    addTick(function (t, dt) {
      rings.forEach(function (r, i) {
        r.rotation.z += dt * (i % 2 ? 0.8 : -0.55);
        r.scale.setScalar(1 + Math.sin(t * 1.6 + i * 0.7) * 0.045);
      });
      for (var i = 0; i < swirlN; i++) {
        var d = swirlDat[i];
        d.a += dt * (14 / d.r);
        d.r -= dt * 1.6;
        if (d.r < 4) { d.r = rand(24, 31); d.a = rand(0, Math.PI * 2); }
        swirlPos[i * 3] = Math.cos(d.a) * d.r;
        swirlPos[i * 3 + 1] = Math.sin(d.a) * d.r;
        swirlPos[i * 3 + 2] = -((31 - d.r) * 0.55);
      }
      swirlGeo.attributes.position.needsUpdate = true;
    });
    return g;
  }

  function makeMiniSolar() {
    var g = new THREE.Group();
    var sun = new THREE.Mesh(new THREE.SphereGeometry(3.6, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0xffd56a }));
    g.add(sun);
    g.add(makeGlow("#ffd60a", 22, 22, 0.8));
    var palette = [0xff7a18, 0xa855f7, 0x21d4fd, 0xffd60a];
    var tilt = new THREE.Group();
    tilt.rotation.x = 0.5;
    g.add(tilt);
    palette.forEach(function (color, i) {
      var orbitR = 9 + i * 5.5;
      var line = new THREE.Mesh(
        new THREE.TorusGeometry(orbitR, 0.05, 6, 72),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.14 })
      );
      line.rotation.x = Math.PI / 2;
      tilt.add(line);
      var pivot = new THREE.Group();
      pivot.rotation.y = rand(0, Math.PI * 2);
      var pl = new THREE.Mesh(new THREE.SphereGeometry(1.1 + i * 0.25, 18, 12),
        new THREE.MeshStandardMaterial({ color: color, roughness: 0.7, emissive: color, emissiveIntensity: 0.85 }));
      pl.position.x = orbitR;
      pivot.add(pl);
      tilt.add(pivot);
      var speed = 0.7 - i * 0.13;
      addTick(function (t, dt) { pivot.rotation.y += dt * speed; });
    });
    addTick(function (t) { sun.scale.setScalar(1 + Math.sin(t * 2.4) * 0.05); });
    return g;
  }

  function makeBlackHole() {
    var g = new THREE.Group();
    var horizon = new THREE.Mesh(new THREE.SphereGeometry(8.2, 32, 24),
      new THREE.MeshBasicMaterial({ color: 0x010008 }));
    g.add(horizon);
    var photon = new THREE.Mesh(
      new THREE.TorusGeometry(8.9, 0.28, 12, 80),
      new THREE.MeshBasicMaterial({
        color: 0xffc060, transparent: true, opacity: 0.95,
        blending: THREE.AdditiveBlending, depthWrite: false,
      })
    );
    g.add(photon);
    g.add(makeGlow("#a855f7", 70, 70, 0.4));

    var disk = new THREE.Group();
    disk.rotation.x = 1.18;
    g.add(disk);
    var n = MOBILE ? 160 : 340;
    var pos = new Float32Array(n * 3);
    var col = new Float32Array(n * 3);
    var dat = [];
    var palette = [new THREE.Color(0xff7a18), new THREE.Color(0xa855f7),
                   new THREE.Color(0x21d4fd), new THREE.Color(0xffd60a)];
    for (var i = 0; i < n; i++) {
      dat.push({ a: rand(0, Math.PI * 2), r: rand(10, 30) });
      var c = palette[(Math.random() * palette.length) | 0];
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    var pts = new THREE.Points(geo, new THREE.PointsMaterial({
      size: 1.3, map: dotTex, transparent: true, opacity: 0.95, vertexColors: true,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    }));
    pts.frustumCulled = false;
    disk.add(pts);
    addTick(function (t, dt) {
      for (var i = 0; i < n; i++) {
        var d = dat[i];
        d.a += dt * (26 / d.r);
        d.r -= dt * 2.0;
        if (d.r < 9.4) { d.r = rand(22, 30); d.a = rand(0, Math.PI * 2); }
        pos[i * 3] = Math.cos(d.a) * d.r;
        pos[i * 3 + 1] = Math.sin(d.a) * d.r;
        pos[i * 3 + 2] = 0;
      }
      geo.attributes.position.needsUpdate = true;
      photon.rotation.z += dt * 0.3;
      g.rotation.y = Math.sin(t * 0.12) * 0.1;
    });
    return g;
  }

  // sun-coloured radial halo (no white hotspot, so nothing can flare on one
  // edge) — a plain billboard, always concentric & camera-facing
  function sunHalo(color, size, opacity, blend) {
    var t = canvasTex(128, 128, function (ctx) {
      var grd = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      grd.addColorStop(0, color);
      grd.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, 128, 128);
    });
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: t, transparent: true, opacity: opacity,
      blending: blend == null ? THREE.AdditiveBlending : blend,
      depthWrite: false, toneMapped: false,
    }));
    sp.scale.set(size, size, 1);
    return sp;
  }

  function makeSun() {
    var g = new THREE.Group();
    // The sun is a flat BILLBOARD disc (not a 3D sphere). A billboard is always
    // perfectly concentric & camera-facing, so the glow is uniform from every
    // angle — no lit/dark split and no one-sided bright crescent (which came
    // from billboard glow sprites peeking past a 3D sphere viewed off-axis).
    var discTex = canvasTex(256, 256, function (ctx) {
      var grd = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      grd.addColorStop(0.0, "#ffc659");   // warm body — mostly even colour…
      grd.addColorStop(0.58, "#ffa836");
      grd.addColorStop(0.74, "#ff8c1a");  // …out to a soft rim
      grd.addColorStop(0.86, "rgba(255,120,14,0.4)");
      grd.addColorStop(1.0, "rgba(255,100,0,0)");
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, 256, 256);
    });
    var disc = new THREE.Sprite(new THREE.SpriteMaterial({
      map: discTex, transparent: true, depthWrite: false, toneMapped: false,
    }));
    disc.scale.set(33, 33, 1);
    g.add(disc);

    g.add(sunHalo("#ff9d2e", 66, 0.55));    // inner radiance
    g.add(sunHalo("#ff6a00", 150, 0.28));   // wide soft aura
    var pulse = sunHalo("#ffb347", 88, 0.3);
    g.add(pulse);

    var light = new THREE.PointLight(0xffb060, 2.2, 520);
    g.add(light);

    addTick(function (t) {                   // gentle breathing radiance
      pulse.material.opacity = 0.26 + Math.sin(t * 1.4) * 0.12;
      pulse.scale.setScalar(86 + Math.sin(t * 1.4) * 5);
    });
    return g;
  }

  function makeCrystals(count) {
    var g = new THREE.Group();
    var mat = new THREE.MeshStandardMaterial({
      color: 0x14424f, metalness: 0.85, roughness: 0.15,
      emissive: 0x21d4fd, emissiveIntensity: 0.55,
    });
    var items = [];
    for (var i = 0; i < count; i++) {
      var m = new THREE.Mesh(new THREE.OctahedronGeometry(rand(0.8, 1.8)), mat);
      m.position.set(rand(-9, 9), rand(-7, 7), rand(-5, 5));
      m.scale.y = rand(1.4, 2.2);
      g.add(m);
      items.push({ m: m, w: rand(0.2, 0.7), ph: rand(0, 6), y: m.position.y });
    }
    addTick(function (t, dt) {
      items.forEach(function (it) {
        it.m.rotation.y += dt * it.w;
        it.m.position.y = it.y + Math.sin(t * 0.8 + it.ph) * 0.8;
      });
    });
    return g;
  }

  /* ======================================================================
     AMBIENT UNIVERSE  (stars, dust, streaks, galaxies, drifters)
     ====================================================================== */
  function starLayer(count, size, opacity) {
    var pos = new Float32Array(count * 3);
    var col = new Float32Array(count * 3);
    var palette = [new THREE.Color(0xffffff), new THREE.Color(0xffd9a8),
                   new THREE.Color(0xc9b8ff), new THREE.Color(0xa8e7ff)];
    for (var i = 0; i < count; i++) {
      var a = rand(0, Math.PI * 2);
      var r = rand(26, 430);
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r;
      pos[i * 3 + 2] = rand(-TOTAL_D - 380, 250);
      var c = Math.random() < 0.6 ? palette[0] : palette[(Math.random() * palette.length) | 0];
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    var mat = new THREE.PointsMaterial({
      size: size, map: dotTex, transparent: true, opacity: opacity, vertexColors: true,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    });
    mat.fog = false;
    var pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    scene.add(pts);
    return mat;
  }
  starLayer(MOBILE ? 1400 : 3400, 1.1, 0.75);
  starLayer(MOBILE ? 700 : 1700, 1.9, 0.9);
  var twinkleMat = starLayer(MOBILE ? 200 : 430, 3.0, 0.95);
  addTick(function (t) { twinkleMat.size = 2.6 + Math.sin(t * 2.1) * 0.8; });

  /* close-passing dust gives the speed sensation */
  (function dust() {
    var count = MOBILE ? 500 : 1300;
    var pos = new Float32Array(count * 3);
    for (var i = 0; i < count; i++) {
      var a = rand(0, Math.PI * 2), r = rand(8, 60);
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r;
      pos[i * 3 + 2] = rand(-TOTAL_D - 200, 120);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    var pts = new THREE.Points(geo, new THREE.PointsMaterial({
      color: 0x8f86c9, size: 0.55, map: dotTex, transparent: true, opacity: 0.5,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    }));
    pts.frustumCulled = false;
    scene.add(pts);
  })();

  /* warp streaks — stretch with scroll velocity */
  var streaks = (function () {
    var count = MOBILE ? 320 : 640;
    var base = [];
    var pos = new Float32Array(count * 6);
    for (var i = 0; i < count; i++) {
      var a = rand(0, Math.PI * 2), r = rand(16, 260);
      base.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: rand(-TOTAL_D - 260, 80) });
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    var mat = new THREE.LineBasicMaterial({
      color: 0x9fc8ff, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    mat.fog = false;
    var lines = new THREE.LineSegments(geo, mat);
    lines.frustumCulled = false;
    scene.add(lines);
    return {
      update: function (vS) {
        var target = clamp((Math.abs(vS) - 0.12) * 1.1, 0, 0.85) * 0.7;
        mat.opacity = lerp(mat.opacity, target, 0.2);
        if (mat.opacity < 0.01) return;
        var L = (vS >= 0 ? 1 : -1) * clamp(Math.abs(vS) * 120, 8, 110);
        for (var i = 0; i < count; i++) {
          var b = base[i];
          pos[i * 6] = b.x; pos[i * 6 + 1] = b.y; pos[i * 6 + 2] = b.z;
          pos[i * 6 + 3] = b.x; pos[i * 6 + 4] = b.y; pos[i * 6 + 5] = b.z + L;
        }
        geo.attributes.position.needsUpdate = true;
      },
    };
  })();

  /* distant galaxies */
  (function galaxies() {
    var colors = ["#a855f7", "#21d4fd", "#ff7a18", "#c9b8ff"];
    for (var i = 0; i < 6; i++) {
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: nebulaTex, color: colors[i % colors.length], transparent: true,
        opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false,
        rotation: rand(0, Math.PI), fog: false,
      }));
      var a = rand(0, Math.PI * 2);
      var r = rand(420, 760);
      sp.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.5, rand(-TOTAL_D - 300, 0));
      sp.scale.set(rand(160, 320), rand(60, 130), 1);
      scene.add(sp);
    }
  })();

  /* corridor asteroids + lonely drifter planets between stations */
  (function drifters() {
    var corridor = asteroidBelt(MOBILE ? 50 : 110, 70, 230, 90);
    corridor.position.z = -TOTAL_D / 2;
    corridor.rotation.x = 0.3;
    scene.add(corridor);

    var tumblers = [];
    var geo = rockGeo();
    for (var i = 0; i < (MOBILE ? 6 : 12); i++) {
      var m = new THREE.Mesh(geo, rockMat);
      var a = rand(0, Math.PI * 2), r = rand(34, 130);
      m.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.6, rand(-TOTAL_D - 100, 0));
      m.scale.setScalar(rand(1, 3.4));
      scene.add(m);
      tumblers.push({ m: m, wx: rand(0.1, 0.5), wy: rand(0.1, 0.5) });
    }
    addTick(function (t, dt) {
      tumblers.forEach(function (it) {
        it.m.rotation.x += dt * it.wx;
        it.m.rotation.y += dt * it.wy;
      });
    });

    var hues = [
      { base: "#7a4a8f", dark: "#4a2a5f", light: "#b98fd4" },
      { base: "#3a5f7a", dark: "#1f3a4f", light: "#7fb8d4" },
      { base: "#8f6a3a", dark: "#5f421f", light: "#d4b07f" },
    ];
    for (var j = 0; j < 6; j++) {
      var hue = hues[j % hues.length];
      var p = makePlanet({ r: rand(3, 6.5), base: hue.base, dark: hue.dark, light: hue.light, spin: rand(0.02, 0.08) });
      var side = Math.random() < 0.5 ? -1 : 1;
      p.position.set(side * rand(95, 200), rand(-70, 80), rand(-TOTAL_D - 80, -60));
      scene.add(p);
    }
  })();

  /* ======================================================================
     STATIONS — one scene-dressing group per section
     ====================================================================== */
  function stationGroup(i) {
    var g = new THREE.Group();
    g.position.z = -(i * GAP_W + 38);
    scene.add(g);
    return g;
  }

  /* 00 HERO — sun + black hole */
  (function () {
    var g = stationGroup(0);
    var sun = makeSun();
    // pushed further into the top-left corner of the opening frame
    sun.position.set(-68, 50, -40);
    sun.scale.setScalar(0.7);
    g.add(sun);
    // in frame on load — nudged a little to the right and down
    var bh = makeBlackHole();
    bh.position.set(64, 22, -82);
    bh.scale.setScalar(1.05);
    g.add(bh);
  })();

  /* 01 ABOUT — purple nebula + astronaut */
  (function () {
    var g = stationGroup(1);
    var neb = makeNebula(["#a855f7", "#ff5fd2", "#21d4fd"], MOBILE ? 6 : 12, 34);
    neb.position.set(54, 12, -22);
    g.add(neb);
    var astro = makeAstronaut();
    astro.scale.setScalar(2.3);
    astro.position.set(-44, -2, 6);
    g.add(astro);
    addTick(function (t, dt) {
      astro.rotation.x = 0.18 * Math.sin(t * 0.4);
      astro.rotation.z = 0.12 * Math.sin(t * 0.3 + 1);
      astro.rotation.y += dt * 0.06;
      astro.position.y = -2 + Math.sin(t * 0.5) * 1.4;
    });
  })();

  /* 02 EXPERIENCE — ringed planet + 2 moons */
  (function () {
    var g = stationGroup(2);
    var saturn = makePlanet({
      r: 11, base: "#c47a2e", dark: "#7a4314", light: "#ffd9a0",
      ring: "#e8c79a", atmosphere: "#ff7a18", spin: 0.06,
    });
    saturn.position.set(60, 8, -16);
    g.add(saturn);
    addMoon(saturn, { dist: 19, r: 1.6, speed: 0.5, tilt: 0.4 });
    addMoon(saturn, { dist: 25, r: 1.0, speed: -0.32, tilt: 0.2, color: "#b9a8d8" });
    var deco = makePlanet({ r: 4.5, base: "#6a4a9f", dark: "#3f2a66", light: "#b89fe8", spin: 0.1 });
    deco.position.set(-66, -16, -38);
    g.add(deco);
  })();

  /* 03 PUBLICATIONS — ice planet + moon + data crystals */
  (function () {
    var g = stationGroup(3);
    var ice = makePlanet({
      r: 9.5, base: "#3f7fae", dark: "#1d4a70", light: "#bfeaff",
      atmosphere: "#21d4fd", spin: 0.05,
    });
    ice.position.set(-58, 10, -16);
    g.add(ice);
    addMoon(ice, { dist: 15, r: 1.3, speed: 0.45 });
    var crystals = makeCrystals(MOBILE ? 4 : 6);
    crystals.position.set(48, -4, 0);
    g.add(crystals);
  })();

  /* 04 PROJECTS — asteroid belt + ring of 7 project worlds */
  (function () {
    var g = stationGroup(4);
    var hub = new THREE.Group();
    hub.position.z = -26;
    g.add(hub);
    var belt = asteroidBelt(MOBILE ? 70 : 150, 34, 58, 7);
    hub.add(belt);
    var palette = [
      { base: "#c4622e", dark: "#7a3414", light: "#ffb07a", glow: "#ff7a18" },
      { base: "#7a3fae", dark: "#4a1f70", light: "#d4a8ff", glow: "#a855f7" },
      { base: "#2e7fa4", dark: "#14506e", light: "#9fe2ff", glow: "#21d4fd" },
      { base: "#b08f2e", dark: "#6e5614", light: "#ffe79f", glow: "#ffd60a" },
    ];
    for (var k = 0; k < 7; k++) {
      var hue = palette[k % palette.length];
      var p = makePlanet({
        r: 2.6, base: hue.base, dark: hue.dark, light: hue.light, spin: rand(0.1, 0.3),
      });
      var a = (k / 7) * Math.PI * 2;
      p.position.set(Math.cos(a) * 45, Math.sin(a) * 24, rand(-6, 6));
      p.add(makeGlow(hue.glow, 9, 9, 0.5));
      hub.add(p);
    }
    addTick(function (t, dt) { hub.rotation.y += dt * 0.03; belt.rotation.y -= dt * 0.02; });
  })();

  /* 05 SKILLS — miniature solar system */
  (function () {
    var g = stationGroup(5);
    var solar = makeMiniSolar();
    solar.position.set(62, 6, -20);
    g.add(solar);
    var neb = makeNebula(["#21d4fd", "#a855f7"], MOBILE ? 4 : 8, 26);
    neb.position.set(-62, -6, -30);
    g.add(neb);
  })();

  /* 06 EDUCATION — gas giant + moon + artificial satellite */
  (function () {
    var g = stationGroup(6);
    var giant = makePlanet({
      r: 12, base: "#2e6e8f", dark: "#143e57", light: "#8fdcff",
      atmosphere: "#21d4fd", spin: 0.07,
    });
    giant.position.set(-62, 8, -20);
    g.add(giant);
    addMoon(giant, { dist: 19, r: 2.0, speed: 0.4, tilt: 0.5 });
    var satPivot = new THREE.Group();
    satPivot.rotation.x = -0.4;
    var sat = makeSatellite();
    sat.position.x = 26;
    satPivot.add(sat);
    giant.add(satPivot);
    addTick(function (t, dt) {
      satPivot.rotation.y -= dt * 0.55;
      sat.rotation.y += dt * 0.3;
    });
  })();

  /* 07 CERTIFICATIONS — golden star cluster */
  (function () {
    var g = stationGroup(7);
    var cluster = makeStarCluster("#ffd60a", MOBILE ? 26 : 48, 16);
    cluster.position.set(54, 8, -12);
    g.add(cluster);
  })();

  /* 08 AWARDS — pulsar */
  (function () {
    var g = stationGroup(8);
    var pulsar = makePulsar();
    pulsar.position.set(-56, 14, -14);
    g.add(pulsar);
  })();

  /* 09 BEYOND — comets */
  (function () {
    var g = stationGroup(9);
    g.add(makeComets(new THREE.Vector3(48, -2, -20), MOBILE ? 2 : 3));
    g.add(makeComets(new THREE.Vector3(-60, 18, -36), 1));
  })();

  /* 10 CONTACT — wormhole portal */
  (function () {
    var g = stationGroup(10);
    var hole = makeWormhole();
    hole.position.set(0, 0, -58);
    g.add(hole);
  })();

  /* ======================================================================
     SHIPS
     ====================================================================== */
  /* companion ship riding beside the camera */
  var companion = makeShip(1.05);
  companion.group.position.set(15, -9.5, -40);
  companion.group.rotation.y = -0.12;
  camera.add(companion.group);

  /* occasional fly-by ship crossing the backdrop */
  var flyby = makeShip(2.2);
  flyby.group.visible = false;
  scene.add(flyby.group);
  var flybyT = -1, flybyNext = 9, flybyDir = 1, flybyY = 0, flybyZ = 0;

  /* ======================================================================
     MAIN LOOP
     ====================================================================== */
  var smoothD = 0, prevD = 0, vSm = 0;
  var mx = 0, my = 0, tx = 0, ty = 0;
  var curIdx = -1;
  var clock = new THREE.Clock();
  var rafId = null;

  function updatePanels(s) {
    for (var i = 0; i < N; i++) {
      var p = st[i];
      var rel = i - smoothD;
      if (rel > 2.0 || rel < -0.34) {
        if (!p.off) { p.panel.classList.add("off"); p.off = true; }
        continue;
      }
      if (p.off) { p.panel.classList.remove("off"); p.off = false; }

      var o;
      if (rel >= 0.1) o = clamp((0.92 - rel) / 0.8, 0, 1);
      else if (rel >= 0) o = 1;
      else o = clamp(1 + rel / 0.24, 0, 1);

      var z = -rel * GAP_CSS;
      p.panel.style.opacity = o.toFixed(3);
      p.panel.style.transform =
        "translate3d(" + (-mx * 16).toFixed(1) + "px," + (my * 12).toFixed(1) + "px," + z.toFixed(1) + "px)" +
        " rotateX(" + (my * 1.1).toFixed(2) + "deg) rotateY(" + (-mx * 1.4).toFixed(2) + "deg)";
      p.panel.classList.toggle("live", Math.abs(rel) < 0.5);
      if (!p.arrived && rel < 0.75 && rel > -0.5) {
        p.arrived = true;
        p.panel.classList.add("arrived");
      }
      var srel = clamp(s - p.start, 0, p.dwell);
      var innerY = p.baseTop - clamp(srel - p.holdIn, 0, p.overflow);
      p.inner.style.transform = "translate3d(0," + innerY.toFixed(1) + "px,0)";
    }
  }

  function updateHUD() {
    var idx = clamp(Math.round(smoothD), 0, N - 1);
    if (idx === curIdx) return;
    curIdx = idx;
    railBtns.forEach(function (b, i) { b.classList.toggle("active", i === idx); });
    Object.keys(navLinks).forEach(function (k) {
      navLinks[k].classList.toggle("active", k === IDS[idx]);
    });
  }

  function frame() {
    rafId = requestAnimationFrame(frame);
    var dt = Math.min(clock.getDelta(), 0.05);
    var t = clock.elapsedTime;

    var s = clamp(window.pageYOffset || 0, 0, totalScroll);
    var dRaw = locate(s);
    smoothD += (dRaw - smoothD) * Math.min(1, dt * 9);
    if (Math.abs(dRaw - smoothD) < 0.0005) smoothD = dRaw;
    var v = (smoothD - prevD) / Math.max(dt, 1e-4);
    prevD = smoothD;
    vSm += (v - vSm) * Math.min(1, dt * 6);

    mx += (tx - mx) * Math.min(1, dt * 5);
    my += (ty - my) * Math.min(1, dt * 5);

    updatePanels(s);

    /* camera */
    camera.position.z = -smoothD * GAP_W + Math.sin(t * 0.4) * 0.4;
    camera.position.x = mx * 5;
    camera.position.y = -my * 3 + Math.sin(t * 0.55) * 0.5;
    camera.rotation.z += (clamp(-vSm * 0.05, -0.1, 0.1) - camera.rotation.z) * Math.min(1, dt * 4);
    var fovT = 62 + Math.min(20, Math.abs(vSm) * 15);
    if (Math.abs(fovT - camera.fov) > 0.05) {
      camera.fov = fovT;
      camera.updateProjectionMatrix();
    }

    /* companion ship: bank + thrust with warp speed */
    var thrust = clamp(Math.abs(vSm) / 2, 0, 1);
    companion.group.rotation.z += (clamp(-vSm * 0.35, -0.6, 0.6) - companion.group.rotation.z) * Math.min(1, dt * 4);
    companion.group.position.y = -9.5 + Math.sin(t * 1.1) * 0.7;
    companion.group.position.x = 15 + Math.sin(t * 0.7) * 0.5 + mx * 1.5;
    var flick = Math.random() * 0.25;
    companion.flame.scale.set(1, 0.8 + thrust * 2.4 + flick, 1);
    companion.flame.material.opacity = 0.5 + thrust * 0.45;
    companion.light.intensity = 0.8 + thrust * 1.6 + flick;

    /* fly-by ship */
    flybyNext -= dt;
    if (flybyT < 0 && flybyNext <= 0) {
      flybyT = 0;
      flybyDir = Math.random() < 0.5 ? 1 : -1;
      flybyY = rand(-70, 80);
      flybyZ = camera.position.z - rand(180, 320);
      flyby.group.visible = true;
    }
    if (flybyT >= 0) {
      flybyT += dt / 9;
      var fx = lerp(-300 * flybyDir, 300 * flybyDir, flybyT);
      flyby.group.position.set(fx, flybyY + Math.sin(flybyT * Math.PI * 2) * 14, flybyZ);
      // nose faces -Z; rotate so it points along the +/-X travel direction
      flyby.group.rotation.y = flybyDir > 0 ? -Math.PI / 2 : Math.PI / 2;
      flyby.group.rotation.z = Math.sin(flybyT * Math.PI) * 0.25 * flybyDir;
      flyby.flame.scale.set(1, 2.4 + Math.random() * 0.4, 1);
      if (flybyT >= 1) {
        flybyT = -1;
        flybyNext = rand(14, 28);
        flyby.group.visible = false;
      }
    }

    streaks.update(vSm);
    for (var i = 0; i < ticks.length; i++) ticks[i](t, dt);
    updateHUD();
    renderer.render(scene, camera);
  }

  /* ======================================================================
     EVENTS
     ====================================================================== */
  window.addEventListener("mousemove", function (e) {
    tx = (e.clientX / window.innerWidth) * 2 - 1;
    ty = (e.clientY / window.innerHeight) * 2 - 1;
  });
  window.addEventListener("mouseout", function (e) {
    if (!e.relatedTarget) { tx = 0; ty = 0; }
  });

  function relayout() {
    // capture the structural place (station + progress within its dwell or
    // travel segment) so the visitor's exact reading position survives
    var s = clamp(window.pageYOffset || 0, 0, totalScroll);
    var i = N - 1, srel = st[N - 1].dwell, f = -1;
    for (var k = 0; k < N; k++) {
      var de = st[k].start + st[k].dwell;
      if (s <= de) { i = k; srel = s - st[k].start; f = -1; break; }
      if (k < N - 1 && s <= de + TRAVEL) { i = k; f = (s - de) / TRAVEL; break; }
    }
    var flying = pendingWarp;           // re-aim any warp in flight: the old
    layout();                           // pixel target is stale after layout
    if (flying >= 0) { warpTo(flying); return; }
    var target = f >= 0
      ? st[i].start + st[i].dwell + f * TRAVEL
      : st[i].start + clamp(srel, 0, st[i].dwell);
    window.scrollTo(0, target);
  }
  window.addEventListener("resize", function () {
    MOBILE = window.innerWidth < 760;
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    relayout();
  });

  /* content height can change as fonts/images settle */
  var roTimer = null;
  var lastHeights = st.map(function (s) { return s.inner.scrollHeight; });
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () {
      clearTimeout(roTimer);
      roTimer = setTimeout(function () {
        var changed = st.some(function (s, i) {
          var h = s.inner.scrollHeight;
          // ignore line-wrap jitter from text animations — only real growth
          if (Math.abs(h - lastHeights[i]) > 80) { lastHeights[i] = h; return true; }
          return false;
        });
        if (!changed) return;
        if (anim) { roDirty = true; return; }  // don't restart a flying warp
        relayout();
      }, 180);
    });
    st.forEach(function (s) { ro.observe(s.inner); });
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { relayout(); });
  }
  window.addEventListener("load", function () { setTimeout(relayout, 250); });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    } else if (!rafId) {
      clock.getDelta();
      rafId = requestAnimationFrame(frame);
    }
  });

  /* ======================================================================
     COURSEWORK ROCKET — a real 3D rocket replaces the 2D SVG in that box.
     Renders into its own tiny canvas, driven from the main loop (no extra RAF),
     and only when the Education panel is actually on screen.
     ====================================================================== */
  (function courseworkRocket() {
    // NOTE: main.js renders .rocket-wrap on DOMContentLoaded, which fires AFTER
    // this script runs — so acquire the element lazily from the render loop.
    var wrap = null, svg = null;
    var mr, msc, mcam, mship, mounted = false, failed = false, lastW = 0, lastH = 0;

    function acquire() {
      wrap = document.querySelector(".rocket-wrap");
      if (!wrap) return false;
      svg = wrap.querySelector(".rocket-svg");
      if (svg) svg.style.display = "none";   // hide the flat SVG + its CSS flames
      Array.prototype.forEach.call(wrap.querySelectorAll(".rocket-flame"),
        function (f) { f.style.display = "none"; });
      return true;
    }

    function mount() {
      try {
        mr = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch (e) { failed = true; if (svg) svg.style.display = ""; return false; }
      mr.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      mr.outputEncoding = THREE.sRGBEncoding;
      mr.domElement.className = "cw-rocket-canvas";
      wrap.appendChild(mr.domElement);
      msc = new THREE.Scene();
      mcam = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      mcam.position.set(0, 0, 17);
      msc.add(new THREE.HemisphereLight(0x9a86ff, 0x0a0418, 1.05));
      var dl = new THREE.DirectionalLight(0xffffff, 1.15); dl.position.set(5, 7, 9); msc.add(dl);
      var dl2 = new THREE.DirectionalLight(0x21d4fd, 0.55); dl2.position.set(-7, -3, 5); msc.add(dl2);
      mship = makeShip(1.35);
      // stand perfectly vertical: nose straight up, no roll/yaw tilt
      mship.group.rotation.set(Math.PI / 2, 0, 0);
      msc.add(mship.group);
      mounted = true;
      return true;
    }

    addTick(function (t, dt) {
      if (failed) return;
      if (!wrap && !acquire()) return;                    // wait for main.js render
      if (wrap.offsetParent === null) return;             // box hidden → skip
      if (!mounted && !mount()) return;
      var w = wrap.clientWidth, h = wrap.clientHeight;
      if (w < 2 || h < 2) return;
      if (w !== lastW || h !== lastH) {
        lastW = w; lastH = h;
        mr.setSize(w, h);
        mcam.aspect = w / h; mcam.updateProjectionMatrix();
      }
      // stationary & upright: only the flame animates
      var flick = 0.8 + Math.random() * 0.5;
      mship.flame.scale.set(1, flick * 1.7, 1);
      mship.flame.material.opacity = 0.72 + Math.random() * 0.2;
      mship.light.intensity = 1.5 + flick;
      mr.render(msc, mcam);
    });
  })();

  /* ======================================================================
     LIFT-OFF
     ====================================================================== */
  layout();
  var hashIdx = IDS.indexOf((location.hash || "").slice(1));
  if (hashIdx > 0) {
    window.scrollTo(0, st[hashIdx].start + Math.min(st[hashIdx].holdIn, st[hashIdx].dwell * 0.3));
  }
  smoothD = prevD = locate(clamp(window.pageYOffset || 0, 0, totalScroll));
  updatePanels(window.pageYOffset || 0);
  rafId = requestAnimationFrame(frame);
})();
