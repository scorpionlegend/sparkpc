(() => {
  const header = document.querySelector("[data-header]");
  const navToggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");

  const closeNav = () => {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  };

  if (nav && navToggle) {
    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!isOpen));
      nav.classList.toggle("is-open", !isOpen);
      document.body.classList.toggle("nav-open", !isOpen);
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNav();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 940) closeNav();
    });
  }

  document.querySelectorAll("details.nav-menu").forEach((menu) => {
    document.addEventListener("click", (event) => {
      if (!menu.contains(event.target)) menu.removeAttribute("open");
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") menu.removeAttribute("open");
    });
  });

  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  const tourTabs = Array.from(document.querySelectorAll("[data-tour-tab]"));
  const tourPanels = Array.from(document.querySelectorAll("[data-tour-panel]"));

  if (tourTabs.length && tourPanels.length) {
    const activateTour = (id, shouldFocus = false) => {
      tourTabs.forEach((tab) => {
        const selected = tab.dataset.tourTab === id;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (selected && shouldFocus) tab.focus();
      });
      tourPanels.forEach((panel) => {
        panel.hidden = panel.dataset.tourPanel !== id;
      });
    };

    tourTabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateTour(tab.dataset.tourTab));
      tab.addEventListener("keydown", (event) => {
        let nextIndex = null;
        if (event.key === "ArrowRight") nextIndex = (index + 1) % tourTabs.length;
        if (event.key === "ArrowLeft") nextIndex = (index - 1 + tourTabs.length) % tourTabs.length;
        if (event.key === "Home") nextIndex = 0;
        if (event.key === "End") nextIndex = tourTabs.length - 1;
        if (nextIndex !== null) {
          event.preventDefault();
          activateTour(tourTabs[nextIndex].dataset.tourTab, true);
        }
      });
    });

    activateTour(tourTabs[0].dataset.tourTab);
  }

  const reveals = Array.from(document.querySelectorAll(".reveal"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reduceMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    reveals.forEach((element) => {
      element.classList.add("reveal-ready");
      observer.observe(element);
    });
  } else {
    reveals.forEach((element) => element.classList.add("is-visible"));
  }

  document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });
})();
