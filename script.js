(() => {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#site-nav");
  if (!toggle || !nav) return;

  const setExpanded = (expanded) => {
    toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
    nav.classList.toggle("is-open", expanded);
  };

  setExpanded(false);

  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    setExpanded(!expanded);
  });

  document.addEventListener("click", (e) => {
    if (window.matchMedia("(max-width: 760px)").matches) {
      const target = e.target;
      if (target instanceof Element && !nav.contains(target) && !toggle.contains(target)) {
        setExpanded(false);
      }
    }
  });

  nav.addEventListener("click", (e) => {
    const el = e.target;
    if (el instanceof HTMLAnchorElement && window.matchMedia("(max-width: 760px)").matches) {
      setExpanded(false);
    }
  });
})();

(() => {
  const modal = document.querySelector("#enquiry-modal");
  if (!(modal instanceof HTMLElement)) return;

  const triggers = Array.from(document.querySelectorAll(".enquiry-trigger"));
  const closeEls = Array.from(modal.querySelectorAll("[data-modal-close]"));
  const focusTarget = modal.querySelector("input, select, button");
  let lastActive = null;

  const isMobile = () => window.matchMedia("(max-width: 760px)").matches;

  const open = () => {
    lastActive = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    modal.hidden = false;
    document.documentElement.style.overflow = "hidden";
    window.setTimeout(() => {
      if (focusTarget instanceof HTMLElement) focusTarget.focus();
    }, 0);
  };

  const close = () => {
    modal.hidden = true;
    document.documentElement.style.overflow = "";
    if (lastActive) lastActive.focus();
  };

  triggers.forEach((t) => {
    t.addEventListener("click", (e) => {
      if (!isMobile()) return; // desktop: normal anchor scroll
      e.preventDefault();
      open();
    });
  });

  closeEls.forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      close();
    });
  });

  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") close();
  });
})();

