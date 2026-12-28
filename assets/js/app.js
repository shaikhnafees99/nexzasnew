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
      title: "1. Hardware, Machines & Legacy Sources",
      desc: "Connect existing PLCs, temperature sensors, CNCs, solar inverters, weighbridges, barcode scanners, or Tally/Excel exports without replacing your hardware.",
      bullets: [
        "Industrial protocols: MQTT, Modbus TCP/RTU, RS-232/485, BLE, Serial & HTTP",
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
    archTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.dataset.stage;
        const data = ARCH_DATA[key];
        if (!data) return;

        archTabs.forEach((t) => t.setAttribute("aria-selected", t === tab ? "true" : "false"));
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
})();
