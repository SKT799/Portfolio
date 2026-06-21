/* =============================================================================
   MAIN  —  renders content from config.js + all interaction logic
   ============================================================================= */
(function () {
  "use strict";

  const C = window.CONFIG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };

  /* ---------------------------------------------------------------- ICONS */
  const ICONS = {
    github:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17 4.7 18 5 18 5c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6a11.5 11.5 0 0 0 7.9-10.9C23.5 5.7 18.3.5 12 .5z"/></svg>',
    linkedin:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14zM8.34 17.34V10.5H6.06v6.84h2.28zM7.2 9.56a1.32 1.32 0 1 0 0-2.64 1.32 1.32 0 0 0 0 2.64zM18 17.34v-3.75c0-2-1.07-2.93-2.5-2.93-1.15 0-1.67.63-1.96 1.08v-.92h-2.28c.03.64 0 6.84 0 6.84h2.28v-3.82c0-.2.01-.41.07-.56.17-.41.54-.83 1.18-.83.83 0 1.16.63 1.16 1.56v3.65H18z"/></svg>',
    huggingface:
      '<svg viewBox="0 0 95 88" fill="none"><path fill="#FFD21E" d="M47.21 76.5a34.75 34.75 0 1 0 0-69.5 34.75 34.75 0 0 0 0 69.5Z" /><path fill="#FF9D0B" d="M81.96 41.75a34.75 34.75 0 1 0-69.5 0 34.75 34.75 0 0 0 69.5 0Zm-73.5 0a38.75 38.75 0 1 1 77.5 0 38.75 38.75 0 0 1-77.5 0Z" /><path fill="#3A3B45" d="M58.5 32.3c1.28.44 1.78 3.06 3.07 2.38a5 5 0 1 0-6.76-2.07c.61 1.15 2.55-.72 3.7-.32ZM34.95 32.3c-1.28.44-1.79 3.06-3.07 2.38a5 5 0 1 1 6.76-2.07c-.61 1.15-2.56-.72-3.7-.32Z" /><path fill="#FF323D" d="M46.96 56.29c9.83 0 13-8.76 13-13.26 0-2.34-1.57-1.6-4.09-.36-2.33 1.15-5.46 2.74-8.9 2.74-7.19 0-13-6.88-13-2.38s3.16 13.26 13 13.26Z" /><path fill="#3A3B45" fill-rule="evenodd" d="M39.43 54a8.7 8.7 0 0 1 5.3-4.49c.4-.12.81.57 1.24 1.28.4.68.82 1.37 1.24 1.37.45 0 .9-.68 1.33-1.35.45-.7.89-1.38 1.32-1.25a8.61 8.61 0 0 1 5 4.17c3.73-2.94 5.1-7.74 5.1-10.7 0-2.34-1.57-1.6-4.09-.36l-.14.07c-2.31 1.15-5.39 2.67-8.77 2.67s-6.45-1.52-8.77-2.67c-2.6-1.29-4.23-2.1-4.23.29 0 3.05 1.46 8.06 5.47 10.97Z" clip-rule="evenodd" /><path fill="#FF9D0B" d="M70.71 37a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM24.21 37a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM17.52 48c-1.62 0-3.06.66-4.07 1.87a5.97 5.97 0 0 0-1.33 3.76 7.1 7.1 0 0 0-1.94-.3c-1.55 0-2.95.59-3.94 1.66a5.8 5.8 0 0 0-.8 7 5.3 5.3 0 0 0-1.79 2.82c-.24.9-.48 2.8.8 4.74a5.22 5.22 0 0 0-.37 5.02c1.02 2.32 3.57 4.14 8.52 6.1 3.07 1.22 5.89 2 5.91 2.01a44.33 44.33 0 0 0 10.93 1.6c5.86 0 10.05-1.8 12.46-5.34 3.88-5.69 3.33-10.9-1.7-15.92-2.77-2.78-4.62-6.87-5-7.77-.78-2.66-2.84-5.62-6.25-5.62a5.7 5.7 0 0 0-4.6 2.46c-1-1.26-1.98-2.25-2.86-2.82A7.4 7.4 0 0 0 17.52 48Zm0 4c.51 0 1.14.22 1.82.65 2.14 1.36 6.25 8.43 7.76 11.18.5.92 1.37 1.31 2.14 1.31 1.55 0 2.75-1.53.15-3.48-3.92-2.93-2.55-7.72-.68-8.01.08-.02.17-.02.24-.02 1.7 0 2.45 2.93 2.45 2.93s2.2 5.52 5.98 9.3c3.77 3.77 3.97 6.8 1.22 10.83-1.88 2.75-5.47 3.58-9.16 3.58-3.81 0-7.73-.9-9.92-1.46-.11-.03-13.45-3.8-11.76-7 .28-.54.75-.76 1.34-.76 2.38 0 6.7 3.54 8.57 3.54.41 0 .7-.17.83-.6.79-2.85-12.06-4.05-10.98-8.17.2-.73.71-1.02 1.44-1.02 3.14 0 10.2 5.53 11.68 5.53.11 0 .2-.03.24-.1.74-1.2.33-2.04-4.9-5.2-5.21-3.16-8.88-5.06-6.8-7.33.24-.26.58-.38 1-.38 3.17 0 10.66 6.82 10.66 6.82s2.02 2.1 3.25 2.1c.28 0 .52-.1.68-.38.86-1.46-8.06-8.22-8.56-11.01-.34-1.9.24-2.85 1.31-2.85Z" /><path fill="#FFD21E" d="M38.6 76.69c2.75-4.04 2.55-7.07-1.22-10.84-3.78-3.77-5.98-9.3-5.98-9.3s-.82-3.2-2.69-2.9c-1.87.3-3.24 5.08.68 8.01 3.91 2.93-.78 4.92-2.29 2.17-1.5-2.75-5.62-9.82-7.76-11.18-2.13-1.35-3.63-.6-3.13 2.2.5 2.79 9.43 9.55 8.56 11-.87 1.47-3.93-1.71-3.93-1.71s-9.57-8.71-11.66-6.44c-2.08 2.27 1.59 4.17 6.8 7.33 5.23 3.16 5.64 4 4.9 5.2-.75 1.2-12.28-8.53-13.36-4.4-1.08 4.11 11.77 5.3 10.98 8.15-.8 2.85-9.06-5.38-10.74-2.18-1.7 3.21 11.65 6.98 11.76 7.01 4.3 1.12 15.25 3.49 19.08-2.12Z" /><path fill="#FF9D0B" d="M77.4 48c1.62 0 3.07.66 4.07 1.87a5.97 5.97 0 0 1 1.33 3.76 7.1 7.1 0 0 1 1.95-.3c1.55 0 2.95.59 3.94 1.66a5.8 5.8 0 0 1 .8 7 5.3 5.3 0 0 1 1.78 2.82c.24.9.48 2.8-.8 4.74a5.22 5.22 0 0 1 .37 5.02c-1.02 2.32-3.57 4.14-8.51 6.1-3.08 1.22-5.9 2-5.92 2.01a44.33 44.33 0 0 1-10.93 1.6c-5.86 0-10.05-1.8-12.46-5.34-3.88-5.69-3.33-10.9 1.7-15.92 2.78-2.78 4.63-6.87 5.01-7.77.78-2.66 2.83-5.62 6.24-5.62a5.7 5.7 0 0 1 4.6 2.46c1-1.26 1.98-2.25 2.87-2.82A7.4 7.4 0 0 1 77.4 48Zm0 4c-.51 0-1.13.22-1.82.65-2.13 1.36-6.25 8.43-7.76 11.18a2.43 2.43 0 0 1-2.14 1.31c-1.54 0-2.75-1.53-.14-3.48 3.91-2.93 2.54-7.72.67-8.01a1.54 1.54 0 0 0-.24-.02c-1.7 0-2.45 2.93-2.45 2.93s-2.2 5.52-5.97 9.3c-3.78 3.77-3.98 6.8-1.22 10.83 1.87 2.75 5.47 3.58 9.15 3.58 3.82 0 7.73-.9 9.93-1.46.1-.03 13.45-3.8 11.76-7-.29-.54-.75-.76-1.34-.76-2.38 0-6.71 3.54-8.57 3.54-.42 0-.71-.17-.83-.6-.8-2.85 12.05-4.05 10.97-8.17-.19-.73-.7-1.02-1.44-1.02-3.14 0-10.2 5.53-11.68 5.53-.1 0-.19-.03-.23-.1-.74-1.2-.34-2.04 4.88-5.2 5.23-3.16 8.9-5.06 6.8-7.33-.23-.26-.57-.38-.98-.38-3.18 0-10.67 6.82-10.67 6.82s-2.02 2.1-3.24 2.1a.74.74 0 0 1-.68-.38c-.87-1.46 8.05-8.22 8.55-11.01.34-1.9-.24-2.85-1.31-2.85Z" /><path fill="#FFD21E" d="M56.33 76.69c-2.75-4.04-2.56-7.07 1.22-10.84 3.77-3.77 5.97-9.3 5.97-9.3s.82-3.2 2.7-2.9c1.86.3 3.23 5.08-.68 8.01-3.92 2.93.78 4.92 2.28 2.17 1.51-2.75 5.63-9.82 7.76-11.18 2.13-1.35 3.64-.6 3.13 2.2-.5 2.79-9.42 9.55-8.55 11 .86 1.47 3.92-1.71 3.92-1.71s9.58-8.71 11.66-6.44c2.08 2.27-1.58 4.17-6.8 7.33-5.23 3.16-5.63 4-4.9 5.2.75 1.2 12.28-8.53 13.36-4.4 1.08 4.11-11.76 5.3-10.97 8.15.8 2.85 9.05-5.38 10.74-2.18 1.69 3.21-11.65 6.98-11.76 7.01-4.31 1.12-15.26 3.49-19.08-2.12Z" /></svg>',
    kaggle:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.8 23.9c0 .1-.1.1-.3.1h-3.1c-.2 0-.4-.1-.5-.2l-5.2-6.6-1.4 1.4v5.2c0 .3-.2.5-.5.5H5c-.3 0-.5-.2-.5-.5V.5c0-.3.2-.5.5-.5h2.8c.3 0 .5.2.5.5v14.2l6.3-6.4c.2-.2.3-.2.5-.2h3.2c.1 0 .2 0 .3.1.1.1.1.2 0 .4l-6.5 6.6 6.8 8.2c.1.1.1.2 0 .3z"/></svg>',
    mail:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/></svg>',
    play:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5v14l11-7z"/></svg>',
    code:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 9-3 3 3 3M16 9l3 3-3 3M13 6l-2 12"/></svg>',
    trophy:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M9 18h6M10 18v-3M14 18v-3M8 21h8"/></svg>',
    whatsapp:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 2.1.55 4.07 1.6 5.83L2 22l4.4-1.15a9.9 9.9 0 0 0 5.64 1.76h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 1.8c2.17 0 4.2.85 5.74 2.38a8.07 8.07 0 0 1 2.38 5.73c0 4.47-3.64 8.11-8.12 8.11a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-2.6.68.7-2.54-.2-.31a8.05 8.05 0 0 1-1.24-4.32c0-4.47 3.64-8.11 8.11-8.11zm-2.6 4.2c-.16 0-.42.06-.64.3-.22.24-.85.83-.85 2.02 0 1.2.87 2.35.99 2.51.12.16 1.7 2.6 4.12 3.64.58.25 1.03.4 1.38.51.58.18 1.11.16 1.53.1.47-.07 1.43-.58 1.63-1.15.2-.56.2-1.05.14-1.15-.06-.1-.22-.16-.46-.28-.24-.12-1.43-.71-1.65-.79-.22-.08-.38-.12-.54.12-.16.24-.62.79-.76.95-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.94-1.2-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.02-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.47-.4-.4-.54-.41-.14 0-.3-.01-.46-.01z"/></svg>',
    phone:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L16 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/></svg>',
    verify:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>',
    book:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4a2 2 0 0 1 2-2h7l5 5v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M14 2v5h5M8 13h8M8 17h6"/></svg>',
  };

  // brand logos for certifications (inline, no external requests)
  const GOOGLE_G =
    '<svg viewBox="0 0 48 48"><path fill="#FFC107" d="M43.61 20.08H42V20H24v8h11.3c-1.65 4.66-6.08 8-11.3 8a12 12 0 1 1 7.96-20.96l5.66-5.66A20 20 0 1 0 44 24a20 20 0 0 0-.39-3.92z"/><path fill="#FF3D00" d="M6.31 14.69l6.57 4.82A12 12 0 0 1 24 12a12 12 0 0 1 7.96 3.04l5.66-5.66A20 20 0 0 0 6.31 14.69z"/><path fill="#4CAF50" d="M24 44a20 20 0 0 0 13.41-5.19l-6.19-5.24A12 12 0 0 1 12.72 28l-6.52 5.02A20 20 0 0 0 24 44z"/><path fill="#1976D2" d="M43.61 20.08H42V20H24v8h11.3a12 12 0 0 1-4.09 5.57l6.19 5.24C37 39.2 44 34 44 24a20 20 0 0 0-.39-3.92z"/></svg>';
  function certLogo(brand) {
    if (brand === "google") return GOOGLE_G;
    if (brand === "nvidia") return '<span class="wm">NVIDIA</span>';
    if (brand === "ibm") return '<span class="wm">IBM</span>';
    return '<span class="wm">' + (brand || "") + "</span>";
  }

  const GLYPHS = {
    "planet-ring":
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="4.4"/><ellipse cx="12" cy="12" rx="10" ry="3.6" transform="rotate(-22 12 12)"/></svg>',
    comet:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="15.5" cy="8.5" r="3.4" fill="currentColor" stroke="none"/><path d="M12.9 11.1 4.5 19.5M16.6 12.5l-3 3.8M19.2 11l-2.6 3.4"/></svg>',
    "star-cluster":
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l1 2.2L11.2 8 9 8.8 8 11l-1-2.2L4.8 8 7 7.2z"/><path d="M16.5 10l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z"/><path d="M10 14.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/></svg>',
    orbit:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><ellipse cx="12" cy="12" rx="10" ry="4.6" transform="rotate(-20 12 12)"/><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/><circle cx="20" cy="8.6" r="1.5" fill="currentColor" stroke="none"/></svg>',
    nebula:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 16a4 4 0 0 1-.6-7.9A5 5 0 0 1 17 6.4 4 4 0 0 1 17.5 14"/><circle cx="9.5" cy="11" r="1" fill="currentColor" stroke="none"/><circle cx="14.5" cy="9.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="13" cy="13.5" r=".8" fill="currentColor" stroke="none"/></svg>',
    satellite:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="10" y="10" width="4" height="4" rx="0.6"/><rect x="3" y="10.6" width="5" height="2.8" rx="0.5"/><rect x="16" y="10.6" width="5" height="2.8" rx="0.5"/><path d="M12 10V6.5"/><circle cx="12" cy="5.4" r="1.3"/></svg>',
    chip:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><rect x="7" y="7" width="10" height="10" rx="1.6"/><rect x="10" y="10" width="4" height="4" rx="0.6"/><path d="M9.5 7V4.4M12 7V4.4M14.5 7V4.4M9.5 19.6V17M12 19.6V17M14.5 19.6V17M7 9.5H4.4M7 12H4.4M7 14.5H4.4M19.6 9.5H17M19.6 12H17M19.6 14.5H17"/></svg>',
    teach:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l9-4 9 4-9 4z"/><path d="M7 10v5c0 1 2.2 2.5 5 2.5s5-1.5 5-2.5v-5"/><path d="M21 8v5"/></svg>',
    video:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3z"/></svg>',
    atom:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><ellipse cx="12" cy="12" rx="10" ry="4.2"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)"/></svg>',
  };

  const COLOR_VAR = { orange: "--orange", purple: "--purple", blue: "--cyan", yellow: "--yellow" };

  // rocket that "launches" the coursework out of its engine exhaust
  const ROCKET_SVG =
    '<svg class="rocket-svg" viewBox="0 0 80 120" aria-hidden="true">' +
    '<path d="M40 6 C56 24 56 62 50 80 L30 80 C24 62 24 24 40 6 Z" fill="#e4e7f7" stroke="rgba(255,255,255,0.55)" stroke-width="1.4"/>' +
    '<path d="M40 6 C49 18 52 46 50 80 L40 80 Z" fill="#b7bce0"/>' +
    '<circle cx="40" cy="38" r="8.5" fill="#06030f" stroke="#21d4fd" stroke-width="2.5"/>' +
    '<circle cx="40" cy="38" r="3.4" fill="#21d4fd"/>' +
    '<path d="M30 62 L14 86 L30 78 Z" fill="#ff7a18"/>' +
    '<path d="M50 62 L66 86 L50 78 Z" fill="#ff7a18"/>' +
    '<path d="M33 80 L47 80 L44 90 L36 90 Z" fill="#a855f7"/>' +
    "</svg>";

  /* ---------------------------------------------------- CV / resume links */
  function wireResume() {
    const file = C.resume;
    // Hero "View My CV" — opens the PDF in a new tab
    const hero = $("#hero-cv");
    if (hero) {
      hero.setAttribute("href", file);
      hero.setAttribute("target", "_blank");
      hero.setAttribute("rel", "noopener");
      hero.setAttribute("data-title", "My CV — " + C.name);
      hero.removeAttribute("download");
    }
    // Top-nav "Download CV" — still downloads
    const nav = $("#nav-cv");
    if (nav) {
      nav.setAttribute("href", file);
      nav.setAttribute("download", "Satyam_Tripathi_CV.pdf");
    }
  }

  /* ------------------------------------------------------------- HERO bits */
  function renderHero() {
    $("#hero-tagline").textContent = C.tagline;
    $("#about-loc").textContent = C.location;

    // socials
    const order = ["github", "linkedin", "huggingface", "kaggle", "whatsapp"];
    const socials = $("#hero-socials");
    order.forEach((k) => {
      if (!C.socials[k]) return;
      const a = el("a", null, ICONS[k] || "");
      a.href = C.socials[k];
      a.target = "_blank";
      a.rel = "noopener";
      a.setAttribute("aria-label", k);
      socials.appendChild(a);
    });
    const mail = el("a", null, ICONS.mail);
    mail.href = "mailto:" + C.email;
    mail.setAttribute("aria-label", "email");
    socials.appendChild(mail);

    // stats
    const stats = $("#hero-stats");
    C.stats.forEach((s) => {
      const li = el("li");
      li.appendChild(el("b", null, s.value));
      li.appendChild(el("span", null, s.label));
      stats.appendChild(li);
    });
  }

  /* ------------------------------------------------- role rotator (typing) */
  function roleRotator() {
    const target = $("#role-rotator");
    if (!target) return;
    const roles = C.roles;
    let ri = 0, ci = 0, deleting = false;
    function tick() {
      const word = roles[ri];
      target.textContent = word.slice(0, ci);
      if (!deleting && ci < word.length) { ci++; setTimeout(tick, 55); }
      else if (!deleting && ci === word.length) { deleting = true; setTimeout(tick, 1700); }
      else if (deleting && ci > 0) { ci--; setTimeout(tick, 28); }
      else { deleting = false; ri = (ri + 1) % roles.length; setTimeout(tick, 350); }
    }
    tick();
  }

  /* --------------------------------------------------- About Me CRT video */
  function youtubeId(url) {
    if (!url) return "";
    if (/^[\w-]{11}$/.test(url)) return url;
    const m = url.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
    return m ? m[1] : "";
  }
  function vimeoId(url) {
    if (!url) return "";
    if (/^\d+$/.test(url)) return url;
    const m = url.match(/vimeo\.com\/(\d+)/);
    return m ? m[1] : "";
  }
  function renderAboutVideo() {
    const screen = $("#about-screen");
    const placeholder = $("#about-placeholder");
    const cap = $("#about-caption");
    if (!screen) return; // CRT monitor removed from the hero
    const cfg = C.aboutMe || {};
    if (cfg.caption && cap) cap.textContent = cfg.caption;
    if (!cfg.video) return; // keep placeholder until a link is provided

    let node;
    if (cfg.type === "youtube") {
      const id = youtubeId(cfg.video);
      if (!id) return;
      node = el("iframe");
      node.src = `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&rel=0&modestbranding=1&playsinline=1`;
      node.allow = "autoplay; encrypted-media; picture-in-picture";
      node.setAttribute("allowfullscreen", "");
    } else if (cfg.type === "vimeo") {
      const id = vimeoId(cfg.video);
      if (!id) return;
      node = el("iframe");
      node.src = `https://player.vimeo.com/video/${id}?autoplay=1&muted=1&loop=1&background=1`;
      node.allow = "autoplay; fullscreen; picture-in-picture";
    } else {
      node = el("video");
      node.src = cfg.video;
      node.autoplay = true; node.muted = true; node.loop = true;
      node.playsInline = true; node.setAttribute("playsinline", "");
      if (cfg.poster) node.poster = cfg.poster;
    }
    placeholder.style.display = "none";
    screen.appendChild(node);
  }

  /* ----------------------------------------------------------- EXPERIENCE */
  function renderExperience() {
    const wrap = $("#timeline");
    C.experience.forEach((x, i) => {
      const item = el("div", "tl-item reveal");
      item.appendChild(el("div", "tl-dot"));
      item.appendChild(el("p", "tl-date", x.date));
      const card = el("div", "tl-card glass");
      card.appendChild(el("p", "tl-org", x.org));
      card.appendChild(el("p", "tl-role", x.role));
      if (x.loc) card.appendChild(el("p", "tl-loc", x.loc));
      const ul = el("ul");
      x.points.forEach((p) => ul.appendChild(el("li", null, p)));
      card.appendChild(ul);
      if (x.note) card.appendChild(el("p", "tl-note", x.note));
      item.appendChild(card);
      wrap.appendChild(item);
    });
  }

  /* --------------------------------------------------------- PUBLICATIONS */
  function renderPublications() {
    const grid = $("#pub-grid");
    C.publications.forEach((p, i) => {
      const card = el("article", "pub-card glass reveal d" + ((i % 4) + 1));
      card.appendChild(el("span", "pub-venue", p.venue));
      card.appendChild(el("h3", "pub-title", p.title));
      card.appendChild(el("p", "pub-date", p.date));
      card.appendChild(el("p", "pub-desc", p.desc));
      if (p.link) {
        const a = el("a", "pub-link", "Read Paper " + ICONS.code);
        a.href = p.link; a.target = "_blank"; a.rel = "noopener";
        card.appendChild(a);
      }
      grid.appendChild(card);
    });
  }

  /* -------------------------------------------------------------- PROJECTS */
  function renderProjects() {
    const grid = $("#project-grid");
    C.projects.forEach((p, i) => {
      const card = el("article", `project-card pc-${p.color} reveal d${(i % 4) + 1}`);
      const cvar = `var(${COLOR_VAR[p.color] || "--orange"})`;
      card.innerHTML = `
        <span class="pc-glow"></span>
        <div class="pc-top">
          <span class="pc-glyph" style="color:${cvar}">${GLYPHS[p.glyph] || GLYPHS.orbit}</span>
          <span class="pc-index">0${i + 1}</span>
        </div>
        <h3 class="pc-title">${p.title}</h3>
        <p class="pc-blurb">${p.blurb}</p>
        <div class="pc-tags">${p.tags.map((t) => `<span class="pc-tag">${t}</span>`).join("")}</div>
        <div class="pc-actions">
          ${p.demo ? `<a class="pc-btn pc-demo" href="${p.demo}" target="_blank" rel="noopener" data-no-modal>
            ${ICONS.play}<span>Watch Demo</span>
          </a>` : ""}
          <a class="pc-btn pc-code" href="${p.code}" target="_blank" rel="noopener">
            ${ICONS.code}<span>Code</span>
          </a>
        </div>`;
      attachTilt(card);
      grid.appendChild(card);
    });
  }

  /* 3D tilt + cursor-follow glow on project cards */
  function attachTilt(card) {
    const max = 8;
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.style.transform =
        `translateY(-8px) rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg)`;
      card.style.setProperty("--mx", px * 100 + "%");
      card.style.setProperty("--my", py * 100 + "%");
    });
    card.addEventListener("mouseleave", () => { card.style.transform = ""; });
  }

  /* ------------------------------------------------------------- EDUCATION */
  function renderEducation() {
    const wrap = $("#edu-wrap");
    const e = C.education;
    const left = el("div", "edu-card glass reveal");
    left.innerHTML = `
      ${e.institute ? `<p class="edu-institute">${e.institute}</p>` : ""}
      ${e.instituteNote ? `<p class="edu-inst-note">${e.instituteNote}</p>` : ""}
      <p class="edu-degree">${e.degree}</p>
      <div class="edu-meta">
        <span>${e.place}</span>
        <span>${e.date}</span>
        <span class="edu-gpa">${e.gpa}</span>
      </div>`;
    const right = el("div", "edu-card glass reveal d2");
    const readBtn = e.thesis.link
      ? `<a class="btn btn-primary thesis-read" href="${e.thesis.link}" target="_blank" rel="noopener" data-title="iDPR — Master's Thesis">${ICONS.book}<span>Read Thesis</span></a>`
      : "";
    const demoBtn = e.thesis.demo
      ? `<a class="btn btn-ghost thesis-demo" href="${e.thesis.demo}" target="_blank" rel="noopener" data-title="iDPR — Thesis Demo">${ICONS.play}<span>Watch Thesis Demo</span></a>`
      : `<a class="btn btn-ghost thesis-demo soon-link" href="#" aria-disabled="true">${ICONS.play}<span>Demo — link soon</span></a>`;
    right.innerHTML = `
      <span class="thesis-tag">${e.thesis.area}</span>
      <h3 class="thesis-title">${e.thesis.title}</h3>
      <p class="thesis-desc">${e.thesis.desc}</p>
      <div class="thesis-actions">${readBtn}${demoBtn}</div>`;
    wrap.appendChild(left);
    wrap.appendChild(right);

    // ---- coursework "mission payload": a rocket flies in and the subjects
    //      stream out of its engine exhaust, then float ----
    if (e.coursework && e.coursework.length) {
      const launch = el("div", "cw-launch reveal");
      const chips = e.coursework
        .map((c, i) =>
          `<span class="cw-chip-wrap" style="transition-delay:${260 + i * 70}ms">
             <span class="cw-chip cw-float" style="animation-delay:${(i % 7) * 0.45}s">${c}</span>
           </span>`)
        .join("");
      launch.innerHTML = `
        <p class="cw-label">Coursework</p>
        <div class="rocket-wrap">
          ${ROCKET_SVG}
          <span class="rocket-flame"></span>
          <span class="rocket-flame f2"></span>
          <span class="rocket-glow"></span>
        </div>
        <div class="exhaust-plume"></div>
        <div class="cw-cloud">${chips}</div>`;
      wrap.appendChild(launch);
    }
  }

  /* ---------------------------------------------------------------- AWARDS */
  function renderAwards() {
    const grid = $("#award-grid");
    C.awards.forEach((a, i) => {
      const card = el("div", "award-card glass reveal d" + ((i % 4) + 1));
      card.innerHTML = `
        <span class="award-medal">${ICONS.trophy}</span>
        <div>
          <p class="award-title">${a.title}</p>
          <p class="award-detail">${a.detail}</p>
        </div>
        <span class="award-year">${a.year}</span>`;
      grid.appendChild(card);
    });
  }

  /* ----------------------------------------------------- CERTIFICATIONS */
  function renderCertifications() {
    const grid = $("#cert-grid");
    if (!grid || !C.certifications) return;
    C.certifications.forEach((c, i) => {
      const card = el("a", "cert-card glass reveal d" + ((i % 4) + 1));
      card.href = c.link; card.target = "_blank"; card.rel = "noopener";
      card.innerHTML = `
        <span class="cert-logo ${c.brand}">${certLogo(c.brand)}</span>
        <div class="cert-body">
          <p class="cert-name">${c.name}</p>
          <p class="cert-issuer">${c.issuer}<span class="cert-verify">Verify ${ICONS.verify}</span></p>
        </div>`;
      grid.appendChild(card);
    });
  }

  /* --------------------------------------------- EXTRACURRICULARS / HOBBIES */
  function renderHobbies() {
    const grid = $("#hobby-grid");
    if (grid && C.hobbies) {
      const colors = ["orange", "purple", "blue", "yellow"];
      C.hobbies.forEach((h, i) => {
        const cvar = `var(${COLOR_VAR[colors[i % colors.length]]})`;
        const card = el("div", "hobby-card glass reveal d" + ((i % 4) + 1));
        card.innerHTML = `
          <span class="hobby-glyph" style="color:${cvar}">${GLYPHS[h.glyph] || GLYPHS.atom}</span>
          <h3 class="hobby-title">${h.title}</h3>
          <p class="hobby-org">${h.org}</p>
          <p class="hobby-desc">${h.desc}</p>
          ${h.link ? `<a class="hobby-link" href="${h.link}" target="_blank" rel="noopener" data-title="${h.linkText || h.title}">${ICONS.play}<span>${h.linkText || "Watch"}</span></a>` : ""}`;
        grid.appendChild(card);
      });
    }
    const strip = $("#personal-strip");
    if (strip) {
      const items = [];
      if (C.languages) items.push(`<div class="pstrip-item"><span>Languages</span><strong>${C.languages.join("  ·  ")}</strong></div>`);
      if (C.dob) items.push(`<div class="pstrip-item"><span>Born</span><strong>${C.dob}</strong></div>`);
      if (C.location) items.push(`<div class="pstrip-item"><span>Based in</span><strong>${C.location}</strong></div>`);
      strip.innerHTML = items.join("");
    }
  }

  /* --------------------------------------------------------------- CONTACT */
  function renderContact() {
    const actions = $("#contact-actions");
    const primary = el("a", "btn btn-primary", ICONS.mail + "<span>Email Me</span>");
    primary.href = "mailto:" + C.email;
    actions.appendChild(primary);
    if (C.whatsapp) {
      const wa = el("a", "btn btn-ghost", ICONS.whatsapp + "<span>WhatsApp</span>");
      wa.href = C.whatsapp; wa.target = "_blank"; wa.rel = "noopener";
      actions.appendChild(wa);
    }
    const cv = el("a", "btn btn-ghost", '<span>Download CV</span>');
    cv.href = C.resume; cv.setAttribute("download", "Satyam_Tripathi_CV.pdf");
    actions.appendChild(cv);

    // both emails (primary + secondary)
    const socials = $("#contact-socials");
    const emails = el("p", "contact-emails",
      `<a href="mailto:${C.email}">${C.email}</a>` +
      (C.emailAlt ? ` &nbsp;·&nbsp; <a href="mailto:${C.emailAlt}">${C.emailAlt}</a>` : ""));
    if (socials) socials.before(emails);

    const order = ["github", "linkedin", "huggingface", "kaggle", "whatsapp"];
    order.forEach((k) => {
      if (!C.socials[k]) return;
      const a = el("a", null, ICONS[k]);
      a.href = C.socials[k]; a.target = "_blank"; a.rel = "noopener";
      a.setAttribute("aria-label", k);
      socials.appendChild(a);
    });
    const mailIco = el("a", null, ICONS.mail);
    mailIco.href = "mailto:" + C.email;
    mailIco.setAttribute("aria-label", "email");
    socials.appendChild(mailIco);

    // footer is removed entirely in 3D mode — guard against the missing node
    const footerLine = $("#footer-line");
    if (footerLine) {
      footerLine.innerHTML =
        `${C.name} · ${C.location} · <a href="mailto:${C.email}" style="color:var(--cyan)">${C.email}</a>`;
    }
  }

  /* ------------------------------------------------------- NAV + scrolling */
  function wireNav() {
    const nav = $("#nav");
    const burger = $("#nav-burger");
    const links = $("#nav-links");
    const bar = $(".scroll-progress i");

    burger.addEventListener("click", () => {
      burger.classList.toggle("open");
      links.classList.toggle("open");
    });
    links.addEventListener("click", (e) => {
      if (e.target.tagName === "A") { burger.classList.remove("open"); links.classList.remove("open"); }
    });

    const onScroll = () => {
      const y = window.scrollY || window.pageYOffset;
      nav.classList.toggle("scrolled", y > 40);
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // active link highlight (in 3D mode the warp engine drives this instead)
    if (document.documentElement.classList.contains("mode-3d")) return;
    const navAnchors = $$(".nav-links a");
    const map = {};
    navAnchors.forEach((a) => (map[a.getAttribute("href").slice(1)] = a));
    const secObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting && map[en.target.id]) {
            navAnchors.forEach((a) => a.classList.remove("active"));
            map[en.target.id].classList.add("active");
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ["about", "experience", "publications", "projects", "skills", "certifications", "contact"].forEach((id) => {
      const s = document.getElementById(id);
      if (s) secObs.observe(s);
    });
  }

  /* --------------------------------------------------- reveal on scroll */
  function wireReveal() {
    const obs = new IntersectionObserver(
      (entries, o) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add("in"); o.unobserve(en.target); }
        });
      },
      { threshold: 0.12 }
    );
    $$(".reveal").forEach((r) => obs.observe(r));
  }

  /* ----------------------------------------- light hero parallax on scroll */
  function wireParallax() {
    // in 3D mode the warp engine owns all transforms — skip the 2D parallax
    if (document.documentElement.classList.contains("mode-3d")) return;
    const right = $(".hero-right");
    const left = $(".hero-left");
    let raf = null;
    const apply = () => {
      const y = window.scrollY || 0;
      if (y < window.innerHeight) {
        if (right) right.style.transform = `translateY(${y * 0.12}px)`;
        if (left) left.style.transform = `translateY(${y * 0.05}px)`;
      }
      raf = null;
    };
    window.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(apply); }, { passive: true });
  }

  /* ------------------------------------------------------------ preloader */
  function hidePreloader() {
    const pre = $("#preloader");
    if (!pre) return;
    const done = () => setTimeout(() => pre.classList.add("done"), 600);
    if (document.readyState === "complete") done();
    else window.addEventListener("load", done);
  }

  /* ------------------------------------------------------------------ init */
  function init() {
    if (!C) return;
    wireResume();
    renderHero();
    roleRotator();
    renderAboutVideo();
    renderExperience();
    renderPublications();
    renderProjects();
    if (window.buildSolarSystem) window.buildSolarSystem();
    renderEducation();
    renderCertifications();
    renderAwards();
    renderHobbies();
    renderContact();
    wireNav();
    wireReveal();
    wireParallax();
    hidePreloader();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
