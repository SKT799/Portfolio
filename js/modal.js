/* =============================================================================
   MODAL / LIGHTBOX  +  link router
   - CV (PDF) and videos (YouTube / Vimeo / mp4) open in an in-page modal.
   - External sites (GitHub, LinkedIn, Credly, IEEE, Scholar, WhatsApp, …) can't
     be iframed (X-Frame-Options), so they open in a centered pop-up window —
     the main tab stays on the site.
   - Downloads, mailto:, tel:, and in-page #anchors keep their default behavior.
   ============================================================================= */
(function () {
  "use strict";

  function ytId(u) { if (!u) return ""; if (/^[\w-]{11}$/.test(u)) return u; const m = u.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/); return m ? m[1] : ""; }
  function vmId(u) { if (!u) return ""; if (/^\d+$/.test(u)) return u; const m = u.match(/vimeo\.com\/(\d+)/); return m ? m[1] : ""; }

  let overlay, box, body, titleEl, extLink, lastFocus, videoOpen = false;

  function build() {
    overlay = document.createElement("div");
    overlay.id = "modal";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML =
      '<div class="modal-backdrop"></div>' +
      '<div class="modal-box" role="dialog" aria-modal="true">' +
        '<div class="modal-bar">' +
          '<span class="modal-title"></span>' +
          '<a class="modal-ext" data-no-modal target="_blank" rel="noopener" title="Open in new tab" aria-label="Open in new tab">' +
            '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>' +
          "</a>" +
          '<button class="modal-close" aria-label="Close">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
          "</button>" +
        "</div>" +
        '<div class="modal-body"></div>' +
      "</div>";
    document.body.appendChild(overlay);
    box = overlay.querySelector(".modal-box");
    body = overlay.querySelector(".modal-body");
    titleEl = overlay.querySelector(".modal-title");
    extLink = overlay.querySelector(".modal-ext");
    overlay.querySelector(".modal-backdrop").addEventListener("click", close);
    overlay.querySelector(".modal-close").addEventListener("click", close);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && overlay.classList.contains("open")) close(); });
  }

  function open(type, src, opts) {
    opts = opts || {};
    if (!overlay) build();
    body.innerHTML = "";
    box.classList.remove("modal-pdf", "modal-video");
    titleEl.textContent = opts.title || "";
    let ext = opts.ext || src;
    videoOpen = false;

    if (type === "youtube") {
      const id = ytId(src); ext = "https://youtu.be/" + id;
      box.classList.add("modal-video"); videoOpen = true;
      const f = document.createElement("iframe");
      f.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
      f.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture"; f.allowFullscreen = true;
      body.appendChild(f);
    } else if (type === "vimeo") {
      const id = vmId(src); ext = "https://vimeo.com/" + id;
      box.classList.add("modal-video"); videoOpen = true;
      const f = document.createElement("iframe");
      f.src = `https://player.vimeo.com/video/${id}?autoplay=1`;
      f.allow = "autoplay; fullscreen; picture-in-picture"; f.allowFullscreen = true;
      body.appendChild(f);
    } else if (type === "video") {
      box.classList.add("modal-video"); videoOpen = true;
      const v = document.createElement("video");
      v.src = src; v.controls = true; v.autoplay = true; v.playsInline = true;
      v.setAttribute("playsinline", "");
      body.appendChild(v);
    } else if (type === "pdf") {
      box.classList.add("modal-pdf");
      const f = document.createElement("iframe");
      f.src = src + (src.indexOf("#") >= 0 ? "" : "#view=FitH");
      f.title = opts.title || "PDF";
      body.appendChild(f);
    } else {
      const f = document.createElement("iframe"); f.src = src; body.appendChild(f);
    }

    extLink.href = ext;
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    if (videoOpen && window.__duckAudio) window.__duckAudio(true); // hush ambient under a video
    lastFocus = document.activeElement;
    overlay.querySelector(".modal-close").focus();
  }

  function close() {
    if (!overlay || !overlay.classList.contains("open")) return;
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (videoOpen && window.__duckAudio) window.__duckAudio(false);
    videoOpen = false;
    setTimeout(() => { if (body) body.innerHTML = ""; }, 320); // stop media after the fade
    if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {}
  }

  function popupWindow(url) {
    const aw = screen.availWidth || 1280, ah = screen.availHeight || 800;
    const w = Math.min(1180, Math.round(aw * 0.72));
    const h = Math.min(820, Math.round(ah * 0.82));
    const left = Math.round((aw - w) / 2), top = Math.round((ah - h) / 2);
    const win = window.open(url, "_blank", `popup=yes,noopener,width=${w},height=${h},left=${left},top=${top}`);
    if (win) { try { win.opener = null; win.focus(); } catch (e) {} }
    else window.open(url, "_blank"); // popup blocked -> new tab fallback
  }

  function isExternal(absHref) {
    try { return new URL(absHref, location.href).origin !== location.origin; }
    catch (e) { return false; }
  }

  function onClick(e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]");
    if (!a) return;
    const raw = a.getAttribute("href");
    if (!raw || raw === "#" || raw.charAt(0) === "#") return;       // in-page anchors
    if (a.hasAttribute("download")) return;                          // let it download
    if (/^(mailto:|tel:)/i.test(raw)) return;                        // native handlers
    if (a.dataset.noModal !== undefined) return;                     // opt-out hook

    const abs = a.href, title = a.dataset.title;
    if (ytId(raw)) { e.preventDefault(); open("youtube", raw, { title: title || "Video" }); return; }
    if (vmId(raw)) { e.preventDefault(); open("vimeo", raw, { title: title || "Video" }); return; }
    if (/\.(mp4|webm|ogg)(\?|#|$)/i.test(raw)) { e.preventDefault(); open("video", abs, { title: title || "Video" }); return; }
    if (/\.pdf(\?|#|$)/i.test(raw)) { e.preventDefault(); open("pdf", abs, { title: title || "Curriculum Vitae" }); return; }
    if (/^https?:\/\//i.test(abs) && isExternal(abs)) { e.preventDefault(); popupWindow(abs); return; }
  }

  function init() {
    build();
    document.addEventListener("click", onClick);
    window.openModal = open;          // e.g. window.openModal('youtube', id)
    window.openLinkPopup = popupWindow;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
