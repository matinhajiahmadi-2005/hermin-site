/* ==========================================================
   ✅ VIP GALLERY (MANUAL prev/next + VIP MODAL)
   - Works on Home + Portfolio
   - RTL safe (Chrome/Firefox/Safari)
========================================================== */
(() => {
  /* ------------------ RTL scroll normalization ------------------ */
  const getRtlScrollType = (() => {
    let cached = null;
    return () => {
      if (cached) return cached;
      const div = document.createElement("div");
      div.dir = "rtl";
      div.style.width = "100px";
      div.style.height = "100px";
      div.style.overflow = "scroll";
      div.style.position = "absolute";
      div.style.top = "-9999px";
      const inner = document.createElement("div");
      inner.style.width = "200px";
      inner.style.height = "100px";
      div.appendChild(inner);
      document.body.appendChild(div);

      // "default" => scrollLeft starts max and decreases
      // "negative" => scrollLeft starts 0 and goes negative
      // "reverse"  => scrollLeft starts 0 and increases
      div.scrollLeft = 0;
      const initial = div.scrollLeft;
      div.scrollLeft = 1;
      const after = div.scrollLeft;

      if (initial === 0 && after === 0) cached = "default";
      else if (initial === 0 && after === 1) cached = "reverse";
      else cached = "negative";

      document.body.removeChild(div);
      return cached;
    };
  })();

  const getScrollMax = (el) => Math.max(0, el.scrollWidth - el.clientWidth);

  const getScrollLeftLogical = (el) => {
    const dir = getComputedStyle(el).direction;
    const sl = el.scrollLeft;
    if (dir !== "rtl") return sl;

    const max = getScrollMax(el);
    const type = getRtlScrollType();

    if (type === "negative") return max + sl;     // sl is negative
    if (type === "reverse") return max - sl;      // sl increases to left
    return sl;                                     // default
  };

  const setScrollLeftLogical = (el, logicalLeft) => {
    const dir = getComputedStyle(el).direction;
    if (dir !== "rtl") {
      el.scrollLeft = logicalLeft;
      return;
    }

    const max = getScrollMax(el);
    const type = getRtlScrollType();

    if (type === "negative") el.scrollLeft = logicalLeft - max;
    else if (type === "reverse") el.scrollLeft = max - logicalLeft;
    else el.scrollLeft = logicalLeft;
  };

  const scrollByLogical = (el, delta, behavior = "smooth") => {
    const cur = getScrollLeftLogical(el);
    const next = Math.max(0, Math.min(cur + delta, getScrollMax(el)));
    el.scrollTo({ left: el.scrollLeft, top: 0, behavior: "auto" }); // stabilize
    setScrollLeftLogical(el, next);
    if (behavior === "smooth") el.scrollTo({ left: el.scrollLeft, top: 0, behavior: "smooth" });
  };

  /* ------------------ MODAL ------------------ */
  const modal = document.getElementById("vipModal");
  const modalBody = document.getElementById("vipModalBody");
  const modalTitle = document.getElementById("vipModalTitle");

  let currentList = [];
  let currentIndex = 0;

  const lockScroll = (lock) => {
    document.body.style.overflow = lock ? "hidden" : "";
    document.body.style.touchAction = lock ? "none" : "";
  };

  const renderModal = () => {
    const item = currentList[currentIndex];
    if (!item || !modalBody || !modalTitle) return;

    const type = (item.type || "image").toLowerCase();
    modalTitle.textContent = item.title || "";

    if (type === "video") {
      modalBody.innerHTML = `
        <video class="vip-modal__media" controls playsinline autoplay preload="metadata">
          <source src="${item.src}">
        </video>
      `;
    } else {
      modalBody.innerHTML = `<img class="vip-modal__media" src="${item.src}" alt="${item.title || ""}">`;
    }
  };

  const openModal = (list, index) => {
    if (!modal) return;
    currentList = Array.isArray(list) ? list : [];
    currentIndex = Math.max(0, Math.min(index, currentList.length - 1));

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    lockScroll(true);
    renderModal();
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    if (modalBody) modalBody.innerHTML = "";
    if (modalTitle) modalTitle.textContent = "";
    lockScroll(false);
  };

  const nextModal = () => {
    if (!currentList.length) return;
    currentIndex = (currentIndex + 1) % currentList.length;
    renderModal();
  };

  const prevModal = () => {
    if (!currentList.length) return;
    currentIndex = (currentIndex - 1 + currentList.length) % currentList.length;
    renderModal();
  };

  if (modal) {
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-vip-close]")) closeModal();
      if (e.target.closest("[data-vip-next]")) nextModal();
      if (e.target.closest("[data-vip-prev]")) prevModal();
    });

    document.addEventListener("keydown", (e) => {
      if (!modal.classList.contains("is-open")) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowRight") prevModal(); // RTL
      if (e.key === "ArrowLeft") nextModal();
    });

    // swipe (mobile)
    let sx = 0, sy = 0;
    modal.addEventListener(
      "touchstart",
      (e) => {
        const t = e.touches[0];
        sx = t.clientX;
        sy = t.clientY;
      },
      { passive: true }
    );

    modal.addEventListener(
      "touchend",
      (e) => {
        const t = e.changedTouches[0];
        const dx = t.clientX - sx;
        const dy = t.clientY - sy;
        if (Math.abs(dx) > 50 && Math.abs(dy) < 50) {
          if (dx > 0) prevModal();
          else nextModal();
        }
      },
      { passive: true }
    );
  }

  /* ------------------ CLICK OPEN MODAL (ORIGINALS ONLY) ------------------ */
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".g-open");
    if (!btn) return;

    const card = btn.closest(".g-item");
    if (!card) return;

    const gallery = btn.closest(".vip-gallery");
    if (!gallery) return;

    const originals = Array.from(gallery.querySelectorAll(".g-item")).filter((el) => !el.dataset.clone);
    const list = originals
      .map((el) => ({
        type: (el.dataset.type || "image").toLowerCase(),
        src: el.dataset.src,
        title: el.dataset.title || "",
      }))
      .filter((x) => !!x.src);

    const src = card.dataset.src;
    const idx = Math.max(0, list.findIndex((x) => x.src === src));
    openModal(list, idx);
  });

  /* ------------------ MANUAL SLIDER (prev/next buttons) ------------------ */
  const ensureTrack = (gallery) => {
    const items = Array.from(gallery.querySelectorAll(":scope > .g-item"));
    if (!items.length) return null;

    const existing = gallery.querySelector(":scope > .vip-track");
    if (existing) return existing;

    const track = document.createElement("div");
    track.className = "vip-track";
    items.forEach((it) => track.appendChild(it));
    gallery.innerHTML = "";
    gallery.appendChild(track);
    return track;
  };

  const getStepPx = (track) => {
    const first = track.querySelector(".g-item");
    if (!first) return 0;
    const rect = first.getBoundingClientRect();
    const styles = getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap || "0") || 0;
    return Math.max(0, rect.width + gap);
  };

  const bindManualControls = (wrap) => {
    const gallery = wrap.querySelector(".vip-gallery.vip-manual");
    if (!gallery) return;

    const track = ensureTrack(gallery);
    if (!track) return;

    // make the scroll container be the gallery itself
    gallery.style.overflowX = "auto";
    gallery.style.overflowY = "hidden";
    gallery.style.webkitOverflowScrolling = "touch";
    gallery.style.scrollBehavior = "auto"; // we control smooth manually

    const stepCount = Math.max(1, parseInt(gallery.dataset.step || "1", 10) || 1);

    wrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-vip-slide]");
      if (!btn) return;

      const dir = btn.getAttribute("data-vip-slide"); // prev | next
      const px = getStepPx(track) * stepCount;
      if (!px) return;

      // logical: increasing means "next" in LTR
      // RTL visual next is usually to the left, but we normalize logically.
      const isRTL = (gallery.dataset.dir || getComputedStyle(gallery).direction) === "rtl";
      const delta = dir === "next"
        ? (isRTL ? +px : +px)
        : (isRTL ? -px : -px);

      scrollByLogical(gallery, delta, "smooth");
    });

    // Disable buttons at ends if loop=0
    const loop = (gallery.dataset.loop || "0") === "1";
    const btnPrev = wrap.querySelector('[data-vip-slide="prev"]');
    const btnNext = wrap.querySelector('[data-vip-slide="next"]');

    const syncDisabled = () => {
      if (loop) return;
      const cur = getScrollLeftLogical(gallery);
      const max = getScrollMax(gallery);
      if (btnPrev) btnPrev.disabled = cur <= 2;
      if (btnNext) btnNext.disabled = cur >= max - 2;
    };

    syncDisabled();
    gallery.addEventListener("scroll", syncDisabled, { passive: true });
    window.addEventListener("resize", syncDisabled);
  };

  /* ------------------ INIT ------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".vip-slider-wrap").forEach(bindManualControls);
  });
})();

/* ==========================================================
   ✅ NAV OPEN CLASS
========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const navMain = document.getElementById("navMain");
  if (!navMain) return;

  if (window.bootstrap && window.bootstrap.Collapse) {
    navMain.addEventListener("show.bs.collapse", () => {
      document.documentElement.classList.add("nav-open");
    });
    navMain.addEventListener("hidden.bs.collapse", () => {
      document.documentElement.classList.remove("nav-open");
    });
    return;
  }

  const toggler = document.querySelector(".navbar-toggler, .nav-toggle");
  if (!toggler) return;

  toggler.addEventListener("click", (e) => {
    e.preventDefault();
    navMain.classList.toggle("show");
    document.documentElement.classList.toggle("nav-open", navMain.classList.contains("show"));
  });
});
document.addEventListener("DOMContentLoaded", () => {
  const navCollapse = document.getElementById("navMain");
  const navBackdrop = document.getElementById("navBackdrop");
  const toggler = document.getElementById("navToggler");

  if (!navCollapse || !navBackdrop) return;

  const bsCollapse = bootstrap.Collapse.getOrCreateInstance(navCollapse, { toggle: false });

  function openUI() {
    document.body.classList.add("nav-open");
    navBackdrop.hidden = false;
    navBackdrop.setAttribute("aria-hidden", "false");
    if (toggler) toggler.setAttribute("aria-expanded", "true");
  }

  function closeUI() {
    document.body.classList.remove("nav-open");
    navBackdrop.hidden = true;
    navBackdrop.setAttribute("aria-hidden", "true");
    if (toggler) toggler.setAttribute("aria-expanded", "false");
  }

  navCollapse.addEventListener("shown.bs.collapse", openUI);
  navCollapse.addEventListener("hidden.bs.collapse", closeUI);

  // Close when clicking backdrop
  navBackdrop.addEventListener("click", () => {
    bsCollapse.hide();
  });

  // Close when clicking a nav link (mobile)
  navCollapse.querySelectorAll("a.nav-link").forEach((a) => {
    a.addEventListener("click", () => {
      if (window.innerWidth < 992) bsCollapse.hide();
    });
  });

  // Close on Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") bsCollapse.hide();
  });
});
