/* =============================================================================
   SKILLS SOLAR SYSTEM
   Four planets (one per discipline), each with skill "satellites" orbiting on
   two rings. Orbit wrappers spin; satellite chips counter-spin to stay upright.
   ============================================================================= */
(function () {
  "use strict";

  function buildSolarSystem() {
    const root = document.getElementById("solar-system");
    if (!root || !window.CONFIG) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const RING = [108, 158]; // inner / outer radius in px
    const BASE_DURATION = [26, 34]; // seconds for inner / outer ring

    CONFIG.skillSystems.forEach((sys) => {
      const sysEl = document.createElement("div");
      sysEl.className = "planet-system ps-" + sys.color + " reveal";

      // label
      const label = document.createElement("span");
      label.className = "planet-label";
      label.textContent = sys.planet;
      sysEl.appendChild(label);

      // decorative dashed rings
      RING.forEach((r) => {
        const ring = document.createElement("div");
        ring.className = "orbit";
        ring.style.width = ring.style.height = r * 2 + "px";
        sysEl.appendChild(ring);
      });

      // planet core
      const core = document.createElement("div");
      core.className = "planet-core";
      sysEl.appendChild(core);

      // split satellites between the two rings
      const inner = [], outer = [];
      sys.satellites.forEach((s, i) => (i % 2 === 0 ? inner : outer).push(s));

      [inner, outer].forEach((group, ringIdx) => {
        const radius = RING[ringIdx];
        const duration = BASE_DURATION[ringIdx];
        const dir = ringIdx === 0 ? 1 : -1; // counter-rotate the two rings
        group.forEach((skill, k) => {
          const phase = (k / group.length) * duration;

          const orbit = document.createElement("div");
          orbit.className = "sat-orbit";
          orbit.style.width = orbit.style.height = radius * 2 + "px";
          orbit.style.animation =
            `orbitSpin ${duration}s linear infinite`;
          orbit.style.animationDelay = `-${phase}s`;
          orbit.style.animationDirection = dir === 1 ? "normal" : "reverse";

          const sat = document.createElement("span");
          sat.className = "satellite";
          sat.textContent = skill;
          sat.style.animation =
            `counterSpin ${duration}s linear infinite`;
          sat.style.animationDelay = `-${phase}s`;
          sat.style.animationDirection = dir === 1 ? "normal" : "reverse";

          orbit.appendChild(sat);
          sysEl.appendChild(orbit);
        });
      });

      // pause orbits on hover for readability
      sysEl.addEventListener("mouseenter", () => togglePause(sysEl, true));
      sysEl.addEventListener("mouseleave", () => togglePause(sysEl, false));

      root.appendChild(sysEl);
    });

    if (reduced) {
      root.querySelectorAll(".sat-orbit, .satellite, .planet-core")
        .forEach((el) => (el.style.animationPlayState = "paused"));
    }
  }

  function togglePause(sysEl, paused) {
    const state = paused ? "paused" : "running";
    sysEl.querySelectorAll(".sat-orbit, .satellite")
      .forEach((el) => (el.style.animationPlayState = state));
  }

  // expose for main.js to call after DOM ready
  window.buildSolarSystem = buildSolarSystem;
})();
