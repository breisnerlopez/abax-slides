/* =========================================================
   Deck navigator — vanilla JS
   - Modo "scroll": todos los slides apilados (default)
   - Modo "present": un slide a la vez, escalado a viewport, con teclado
   - Botones prev/next y contador
   - Estado persistente en localStorage por archivo
   ========================================================= */

(function () {
  const KEY = "deck:" + location.pathname;

  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }

  ready(function init() {
    const slides = Array.from(document.querySelectorAll(".slide"));
    if (!slides.length) return;

    // Etiquetar slides con índice y aria-label si no lo tienen
    slides.forEach((s, i) => {
      s.dataset.index = i;
      if (!s.hasAttribute("data-screen-label")) {
        const t = s.querySelector(".cover__title, .title, .section-title__text");
        s.setAttribute(
          "data-screen-label",
          String(i + 1).padStart(2, "0") + (t ? " " + t.textContent.trim().slice(0, 40) : "")
        );
      }
    });

    // Crear nav bar
    const nav = document.createElement("nav");
    nav.className = "deck-nav";
    nav.innerHTML = `
      <button data-action="prev" aria-label="Slide anterior" title="Slide anterior (←)">‹</button>
      <span class="deck-nav__count"><span data-role="cur">1</span> / <span data-role="total">${slides.length}</span></span>
      <button data-action="next" aria-label="Siguiente slide" title="Siguiente slide (→)">›</button>
      <span class="deck-nav__sep"></span>
      <button class="deck-nav__mode" data-action="mode" title="Cambiar vista (P)">Presentar</button>
      <span class="deck-nav__sep"></span>
      <button class="deck-nav__mode" data-action="print" title="Imprimir / PDF (Ctrl+P)">PDF</button>
    `;
    document.body.appendChild(nav);

    const cur = nav.querySelector('[data-role="cur"]');
    const total = nav.querySelector('[data-role="total"]');
    total.textContent = slides.length;

    const persisted = JSON.parse(localStorage.getItem(KEY) || "{}");
    let mode = persisted.mode || "scroll";
    let idx = Math.min(Math.max(0, persisted.idx || 0), slides.length - 1);

    function save() {
      localStorage.setItem(KEY, JSON.stringify({ mode, idx }));
    }

    function applyScale() {
      slides.forEach((s) => (s.style.transform = ""));
      if (mode !== "present") return;
      const active = slides[idx];
      const sw = active.offsetWidth || 1280;
      const sh = active.offsetHeight || 720;
      const vw = window.innerWidth;
      const vh = window.innerHeight - 80; // reservar espacio para nav
      const scale = Math.min(vw / sw, vh / sh);
      active.style.transform = `translate(-50%, -50%) scale(${scale})`;
      active.style.left = "50%";
      active.style.top = "50%";
      active.style.margin = "0";
    }

    function render() {
      document.body.classList.toggle("deck-mode-present", mode === "present");
      slides.forEach((s, i) => s.classList.toggle("is-active", i === idx));
      cur.textContent = idx + 1;
      const modeBtn = nav.querySelector('[data-action="mode"]');
      modeBtn.textContent = mode === "present" ? "Vista total" : "Presentar";
      if (mode === "present") applyScale();
      else {
        const t = slides[idx];
        if (t && t.scrollIntoView && document.body.contains(t)) {
          // suave, sin disparar bugs
          window.requestAnimationFrame(() => {
            const r = t.getBoundingClientRect();
            const top = window.scrollY + r.top - 24;
            window.scrollTo({ top, behavior: "auto" });
          });
        }
      }
      save();
    }

    function go(delta) {
      idx = Math.min(Math.max(0, idx + delta), slides.length - 1);
      render();
    }

    function toggleMode() {
      mode = mode === "present" ? "scroll" : "present";
      render();
    }

    nav.addEventListener("click", (e) => {
      const a = e.target.closest("[data-action]");
      if (!a) return;
      const action = a.dataset.action;
      if (action === "prev") go(-1);
      else if (action === "next") go(1);
      else if (action === "mode") toggleMode();
      else if (action === "print") window.print();
    });

    document.addEventListener("keydown", (e) => {
      if (e.target.matches("input, textarea, [contenteditable]")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") { go(1); e.preventDefault(); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { go(-1); e.preventDefault(); }
      else if (e.key === "Home") { idx = 0; render(); }
      else if (e.key === "End")  { idx = slides.length - 1; render(); }
      else if (e.key === "p" || e.key === "P") toggleMode();
      else if (e.key === "Escape" && mode === "present") toggleMode();
    });

    window.addEventListener("resize", () => {
      if (mode === "present") applyScale();
    });

    // En "scroll" mode también actualizamos el índice según el slide visible
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          if (mode !== "scroll") return;
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.intersectionRatio > 0.55) {
              const i = Number(entry.target.dataset.index);
              if (!Number.isNaN(i) && i !== idx) {
                idx = i;
                cur.textContent = idx + 1;
                save();
              }
            }
          });
        },
        { threshold: [0.55] }
      );
      slides.forEach((s) => io.observe(s));
    }

    render();
  });
})();
