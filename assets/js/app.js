/* ==========================================================================
   Nexzas Intelligence — Progressive Enhancement & Interactivity
   ========================================================================== */
(() => {
  "use strict";

  const cfg = window.NEXZAS_CONFIG || {
    brandName: "Nexzas Intelligence",
    email: "hello@nexzasintelligence.com",
    whatsappNumber: "",
    whatsappDefaultMessage: "Hi Nexzas Intelligence, I'd like to request a free interactive preview.",
    formEndpoint: ""
  };

  /* ------------------------------------------------------------------------
     1. Footer Year & Config Hydration
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  document.querySelectorAll("[data-email-link]").forEach((el) => {
    el.href = `mailto:${cfg.email}`;
    if (el.hasAttribute("data-email-text")) el.textContent = cfg.email;
  });

  document.querySelectorAll("[data-whatsapp-link]").forEach((el) => {
    if (cfg.whatsappNumber) {
      const msg = encodeURIComponent(el.dataset.waMsg || cfg.whatsappDefaultMessage);
      el.href = `https://wa.me/${cfg.whatsappNumber.replace(/\D/g, "")}?text=${msg}`;
      el.target = "_blank";
      el.rel = "noopener noreferrer";
    } else {
      const subject = encodeURIComponent("Free Interactive Preview Request — Nexzas Intelligence");
      el.href = `mailto:${cfg.email}?subject=${subject}`;
    }
  });

  /* ------------------------------------------------------------------------
     2. Theme Override Toggle (syncs <meta name="color-scheme">)
     ------------------------------------------------------------------------ */
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const getSystemScheme = () =>
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

  const getCurrentRenderedScheme = () => {
    const content = metaScheme?.content || "light dark";
    if (content === "dark" || content === "light") return content;
    return getSystemScheme();
  };

  const applyStoredScheme = () => {
    if (!metaScheme) return;
    let stored = null;
    try {
      stored = localStorage.getItem("color-scheme");
    } catch (_) {
      stored = null;
    }
    metaScheme.content = stored === "dark" || stored === "light" ? stored : "light dark";
  };

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!metaScheme) return;
      const target = getCurrentRenderedScheme() === "dark" ? "light" : "dark";
      const system = getSystemScheme();
      try {
        if (target === system) {
          localStorage.removeItem("color-scheme");
          metaScheme.content = "light dark";
        } else {
          localStorage.setItem("color-scheme", target);
          metaScheme.content = target;
        }
      } catch (_) {
        metaScheme.content = target;
      }
      btn.setAttribute("aria-label", `Switch to ${target === "dark" ? "light" : "dark"} theme`);
    });
  });

  window.addEventListener("storage", (e) => {
    if (e.key === "color-scheme") applyStoredScheme();
  });

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer (<dialog> + scroll snap)
     ------------------------------------------------------------------------ */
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
        const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / w));
        drawer.style.setProperty("--drawer-backdrop", String(ratio));
      });
    }

    const visibleThreshold = Math.max(0.01, 1 / Math.max(window.innerWidth, 320));
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        if (drawer.open && entry.intersectionRatio < visibleThreshold) {
          drawer.close();
          openBtn.setAttribute("aria-expanded", "false");
        }
        if (entry.intersectionRatio === 1) {
          openBtn.setAttribute("aria-expanded", "true");
        }
      },
      { root: drawer, threshold: [visibleThreshold, 1] }
    );
    io.observe(sheet);

    openBtn.addEventListener("click", openDrawer);
    closeBtn?.addEventListener("click", closeDrawer);

    drawer.addEventListener("click", (e) => {
      if (!sheet.contains(e.target)) closeDrawer();
    });

    drawer.addEventListener("cancel", (e) => {
      if (e.cancelable) {
        e.preventDefault();
        closeDrawer();
      }
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeDrawer);
    });
  }

  /* ------------------------------------------------------------------------
     4. Copy Email Helper
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const orig = btn.textContent;
      try {
        await navigator.clipboard.writeText(cfg.email);
        btn.textContent = "Copied";
      } catch (_) {
        btn.textContent = cfg.email;
      }
      setTimeout(() => {
        btn.textContent = orig;
      }, 1800);
    });
  });

  /* ------------------------------------------------------------------------
     5. Live Simulated Telemetry Demo Card (Hero)
     ------------------------------------------------------------------------ */
  const telemetryTemp = document.getElementById("sim-temp");
  const telemetryTempStatus = document.getElementById("sim-temp-status");
  const telemetryUptime = document.getElementById("sim-uptime");
  const telemetryBars = document.getElementById("sim-bars");
  const alertBtn = document.getElementById("sim-alert-btn");
  const alertText = document.getElementById("sim-alert-text");

  if (telemetryBars && telemetryTemp && telemetryUptime) {
    let vals = [34, 58, 44, 71, 52, 66, 39, 62, 74, 48, 63, 51];
    let alertActive = false;

    const renderBars = () => {
      telemetryBars.innerHTML = "";
      vals.forEach((v) => {
        const bar = document.createElement("span");
        bar.style.height = `${Math.min(100, Math.max(18, v))}%`;
        if (v >= 78) bar.classList.add("spike");
        telemetryBars.appendChild(bar);
      });
    };
    renderBars();

    const tick = () => {
      if (document.hidden) return;
      const next = alertActive
        ? Math.floor(82 + Math.random() * 16)
        : Math.floor(32 + Math.random() * 44);
      vals = [...vals.slice(1), next];
      renderBars();

      if (alertActive) {
        telemetryTemp.textContent = `${(7.4 + Math.random() * 1.1).toFixed(1)} °C`;
        telemetryTempStatus.textContent = "▲ Threshold exceeded (> 6.0 °C)";
        telemetryTempStatus.classList.add("warn");
      } else {
        telemetryTemp.textContent = `${(3.8 + Math.random() * 0.6).toFixed(1)} °C`;
        telemetryTempStatus.textContent = "● Within FSSAI range (2–6 °C)";
        telemetryTempStatus.classList.remove("warn");
      }
      telemetryUptime.textContent = `${(99.2 + Math.random() * 0.6).toFixed(1)}%`;
    };

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInterval(tick, 2200);
    }

    alertBtn?.addEventListener("click", () => {
      alertActive = !alertActive;
      const cardEl = alertBtn.closest(".telemetry-card");
      cardEl?.classList.toggle("is-alerting", alertActive);
      if (alertActive) {
        alertBtn.textContent = "Reset Normal";
        alertText.innerHTML = "<strong>WhatsApp Alert Sent:</strong> Cold Room #2 hit 8.1 °C — owner & supervisor notified in 1.4s.";
      } else {
        alertBtn.textContent = "Simulate Alert";
        alertText.innerHTML = "<strong>Live Demo:</strong> Click to trigger a threshold alert + automated WhatsApp dispatch preview.";
      }
      tick();
    });
  }

  /* ------------------------------------------------------------------------
     6. Interactive Architecture Pipeline Switcher
     ------------------------------------------------------------------------ */
  const archTabs = document.querySelectorAll(".arch-tab[data-stage]");
  const archTitle = document.getElementById("arch-panel-title");
  const archDesc = document.getElementById("arch-panel-desc");
  const archBullets = document.getElementById("arch-panel-bullets");
  const archCode = document.getElementById("arch-panel-code");

  const ARCH_DATA = {
    edge: {
      title: "1. Hardware, SCADA, PLCs & Legacy Sources",
      desc: "Connect existing SCADA systems, PLCs (Siemens, Rockwell/Allen-Bradley, Schneider Electric, Mitsubishi, ABB, Omron, Delta, Beckhoff, Keyence, Phoenix Contact), HMIs, sensors, or Tally/Excel exports without replacing your hardware.",
      bullets: [
        "Industrial protocols: SCADA / OPC UA, Modbus TCP/RTU, MQTT, RS-232/485, BLE & HTTP",
        "Zero-disruption local gateway buffers data safely during internet outages",
        "Works for new OEM smart machines and retrofit factory floors"
      ],
      code: `// Edge payload from Unit #A-04 (MQTT / TLS)
{
  "device_id": "coldroom-pune-02",
  "temp_c": 4.1,
  "humidity_pct": 63.2,
  "power_kw": 2.84,
  "door_open": false,
  "ts": "2026-12-28T07:55:12Z"
}`
    },
    api: {
      title: "2. Resilient API, Cloud & Data Engine",
      desc: "High-uptime Python, Java, or modern PHP backend services engineered for real-time telemetry ingestion, role-based access, ERP sync, and clean audit history.",
      bullets: [
        "Time-series logging with automated backups and strict role permissions",
        "REST/WebSocket APIs bridging Tally, SAP, billing, CRM, or payment gateways",
        "AI-assisted anomaly detection & predictive maintenance workflows"
      ],
      code: `// Python / FastAPI ingestion rule
if reading.temp_c > site.max_temp_c:
    await log_incident(site.id, reading)
    await dispatch_whatsapp_alert(
        to=site.escalation_list,
        template="temp_breach_v2",
        params=[site.name, f"{reading.temp_c}°C"]
    )`
    },
    apps: {
      title: "3. Web Dashboards, Mobile Apps (iOS/Android) & Desktop",
      desc: "Fast, uncluttered software that owners, technicians, and global customers actually enjoy using — across browser, iOS, Android, Windows, and macOS.",
      bullets: [
        "Single Flutter codebase delivering crisp iOS & Android companion apps",
        "Offline-first field service apps for factories, farms, and solar sites",
        "Responsive executive web portals with multi-site filtering & live status"
      ],
      code: `// Cross-platform delivery stack
Web Portals   -> Semantic HTML/JS, React / Next.js
Mobile Apps   -> Flutter (iOS + Android + BLE)
Desktop Tools -> Electron / Python / Java FX
Preview First -> Working 2-3 screen link in days`
    },
    alerts: {
      title: "4. Instant Alerts, PDF Reports & AMC Support",
      desc: "Owners don't want another spreadsheet — they want morning WhatsApp summaries, instant fault escalation, and audit-ready compliance PDFs.",
      bullets: [
        "Automated daily shift, production & downtime summaries on WhatsApp/Email",
        "One-click FSSAI, pharma, or ISO-ready PDF compliance exports",
        "Backed by optional Annual Maintenance Contracts (AMC) & retainers"
      ],
      code: `[08:00 AM IST · Daily Plant Digest]
• Active Units:   14 / 14 online
• Total Output:   12,480 units (+4.2%)
• Downtime:       18 min (Line 3 reset)
• Alerts Sent:    1 resolved in 6 min
→ Full PDF Report attached`
    }
  };

  if (archTabs.length && archTitle && archDesc && archBullets && archCode) {
    const stageOrder = ["edge", "api", "apps", "alerts"];
    const flowFill = document.getElementById("arch-flow-fill");
    const archPanel = document.getElementById("arch-panel");

    archTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.dataset.stage;
        const data = ARCH_DATA[key];
        if (!data) return;

        const idx = Math.max(0, stageOrder.indexOf(key));
        if (flowFill) flowFill.style.transform = `translateX(${idx * 100}%)`;

        archTabs.forEach((t) => t.setAttribute("aria-selected", t === tab ? "true" : "false"));
        if (archPanel) {
          archPanel.classList.remove("is-switching");
          void archPanel.offsetWidth;
          archPanel.classList.add("is-switching");
        }
        archTitle.textContent = data.title;
        archDesc.textContent = data.desc;
        archBullets.innerHTML = data.bullets.map((b) => `<li>${b}</li>`).join("");
        archCode.textContent = data.code;
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Region Pricing Toggle (Global USD / India INR)
     ------------------------------------------------------------------------ */
  const regionBtns = document.querySelectorAll("[data-region-btn]");
  const priceEls = document.querySelectorAll("[data-price-global][data-price-india]");
  const noteEls = document.querySelectorAll("[data-note-global][data-note-india]");

  if (regionBtns.length) {
    regionBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const region = btn.dataset.regionBtn;
        regionBtns.forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
        priceEls.forEach((el) => {
          el.textContent = region === "india" ? el.dataset.priceIndia : el.dataset.priceGlobal;
          el.classList.remove("is-pop");
          void el.offsetWidth;
          el.classList.add("is-pop");
        });
        noteEls.forEach((el) => {
          el.textContent = region === "india" ? el.dataset.noteIndia : el.dataset.noteGlobal;
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Accessible Form Validation (:user-invalid + ARIA live sync) & Submit
     ------------------------------------------------------------------------ */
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
      announceTimer = setTimeout(() => {
        announcer.textContent = label + spokenText(error);
      }, 450);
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
      form.addEventListener(
        "blur",
        (e) => {
          const el = e.target;
          if (!el.checkValidity) return;
          const st = dirtyState.get(el) || { interacted: false, blurred: false };
          st.blurred = true;
          dirtyState.set(el, st);
          if (st.interacted) updateFallback(el);
        },
        true
      );
      form.addEventListener("input", (e) => {
        const el = e.target;
        if (!el.checkValidity) return;
        const st = dirtyState.get(el) || { interacted: false, blurred: false };
        st.interacted = true;
        dirtyState.set(el, st);
        if (st.blurred) updateFallback(el);
      });
      form.addEventListener(
        "invalid",
        (e) => {
          dirtyState.set(e.target, { interacted: true, blurred: true });
          updateFallback(e.target);
        },
        true
      );
    } else {
      form.addEventListener("blur", (e) => syncAria(e.target, true), true);
      form.addEventListener("input", (e) => {
        if (e.target.hasAttribute("aria-invalid")) syncAria(e.target);
      });
      form.addEventListener("change", (e) => syncAria(e.target, true), true);
      form.addEventListener(
        "invalid",
        (e) => {
          announced.add(e.target);
          syncAria(e.target);
        },
        true
      );
    }

    const resultBox = document.getElementById("form-result");
    const submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const fd = new FormData(form);
      const name = String(fd.get("name") || "").trim();
      const email = String(fd.get("email") || "").trim();
      const region = String(fd.get("region") || "Global");
      const service = String(fd.get("service") || "General Project");
      const message = String(fd.get("message") || "").trim();

      const summary = [
        `New Project Inquiry — Nexzas Intelligence`,
        `Name: ${name}`,
        `Email: ${email}`,
        `Region: ${region}`,
        `Service: ${service}`,
        `Details: ${message}`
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
            resultBox.innerHTML = `
              <h4>Inquiry received — thank you, ${name.replace(/</g, "&lt;")}.</h4>
              <p style="margin:0;">We'll reply to <strong>${email.replace(/</g, "&lt;")}</strong> within 1 business day to schedule your 10-minute scope call.</p>
            `;
          }
          form.reset();
        } catch (_) {
          if (resultBox) {
            resultBox.hidden = false;
            resultBox.innerHTML = `
              <h4>Quick handoff ready</h4>
              <p>Could not submit automatically right now — send your pre-filled brief directly below:</p>
              <div class="btn-group">
                <a class="btn btn-primary btn-sm" href="mailto:${cfg.email}?subject=${encodeURIComponent(`Project Inquiry: ${service} (${name})`)}&body=${encodeURIComponent(summary)}">Send via Email</a>
              </div>
            `;
          }
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = "Request Free Interactive Preview";
        }
        return;
      }

      const mailtoHref = `mailto:${cfg.email}?subject=${encodeURIComponent(
        `Project Inquiry: ${service} — ${name}`
      )}&body=${encodeURIComponent(summary)}`;

      const waBtn = cfg.whatsappNumber
        ? `<a class="btn btn-amber btn-sm" target="_blank" rel="noopener noreferrer" href="https://wa.me/${cfg.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(summary)}">Send via WhatsApp</a>`
        : "";

      if (resultBox) {
        resultBox.hidden = false;
        resultBox.innerHTML = `
          <h4>Your brief is ready, ${name.replace(/</g, "&lt;")}.</h4>
          <p style="margin-bottom:0.85rem;">Choose how you'd like to send it — we respond within 1 business day with slots for your 10-minute scope call:</p>
          <div class="btn-group">
            <a class="btn btn-primary btn-sm" href="${mailtoHref}">Send via Email App</a>
            ${waBtn}
          </div>
        `;
        resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }

  /* ------------------------------------------------------------------------
     9. Fallback Scroll Reveal Observer (when CSS animation-timeline absent)
     ------------------------------------------------------------------------ */
  if (
    !CSS.supports("(animation-timeline: view()) and (animation-range: entry)") &&
    window.matchMedia("(prefers-reduced-motion: no-preference)").matches
  ) {
    const reveals = document.querySelectorAll(".reveal");
    if (reveals.length && "IntersectionObserver" in window) {
      document.documentElement.classList.add("js-reveal-ready");
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      reveals.forEach((el) => observer.observe(el));
    }
  }

  /* ------------------------------------------------------------------------
     10. Motion Pause / Play Control (WCAG 2.2.2) + Ambient Constellation Canvas
     ------------------------------------------------------------------------ */
  let motionPaused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motionBtns = document.querySelectorAll("[data-motion-toggle]");
  const syncMotionUI = () => {
    document.documentElement.classList.toggle("motion-paused", motionPaused);
    motionBtns.forEach((btn) => {
      btn.setAttribute("aria-label", motionPaused ? "Play animations" : "Pause animations");
    });
  };
  syncMotionUI();
  motionBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      motionPaused = !motionPaused;
      syncMotionUI();
    });
  });

  // Hero rotating capability ticker
  const ticker = document.getElementById("hero-ticker");
  if (ticker) {
    const phrases = [
      "IoT, Embedded & Machine Automation",
      "SCADA, PLC & Factory Monitoring",
      "Mobile App (iOS/Android)",
      "Custom Web & Admin Portals",
      "AI Workflow & WhatsApp Automation",
      "Legacy PHP & Java Rescue",
      "Desktop & Hardware Bridges"
    ];
    let idx = 0;
    setInterval(() => {
      if (motionPaused || document.hidden) return;
      ticker.classList.add("is-swapping");
      setTimeout(() => {
        idx = (idx + 1) % phrases.length;
        ticker.textContent = phrases[idx];
        ticker.classList.remove("is-swapping");
      }, 280);
    }, 2800);
  }

  // Interactive Magnetic Card Spotlight Glow (compositor-friendly CSS vars)
  if (window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".card, .stat-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        if (motionPaused) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${((e.clientX - rect.left) / rect.width) * 100}%`);
        card.style.setProperty("--my", `${((e.clientY - rect.top) / rect.height) * 100}%`);
      });
    });
  }

  // Subtle 3D Tilt on Hero Telemetry Card
  const heroTelemetry = document.querySelector(".telemetry-card");
  if (heroTelemetry && window.matchMedia("(pointer: fine)").matches) {
    heroTelemetry.addEventListener("pointermove", (e) => {
      if (motionPaused) return;
      const r = heroTelemetry.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      heroTelemetry.style.transform = `perspective(900px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg)`;
    });
    heroTelemetry.addEventListener("pointerleave", () => {
      heroTelemetry.style.transform = "";
    });
  }

  // Lightweight Hero Constellation Particle Canvas (auto-pauses offscreen)
  const canvas = document.getElementById("hero-canvas");
  const heroSection = document.getElementById("hero-section");
  if (canvas && heroSection) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let nodes = [];
    let pointer = { x: -9999, y: -9999 };
    let inView = true;

    const createNodes = () => {
      const count = Math.min(52, Math.max(24, Math.floor((width * height) / 24000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: 1.5 + Math.random() * 2.1,
        amber: Math.random() < 0.18
      }));
    };

    const resize = () => {
      const rect = heroSection.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createNodes();
    };
    resize();
    window.addEventListener("resize", resize);

    heroSection.addEventListener("pointermove", (e) => {
      const rect = heroSection.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    });
    heroSection.addEventListener("pointerleave", () => {
      pointer.x = -9999;
      pointer.y = -9999;
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => { inView = entries[0]?.isIntersecting ?? true; },
        { threshold: 0.01 }
      ).observe(heroSection);
    }

    const draw = () => {
      if (inView && !document.hidden) {
        const isLight =
          document.querySelector('meta[name="color-scheme"]')?.content === "light" ||
          (document.querySelector('meta[name="color-scheme"]')?.content === "light dark" &&
            window.matchMedia("(prefers-color-scheme: light)").matches);

        ctx.clearRect(0, 0, width, height);
        const maxDist = 148;

        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          if (!motionPaused) {
            n.x += n.vx;
            n.y += n.vy;
            if (n.x < 0 || n.x > width) n.vx *= -1;
            if (n.y < 0 || n.y > height) n.vy *= -1;

            const dxp = pointer.x - n.x;
            const dyp = pointer.y - n.y;
            const dp = Math.hypot(dxp, dyp);
            if (dp < 150 && dp > 1) {
              n.x -= (dxp / dp) * 0.45;
              n.y -= (dyp / dp) * 0.45;
            }
          }

          for (let j = i + 1; j < nodes.length; j++) {
            const m = nodes[j];
            const dist = Math.hypot(n.x - m.x, n.y - m.y);
            if (dist < maxDist) {
              const alpha = (1 - dist / maxDist) * (isLight ? 0.22 : 0.28);
              ctx.strokeStyle = `rgba(0, 184, 169, ${alpha.toFixed(3)})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.stroke();
            }
          }

          ctx.fillStyle = n.amber
            ? (isLight ? "rgba(217, 119, 6, 0.72)" : "rgba(251, 191, 36, 0.85)")
            : (isLight ? "rgba(13, 148, 136, 0.65)" : "rgba(45, 212, 191, 0.78)");
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
})();
