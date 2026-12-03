/* ==========================================================
   ✅ VIP NATIVE SCROLL SLIDER + VIP MODAL (FIXED / PRO)
   - Home + Portfolio
   - RTL safe (nearest item + scrollIntoView)
   - Buttons supported:
     1) data-vip-slide="prev|next"  (NEW)
     2) .vip-btn--right / .vip-btn--left (OLD)
========================================================== */
(() => {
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
  }

  /* ------------------ SLIDER (NATIVE SCROLL) ------------------ */
  function setupManual(gallery) {
    if (!gallery || gallery.dataset.manualReady === "1") return;
    gallery.dataset.manualReady = "1";
    gallery.classList.add("is-js");

    const wrap = gallery.closest(".vip-slider-wrap");
    if (!wrap) return;

    // ✅ support NEW + OLD button markup
    const btnPrev =
      wrap.querySelector('[data-vip-slide="prev"]') ||
      wrap.querySelector(".vip-btn--right"); // old: Right = Prev
    const btnNext =
      wrap.querySelector('[data-vip-slide="next"]') ||
      wrap.querySelector(".vip-btn--left"); // old: Left = Next
    if (!btnPrev || !btnNext) return;

    const stepCount = Math.max(1, Number(gallery.dataset.step || 1));
    const dir = (gallery.dataset.dir || getComputedStyle(gallery).direction || "rtl").toLowerCase();

    const items = Array.from(gallery.querySelectorAll(".g-item"));
    if (items.length < 2) {
      btnPrev.disabled = true;
      btnNext.disabled = true;
      gallery.classList.add("is-center");
      return;
    }

    // build track
    const track = document.createElement("div");
    track.className = "vip-track";
    items.forEach((it) => track.appendChild(it));
    gallery.innerHTML = "";
    gallery.appendChild(track);

    const updateCenterMode = () => {
      const canSlide = gallery.scrollWidth > gallery.clientWidth + 2;
      gallery.classList.toggle("is-center", !canSlide);

      btnPrev.disabled = !canSlide;
      btnNext.disabled = !canSlide;

      btnPrev.style.opacity = canSlide ? "1" : ".35";
      btnNext.style.opacity = canSlide ? "1" : ".35";
      btnPrev.style.pointerEvents = canSlide ? "auto" : "none";
      btnNext.style.pointerEvents = canSlide ? "auto" : "none";
    };

    // ✅ nearest item based on RTL/LTR start edge
    const getNearestIndex = () => {
      const kids = Array.from(track.children);
      const gRect = gallery.getBoundingClientRect();
      let best = 0;
      let bestDist = Infinity;

      kids.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const dist = dir === "rtl"
          ? Math.abs(r.right - gRect.right)
          : Math.abs(r.left - gRect.left);

        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });

      return best;
    };

    const scrollToIndex = (idx) => {
      const kids = Array.from(track.children);
      const el = kids[idx];
      if (!el) return;

      el.scrollIntoView({
        behavior: "smooth",
        inline: "start",
        block: "nearest",
      });
    };

    const moveNext = () => {
      updateCenterMode();
      if (btnNext.disabled) return;

      const current = getNearestIndex();
      const next = Math.min(current + stepCount, track.children.length - 1);
      scrollToIndex(next);
    };

    const movePrev = () => {
      updateCenterMode();
      if (btnPrev.disabled) return;

      const current = getNearestIndex();
      const prev = Math.max(current - stepCount, 0);
      scrollToIndex(prev);
    };

    // ✅ bind once, no double-fire (ONLY click)
    const bindBtn = (btn, fn) => {
      let last = 0;
      btn.addEventListener(
        "click",
        (e) => {
          const now = Date.now();
          if (now - last < 220) return;
          last = now;
          e.preventDefault();
          e.stopPropagation();
          fn();
        },
        { passive: false }
      );
    };

    bindBtn(btnPrev, movePrev);
    bindBtn(btnNext, moveNext);

    // init & observers
    requestAnimationFrame(updateCenterMode);
    window.addEventListener("load", updateCenterMode, { passive: true });

    let rt;
    window.addEventListener(
      "resize",
      () => {
        clearTimeout(rt);
        rt = setTimeout(updateCenterMode, 120);
      },
      { passive: true }
    );

    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(() => updateCenterMode());
      ro.observe(gallery);
    }

    // media load hooks
    track.querySelectorAll("img").forEach((m) => {
      if (m.complete) updateCenterMode();
      m.addEventListener("load", updateCenterMode, { passive: true });
    });
    track.querySelectorAll("video").forEach((v) => {
      v.addEventListener("loadedmetadata", updateCenterMode, { passive: true });
    });
  }

  /* ------------------ OPEN MODAL (DELEGATED) ------------------ */
  document.addEventListener("click", (e) => {
    const opener = e.target.closest(".g-open");
    if (!opener) return;

    const card = opener.closest(".g-item");
    if (!card) return;

    const gallery = opener.closest(".vip-gallery");
    if (!gallery) return;

    const listEls = Array.from(gallery.querySelectorAll(".g-item")).filter((el) => !el.dataset.clone);
    const list = listEls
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

  /* ------------------ INIT ------------------ */
  const init = () => {
    document.querySelectorAll(".vip-gallery.vip-manual").forEach(setupManual);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
