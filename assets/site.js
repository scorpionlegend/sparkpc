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

  const platformNames = { windows: "Windows", macos: "macOS", linux: "Linux" };

  document.querySelectorAll("[data-platform-scope]").forEach((scope) => {
    const tabs = Array.from(scope.querySelectorAll("[data-platform-tab]"));
    const mocks = Array.from(scope.querySelectorAll("[data-platform-mock]"));
    if (!tabs.length) return;

    const activatePlatform = (platform) => {
      tabs.forEach((tab) => {
        tab.setAttribute("aria-pressed", String(tab.dataset.platformTab === platform));
      });

      mocks.forEach((mock) => {
        mock.dataset.platform = platform;
        mock.setAttribute(
          "aria-label",
          `SparkPC Commander on ${platformNames[platform] || platform} showing the embedded terminal in its own full-width tab`
        );
      });

      scope.querySelectorAll("[data-platform-text]").forEach((element) => {
        const value = element.dataset[platform];
        if (typeof value !== "string") return;
        element.textContent = value;
        element.hidden = value.length === 0;
      });
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => activatePlatform(tab.dataset.platformTab));
    });

    activatePlatform(tabs[0].dataset.platformTab);
  });

  const osDropdown = document.querySelector("[data-os-select]");
  const osButton = document.querySelector("[data-os-button]");
  const osMenu = document.querySelector("[data-os-menu]");
  const osButtonLabel = document.querySelector("[data-os-button-label]");
  const osOptions = Array.from(document.querySelectorAll("[data-os-option]"));
  const osName = document.querySelector("[data-os-name]");
  const downloadCards = Array.from(document.querySelectorAll("[data-download-app]"));

  const detectOs = () => {
    const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
    const userAgent = navigator.userAgent || "";
    if (/win/i.test(platform) || /windows/i.test(userAgent)) return "windows";
    if (/mac/i.test(platform) || /macintosh|mac os x/i.test(userAgent)) return "macos";
    if (/linux|x11/i.test(platform) || /linux|x11/i.test(userAgent)) return "linux";
    return "windows";
  };

  const assetRules = {
    windows: {
      tokens: /(windows|win32|win64|win-)/i,
      extensions: /\.(exe|msi|msix|zip)$/i,
      preference: [/setup\.exe$/i, /\.msi$/i, /\.exe$/i, /\.zip$/i]
    },
    macos: {
      tokens: /(macos|darwin|osx|apple)/i,
      extensions: /\.(dmg|pkg|tar\.gz)$/i,
      preference: [/\.dmg$/i, /\.pkg$/i, /\.tar\.gz$/i]
    },
    linux: {
      tokens: /(linux|appimage|flatpak|\.deb$|\.rpm$)/i,
      extensions: /\.(appimage|deb|rpm|flatpak|tar\.gz)$/i,
      preference: [/\.appimage$/i, /\.deb$/i, /\.rpm$/i, /\.flatpak$/i, /\.tar\.gz$/i]
    }
  };

  const otherPlatformTokens = {
    windows: /(macos|darwin|osx|linux|appimage|\.deb$|\.rpm$|flatpak)/i,
    macos: /(windows|win32|win64|linux|appimage|\.deb$|\.rpm$|flatpak)/i,
    linux: /(windows|win32|win64|macos|darwin|osx)/i
  };

  const pickAsset = (assets, platform) => {
    const rule = assetRules[platform];
    const candidates = (assets || []).filter((asset) => {
      const name = asset.name || "";
      if (/(sha|checksum|sig|asc|json|txt|yml|yaml)/i.test(name)) return false;
      if (otherPlatformTokens[platform].test(name)) return false;
      return rule.tokens.test(name) || rule.extensions.test(name);
    });

    candidates.sort((a, b) => {
      const score = (asset) => {
        const index = rule.preference.findIndex((pattern) => pattern.test(asset.name));
        return index === -1 ? 99 : index;
      };
      return score(a) - score(b);
    });

    return candidates[0] || null;
  };

  const releaseCache = new Map();
  let osRequest = 0;

  const getLatestRelease = async (repo) => {
    if (releaseCache.has(repo)) return releaseCache.get(repo);
    const response = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
      headers: { Accept: "application/vnd.github+json" }
    });
    if (!response.ok) throw new Error(`Release request failed: ${response.status}`);
    const release = await response.json();
    releaseCache.set(repo, release);
    return release;
  };

  const applyOs = async (platform) => {
    const request = ++osRequest;
    const name = platformNames[platform] || "Windows";

    if (osButtonLabel) osButtonLabel.textContent = name;
    osOptions.forEach((option) => {
      option.setAttribute("aria-selected", String(option.dataset.osOption === platform));
    });
    if (osName) osName.textContent = name;

    downloadCards.forEach((card) => {
      const button = card.querySelector("[data-download-button]");
      const label = card.querySelector("[data-download-label]");
      const detail = card.querySelector("[data-download-detail]");
      if (!button || !label) return;
      button.href = card.dataset.releasesUrl;
      button.removeAttribute("title");
      label.textContent = `View ${name} releases`;
      if (detail) detail.textContent = "Checking the latest release…";
    });

    await Promise.all(downloadCards.map(async (card) => {
      const button = card.querySelector("[data-download-button]");
      const label = card.querySelector("[data-download-label]");
      const detail = card.querySelector("[data-download-detail]");
      if (!button || !label) return;

      try {
        const release = await getLatestRelease(card.dataset.repo);
        if (request !== osRequest) return;
        const asset = pickAsset(release.assets, platform);
        if (asset) {
          button.href = asset.browser_download_url;
          button.title = asset.name;
          label.textContent = `Download for ${name}`;
          if (detail) detail.textContent = asset.name;
        } else if (detail) {
          detail.textContent = `No ${name} asset in the latest release`;
        }
      } catch {
        if (request !== osRequest) return;
        if (detail) detail.textContent = "Couldn't check the release - use the release page";
      }
    }));
  };

  const setOsMenu = (open) => {
    if (!osMenu || !osButton) return;
    osMenu.hidden = !open;
    osButton.setAttribute("aria-expanded", String(open));
    if (open) {
      const selected = osOptions.find((option) => option.getAttribute("aria-selected") === "true");
      (selected || osOptions[0])?.focus();
    }
  };

  if (osDropdown && osButton && osMenu && downloadCards.length) {
    osButton.addEventListener("click", () => setOsMenu(osMenu.hidden));

    osOptions.forEach((option) => {
      option.addEventListener("click", () => {
        applyOs(option.dataset.osOption);
        setOsMenu(false);
        osButton.focus();
      });
    });

    osMenu.addEventListener("keydown", (event) => {
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const current = osOptions.indexOf(document.activeElement);
      let next = 0;
      if (event.key === "ArrowDown") next = (current + 1) % osOptions.length;
      if (event.key === "ArrowUp") next = (current - 1 + osOptions.length) % osOptions.length;
      if (event.key === "End") next = osOptions.length - 1;
      osOptions[next].focus();
    });

    document.addEventListener("click", (event) => {
      if (!osDropdown.contains(event.target)) setOsMenu(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !osMenu.hidden) {
        setOsMenu(false);
        osButton.focus();
      }
    });

    applyOs(detectOs());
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
