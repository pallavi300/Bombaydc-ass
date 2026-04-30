// Mobile nav: open/close hamburger menu + close on outside click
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

// Header scroll behavior: hide on scroll down, show on scroll up
(() => {
  const header = document.querySelector(".site-header");
  if (!(header instanceof HTMLElement)) return;

  let lastY = window.scrollY || 0;
  let ticking = false;
  const delta = 8; // ignore tiny scroll jitter

  const isNavOpen = () => {
    const nav = document.querySelector("#site-nav");
    return nav instanceof HTMLElement && nav.classList.contains("is-open");
  };

  const onScroll = () => {
    const y = window.scrollY || 0;
    const diff = y - lastY;

    // always show near top
    if (y <= 10) {
      header.classList.remove("is-hidden");
      lastY = y;
      return;
    }

    // keep header visible if mobile menu open
    if (isNavOpen()) {
      header.classList.remove("is-hidden");
      lastY = y;
      return;
    }

    if (Math.abs(diff) < delta) return;

    if (diff > 0) {
      header.classList.add("is-hidden"); // scrolling down
    } else {
      header.classList.remove("is-hidden"); // scrolling up
    }

    lastY = y;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        onScroll();
        ticking = false;
      });
    },
    { passive: true },
  );
})();

// Mobile enquiry modal: open from CTA, close via backdrop/close/ESC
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

// Custom dropdowns: Query Type + dependent Project field (in both forms)
(() => {
  const dropdowns = Array.from(document.querySelectorAll("[data-dropdown]"));
  if (dropdowns.length === 0) return;

  const updateDependentFields = (dropdown, value) => {
    const kind = dropdown.getAttribute("data-dropdown");
    if (kind !== "queryType") return;
    const form = dropdown.closest("form");
    if (!form) return;
    const projectField = form.querySelector(".project-field");
    if (!(projectField instanceof HTMLElement)) return;

    if (value === "projects") {
      projectField.classList.remove("is-hidden");
    } else {
      projectField.classList.add("is-hidden");
      const projectDropdown = projectField.matches("[data-dropdown]") ? projectField : projectField.querySelector("[data-dropdown]");
      if (projectDropdown instanceof HTMLElement) {
        const valueEl = projectDropdown.querySelector(".dropdown__value");
        const hidden = projectDropdown.querySelector('input[type="hidden"]');
        const options = Array.from(projectDropdown.querySelectorAll(".dropdown__option"));
        options.forEach((o) => o.setAttribute("aria-selected", "false"));
        if (valueEl instanceof HTMLElement) {
          const ph = valueEl.getAttribute("data-placeholder") || "Select Project";
          valueEl.classList.add("dropdown__placeholder");
          valueEl.textContent = ph;
        }
        if (hidden instanceof HTMLInputElement) hidden.value = "";
      }
    }
  };

  const closeAll = () => {
    dropdowns.forEach((dd) => {
      dd.classList.remove("is-open");
      const btn = dd.querySelector(".dropdown__button");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  };

  dropdowns.forEach((dd) => {
    const btn = dd.querySelector(".dropdown__button");
    const panel = dd.querySelector(".dropdown__panel");
    const valueEl = dd.querySelector(".dropdown__value");
    const hidden = dd.querySelector('input[type="hidden"][name="queryType"]');
    const options = Array.from(dd.querySelectorAll(".dropdown__option"));

    if (!(btn instanceof HTMLElement) || !(panel instanceof HTMLElement) || !(valueEl instanceof HTMLElement)) return;

    const setSelected = (opt) => {
      options.forEach((o) => o.setAttribute("aria-selected", "false"));
      opt.setAttribute("aria-selected", "true");
      valueEl.classList.remove("dropdown__placeholder");
      valueEl.textContent = opt.textContent?.trim() ?? "Query Type";
      const val = opt.getAttribute("data-value") ?? "";
      if (hidden instanceof HTMLInputElement) hidden.value = val;
      updateDependentFields(dd, val);
    };

    // default
    options.forEach((o) => o.setAttribute("aria-selected", "false"));

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const isOpen = dd.classList.contains("is-open");
      closeAll();
      dd.classList.toggle("is-open", !isOpen);
      btn.setAttribute("aria-expanded", !isOpen ? "true" : "false");
    });

    options.forEach((opt) => {
      opt.addEventListener("click", (e) => {
        e.preventDefault();
        setSelected(opt);
        dd.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  });

  document.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    if (dropdowns.some((dd) => dd.contains(t))) return;
    closeAll();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAll();
  });
})();

// Dropdown bootstrapping: store placeholder text for reset logic
(() => {
  // ensure placeholders are stored
  document.querySelectorAll("[data-dropdown]").forEach((dd) => {
    const valueEl = dd.querySelector(".dropdown__value");
    if (valueEl instanceof HTMLElement) valueEl.setAttribute("data-placeholder", valueEl.textContent?.trim() || "");
  });
})();

