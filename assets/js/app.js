/* ==========================================================================
   Nexzas Intelligence — Clean Progressive Enhancement
   ========================================================================== */
(() => {
  "use strict";

  const cfg = window.NEXZAS_CONFIG || {
    brandName: "Nexzas Intelligence",
    email: "nexzasintelligence@gmail.com",
    whatsappNumber: "",
    whatsappDefaultMessage: "Hi Nexzas Intelligence, I'd like to start Phase 1 (Pay Later).",
    formEndpoint: ""
  };

  /* 1. Footer Year & Contact Hydration */
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  document.querySelectorAll("[data-email-link]").forEach((el) => {
    el.href = `mailto:${cfg.email}`;
    if (el.hasAttribute("data-email-text")) el.textContent = cfg.email;
  });

  document.querySelectorAll("[data-whatsapp-link]").forEach((el) => {
    if (cfg.whatsappNumber) {
      const msg = encodeURIComponent(cfg.whatsappDefaultMessage);
      el.href = `https://wa.me/${cfg.whatsappNumber.replace(/\D/g, "")}?text=${msg}`;
      el.target = "_blank";
      el.rel = "noopener noreferrer";
    }
  });

  // Floating WhatsApp quick-chat icon (shown on every page)
  if (cfg.whatsappNumber && !document.querySelector(".wa-float")) {
    const waFloat = document.createElement("a");
    waFloat.className = "wa-float";
    waFloat.href = `https://wa.me/${cfg.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(cfg.whatsappDefaultMessage)}`;
    waFloat.target = "_blank";
    waFloat.rel = "noopener noreferrer";
    waFloat.setAttribute("aria-label", "Chat on WhatsApp with Nexzas Intelligence");
    waFloat.title = "Chat on WhatsApp";
    waFloat.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.6 5.96L0 24l6.28-1.65a11.9 11.9 0 0 0 5.78 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.18-3.47-8.42ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.43-9.88 9.89-9.88 2.64 0 5.12 1.03 6.98 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.87-9.88 9.87Zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z"/></svg>`;
    document.body.appendChild(waFloat);
  }

  /* 2. Mobile Navigation Drawer (<dialog> + scroll snap) */
  const drawer = document.getElementById("nav-drawer");
  const openBtn = document.getElementById("drawer-open");
  const closeBtn = document.getElementById("drawer-close");

  if (drawer && openBtn) {
    const scroller = drawer.querySelector(".drawer-scroller");
    const sheet = drawer.querySelector(".drawer-sheet");

    const openDrawer = async () => {
      drawer.showModal();
      if (!CSS.supports("scroll-initial-target", "nearest")) {
        scroller.scrollTo({ left: scroller.offsetWidth, behavior: "instant" });
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }
      scroller.scrollTo({ left: 0, behavior: "auto" });
    };

    const closeDrawer = () => {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: "auto" });
    };

    if (!CSS.supports("animation-timeline: scroll()")) {
      scroller.addEventListener("scroll", () => {
        const w = sheet.offsetWidth || 1;
        drawer.style.setProperty("--drawer-backdrop", String(Math.max(0, Math.min(1, 1 - scroller.scrollLeft / w))));
      });
    }

    const threshold = Math.max(0.01, 1 / Math.max(window.innerWidth, 320));
    new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        if (drawer.open && entry.intersectionRatio < threshold) {
          drawer.close();
          openBtn.setAttribute("aria-expanded", "false");
        }
        if (entry.intersectionRatio === 1) {
          openBtn.setAttribute("aria-expanded", "true");
        }
      },
      { root: drawer, threshold: [threshold, 1] }
    ).observe(sheet);

    openBtn.addEventListener("click", openDrawer);
    closeBtn?.addEventListener("click", closeDrawer);
    drawer.addEventListener("click", (e) => { if (!sheet.contains(e.target)) closeDrawer(); });
    drawer.addEventListener("cancel", (e) => {
      if (e.cancelable) { e.preventDefault(); closeDrawer(); }
    });
    drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeDrawer));
  }

  /* 3. Copy Email Helper */
  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const orig = btn.textContent;
      try {
        await navigator.clipboard.writeText(cfg.email);
        btn.textContent = "Copied";
      } catch (_) {
        btn.textContent = cfg.email;
      }
      setTimeout(() => { btn.textContent = orig; }, 1800);
    });
  });

  /* 4. Hero Multi-Device Showcase Switcher (Business App <-> SCADA / PLC) */
  const heroTabs = document.querySelectorAll(".showcase-tab[data-view]");
  const chromeTitle = document.getElementById("device-title");
  const chromeStatus = document.getElementById("device-status");
  const kpiWrap = document.getElementById("device-kpis");
  const tableWrap = document.getElementById("device-table-body");
  const tableHeads = document.getElementById("device-table-head");
  const stripText = document.getElementById("device-strip-text");
  const simBtn = document.getElementById("device-sim-btn");

  const HERO_VIEWS = {
    scada: {
      title: "nexzas-ops / plant-scada-view",
      status: "● OPC UA · CONNECTED",
      kpis: [
        { label: "Cold Room #2", val: "4.1 °C", sub: "Within range", warn: false },
        { label: "Line 03 OEE", val: "94.2%", sub: "+3.1% vs shift", warn: false },
        { label: "Active Units", val: "14 / 14", sub: "0 faults", warn: false }
      ],
      heads: ["Station", "Protocol", "Status"],
      rows: [
        ["Line 01 — Packaging", "Siemens / OPC UA", "Running", false],
        ["Cold Room #2", "Modbus TCP", "2–6 °C OK", false],
        ["Utility Compressor", "Delta / RS-485", "Service Due", true]
      ],
      strip: "Threshold alerts dispatch instantly to Web, Mobile (iOS/Android) & WhatsApp.",
      simLabel: "Test Alert"
    },
    business: {
      title: "nexzas-portal / operations-suite",
      status: "● SYNCED · LIVE",
      kpis: [
        { label: "Open Orders", val: "128", sub: "19 due today", warn: false },
        { label: "On-Time Rate", val: "97.8%", sub: "Last 30 days", warn: false },
        { label: "Pending Approvals", val: "6", sub: "Needs review", warn: true }
      ],
      heads: ["Module", "Channel", "Status"],
      rows: [
        ["Dealer Ordering Portal", "Web + Mobile", "Active", false],
        ["Field Dispatch App", "iOS / Android", "Synced", false],
        ["Daily Summary Report", "Auto PDF", "Scheduled", false]
      ],
      strip: "Standalone software delivered across Web, Desktop & Mobile (iOS/Android).",
      simLabel: "Preview Digest"
    }
  };

  let activeView = "scada";
  let alertOn = false;

  const renderHeroDevice = (viewKey) => {
    const v = HERO_VIEWS[viewKey];
    if (!v || !kpiWrap || !tableWrap || !tableHeads) return;
    activeView = viewKey;
    alertOn = false;

    chromeTitle.textContent = v.title;
    chromeStatus.textContent = v.status;
    kpiWrap.innerHTML = v.kpis
      .map(
        (k) => `<div class="ui-kpi${k.warn ? " warn" : ""}"><small>${k.label}</small><strong>${k.val}</strong><span>${k.sub}</span></div>`
      )
      .join("");
    tableHeads.innerHTML = v.heads.map((h) => `<th>${h}</th>`).join("");
    tableWrap.innerHTML = v.rows
      .map(
        ([a, b, c, w]) =>
          `<tr><td>${a}</td><td>${b}</td><td><span class="status-dot${w ? " amber" : ""}">${c}</span></td></tr>`
      )
      .join("");
    stripText.textContent = v.strip;
    simBtn.textContent = v.simLabel;
  };

  if (heroTabs.length) {
    heroTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        heroTabs.forEach((t) => t.setAttribute("aria-selected", t === tab ? "true" : "false"));
        renderHeroDevice(tab.dataset.view);
      });
    });

    simBtn?.addEventListener("click", () => {
      alertOn = !alertOn;
      if (activeView === "scada") {
        if (alertOn) {
          stripText.textContent = "WhatsApp Alert Dispatched: Cold Room #2 hit 8.2 °C — supervisor notified.";
          simBtn.textContent = "Reset";
          const first = kpiWrap.querySelector(".ui-kpi");
          if (first) {
            first.classList.add("warn");
            first.querySelector("strong").textContent = "8.2 °C";
            first.querySelector("span").textContent = "Threshold breached";
          }
        } else {
          renderHeroDevice("scada");
        }
      } else {
        if (alertOn) {
          stripText.textContent = "08:00 AM Digest Ready: 128 orders · 19 dispatches · 6 approvals attached as PDF.";
          simBtn.textContent = "Reset";
        } else {
          renderHeroDevice("business");
        }
      }
    });
  }

  /* 5. Samsara-Style [+] Split-Pane Capability Explorer */
  const expTriggers = document.querySelectorAll(".explorer-trigger[data-exp]");
  const expStage = document.getElementById("explorer-stage");
  const stageImg = document.getElementById("stage-img");
  const stageKicker = document.getElementById("stage-kicker");
  const stageTitle = document.getElementById("stage-title");
  const stageDesc = document.getElementById("stage-desc");
  const stageSpecs = document.getElementById("stage-specs");

  const EXP_DATA = {
    apps: {
      img: "/assets/images/web-mobile-apps.svg",
      alt: "Standalone Web, Desktop, and Mobile App showcase",
      kicker: "Track A · Standalone Software",
      title: "Web, Desktop & Mobile Apps (iOS/Android)",
      desc: "Clean, scalable business software delivered without hardware dependencies — ready to grow from Phase 1 into enterprise production.",
      specs: [
        "Customer & admin web portals built for speed and search visibility",
        "Cross-platform Mobile Apps (iOS & Android) with offline sync",
        "Windows & macOS desktop tools for operations & local databases"
      ]
    },
    iot: {
      img: "/assets/images/iot-machines.svg",
      alt: "IoT, Embedded, and Machine Automation architecture",
      kicker: "Track B · Software + Machines",
      title: "IoT, Embedded & Machine Automation",
      desc: "Connect OEM equipment, sensors, and embedded controllers directly to live cloud dashboards, companion apps, and automated control logic.",
      specs: [
        "Embedded controller interfacing with safe local buffering",
        "White-label OEM machine companion apps for iOS, Android & Web",
        "Real-time fault alerts and GMP / HACCP / pharma PDF audit reports"
      ]
    },
    scada: {
      img: "/assets/images/iot-machines.svg",
      alt: "Web SCADA and PLC monitoring dashboard flow",
      kicker: "Track B · Industrial Control",
      title: "Web SCADA & PLC Integration",
      desc: "Modern operator dashboards, alarm management, and shift logging across 10 major PLC and industrial automation ecosystems.",
      specs: [
        "Siemens, Rockwell (Allen-Bradley), Schneider, Mitsubishi, ABB & more",
        "OPC UA, Modbus TCP/RTU, MQTT (TLS), RS-232/485 & BLE",
        "Browser & mobile visibility without replacing existing plant hardware"
      ]
    },
    ai: {
      img: "/assets/images/ai-automation.svg",
      alt: "AI workflow automation and legacy modernization pipeline",
      kicker: "Automation & Upgrade",
      title: "AI Automation & Legacy Modernization",
      desc: "Eliminate manual spreadsheets, connect ERP/accounting systems, and upgrade aging software module by module with zero downtime.",
      specs: [
        "Instant automated shift digests & compliance reports on WhatsApp/Email",
        "Document extraction, anomaly alerts & AI-assisted workflows",
        "Zero-downtime API bridges, security hardening & AMC support"
      ]
    },
    students: {
      img: "/assets/images/web-mobile-apps.svg",
      alt: "Custom and ready college software and IoT projects",
      kicker: "Students & Academia",
      title: "Custom & Ready College Projects + Consultation",
      desc: "Practical final-year and capstone projects across Standalone Software or IoT/Embedded/SCADA/PLC — delivered with real mentoring.",
      specs: [
        "Customized or ready-to-run Web, Desktop, Mobile & IoT projects",
        "1-on-1 architecture consultation, code walkthroughs & debugging",
        "Deployment help, documentation guidance & viva/demo preparation"
      ]
    }
  };

  if (expTriggers.length && expStage && stageImg && stageTitle && stageDesc && stageSpecs) {
    expTriggers.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.exp;
        const data = EXP_DATA[key];
        if (!data) return;

        expTriggers.forEach((b) => {
          const isActive = b === btn;
          b.setAttribute("aria-expanded", String(isActive));
          const plus = b.querySelector(".explorer-plus");
          if (plus) plus.textContent = isActive ? "−" : "+";
          const panel = document.getElementById(b.getAttribute("aria-controls"));
          if (panel) panel.hidden = !isActive;
        });

        expStage.classList.add("is-swapping");
        setTimeout(() => {
          stageImg.src = data.img;
          stageImg.alt = data.alt;
          stageKicker.textContent = data.kicker;
          stageTitle.textContent = data.title;
          stageDesc.textContent = data.desc;
          stageSpecs.innerHTML = data.specs.map((s) => `<li>${s}</li>`).join("");
          expStage.classList.remove("is-swapping");
        }, 160);
      });
    });
  }

  /* 5b. Searchable Country & City Combobox Dropdowns (222 countries + all cities) */
  function createSearchableCombo({ rootId, inputId, listId, getItems, onSelect, emptyText }) {
    const root = document.getElementById(rootId);
    const input = document.getElementById(inputId);
    const list = document.getElementById(listId);
    const toggleBtn = root?.querySelector(".combo-toggle");
    if (!root || !input || !list) return null;

    let activeIndex = -1;
    let currentMatches = [];

    const close = () => {
      list.hidden = true;
      root.classList.remove("is-open");
      input.setAttribute("aria-expanded", "false");
      activeIndex = -1;
    };

    const highlight = (idx) => {
      const opts = list.querySelectorAll(".combo-option");
      opts.forEach((o, i) => o.classList.toggle("is-active", i === idx));
      if (idx >= 0 && opts[idx]) {
        opts[idx].scrollIntoView({ block: "nearest" });
      }
      activeIndex = idx;
    };

    const render = (query = "") => {
      const items = getItems() || [];
      const q = query.trim().toLowerCase();
      let matches;
      if (!q) {
        matches = items.slice(0, 80);
      } else {
        const starts = [];
        const contains = [];
        for (let i = 0; i < items.length; i++) {
          const lower = items[i].toLowerCase();
          if (lower.startsWith(q)) starts.push(items[i]);
          else if (lower.includes(q)) contains.push(items[i]);
        }
        matches = starts.concat(contains).slice(0, 80);
      }
      currentMatches = matches;
      activeIndex = -1;

      if (!matches.length) {
        list.innerHTML = `<li class="combo-empty">${items.length ? "No exact match — you can keep what you typed" : emptyText}</li>`;
      } else {
        const frag = document.createDocumentFragment();
        matches.forEach((val, idx) => {
          const li = document.createElement("li");
          li.className = "combo-option";
          li.setAttribute("role", "option");
          li.dataset.idx = String(idx);
          li.textContent = val;
          li.addEventListener("mousedown", (e) => {
            e.preventDefault();
            choose(val);
          });
          frag.appendChild(li);
        });
        list.innerHTML = "";
        list.appendChild(frag);
      }

      list.hidden = false;
      root.classList.add("is-open");
      input.setAttribute("aria-expanded", "true");
    };

    const choose = (val) => {
      input.value = val;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      close();
      if (onSelect) onSelect(val);
    };

    input.addEventListener("focus", () => render(input.value));
    input.addEventListener("input", () => render(input.value));
    input.addEventListener("keydown", (e) => {
      if (list.hidden && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        render(input.value);
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (currentMatches.length) highlight((activeIndex + 1) % currentMatches.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (currentMatches.length) highlight((activeIndex - 1 + currentMatches.length) % currentMatches.length);
      } else if (e.key === "Enter" && !list.hidden && activeIndex >= 0 && currentMatches[activeIndex]) {
        e.preventDefault();
        choose(currentMatches[activeIndex]);
      } else if (e.key === "Escape") {
        close();
      }
    });
    input.addEventListener("blur", () => setTimeout(close, 120));

    toggleBtn?.addEventListener("mousedown", (e) => {
      e.preventDefault();
      if (list.hidden) {
        input.focus();
        render("");
      } else {
        close();
      }
    });

    return { render, close };
  }

  const cityHint = document.getElementById("city-hint");
  const cityInputEl = document.getElementById("inq-city");
  const countryList = Array.isArray(window.NEXZAS_COUNTRIES) ? window.NEXZAS_COUNTRIES : [];
  const cityCache = new Map();
  let currentCities = [];
  let selectedCountry = "";

  const loadCitiesForCountry = async (country) => {
    selectedCountry = country;
    currentCities = [];
    if (cityInputEl) cityInputEl.value = "";
    if (!country) {
      if (cityHint) cityHint.textContent = "Select a country first";
      return;
    }
    if (cityCache.has(country)) {
      currentCities = cityCache.get(country);
      if (cityHint) {
        cityHint.textContent = currentCities.length
          ? "Search or type your city if not listed"
          : "Type your city name directly";
      }
      return;
    }
    if (cityHint) cityHint.textContent = `Loading cities for ${country}…`;
    try {
      const res = await fetch("https://countriesnow.space/api/v0.1/countries/cities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ country })
      });
      if (!res.ok) throw new Error("API error");
      const json = await res.json();
      const cities = Array.isArray(json.data) ? json.data.sort((a, b) => a.localeCompare(b)) : [];
      cityCache.set(country, cities);
      if (selectedCountry === country) {
        currentCities = cities;
        if (cityHint) {
          cityHint.textContent = cities.length
            ? "Search or type your city if not listed"
            : "Type your city name directly";
        }
        if (cityCombo && document.activeElement === cityInputEl) {
          cityCombo.render(cityInputEl.value);
        }
      }
    } catch (_) {
      if (selectedCountry === country && cityHint) {
        cityHint.textContent = "Type your city name directly";
      }
    }
  };

  createSearchableCombo({
    rootId: "country-combo",
    inputId: "inq-country",
    listId: "country-listbox",
    getItems: () => countryList,
    onSelect: (val) => loadCitiesForCountry(val),
    emptyText: "No countries available"
  });

  const cityCombo = createSearchableCombo({
    rootId: "city-combo",
    inputId: "inq-city",
    listId: "city-listbox",
    getItems: () => currentCities,
    emptyText: "Select a country above to load its cities"
  });

  /* 6. Accessible Form Validation (:user-invalid + ARIA live sync) & Submit */
  const form = document.getElementById("inquiry-form");
  if (form) {
    const announcer = document.createElement("div");
    announcer.setAttribute("aria-live", "polite");
    announcer.classList.add("visually-hidden");
    document.body.append(announcer);

    let announceTimer;
    let announcedField;
    const flagged = new WeakSet();
    const announced = new WeakSet();
    const hasUserInvalid = CSS.supports("selector(:user-invalid)");
    const dirtyState = new WeakMap();

    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
      else el.removeAttribute("aria-describedby");
    };

    const spokenText = (node) => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      copy.querySelectorAll('[role="img"][aria-label]').forEach((n) =>
        n.replaceWith(`${n.getAttribute("aria-label")}: `)
      );
      return copy.textContent.replace(/\s+/g, " ").trim();
    };

    const announceError = (el) => {
      const error = document.getElementById(el.dataset.error);
      if (!error) return;
      const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : "";
      clearTimeout(announceTimer);
      announcer.textContent = "";
      announcedField = el;
      announceTimer = setTimeout(() => { announcer.textContent = label + spokenText(error); }, 450);
    };

    const syncAria = (el, announce = false) => {
      if (!el.matches?.("input, select, textarea")) return;
      const invalid = hasUserInvalid
        ? el.matches(":user-invalid")
        : el.classList.contains("user-invalid-fallback");
      if (invalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute("aria-invalid", "true");
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
        el.setAttribute("aria-invalid", "false");
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = "";
        }
      }
    };

    form.querySelectorAll("input, select, textarea").forEach((el) => syncAria(el));

    if (!hasUserInvalid) {
      const updateFallback = (input) => {
        const isValid = input.validity.valid;
        input.classList.toggle("user-invalid-fallback", !isValid);
        input.classList.toggle("user-valid-fallback", isValid);
        syncAria(input, !isValid);
      };
      form.addEventListener("blur", (e) => {
        const el = e.target;
        if (!el.checkValidity) return;
        const st = dirtyState.get(el) || { interacted: false, blurred: false };
        st.blurred = true;
        dirtyState.set(el, st);
        if (st.interacted) updateFallback(el);
      }, true);
      form.addEventListener("input", (e) => {
        const el = e.target;
        if (!el.checkValidity) return;
        const st = dirtyState.get(el) || { interacted: false, blurred: false };
        st.interacted = true;
        dirtyState.set(el, st);
        if (st.blurred) updateFallback(el);
      });
      form.addEventListener("invalid", (e) => {
        dirtyState.set(e.target, { interacted: true, blurred: true });
        updateFallback(e.target);
      }, true);
    } else {
      form.addEventListener("blur", (e) => syncAria(e.target, true), true);
      form.addEventListener("input", (e) => { if (e.target.hasAttribute("aria-invalid")) syncAria(e.target); });
      form.addEventListener("change", (e) => syncAria(e.target, true), true);
      form.addEventListener("invalid", (e) => { announced.add(e.target); syncAria(e.target); }, true);
    }

    const resultBox = document.getElementById("form-result");
    const submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }

      const fd = new FormData(form);
      const name = String(fd.get("name") || "").trim();
      const email = String(fd.get("email") || "").trim();
      const country = String(fd.get("country") || "Not specified").trim();
      const city = String(fd.get("city") || "Not specified").trim();
      const service = String(fd.get("service") || "General Project");
      const message = String(fd.get("message") || "").trim();

      const summary = [
        "New Phase 1 Inquiry — Nexzas Intelligence",
        `Name: ${name}`,
        `Email: ${email}`,
        `Country: ${country}`,
        `City: ${city}`,
        `Track: ${service}`,
        `Summary: ${message}`
      ].join("\n");

      if (cfg.formEndpoint) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
        try {
          const res = await fetch(cfg.formEndpoint, {
            method: "POST",
            body: fd,
            headers: { Accept: "application/json" }
          });
          if (!res.ok) throw new Error("Network error");
          if (resultBox) {
            resultBox.hidden = false;
            resultBox.innerHTML = `<h4>Inquiry received — thank you, ${name.replace(/</g, "&lt;")}.</h4><p>We'll reply to <strong>${email.replace(/</g, "&lt;")}</strong> within 1 business day to schedule your 10-minute scope call.</p>`;
          }
          form.reset();
        } catch (_) {
          if (resultBox) {
            resultBox.hidden = false;
            resultBox.innerHTML = `<h4>Quick handoff ready</h4><p>Send your brief directly via email below:</p><a class="btn btn-primary btn-sm" href="mailto:${cfg.email}?subject=${encodeURIComponent(`Phase 1 Inquiry: ${service}`)}&body=${encodeURIComponent(summary)}">Send via Email App</a>`;
          }
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = "Start Phase 1 — Pay Later";
        }
        return;
      }

      const mailtoHref = `mailto:${cfg.email}?subject=${encodeURIComponent(`Phase 1 Inquiry: ${service} — ${name}`)}&body=${encodeURIComponent(summary)}`;
      const waBtn = cfg.whatsappNumber
        ? `<a class="btn btn-outline-light btn-sm" target="_blank" rel="noopener noreferrer" href="https://wa.me/${cfg.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(summary)}">Send via WhatsApp</a>`
        : "";

      if (resultBox) {
        resultBox.hidden = false;
        resultBox.innerHTML = `<h4>Your brief is ready, ${name.replace(/</g, "&lt;")}.</h4><p>Send it below — we respond within 1 business day with times for your 10-minute scope call.</p><div class="btn-group"><a class="btn btn-primary btn-sm" href="${mailtoHref}">Send via Email App</a>${waBtn}</div>`;
        resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }

  /* 7. Fallback Scroll Reveal Observer */
  if (
    !CSS.supports("(animation-timeline: view()) and (animation-range: entry)") &&
    window.matchMedia("(prefers-reduced-motion: no-preference)").matches
  ) {
    const reveals = document.querySelectorAll(".reveal");
    if (reveals.length && "IntersectionObserver" in window) {
      document.documentElement.classList.add("js-reveal-ready");
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      reveals.forEach((el) => io.observe(el));
    }
  }
})();
