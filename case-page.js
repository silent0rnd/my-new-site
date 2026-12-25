(function () {
  const root = document.querySelector("[data-case-root]");
  if (!root) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const COVERFLOW_TRANSITION_MS = 640;
  const lightbox = root.querySelector(".case-lightbox");
  const lightboxImage = lightbox?.querySelector(".case-lightbox__image");
  const lightboxCaptionText = lightbox?.querySelector(".case-lightbox__caption-text");
  const lightboxCounter = lightbox?.querySelector(".case-lightbox__counter");
  const lightboxCloseButton = lightbox?.querySelector(".case-lightbox__close");
  let activeLightboxIndex = 0;
  let activeLightboxImages = [];
  let lightboxHideTimer = null;
  let lastFocusedElement = null;

  function getLightboxImage(images, index) {
    const imageCount = images.length;
    const wrappedIndex = (index + imageCount) % imageCount;

    return {
      index: wrappedIndex,
      image: images[wrappedIndex],
    };
  }

  function showLightboxImage(images, index) {
    if (!lightboxImage || !lightboxCaptionText || !lightboxCounter || images.length === 0) {
      return;
    }

    const nextImage = getLightboxImage(images, index);
    activeLightboxIndex = nextImage.index;
    lightboxImage.src = nextImage.image.src;
    lightboxImage.alt = nextImage.image.alt || `Скриншот ${activeLightboxIndex + 1}`;
    lightboxCaptionText.textContent = nextImage.image.caption || lightboxImage.alt;
    lightboxCounter.textContent = `${activeLightboxIndex + 1} / ${images.length}`;
    lightbox.classList.toggle(
      "is-loading",
      !(lightboxImage.complete && lightboxImage.naturalWidth > 0)
    );
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) {
      return;
    }

    lightbox.classList.remove("is-open");
    document.body.classList.remove("has-lightbox");

    if (lightboxHideTimer) {
      window.clearTimeout(lightboxHideTimer);
    }

    lightboxHideTimer = window.setTimeout(
      () => {
        lightbox.hidden = true;
      },
      reducedMotion.matches ? 0 : 180
    );

    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function openLightbox(images, index, triggerElement) {
    if (!lightbox) {
      return;
    }

    lastFocusedElement = triggerElement || document.activeElement;
    activeLightboxImages = images;
    showLightboxImage(activeLightboxImages, index);

    if (lightboxHideTimer) {
      window.clearTimeout(lightboxHideTimer);
    }

    lightbox.hidden = false;
    document.body.classList.add("has-lightbox");

    window.requestAnimationFrame(() => {
      lightbox.classList.add("is-open");
      if (lightboxCloseButton) {
        lightboxCloseButton.focus();
      }
    });
  }

  function handleLightboxKeydown(event) {
    if (!lightbox || lightbox.hidden) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      closeLightbox();
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showLightboxImage(activeLightboxImages, activeLightboxIndex - 1);
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      showLightboxImage(activeLightboxImages, activeLightboxIndex + 1);
    }
  }


  function bindLightbox() {
    if (!lightbox || !lightboxImage) return;
    const finish = () => lightbox.classList.remove("is-loading");
    lightboxImage.addEventListener("load", finish);
    lightboxImage.addEventListener("error", finish);
    lightbox.querySelector(".case-lightbox__backdrop").addEventListener("click", closeLightbox);
    lightboxCloseButton.addEventListener("click", closeLightbox);
    lightbox.querySelector(".case-lightbox__button--prev").addEventListener("click", () =>
      showLightboxImage(activeLightboxImages, activeLightboxIndex - 1));
    lightbox.querySelector(".case-lightbox__button--next").addEventListener("click", () =>
      showLightboxImage(activeLightboxImages, activeLightboxIndex + 1));
    document.addEventListener("keydown", handleLightboxKeydown);
  }

  function updateCoverflowGallery(gallery, nextIndex) {
    const buttons = gallery.querySelectorAll(".case-gallery__button");
    const dots = gallery.querySelectorAll(".case-gallery__dot");
    const imageCount = buttons.length;

    if (imageCount === 0) return;

    const activeIndex = (nextIndex + imageCount) % imageCount;

    gallery.dataset.activeIndex = String(activeIndex);
    const caption = gallery.querySelector(".case-gallery__caption");
    if (caption) caption.textContent = buttons[activeIndex].dataset.caption || `Скриншот ${activeIndex + 1}`;

    buttons.forEach((button, index) => {
      const rawOffset = index - activeIndex;
      const wrappedOffset =
        Math.abs(rawOffset) > imageCount / 2 ? rawOffset - Math.sign(rawOffset) * imageCount : rawOffset;
      const clampedOffset = Math.max(-2, Math.min(2, wrappedOffset));
      const isActive = index === activeIndex;
      const x = clampedOffset * 58;
      const z = isActive ? 90 : -Math.abs(clampedOffset) * 120;
      const rotate = clampedOffset * -18;
      const scale = isActive ? 1 : 0.86 - Math.min(Math.abs(clampedOffset) * 0.08, 0.16);
      const opacity = Math.abs(clampedOffset) > 2 ? 0 : isActive ? 1 : 0.58;

      button.style.setProperty(
        "--coverflow-transform",
        `translate(-50%, -50%) translateX(${x}%) translateZ(${z}px) rotateY(${rotate}deg) scale(${scale})`
      );
      button.style.setProperty("--coverflow-x", `${clampedOffset * 72}px`);
      button.style.zIndex = String(10 - Math.abs(Math.round(clampedOffset)));
      button.parentElement.style.zIndex = button.style.zIndex;
      button.style.opacity = String(opacity);
      button.tabIndex = isActive ? 0 : -1;
      button.setAttribute("aria-current", String(isActive));
      button.classList.remove("is-tilting");
      button.style.removeProperty("--tilt-rotate-x");
      button.style.removeProperty("--tilt-rotate-y");
      button.style.removeProperty("--tilt-lift");
    });

    dots.forEach((dot, index) => {
      dot.classList.toggle("is-active", index === activeIndex);
      dot.setAttribute("aria-current", String(index === activeIndex));
    });
  }

  function lockCoverflowAnimation(gallery) {
    if (reducedMotion.matches) return;

    gallery.dataset.isAnimating = "true";

    if (gallery._coverflowAnimationTimer) {
      window.clearTimeout(gallery._coverflowAnimationTimer);
    }

    gallery._coverflowAnimationTimer = window.setTimeout(() => {
      delete gallery.dataset.isAnimating;
      gallery._coverflowAnimationTimer = null;
    }, COVERFLOW_TRANSITION_MS);
  }

  function setCoverflowIndex(gallery, index) {
    const imageCount = gallery.querySelectorAll(".case-gallery__button").length;

    if (imageCount === 0) return;
    if (!reducedMotion.matches && gallery.dataset.isAnimating === "true") return;
    updateCoverflowGallery(gallery, index);
    lockCoverflowAnimation(gallery);
  }

  function bindCoverflowHoverTilt(gallery) {
    const buttons = gallery.querySelectorAll(".case-gallery__button");

    const resetTilt = (button) => {
      button.classList.remove("is-tilting");
      button.style.removeProperty("--tilt-rotate-x");
      button.style.removeProperty("--tilt-rotate-y");
      button.style.removeProperty("--tilt-lift");
    };

    buttons.forEach((button) => {
      button.addEventListener("pointermove", (event) => {
        if (reducedMotion.matches || event.pointerType === "touch" || button.getAttribute("aria-current") !== "true") return;

        const rect = button.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        const rotateX = Math.max(-1, Math.min(1, y)) * -7;
        const rotateY = Math.max(-1, Math.min(1, x)) * 9;

        button.classList.add("is-tilting");
        button.style.setProperty("--tilt-rotate-x", `${rotateX.toFixed(2)}deg`);
        button.style.setProperty("--tilt-rotate-y", `${rotateY.toFixed(2)}deg`);
        button.style.setProperty("--tilt-lift", "18px");
      });

      button.addEventListener("pointerleave", () => resetTilt(button));
      button.addEventListener("blur", () => resetTilt(button));
      button.addEventListener("click", () => resetTilt(button));
    });
  }


  function bindCoverflowGallery(gallery) {
    // Each project in a collection has its own image order and active index.
    const buttons = Array.from(gallery.querySelectorAll(".case-gallery__stage .case-gallery__button"));
    const images = buttons.map((button) => {
      const img = button.querySelector("img");
      return { src: img.src, alt: img.alt, caption: button.dataset.caption };
    });
    buttons.forEach((button, index) => {
      button.addEventListener("click", () => openLightbox(images, index, button));
    });
    gallery.querySelectorAll(".case-gallery__progress .case-gallery__dot").forEach((dot, index) => {
      dot.addEventListener("click", () => setCoverflowIndex(gallery, index));
    });
    const move = (offset) => setCoverflowIndex(gallery, Number(gallery.dataset.activeIndex) + offset);
    gallery.querySelector(".case-gallery__nav--prev").addEventListener("click", () => move(-1));
    gallery.querySelector(".case-gallery__nav--next").addEventListener("click", () => move(1));
    // The generator already positioned the slides. Do not reset the first frame.
    bindCoverflowHoverTilt(gallery);
    gallery.classList.add("has-controls");
  }

  function initCaseSketchOrbs() {
    const orbs = document.querySelectorAll("[data-case-sketch-orb]");

    if (orbs.length === 0 || reducedMotion.matches || !("IntersectionObserver" in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-animated", entry.isIntersecting);
        });
      },
      { rootMargin: "300px 0px" },
    );

    orbs.forEach((orb) => observer.observe(orb));
  }

  function revealRelatedCards() {
    const relatedCards = document.querySelectorAll(".related-card");

    if (!relatedCards.length) return;
    if (reducedMotion.matches || !("IntersectionObserver" in window) ||
        !document.documentElement.classList.contains("case-intro-pending")) {
      relatedCards.forEach((card) => card.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, activeObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          activeObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.18 }
    );

    relatedCards.forEach((card) => observer.observe(card));
    root.querySelector(".related-list").classList.add("has-reveal");
  }

  function initRelatedCasesHover() {
    const relatedCards = document.querySelectorAll(".related-card");
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");

    if (relatedCards.length === 0 || reducedMotion.matches || !canHover.matches) {
      return;
    }

    relatedCards.forEach((card) => {
      let frame = null;

      const resetCard = () => {
        card.style.setProperty("--related-hover-x", "0px");
        card.style.setProperty("--related-hover-y", "0px");
        card.style.setProperty("--related-hover-rotate-x", "0deg");
        card.style.setProperty("--related-hover-rotate-y", "0deg");
      };

      card.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;
        if (frame) window.cancelAnimationFrame(frame);

        frame = window.requestAnimationFrame(() => {
          const rect = card.getBoundingClientRect();
          const relativeX = (event.clientX - rect.left) / rect.width;
          const relativeY = (event.clientY - rect.top) / rect.height;
          const moveX = Math.max(0, (relativeX - 0.5) * 3);
          const moveY = (relativeY - 0.5) * 4;
          const rotateX = (0.5 - relativeY) * 3;
          const rotateY = (relativeX - 0.5) * 4;

          card.style.setProperty("--related-hover-x", `${moveX.toFixed(2)}px`);
          card.style.setProperty("--related-hover-y", `${moveY.toFixed(2)}px`);
          card.style.setProperty("--related-hover-rotate-x", `${rotateX.toFixed(2)}deg`);
          card.style.setProperty("--related-hover-rotate-y", `${rotateY.toFixed(2)}deg`);
        });
      });

      card.addEventListener("pointerleave", () => {
        if (frame) window.cancelAnimationFrame(frame);
        resetCard();
      });
      card.addEventListener("blur", resetCard);
    });
  }


  bindLightbox();
  root.querySelectorAll(".case-gallery").forEach(bindCoverflowGallery);
  initCaseSketchOrbs();
  revealRelatedCards();
  initRelatedCasesHover();
})();
