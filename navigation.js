/* Application shell: sidebar, header, search and live status */
(function () {
  "use strict";
  const NAV = [
    {
      group: "workspace",
      items: [
        { key: "dashboard", href: "index.html", icon: "fa-table-cells-large" },
      ],
    },
    {
      group: "people",
      items: [
        {
          key: "phoneDirectory",
          href: "phone-directory.html",
          icon: "fa-address-book",
        },
      ],
    },
    {
      group: "departments",
      items: [
        { key: "hr", href: "hr.html", icon: "fa-user-tie", dept: "hr" },
        { key: "it", href: "it.html", icon: "fa-laptop-code", dept: "it" },
        {
          key: "operations",
          href: "fo-occupancy.html",
          icon: "fa-chart-line",
          dept: "fo",
        },
      ],
    },
    {
      group: "account",
      items: [
        {
          key: "personalSettings",
          href: "personal-settings.html",
          icon: "fa-user-gear",
        },
        { key: "settings", href: "settings.html", icon: "fa-sliders" },
      ],
    },
  ];

  const DEPARTMENT_PAGES = {
    hr: [
      "hr",
      "hr-new-hires",
      "hr-recognition",
      "hr-announcements",
      "hr-motivations",
    ],
    it: ["it", "it-applications", "it-categories", "it-appearance"],
    fo: ["fo-occupancy"],
  };

  function activeKey(page) {
    if (page === "index") return "dashboard";
    if (page === "phone-directory") return "phoneDirectory";
    if (page === "settings") return "settings";
    if (page === "personal-settings") return "personalSettings";
    for (const dept in DEPARTMENT_PAGES)
      if (DEPARTMENT_PAGES[dept].indexOf(page) >= 0)
        return dept === "fo" ? "operations" : dept;
    return "";
  }

  function navItem(item, page) {
    const targetPage = item.href.replace(/\.html$/, "");
    const locked = item.dept && !auth.can(targetPage);
    if (locked) {
      return (
        '<span class="nav-item nav-disabled" aria-disabled="true"><i class="fa-solid ' +
        item.icon +
        '"></i><span>' +
        esc(t(item.key)) +
        "</span></span>"
      );
    }
    return (
      '<a class="nav-item' +
      (activeKey(page) === item.key ? " active" : "") +
      '" href="' +
      item.href +
      '"' +
      (locked ? ' data-locked="1"' : "") +
      ">" +
      '<i class="fa-solid ' +
      item.icon +
      '"></i><span>' +
      esc(t(item.key)) +
      "</span>" +
      (locked ? '<i class="fa-solid fa-lock nav-lock"></i>' : "") +
      "</a>"
    );
  }

  function sidebar(page) {
    return (
      '<aside class="sidebar" id="sidebar"><div class="sidebar-brand">' +
      '<img src="le-royal-logo.png" alt="Le Royal Amman">' +
      '<div class="sidebar-brand-text"><strong>Le Royal</strong><span>Amman</span></div>' +
      '<button class="sidebar-close" id="sidebarClose" type="button" aria-label="' +
      esc(t("close")) +
      '"><i class="fa-solid fa-xmark"></i></button></div>' +
      '<nav class="sidebar-nav">' +
      NAV.map(function (g) {
        const items = g.items
          .map(function (i) {
            const allowed =
              !i.dept || auth.role === "admin" || auth.role === i.dept;
            return allowed ? navItem(i, page) : "";
          })
          .join("");
        return items
          ? '<div class="nav-group"><p class="nav-label">' +
              esc(t(g.group)) +
              "</p>" +
              items +
              "</div>"
          : "";
      }).join("") +
      "</nav>" +
      '<div class="sidebar-foot"><div class="user-card"><span class="avatar sm">' +
      esc(initials(auth.profile.name)) +
      "</span>" +
      '<div class="user-card-copy"><strong>' +
      esc(auth.profile.name) +
      "</strong><small>" +
      esc(auth.roleLabel()) +
      "</small></div>" +
      '<a href="settings.html" class="icon-btn ghost" title="' +
      esc(t("settings")) +
      '"><i class="fa-solid fa-gear"></i></a></div>' +
      '<a class="sidebar-login" href="' +
      (auth.isLoggedIn() && auth.role !== "employee"
        ? "index.html"
        : "login.html") +
      '"' +
      (auth.isLoggedIn() && auth.role !== "employee"
        ? ' data-logout="1"'
        : "") +
      '><i class="fa-solid fa-' +
      (auth.isLoggedIn() && auth.role !== "employee"
        ? "right-from-bracket"
        : "right-to-bracket") +
      '"></i><span>' +
      esc(
        auth.isLoggedIn() && auth.role !== "employee"
          ? t("signOut")
          : t("departmentLogin"),
      ) +
      "</span></a>" +
      '<p class="sidebar-note">' +
      esc(t("footerNote")) +
      "</p></div></aside>"
    );
  }

  function header(page) {
    return (
      '<header class="app-header"><button class="icon-btn menu-btn" id="menuBtn" type="button" aria-label="' +
      esc(t("menu")) +
      '"><i class="fa-solid fa-bars"></i></button><a class="mobile-brand" href="index.html"><img src="le-royal-logo.png" alt="Le Royal Amman"></a>' +
      '<div class="header-title"><span>' +
      esc(t("hotel")) +
      "</span><strong>" +
      esc(t(activeKey(page) || "dashboard")) +
      "</strong></div>" +
      '<button class="icon-btn search-toggle" id="searchToggle" type="button" aria-label="' +
      esc(t("search")) +
      '"><i class="fa-solid fa-magnifying-glass"></i></button>' +
      '<div class="global-search" id="globalSearchWrap"><i class="fa-solid fa-magnifying-glass"></i>' +
      '<input id="globalSearch" type="search" placeholder="' +
      esc(t("searchPlaceholder")) +
      '" autocomplete="off"><div class="search-results" id="searchResults"></div></div>' +
      '<div class="header-actions">' +
      '<div class="live-chip"><i class="fa-solid fa-clock"></i><span id="clock">--:--</span><em id="date">—</em></div>' +
      '<div class="live-chip weather-chip"><i class="fa-solid fa-cloud-sun" id="weatherIcon"></i><span id="weatherTemp">--°C</span></div>' +
      '<button class="icon-btn" id="langBtn" type="button" title="' +
      esc(t("language")) +
      '"><i class="fa-solid fa-language"></i><span class="icon-label" id="langLabel">عربي</span></button>' +
      '<button class="icon-btn" id="themeBtn" type="button" title="' +
      esc(t("theme")) +
      '"><i class="fa-solid fa-moon"></i></button>' +
      '<div class="popover-wrap"><button class="icon-btn" id="bellBtn" type="button" title="' +
      esc(t("notifications")) +
      '"><i class="fa-solid fa-bell"></i><span class="dot" id="bellDot"></span></button><div class="popover" id="bellPopover"></div></div>' +
      '<a class="header-user" href="personal-settings.html"><span class="avatar sm">' +
      esc(initials(auth.profile.name)) +
      '</span><span class="header-user-copy"><strong>' +
      esc(auth.profile.name) +
      "</strong><small>" +
      esc(auth.roleLabel()) +
      "</small></span></a>" +
      "</div></header>"
    );
  }

  function buildSearchIndex() {
    const items = [];
    NAV.forEach(function (g) {
      g.items.forEach(function (i) {
        if (i.dept && auth.role !== "admin" && auth.role !== i.dept) return;
        items.push({
          label: t(i.key),
          icon: i.icon,
          href: i.href,
          type: t(g.group),
        });
      });
    });
    store.list("apps").forEach(function (a) {
      items.push({
        label: a.title,
        icon: a.icon || "fa-link",
        href: a.url,
        type: store.categoryName(a.categoryId),
        external: true,
      });
    });
    store.list("phonebook").forEach(function (e) {
      items.push({
        label: e.name,
        icon: "fa-address-book",
        href: "phone-directory.html",
        type: e.position || e.department || "",
      });
    });
    return items;
  }

  function renderSearch(query) {
    const box = document.getElementById("searchResults");
    const q = query.trim().toLowerCase();
    if (!q) {
      box.classList.remove("open");
      box.innerHTML = "";
      return;
    }
    const matches = buildSearchIndex()
      .filter(function (i) {
        return (i.label + " " + i.type).toLowerCase().indexOf(q) >= 0;
      })
      .slice(0, 7);
    box.innerHTML = matches.length
      ? matches
          .map(function (i) {
            return (
              '<a class="search-hit" href="' +
              esc(i.href) +
              '"' +
              (i.external ? ' target="_blank" rel="noopener"' : "") +
              '><i class="fa-solid ' +
              i.icon +
              '"></i><span><strong>' +
              esc(i.label) +
              "</strong><small>" +
              esc(i.type) +
              "</small></span></a>"
            );
          })
          .join("")
      : '<p class="search-empty">' + esc(t("noResults")) + "</p>";
    box.classList.add("open");
  }

  function weatherIcon(code) {
    if (code === 0) return "fa-sun";
    if (code <= 3) return "fa-cloud-sun";
    if (code <= 48) return "fa-cloud";
    if (code <= 67) return "fa-cloud-rain";
    if (code <= 77) return "fa-snowflake";
    if (code <= 82) return "fa-cloud-showers-heavy";
    return "fa-cloud-bolt";
  }

  function tickClock() {
    const clock = document.getElementById("clock");
    if (!clock) return;
    const now = new Date();
    const locale = currentLang === "ar" ? "ar-JO" : "en-GB";
    clock.textContent = now.toLocaleTimeString(locale, {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Amman",
    });
    document.getElementById("date").textContent = now.toLocaleDateString(
      locale,
      {
        weekday: "short",
        day: "2-digit",
        month: "short",
        timeZone: "Asia/Amman",
      },
    );
  }

  function loadWeather() {
    fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=31.9539&longitude=35.9106&current=temperature_2m,weather_code",
    )
      .then(function (r) {
        return r.json();
      })
      .then(function (d) {
        const c = d.current || {};
        document.getElementById("weatherTemp").textContent =
          Math.round(c.temperature_2m) + "°C";
        document.getElementById("weatherIcon").className =
          "fa-solid " + weatherIcon(c.weather_code || 0);
      })
      .catch(function () {
        document.getElementById("weatherTemp").textContent = "--°C";
      });
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const btn = document.getElementById("themeBtn");
    if (btn)
      btn.innerHTML =
        '<i class="fa-solid ' +
        (theme === "dark" ? "fa-sun" : "fa-moon") +
        '"></i>';
    localStorage.setItem("lr_theme", theme);
  }

  function applyAppearance() {
    const s = store.data.settings || {};
    document.documentElement.dataset.accent = s.accent || "burgundy";
    document.documentElement.dataset.density = s.density || "comfortable";
    applyTheme(localStorage.getItem("lr_theme") || s.theme || "light");
  }

  function notificationsPopover() {
    const pop = document.getElementById("bellPopover");
    const items = store
      .list("announcements")
      .slice()
      .sort(function (a, b) {
        return (b.date || "").localeCompare(a.date || "");
      })
      .slice(0, 4);
    pop.innerHTML =
      '<div class="popover-head"><strong>' +
      esc(t("notifications")) +
      "</strong></div>" +
      (items.length
        ? items
            .map(function (a) {
              return (
                '<div class="popover-item"><span class="popover-icon"><i class="fa-solid fa-bullhorn"></i></span><div><strong>' +
                esc(a.title) +
                "</strong><small>" +
                esc(a.author || "") +
                " · " +
                esc(formatDate(a.date, false)) +
                "</small></div></div>"
              );
            })
            .join("")
        : '<p class="popover-empty">' + esc(t("noNotifications")) + "</p>");
  }

  function renderShell(page) {
    const app = document.getElementById("app");
    if (!app) return;
    app.innerHTML =
      sidebar(page) +
      '<div class="app-main">' +
      header(page) +
      '<main class="view" id="view"></main>' +
      '<footer class="app-footer"><span>Le Royal Amman · ' +
      esc(t("footerNote")) +
      "</span><span>" +
      esc(t("version")) +
      " 2.0</span></footer></div>" +
      '<div class="sidebar-scrim" id="sidebarScrim"></div>';

    document.getElementById("langLabel").textContent =
      currentLang === "ar" ? "EN" : "عربي";
    document.getElementById("menuBtn").addEventListener("click", function () {
      document.body.classList.add("nav-open");
    });
    document
      .getElementById("sidebarClose")
      .addEventListener("click", function () {
        document.body.classList.remove("nav-open");
      });
    document
      .getElementById("sidebarScrim")
      .addEventListener("click", function () {
        document.body.classList.remove("nav-open");
      });
    document.getElementById("langBtn").addEventListener("click", function () {
      setLanguage(currentLang === "ar" ? "en" : "ar");
    });
    document.getElementById("themeBtn").addEventListener("click", function () {
      applyTheme(
        document.documentElement.dataset.theme === "dark" ? "light" : "dark",
      );
    });
    document.getElementById("bellBtn").addEventListener("click", function (e) {
      e.stopPropagation();
      notificationsPopover();
      document.getElementById("bellPopover").classList.toggle("open");
    });
    document.addEventListener("click", function (e) {
      const pop = document.getElementById("bellPopover");
      if (pop && !e.target.closest(".popover-wrap"))
        pop.classList.remove("open");
      if (
        !e.target.closest(".global-search") &&
        !e.target.closest(".search-toggle")
      ) {
        const r = document.getElementById("searchResults");
        if (r) r.classList.remove("open");
        if (headerEl) headerEl.classList.remove("search-open");
      }
    });
    const search = document.getElementById("globalSearch");
    const headerEl = app.querySelector(".app-header");
    document
      .getElementById("searchToggle")
      .addEventListener("click", function (e) {
        e.stopPropagation();
        headerEl.classList.toggle("search-open");
        if (headerEl.classList.contains("search-open")) search.focus();
      });
    search.addEventListener("input", function () {
      renderSearch(search.value);
    });
    search.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        search.value = "";
        renderSearch("");
        search.blur();
      }
      if (e.key === "Enter") {
        const first = document.querySelector("#searchResults .search-hit");
        if (first) window.location.href = first.getAttribute("href");
      }
    });
    document
      .querySelectorAll(".nav-item[data-locked]")
      .forEach(function (link) {
        link.addEventListener("click", function (e) {
          e.preventDefault();
          toast(t("accessDenied"), "error");
        });
      });
    const logout = app.querySelector("[data-logout]");
    if (logout)
      logout.addEventListener("click", function (e) {
        e.preventDefault();
        auth.logout();
      });
    tickClock();
    setInterval(tickClock, 30000);
    loadWeather();
    if (window.innerWidth < 1024) document.body.classList.remove("nav-open");
  }

  window.Portal = {
    nav: NAV,
    renderShell: renderShell,
    applyTheme: applyTheme,
    applyAppearance: applyAppearance,
    tickClock: tickClock,
  };
})();
