# Statement of Work (SOW) — Nexzas Intelligence Website

**Document Version:** 1.0  
**Date:** December 28, 2026  
**Project Name:** Nexzas Intelligence — Official Company Website Redesign & SEO Launch  
**Project Directory:** `/Users/interlinkmac/web/Nexzas/nexzasnew`  
**Target Domain:** `https://nexzasintelligence.com` (Registrar: Spaceship · Nameservers: `launch1.spaceship.net`, `launch2.spaceship.net`)  
**Target Hosting:** GitHub Pages (Static HTTPS + CDN via `CNAME` and `.nojekyll`)  
**Official Contact Email:** `nexzasintelligence@gmail.com`  
**WhatsApp Contact:** `+91 96534 465441` *(flagged for 10-digit verification — see Section 11)*  
**Availability Positioning:** 24/7 Available · Worldwide Timezone Support  
**Git Status:** Branch `main` (`a2c7da8` — ready for remote push)

---

## 1. Executive Summary & Project Objectives

This Statement of Work defines the complete design, content, functional, technical, SEO, accessibility, and deployment scope for the **Nexzas Intelligence** website (`nexzasintelligence.com`), built inside the clean `nexzasnew/` directory while leaving the legacy 2018 website files in `/Users/interlinkmac/web/Nexzas` completely untouched.

### Primary Business Goals
1. **Global Authority & Conversion:** Replace the legacy placeholder template with a calm, executive, competitor-benchmarked website built to convert **International Clients** and students into inquiries via direct **Email**, **WhatsApp**, and the **Contact Form**.
2. **Unified All-in-One Positioning:** Communicate clearly that **every digital and industrial solution is available in one place** across two primary delivery tracks plus academic mentoring:
   - **Track 01 — Standalone Software:** Web, Desktop & Mobile Apps (iOS/Android) with zero hardware required.
   - **Track 02 — Software + Machines:** Web, Desktop & Mobile Apps connected directly to **IoT, Embedded Systems, SCADA & PLC** automation.
   - **Students & Academia:** Custom & ready-to-run college projects paired with 1-on-1 technical consultation, code walkthroughs, debugging, documentation guidance, and viva/demo preparation.
3. **Zero-Risk Conversion Offer:** Highlight **`Get Work Done First — Pay Later After Phase 1`** (**Complete Working Phase 1 Project** delivered upfront on a private staging URL before settlement).
4. **High-Audience Organic SEO:** Multi-page static architecture, semantic HTML5, rich JSON-LD structured data, Open Graph social preview (`1200×630`), XML sitemap, and pillar educational guides targeting high-intent global search traffic.
5. **Fast, Zero-Cost Hosting:** Pure static HTML/CSS/JS requiring zero server runtime (no legacy `email.php` dependency), ready for free GitHub Pages hosting with HTTPS.

---

## 2. Competitive UX Benchmark (Informing the Redesign)

Live visual and UX audits were performed across **7 industry-leading websites** (note: `bairesdev.com` returned Cloudflare HTTP 403 and was excluded without bypass):

| Competitor | Category | Key Pattern Adopted |
|---|---|---|
| **Samsara** (`samsara.com`) | Industrial IoT / Connected Operations | Alternating dark/light editorial contrast + `[+]` split-pane capability accordion |
| **Tulip** (`tulip.co`) | Smart Factory / Machine Automation | Restrained deep-slate hero, amber highlight accent, interactive track switching |
| **Inductive Automation** (`inductiveautomation.com`) | SCADA / PLC Standard | Realistic operator telemetry panel (stations, protocols, alarm status) instead of abstract art |
| **Softeq** (`softeq.com`) | Embedded + IoT + Apps Peer | Calm, unboxed capability presentation backed by industrial ecosystem credibility |
| **Netguru** (`netguru.com`) | Custom Web & Mobile Studio | Ultra-lean navigation, calm hero hierarchy, zero box clutter |
| **Thoughtworks** (`thoughtworks.com`) | Global Enterprise Software Solutions | Crisp white/stone editorial bands, unboxed hairline-ruled columns (`border-top` only), outcome-led blueprints |
| **Intellectsoft** (`intellectsoft.net`) | Full-Cycle Software Solutions Provider | Hero-base monochrome ecosystem strip + dark Scope Clarity anchor tile beside the process timeline |

**Direct outcome:** Eliminated the earlier uniform dark boxed/neon-gradient template feel (`-2,578` lines removed in commit `0ebd7d2`) in favor of calm, high-contrast **Editorial Precision Engineering**.

---

## 3. Brand Identity, Messaging & Strict Content Rules

### Official Brand Assets
- **Dark-Background Logo:** `assets/images/nexzas-logo.png` (`495×168`, transparent `RGBA` trimmed from user-provided PNG)
- **Light-Background Logo Variant:** `assets/images/nexzas-logo-light.png` (`495×168`, dark-ink high-contrast variant generated for light surfaces)
- **Brand Icons (Cropped `»` Metallic Chevron):**
  - `favicon-64.png` (`64×64` rounded dark badge)
  - `assets/images/apple-touch-icon.png` (`180×180`)
  - `assets/images/icon-512.png` (`512×512`, PWA manifest icon)
- **Open Graph Social Preview:** `assets/images/og-image.png` (`1200×630`, dark-slate editorial grid, official logo, amber kicker, headline, domain)
- **Brand Disambiguation:** Always spelled **`N-E-X-Z-A-S Intelligence`** in contact metadata, footer, and JSON-LD `alternateName`.

### Supported Industrial Automation & Control Ecosystems (10 Brands)
Listed across the hero monochrome strip, homepage JSON-LD/content, and dedicated SCADA/PLC service page (with standard trademark ownership disclaimer):
1. Siemens
2. Rockwell Automation (Allen-Bradley)
3. Schneider Electric
4. Mitsubishi Electric
5. ABB
6. Omron
7. Delta Electronics
8. Beckhoff Automation
9. Keyence
10. Phoenix Contact

### Strict Editorial & Exclusion Rules (Enforced by Automated Audit)
- **Zero programming language / framework names** anywhere in visible text, tags, meta tags, alt attributes, JSON-LD, SVG text/comments, or JS strings (`Python`, `Java`, `PHP`, `Flutter`, `FastAPI`, `Django`, `React`, `Next.js`, `Electron` = **0 hits**).
- **Zero pricing tables, currency figures, or `$0` / `₹`** anywhere on the site (all quotes provided after scope call).
- **Zero India-only regulatory/local jargon** (`FSSAI`, `Tally`, `coldroom-pune-02`, `AM IST`, `from India` = **0 hits**); replaced with global equivalents (`Safe cold-chain range`, `GMP, HACCP & pharma compliance`, `ERP & accounting systems`, `coldroom-zone-02`, `24/7 Available · Worldwide Timezone Support`).
- **Lead Headline:** `Turn Ideas Into Production Software & Smart Machines.` (leads with **Ideas** and **Production Software**).
- **Unified Offer Hook:** `Get Work Done First — Pay Later After Phase 1` / `Start Phase 1 — Pay Later` (**Complete Working Phase 1 Project** — zero old `"2–3 screens"` or `"Free Interactive Preview"` leftovers).
- **No Fake Testimonials:** Uses realistic anonymized **Representative Blueprints** rather than fabricated client quotes.
- **No Unnecessary UI Text:** City helper text omits counts (`Search or type your city if not listed`).

---

## 4. Visual Design System (`assets/css/styles.css`)

| Token / Element | Value / Specification |
|---|---|
| **Band Cadence** | Dark Slate (`#09111a`) → Crisp White (`#ffffff`) → Dark Slate (`#09111a`) → Warm Stone (`#f5f4f0`) → Crisp White (`#ffffff`) → Warm Stone (`#f5f4f0`) → Dark Slate (`#09111a`) → Deep Footer (`#060c13`) |
| **Primary Accent (Light Bands)** | Industrial Teal `#0d7c74` (hover `#0a635d`) |
| **Primary Accent (Dark Bands)** | Refined Amber `#e69d28` (CTAs / key highlights) & Bright Teal `#1cc5b5` (active status / links) |
| **Typography** | Display: `Plus Jakarta Sans` (`600/700/800`) · Body: `Inter` (`400/500/600/700`) · Mono: `JetBrains Mono` (`500/600/700`) |
| **Structural Styling** | Unboxed hairline-ruled columns (`border-top: 1px/2px solid`), generous whitespace, crisp rectangular buttons (`4px` radius), single-line sticky dark header (`74px` height) |
| **Motion & Reduced Motion** | Subtle `0.45s` scroll reveals (`animation-timeline: view()` with `IntersectionObserver` fallback), smooth native `<dialog>` scroll-snap drawer, animated data-flow SVGs, full `prefers-reduced-motion` compliance |
| **Breakpoints** | Mobile-first (`390px+` verified) → `600px` (2-col forms) → `760/820px` (2/3-col editorial grids) → `900px` (desktop nav) → `960/980px` (split hero, explorer, Phase 1, contact) |

---

## 5. Complete Sitemap & Page-by-Page Scope

Total HTML pages: **11** (10 indexed in `sitemap.xml` + `404.html` marked `noindex`).

### 5.1 Homepage — `index.html` (`priority: 1.0`)
1. **Sticky Header:** Official logo, 5 concise links (`Solutions`, `Capabilities`, `Work`, `Process`, `Insights`), primary amber CTA (`Start Phase 1`), mobile hamburger `<dialog>` drawer.
2. **Hero (Dark Slate):**
   - Kicker: `SOFTWARE · AUTOMATION · ONE PARTNER`
   - `<h1>`: `Turn Ideas Into Production Software & Smart Machines.`
   - Lead copy covering **Standalone Web, Desktop & Mobile Apps (iOS/Android)** + **Machine-Connected IoT, Embedded, SCADA & PLC** for **International Clients**.
   - CTAs: `Start Phase 1 — Pay Later` + `Explore solutions →`
   - Trust note: `Zero-risk start: Get Phase 1 work delivered first. Pay only when satisfied. · 24/7 Available`
   - Interactive right panel: **`SCADA / PLC`** ↔ **`Business App`** tabbed operator mockup with live **`Test Alert`** / **`Preview Digest`** button.
   - Bottom pinned monochrome **10-brand PLC/SCADA ecosystem strip**.
3. **Two Solution Tracks (`#solutions`, Crisp White):** Unboxed hairline columns: `01 / STANDALONE SOFTWARE` and `02 / SOFTWARE + MACHINES`.
4. **Interactive Capabilities Explorer (`#capabilities`, Dark Slate):** `[+]` / `[-]` split-pane accordion with 5 rows (`Web, Desktop & Mobile Apps`, `IoT, Embedded & Machine Automation`, `Web SCADA & PLC Integration`, `AI Automation & Legacy Rescue`, `College Projects & Student Consultation`) dynamically updating a sticky right showcase panel.
5. **Representative Blueprints (`#outcomes`, Warm Stone):** 3 borderless outcome columns (`OEM Smart Machinery`, `Cold-Chain · Pharma · Food`, `Standalone Business Systems`) + **White-Label Delivery Partner** strip.
6. **Phase 1 Timeline (`#process`, Crisp White):** Clean `01 → 02 → 03` hairline steps for **Complete Working Phase 1 Project — Pay Later** paired with a dark **Phase 1 Scope Clarity** anchor tile.
7. **Insights & FAQ (`#insights` / `#faq`, Warm Stone):** 3 editorial guide links + 5-item hairline `<details>` FAQ accordion.
8. **Contact & Inquiry (`#contact`, Dark Slate):** Direct Email (`nexzasintelligence@gmail.com` + Copy button), WhatsApp (`+91 96534 465441` + Chat button), Coverage, **`24/7 Available`**, Official Spelling (`N-E-X-Z-A-S Intelligence`), and a crisp white accessible inquiry form with searchable **Country** & **City** comboboxes.
9. **Footer (Deep Slate):** Official logo, categorized internal links, copyright, and trademark notice covering all 10 industrial brands.

### 5.2 Dedicated Service Pages (`priority: 0.9`)
- **`services/web-mobile-app-development.html`:** Standalone & Machine-Connected Web, Desktop & Mobile Apps (iOS/Android), Two Delivery Tracks, capabilities, Phase 1 CTA.
- **`services/iot-machine-automation.html`:** IoT, Embedded Systems, Web SCADA, PLC & Machine Automation, 4 capability columns, dedicated **10-brand Supported Ecosystems** grid, protocols (`OPC UA`, `Modbus TCP/RTU`, `MQTT/TLS`, `RS-232/485`, `BLE`), Phase 1 scope callout.
- **`services/ai-workflow-automation.html`:** AI Automation, ERP/Accounting/Weighbridge/Barcode Bridges, Legacy System Modernization, QA & Security Audits.

### 5.3 Insights Hub & Pillar Articles (`priority: 0.8`)
- **`insights/index.html`:** Editorial guide listing linking all 3 articles.
- **`insights/smart-machine-iot-roi-guide.html`:** OEM smart-machine monetization, 4-layer field-proof architecture, and rollout guide (`Article` + `BreadcrumbList` schema).
- **`insights/free-preview-before-paying-software-guide.html`:** Complete Working Phase 1 Project buyer's guide & scope boundaries (`Article` + `BreadcrumbList` schema).
- **`insights/modernize-legacy-php-java-systems.html`:** Zero-downtime legacy modernization guide (`Article` + `BreadcrumbList` schema). *(Filename slug preserved cleanly; zero language names inside titles/copy/metadata.)*

### 5.4 Trust & Utility Pages (`priority: 0.3` / `noindex`)
- **`privacy.html`:** Inquiry data handling, zero ad cookies, NDA availability, contact email `nexzasintelligence@gmail.com`.
- **`terms.html`:** Pay Later After Phase 1 terms (complete working project included; hardware/hosting/licenses/on-site commissioning client-owned; source code & live launch upon approval/settlement), Custom Quotations, Student & Academic Consultation clause.
- **`404.html`:** Branded dark-slate error page (`noindex`) with official logo and quick recovery links.

---

## 6. Interactive Functionality Specification (`assets/js/app.js` & `countries.js`)

| Feature | Behavior & Reliability |
|---|---|
| **Hero Operator Panel Switcher** | Toggles between `SCADA / PLC` (`nexzas-ops / plant-scada-view`) and `Business App` (`nexzas-portal / operations-suite`). Interactive `Test Alert` triggers `8.2 °C / Threshold breached` + simulated WhatsApp dispatch; `Preview Digest` displays `08:00 AM` PDF summary simulation. |
| **Split-Pane Capability Explorer** | Accessible `aria-expanded` / `aria-controls` `[+]` / `[-]` accordion dynamically swapping illustration, kicker, title, summary, and spec bullets on the sticky right stage. |
| **Searchable Country Combobox** | Zero-dependency custom ARIA combobox (`role="combobox"`, `listbox`, `option`) backed by static `assets/js/countries.js` (**222 countries**, `3.0 KB`). Instant substring filtering + `ArrowUp`/`ArrowDown`/`Enter`/`Escape` navigation + click-outside dismiss. |
| **Dynamic Searchable City Combobox** | On country selection, fetches **all existing cities** on demand via `POST https://countriesnow.space/api/v0.1/countries/cities` (`CORS: *`, zero API key, verified e.g. India `4,267`, US `19,485`, UK `2,938`, UAE `46`), cached per session in memory. Renders top 80 live matches per keystroke for zero lag, re-renders live if already focused when loaded, shows clean hint **`Search or type your city if not listed`**, and accepts free-typed towns if offline or unlisted. |
| **Accessible Contact Form** | Uses native HTML5 constraints + `:user-invalid`/`:user-valid` + synced `aria-invalid`, dynamic `aria-describedby`, and polite live-region announcements. When `formEndpoint` in `config.js` is blank, renders instant pre-filled **Send via Email App (`mailto:`)** and **Send via WhatsApp (`wa.me/`)** handoff buttons; if a Formspree/Web3Forms URL is set, POSTs directly. |
| **Mobile `<dialog>` Drawer** | Native modal dialog with horizontal CSS scroll-snap swipe close, `scroll-timeline` backdrop fade (+ JS fallback), `Escape` handling, and focus restoration. |
| **Copy Email & Config Hydration** | Copies `nexzasintelligence@gmail.com` to clipboard with feedback; hydrates year, `data-email-link`, and `data-whatsapp-link` from `config.js`. |

---

## 7. Complete Project File Inventory

```text
nexzasnew/
├── .nojekyll                                       # Disables Jekyll processing on GitHub Pages
├── CNAME                                           # Custom domain: nexzasintelligence.com
├── README.md                                       # Quick deploy & Spaceship DNS setup guide
├── SOW.md                                          # This Statement of Work
├── config.js                                       # Single-file contact, WhatsApp & endpoint config
├── index.html                                      # Primary landing page
├── 404.html                                        # Branded GitHub Pages 404 page
├── privacy.html                                    # Privacy Policy
├── terms.html                                      # Terms & Phase 1 Policy
├── robots.txt                                      # Crawler directives + Sitemap pointer
├── sitemap.xml                                     # XML sitemap (10 canonical URLs)
├── site.webmanifest                                # Web app manifest
├── favicon-64.png                                  # Official cropped chevron favicon (64×64)
├── favicon.svg                                     # Legacy SVG favicon (unused — safe to keep/remove)
├── assets/
│   ├── css/
│   │   └── styles.css                              # Full editorial design system
│   ├── js/
│   │   ├── app.js                                  # Interactive UI, comboboxes, validation, reveals
│   │   └── countries.js                            # Compact 222-country static array (3.0 KB)
│   └── images/
│       ├── nexzas-logo.png                         # Official logo (dark backgrounds, 495×168 RGBA)
│       ├── nexzas-logo-light.png                   # Official logo (light backgrounds, 495×168 RGBA)
│       ├── og-image.png                            # Social share banner (1200×630 PNG)
│       ├── apple-touch-icon.png                    # Touch icon (180×180 PNG)
│       ├── icon-512.png                            # Manifest icon (512×512 PNG)
│       ├── web-mobile-apps.svg                     # Animated SVG illustration
│       ├── iot-machines.svg                        # Animated SCADA/PLC/IoT flow SVG illustration
│       └── ai-automation.svg                       # Animated AI workflow SVG illustration
├── services/
│   ├── web-mobile-app-development.html
│   ├── iot-machine-automation.html
│   └── ai-workflow-automation.html
└── insights/
    ├── index.html
    ├── smart-machine-iot-roi-guide.html
    ├── free-preview-before-paying-software-guide.html
    └── modernize-legacy-php-java-systems.html
```

---

## 8. SEO, Structured Data & Quality Verification

### Technical SEO Implemented
- Unique `<title>`, `<meta name="description">`, and `<link rel="canonical">` on every indexable page.
- Single `<h1>` per page with clean semantic heading hierarchy (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`).
- `hreflang="en"` and `hreflang="x-default"` on homepage; `max-image-preview:large` robots directive.
- Complete **Open Graph** (`1200×630` `og-image.png`) and **Twitter Card (`summary_large_image`)** metadata on every primary page.
- Validated **JSON-LD (`@graph`)**: `Organization`, `WebSite`, `ProfessionalService` + `OfferCatalog`, `Service`, `FAQPage`, `Article`, and `BreadcrumbList`.
- `robots.txt` + `sitemap.xml` covering all 10 indexable URLs.

### Quality Verification Completed
- **Banned-word & consistency audit:** `0` hits across all text files (`.html`, `.css`, `.js`, `.svg`, `.webmanifest`).
- **SEO, internal link & JSON-LD audit:** `0` errors across all 11 HTML pages and `sitemap.xml`.
- **JS syntax verification (`node --check`):** Passed on `config.js`, `countries.js`, and `app.js`.
- **Live Browser & Headless Chrome QA (`http://127.0.0.1:8095/`):** Verified hero switcher (`SCADA / PLC` ↔ `Business App`), dark hero table header contrast fix, `[+]` split-pane explorer, searchable Country → City API dropdowns (`United Arab Emirates` → `Abu Dhabi`), alternating bands, subpages, `0` console errors, and `0` HTTP `4xx/5xx` requests.

---

## 9. Hosting, GitHub Pages & Spaceship DNS Deployment

### Step 1: Push to GitHub
```bash
cd /Users/interlinkmac/web/Nexzas/nexzasnew
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/<REPO_NAME>.git
git push -u origin main
```
Enable **Settings → Pages → Deploy from a branch → `main` / `/ (root)`**.

### Step 2: Spaceship Advanced DNS (`nexzasintelligence.com`)
Keep Spaceship nameservers (`launch1.spaceship.net`, `launch2.spaceship.net`) and add:
- **4 `A` records on `@`:** `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
- **1 `CNAME` record on `www`:** `<YOUR_GITHUB_USERNAME>.github.io`
- Remove any conflicting parking records, then enable **Enforce HTTPS** in GitHub Pages once DNS resolves.

### Step 3: Post-Launch SEO Submission
1. Verify `https://nexzasintelligence.com` in **Google Search Console** (DNS TXT record) and submit `https://nexzasintelligence.com/sitemap.xml`.
2. Import property into **Bing Webmaster Tools**.
3. Publish new guides/case breakdowns in `/insights/` and append each new URL to `sitemap.xml`.

---

## 10. Out of Scope (Phase 1 Static Site)
- Server-side backend database, CMS, admin panel, or live user authentication (GitHub Pages hosts static assets only).
- Server-side PHP mail processing (replaced with direct Email/WhatsApp handoff and optional Formspree/Web3Forms integration).
- Third-party analytics/tag manager scripts (add only when ready, updating `privacy.html` accordingly).
- Live client telemetry connections (hero panel and SVG streams are interactive demonstrations only).
- Modification or deletion of legacy files in `/Users/interlinkmac/web/Nexzas`.

---

## 11. Open Action Items (Owner: Client / Next Step)
1. **Verify WhatsApp Number:** `+91 96534 465441` contains **11 digits** after `+91` instead of the standard 10 digits for Indian mobile numbers. Confirm the exact 10-digit number to update `config.js`, `index.html` (`wa.me/` link + JSON-LD `telephone`).
2. **Create & Push GitHub Repo:** Provide the repository URL (or push via commands in Section 9) to go live on `nexzasintelligence.com`.
3. **Optional Direct Form Inbox:** Paste a free Formspree or Web3Forms HTTPS URL into `config.js` (`formEndpoint`) if inbox-direct submission without opening the user's email app is preferred.
4. **Optional Social Links & Branded Email:** Add real LinkedIn/GitHub/YouTube/X URLs in `config.js`, and optionally forward `hello@nexzasintelligence.com` → `nexzasintelligence@gmail.com` via Cloudflare Email Routing or Spaceship email.
5. **Optional URL Slug Rename (Pre-Launch Only):** Before submitting to Google, optionally rename `insights/modernize-legacy-php-java-systems.html` → `insights/modernize-legacy-systems.html` (and update links + `sitemap.xml`) if even the filename should avoid legacy language terms.

---

## 12. Change History (Git Milestones)

| Commit | Summary |
|---|---|
| `7c1e977` | Initial multi-page SEO website scaffold in `nexzasnew/` with `CNAME`, `robots.txt`, `sitemap.xml`, OG image |
| `cc66de4` | Kinetic animation pass & early `Orbitron` wordmark restoration |
| `ce41976` | Positioned flagship track as `IoT, Embedded & Machine Automation` |
| `286a668` | Added `SCADA` & `PLC` capabilities, protocols & metadata |
| `a705960` | Added 10 supported industrial PLC/SCADA brands |
| `bedc15a` | Updated hero headline to lead with **Ideas** and **Production Software** |
| `fd15292` | Emphasized **All Solutions in One Place** positioning |
| `bf2ef3b` | Fixed step-number circle centering & contrast |
| `f6ac02e` | Updated CTA/offer messaging to **Pay Later After Phase 1** |
| `da77953` | Replaced raw languages in hero meta strip |
| `71ca0aa` | Removed pricing section, currency toggles & `#pricing` links |
| `01bc324` | Updated stat card to **Pay Later** |
| `8dde38e` | Added **Custom & Ready College Projects + Student Consultation** |
| `a4ff4cc` | Integrated official uploaded logo (dark + light variants, cropped chevron icons), Two Tracks, zero languages, global terminology |
| `0ebd7d2` | Full **Editorial Precision Engineering** redesign benchmarked against 7 live competitors (`-2,578` old lines removed) |
| `378c59e` | Added **24/7 Availability** across hero, contact, FAQ, and `config.js` |
| `840fa37` | Fixed dark hero table header contrast & aligned contact form row heights |
| `f1fb3e9` | Replaced Region dropdown with Country & City |
| `196f6fc` | Added static **222-country** list + dynamic worldwide cities loader |
| `7323c50` | Updated Phase 1 offer to **Complete Working Phase 1 Project** |
| `9444fd6` | Upgraded Country & City to custom searchable ARIA combobox dropdowns |
| `8195794` | Wired `nexzasintelligence@gmail.com` & WhatsApp `+91 96534 465441` + live city re-render fix |
| `c748d92` / `a2c7da8` | Cleaned City helper text to `Search or type your city if not listed` |
