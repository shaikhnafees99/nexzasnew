/* ==========================================================================
   Nexzas Intelligence — Sci-Fi Command-Center Progressive Enhancement
   Constellation HUD · Orbital Ticker · 3-Tab Console · 6-Track Explorer
   Searchable Worldwide Country & City · WCAG Motion Pause/Play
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

  const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMotionPaused = () =>
    document.documentElement.classList.contains("motion-paused") || prefersReduced();

  /* 0. Helper: strict HTML escaping for user-entered strings */
  const escapeHtml = (str) =>
    String(str).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch]));

  /* 0a. WCAG 2.2.2 Motion Pause/Play Control */
  const motionBtns = document.querySelectorAll("[data-motion-toggle]");
  const syncMotionButtons = (paused) => {
    document.documentElement.classList.toggle("motion-paused", paused);
    motionBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(paused));
      btn.setAttribute("aria-label", paused ? "Resume animations" : "Pause animations");
      btn.title = paused ? "Resume animations" : "Pause animations";
    });
  };
  if (motionBtns.length) {
    let saved = null;
    try { saved = localStorage.getItem("nexzas_motion_paused"); } catch (_) {}
    if (saved === "1") syncMotionButtons(true);
    motionBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = !document.documentElement.classList.contains("motion-paused");
        syncMotionButtons(next);
        try { localStorage.setItem("nexzas_motion_paused", next ? "1" : "0"); } catch (_) {}
      });
    });
  }

  /* 0b. Scroll Laser Progress Fallback (when animation-timeline: scroll() unavailable) */
  const laser = document.querySelector(".scroll-laser");
  if (laser && !CSS.supports("animation-timeline: scroll()")) {
    const updateLaser = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const pct = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
      laser.style.transform = `scaleX(${pct})`;
    };
    window.addEventListener("scroll", updateLaser, { passive: true });
    updateLaser();
  }

  /* 0c. Hero Holographic Constellation Canvas (auto-pauses offscreen/hidden/paused) */
  const heroCanvas = document.getElementById("hero-canvas");
  if (heroCanvas) {
    const ctx = heroCanvas.getContext("2d");
    const heroSection = heroCanvas.closest(".hero");
    let nodes = [];
    let rafId = null;
    let inView = true;
    let width = 0;
    let height = 0;

    const initNodes = () => {
      const rect = heroCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 320);
      height = Math.max(rect.height, 320);
      heroCanvas.width = Math.round(width * dpr);
      heroCanvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 700 ? 24 : 46;
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.34,
        r: Math.random() * 1.8 + 1,
        amber: i % 6 === 0
      }));
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const maxDist = width < 700 ? 95 : 138;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (!isMotionPaused()) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < 0 || a.x > width) a.vx *= -1;
          if (a.y < 0 || a.y > height) a.vy *= -1;
        }
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = a.amber ? "rgba(255, 170, 0, 0.72)" : "rgba(0, 229, 255, 0.72)";
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < maxDist) {
            const alpha = (1 - d / maxDist) * 0.24;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle =
              a.amber || b.amber
                ? `rgba(255, 170, 0, ${alpha.toFixed(3)})`
                : `rgba(0, 229, 255, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      if (inView && !document.hidden) {
        rafId = requestAnimationFrame(drawFrame);
      } else {
        rafId = null;
      }
    };

    initNodes();
    drawFrame();

    window.addEventListener("resize", () => {
      initNodes();
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && inView && !rafId) rafId = requestAnimationFrame(drawFrame);
    });
    if ("IntersectionObserver" in window && heroSection) {
      new IntersectionObserver(
        (entries) => {
          inView = Boolean(entries[0]?.isIntersecting);
          if (inView && !document.hidden && !rafId) rafId = requestAnimationFrame(drawFrame);
        },
        { threshold: 0.02 }
      ).observe(heroSection);
    }
  }

  /* 0d. Hero Rotating Discipline Ticker */
  const heroTicker = document.getElementById("hero-ticker");
  if (heroTicker) {
    const disciplines = [
      "IT Solutions & Software",
      "UI/UX Design & Branding",
      "Digital Marketing & SEO",
      "Standalone Web, Desktop & Mobile",
      "IoT, Embedded & Machine Automation",
      "SCADA, PLC & Factory Control",
      "College Projects & Consultation"
    ];
    let tickerIdx = 0;
    setInterval(() => {
      if (isMotionPaused() || document.hidden) return;
      heroTicker.classList.add("is-swapping");
      setTimeout(() => {
        tickerIdx = (tickerIdx + 1) % disciplines.length;
        heroTicker.textContent = disciplines[tickerIdx];
        heroTicker.classList.remove("is-swapping");
      }, 240);
    }, 2800);
  }

  /* 0e. Magnetic Spotlight Hover Tracking & Subtle 3D Tilt */
  document.querySelectorAll(".hud-spot").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      if (isMotionPaused()) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
      card.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
    });
  });

  const deviceFrame = document.querySelector(".device-frame");
  if (deviceFrame && window.matchMedia("(pointer: fine)").matches) {
    deviceFrame.addEventListener("pointermove", (e) => {
      if (isMotionPaused()) return;
      const r = deviceFrame.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      deviceFrame.style.transform = `perspective(1000px) rotateY(${(px * 6).toFixed(2)}deg) rotateX(${(-py * 5).toFixed(2)}deg)`;
    });
    deviceFrame.addEventListener("pointerleave", () => {
      deviceFrame.style.transform = "";
    });
  }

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

  /* 4. Hero 3-Tab Command Console (SCADA / PLC · Business App · UI/UX & Growth) */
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
      title: "nexzas-ops // plant-scada-hud",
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
      title: "nexzas-portal // ops-suite",
      status: "● SYNCED · LIVE",
      kpis: [
        { label: "Open Orders", val: "128", sub: "19 due today", warn: false },
        { label: "On-Time Rate", val: "97.8%", sub: "Last 30 days", warn: false },
        { label: "Approvals", val: "6", sub: "Needs review", warn: true }
      ],
      heads: ["Module", "Channel", "Status"],
      rows: [
        ["Dealer Ordering Portal", "Web + Mobile", "Active", false],
        ["Field Dispatch App", "iOS / Android", "Synced", false],
        ["Daily Executive Digest", "Auto PDF", "Scheduled", false]
      ],
      strip: "Standalone IT & business software delivered across Web, Desktop & Mobile (iOS/Android).",
      simLabel: "Preview Digest"
    },
    growth: {
      title: "nexzas-growth // uiux-seo-hud",
      status: "● CAMPAIGNS · ACTIVE",
      kpis: [
        { label: "Organic Reach", val: "+214%", sub: "Technical SEO", warn: false },
        { label: "Conv. Rate", val: "4.8%", sub: "UI/UX redesign", warn: false },
        { label: "Ad Campaigns", val: "5.2x", sub: "ROAS active", warn: true }
      ],
      heads: ["Stream", "Focus", "Status"],
      rows: [
        ["UI/UX Design System", "Prototypes + Flows", "Approved", false],
        ["Search & Content SEO", "Global Rankings", "Climbing", false],
        ["Performance & Social", "Lead Generation", "Optimizing", true]
      ],
      strip: "High-converting UI/UX design paired with SEO, social media & performance marketing.",
      simLabel: "Boost Signal"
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
      } else if (activeView === "business") {
        if (alertOn) {
          stripText.textContent = "08:00 AM Digest Ready: 128 orders · 19 dispatches · 6 approvals attached as PDF.";
          simBtn.textContent = "Reset";
        } else {
          renderHeroDevice("business");
        }
      } else {
        if (alertOn) {
          stripText.textContent = "Campaign Signal: +38 qualified leads captured via redesigned funnel & SEO landing pages.";
          simBtn.textContent = "Reset";
          const second = kpiWrap.querySelectorAll(".ui-kpi")[1];
          if (second) {
            second.querySelector("strong").textContent = "6.1%";
            second.querySelector("span").textContent = "Live lift";
          }
        } else {
          renderHeroDevice("growth");
        }
      }
    });
  }

  /* 5. [+] Split-Pane Capability Explorer (6 Tracks) */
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
      kicker: "Track 01 · IT & Standalone Software",
      title: "Web, Desktop & Mobile Apps (iOS/Android)",
      desc: "Clean, scalable business software delivered without hardware dependencies — ready to grow from Phase 1 into enterprise production.",
      specs: [
        "Customer & admin web portals engineered for speed and search visibility",
        "Cross-platform Mobile Apps (iOS & Android) with offline sync",
        "Windows & macOS desktop tools for operations & local databases"
      ]
    },
    iot: {
      img: "/assets/images/iot-machines.svg",
      alt: "IoT, Embedded, and Machine Automation architecture",
      kicker: "Track 02 · Software + Machines",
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
      kicker: "Track 02 · Industrial Control",
      title: "Web SCADA & PLC Integration",
      desc: "Modern operator dashboards, alarm management, and shift logging across 10 major PLC and industrial automation ecosystems.",
      specs: [
        "Siemens, Rockwell (Allen-Bradley), Schneider, Mitsubishi, ABB & more",
        "OPC UA, Modbus TCP/RTU, MQTT (TLS), RS-232/485 & BLE",
        "Browser & mobile visibility without replacing existing plant hardware"
      ]
    },
    uiux: {
      img: "/assets/images/ui-ux-marketing.svg",
      alt: "UI/UX Design Systems, SEO, and Digital Marketing Analytics HUD",
      kicker: "Track 03 · UI/UX Design & Digital Marketing",
      title: "UI/UX Design, Branding & Digital Marketing",
      desc: "Futuristic, conversion-first interfaces paired with technical SEO, social media campaigns, and measurable performance marketing.",
      specs: [
        "Wireframing, interactive prototypes, design systems & brand identity",
        "Technical & on-page SEO engineered to rank globally",
        "Social media, paid performance ads & conversion rate optimization"
      ]
    },
    ai: {
      img: "/assets/images/ai-automation.svg",
      alt: "AI workflow automation and legacy modernization pipeline",
      kicker: "Automation & Upgrade",
      title: "AI Automation & Legacy Modernization",
      desc: "Eliminate manual spreadsheets, connect ERP/accounting systems, and upgrade aging software module by module with zero downtime.",
      specs: [
        "Automated shift digests & compliance reports on WhatsApp/Email",
        "Document extraction, anomaly alerts & AI-assisted workflows",
        "Zero-downtime API bridges, security hardening & AMC support"
      ]
    },
    students: {
      img: "/assets/images/web-mobile-apps.svg",
      alt: "Custom and ready college software and IoT projects",
      kicker: "Students & Academia",
      title: "Custom & Ready College Projects + Consultation",
      desc: "Practical final-year and capstone projects across Standalone Software, UI/UX, or IoT/Embedded/SCADA/PLC — delivered with real mentoring.",
      specs: [
        "Customized or ready-to-run Web, Desktop, Mobile & IoT projects",
        "1-on-1 architecture consultation, walkthroughs & debugging",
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
  function createSearchableCombo({ rootId, inputId, listId, getItems, onSelect, onClear, emptyText }) {
    const root = document.getElementById(rootId);
    const input = document.getElementById(inputId);
    const list = document.getElementById(listId);
    const toggleBtn = root?.querySelector(".combo-toggle");
    const clearBtn = root?.querySelector(".combo-clear");
    if (!root || !input || !list) return null;

    const syncClearBtn = () => {
      if (clearBtn) clearBtn.hidden = !input.value;
    };
    syncClearBtn();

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
      syncClearBtn();
      input.dispatchEvent(new Event("input", { bubbles: true }));
      close();
      if (onSelect) onSelect(val);
    };

    input.addEventListener("focus", () => render(input.value));
    input.addEventListener("input", () => {
      syncClearBtn();
      render(input.value);
    });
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

    clearBtn?.addEventListener("mousedown", (e) => {
      e.preventDefault();
      input.value = "";
      syncClearBtn();
      if (onClear) onClear();
      input.focus();
      render("");
    });

    clearBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      if (!input.value) return;
      input.value = "";
      syncClearBtn();
      if (onClear) onClear();
      input.focus();
      render("");
    });

    toggleBtn?.addEventListener("mousedown", (e) => {
      e.preventDefault();
      if (list.hidden) {
        input.focus();
        render("");
      } else {
        close();
      }
    });

    return { render, close, syncClearBtn };
  }

  const cityHint = document.getElementById("city-hint");
  const cityInputEl = document.getElementById("inq-city");
  const dialInputEl = document.getElementById("inq-dial");
  const phoneHint = document.getElementById("phone-hint");
  const countryList = Array.isArray(window.NEXZAS_COUNTRIES) ? window.NEXZAS_COUNTRIES : [];
  const dialCodes = window.NEXZAS_DIAL_CODES && typeof window.NEXZAS_DIAL_CODES === "object" ? window.NEXZAS_DIAL_CODES : {};
  const cityCache = new Map();
  let currentCities = [];
  let selectedCountry = "";

  const applyDialCode = (country) => {
    if (!dialInputEl) return;
    const code = dialCodes[country] || "";
    dialInputEl.value = code;
    if (phoneHint) {
      phoneHint.textContent = code
        ? `${country} (${code}) code added — phone number is optional`
        : "Country code updates automatically when you select a country";
    }
  };

  const loadCitiesForCountry = async (country) => {
    selectedCountry = country;
    currentCities = [];
    if (cityInputEl) {
      cityInputEl.value = "";
      cityCombo?.syncClearBtn?.();
    }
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

  const countryCombo = createSearchableCombo({
    rootId: "country-combo",
    inputId: "inq-country",
    listId: "country-listbox",
    getItems: () => countryList,
    onSelect: (val) => {
      applyDialCode(val);
      loadCitiesForCountry(val);
    },
    onClear: () => {
      selectedCountry = "";
      currentCities = [];
      applyDialCode("");
      if (cityInputEl) {
      cityInputEl.value = "";
      cityCombo?.syncClearBtn?.();
    }
      if (cityHint) cityHint.textContent = "Select a country first";
      cityCombo?.syncClearBtn?.();
    },
    emptyText: "No countries available"
  });

  const cityCombo = createSearchableCombo({
    rootId: "city-combo",
    inputId: "inq-city",
    listId: "city-listbox",
    getItems: () => currentCities,
    emptyText: "Select a country above to load its cities"
  });

  // Also apply dial code if user types an exact country name manually
  const countryInputEl = document.getElementById("inq-country");
  countryInputEl?.addEventListener("input", () => {
    const typed = countryInputEl.value.trim().toLowerCase();
    const exact = countryList.find((c) => c.toLowerCase() === typed);
    if (exact) applyDialCode(exact);
    else if (!typed) applyDialCode("");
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
      const dial = String(fd.get("country_code") || "").trim();
      const phone = String(fd.get("phone") || "").trim();
      const contactNo = phone ? [dial, phone].filter(Boolean).join(" ") : "Not provided";
      const service = String(fd.get("service") || "General Project");
      const message = String(fd.get("message") || "").trim();

      const summary = [
        "New Phase 1 Inquiry — Nexzas Intelligence",
        `Name: ${name}`,
        `Email: ${email}`,
        `Contact No: ${contactNo}`,
        `Country: ${country}`,
        `City: ${city}`,
        `Track: ${service}`,
        `Summary: ${message}`
      ].join("\n");

      if (cfg.formEndpoint) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
        try {
          const payload = new FormData(form);
          if (phone) payload.set("contact_no", contactNo);
          payload.delete("country_code");
          payload.delete("phone");
          payload.append("_subject", `New Inquiry: ${service} — ${name}`);
          if (cfg.formEndpoint.includes("formsubmit.co")) {
            payload.append("_template", "table");
            payload.append("_captcha", "false");
          }
          const res = await fetch(cfg.formEndpoint, {
            method: "POST",
            body: payload,
            headers: { Accept: "application/json" }
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || data.ok === false || data.success === "false" || data.success === false) {
            throw new Error(data.message || "Form submission failed");
          }
          if (resultBox) {
            const waFollow = cfg.whatsappNumber
              ? ` <a class="btn btn-outline-light btn-sm" style="margin-top:0.65rem;" target="_blank" rel="noopener noreferrer" href="https://wa.me/${cfg.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(summary)}">Also Ping on WhatsApp</a>`
              : "";
            resultBox.hidden = false;
            resultBox.innerHTML = `<h4>Inquiry sent — thank you, ${escapeHtml(name)}.</h4><p>We received your brief and will reply to <strong>${escapeHtml(email)}</strong> within 1 business day.</p>${waFollow}`;
            resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
          form.reset();
          if (dialInputEl) dialInputEl.value = "";
          if (cityHint) cityHint.textContent = "Select a country first";
          if (phoneHint) phoneHint.textContent = "Country code updates automatically when you select a country";
          countryCombo?.syncClearBtn?.();
          cityCombo?.syncClearBtn?.();
        } catch (_) {
          if (resultBox) {
            const waFollow = cfg.whatsappNumber
              ? `<a class="btn btn-outline-light btn-sm" target="_blank" rel="noopener noreferrer" href="https://wa.me/${cfg.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(summary)}">Send via WhatsApp</a>`
              : "";
            resultBox.hidden = false;
            resultBox.innerHTML = `<h4>Quick handoff ready</h4><p>Send your brief directly via email or WhatsApp below:</p><div class="btn-group"><a class="btn btn-primary btn-sm" href="mailto:${encodeURIComponent(cfg.email)}?subject=${encodeURIComponent(`Project Inquiry: ${service} — ${name}`)}&body=${encodeURIComponent(summary)}">Send via Email App</a>${waFollow}</div>`;
            resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = "Start Phase 1 — Pay Later";
        }
        return;
      }

      const mailtoHref = `mailto:${encodeURIComponent(cfg.email)}?subject=${encodeURIComponent(`Phase 1 Inquiry: ${service} — ${name}`)}&body=${encodeURIComponent(summary)}`;
      const waBtn = cfg.whatsappNumber
        ? `<a class="btn btn-outline-light btn-sm" target="_blank" rel="noopener noreferrer" href="https://wa.me/${cfg.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(summary)}">Send via WhatsApp</a>`
        : "";

      if (resultBox) {
        resultBox.hidden = false;
        resultBox.innerHTML = `<h4>Your brief is ready, ${escapeHtml(name)}.</h4><p>Send it below — we respond within 1 business day with times for your 10-minute scope call.</p><div class="btn-group"><a class="btn btn-primary btn-sm" href="${mailtoHref}">Send via Email App</a>${waBtn}</div>`;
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
