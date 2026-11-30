"use strict";

(function initEndingPreview() {
  const preview = document.querySelector("[data-variant]");
  const modes = Array.from(preview.querySelectorAll('.ending-picker input'));
  const author = document.querySelector(".ending-author");
  const portrait = author.querySelector(".ending-portrait");
  const colorPortrait = portrait.getAttribute("src");
  const toggle = author.querySelector(".ending-toggle");
  const profile = author.querySelector(".ending-profile");
  const contact = author.querySelector(".ending-contact");
  const contactHeading = contact.querySelector("h2");

  function showContacts(open) {
    author.dataset.side = open ? "contact" : "profile";
    profile.inert = open;
    contact.inert = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.firstElementChild.textContent = open ? "Об авторе" : "Задать вопрос";
  }

  contactHeading.tabIndex = -1;
  showContacts(false);
  author.dataset.interactive = "";
  toggle.hidden = false;
  toggle.addEventListener("click", function (event) {
    const open = author.dataset.side === "profile";
    showContacts(open);
    if (open && event.detail === 0) contactHeading.focus({ preventScroll: true });
  });

  function selectVariant(value) {
    const selected = modes.find(function (option) { return option.value === value; }) || modes[0];
    const isVisitingCard = selected.value === "1";
    selected.checked = true;
    preview.dataset.variant = selected.value;
    const source = isVisitingCard ? colorPortrait : "article-ending-portrait.png";
    if (portrait.getAttribute("src") !== source) portrait.src = source;
    showContacts(false);
  }

  function readVariant() {
    selectVariant(new URL(location.href).searchParams.get("variant"));
  }

  preview.querySelector(".ending-picker").addEventListener("change", function (event) {
    selectVariant(event.target.value);
    const url = new URL(location.href);
    url.searchParams.set("variant", preview.dataset.variant);
    history.replaceState(null, "", url);
  });
  window.addEventListener("pageshow", readVariant);
  window.addEventListener("popstate", readVariant);
  readVariant();

  const canTilt = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  for (const row of document.querySelectorAll(".ending-links > li")) {
    const tile = row.querySelector(".ending-link");
    let frame = 0;
    let x = 0;
    let y = 0;

    function paint() {
      frame = 0;
      const bounds = row.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const across = Math.max(-1, Math.min(1, 2 * (x - bounds.left) / bounds.width - 1));
      const down = Math.max(-1, Math.min(1, 2 * (y - bounds.top) / bounds.height - 1));
      tile.style.setProperty("--tilt-x", (down * 3).toFixed(2) + "deg");
      tile.style.setProperty("--tilt-y", (-across * 2.4).toFixed(2) + "deg");
      tile.style.setProperty("--move-x", (across * 2).toFixed(2) + "px");
      tile.style.setProperty("--move-y", (down * 2 - 3).toFixed(2) + "px");
      tile.style.setProperty("--shadow-x", (-across * 4).toFixed(2) + "px");
      tile.style.setProperty("--shadow-y", (8 - down * 4).toFixed(2) + "px");
    }

    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      for (const property of ["--tilt-x", "--tilt-y", "--move-x", "--move-y", "--shadow-x", "--shadow-y"]) {
        tile.style.removeProperty(property);
      }
    }

    row.addEventListener("pointermove", function (event) {
      if (!canTilt.matches || event.pointerType === "touch") return;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    });
    row.addEventListener("pointerleave", reset);
    row.addEventListener("pointercancel", reset);
    canTilt.addEventListener("change", reset);
  }
})();
