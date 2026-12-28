# Nexzas Intelligence — `nexzasintelligence.com`

High-speed, SEO-first static website built for **GitHub Pages** with your custom domain **`nexzasintelligence.com`** (currently registered on Spaceship).

## Before Going Live — Quick Personalization

Edit [`config.js`](./config.js):
1. `whatsappNumber`: Add your WhatsApp Business number (digits only, e.g., `"919876543210"`).
2. `formEndpoint` *(optional)*: Paste a free [Formspree](https://formspree.io) or [Web3Forms](https://web3forms.com) HTTPS URL to receive submissions directly in your inbox (GitHub Pages is static and does not run `email.php`). When left blank, the form still works via instant pre-filled **Email** and **WhatsApp** handoff buttons.
3. `social`: Add your real LinkedIn, GitHub, YouTube, or X profile URLs.
4. Set up domain email (`hello@nexzasintelligence.com`) using Zoho Mail Free, Cloudflare Email Routing (free forwarding to Gmail), or Spaceship Spacemail.

---

## Step 1: Deploy to GitHub Pages

Run these commands inside `/Users/interlinkmac/web/Nexzas/nexzasnew` (after creating an empty public GitHub repo, e.g., `nexzas-website`):

```bash
git init
git add .
git commit -m "Launch Nexzas Intelligence website"
git branch -M main
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/nexzas-website.git
git push -u origin main
```

Then in your GitHub repository:
1. Open **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
4. GitHub automatically reads the included [`CNAME`](./CNAME) file (`nexzasintelligence.com`) and [`.nojekyll`](./.nojekyll) file.

---

## Step 2: Connect `nexzasintelligence.com` in Spaceship DNS

Your screenshot shows `nexzasintelligence.com` using Spaceship nameservers (`launch1.spaceship.net` and `launch2.spaceship.net`). Keep those nameservers, click **Advanced DNS** on the right panel in Spaceship, and add these exact records:

### Root domain `A` records (4 records)
| Type | Host | Value | TTL |
|---|---|---|---|
| `A` | `@` | `185.199.108.153` | Automatic |
| `A` | `@` | `185.199.109.153` | Automatic |
| `A` | `@` | `185.199.110.153` | Automatic |
| `A` | `@` | `185.199.111.153` | Automatic |

### `www` redirect `CNAME` record
| Type | Host | Value | TTL |
|---|---|---|---|
| `CNAME` | `www` | `<YOUR_GITHUB_USERNAME>.github.io` | Automatic |

*(Remove any conflicting parking `A` or `CNAME` records on `@` or `www`.)*

After DNS propagates (usually 10–30 minutes):
1. Return to GitHub **Settings → Pages**.
2. Wait until the DNS check turns green.
3. Tick **Enforce HTTPS** for free automatic SSL.

---

## Step 3: SEO Launch Checklist (To Grow Audience Fast)

1. **Google Search Console:** Verify `https://nexzasintelligence.com` (via DNS TXT record in Spaceship) and submit:
   - `https://nexzasintelligence.com/sitemap.xml`
2. **Bing Webmaster Tools:** Import directly from Google Search Console (also indexes for DuckDuckGo & AI search).
3. **Google Business Profile:** Create one for **Nexzas Intelligence** (helps rank in India & local B2B searches).
4. **Keep publishing in `/insights/`:** Add 1–2 short real demos/case breakdowns per month (and add each new URL to `sitemap.xml`).
5. **Social sharing:** Share links freely on LinkedIn/WhatsApp — `og-image.png` (1200×630) is already wired into every page.

---

## Included Pages & SEO Architecture

- `/` — Main landing page (Live simulated telemetry card, Free Preview offer, Services, Interactive Architecture Pipeline, Global/India Pricing Toggle, FAQ + `FAQPage` JSON-LD)
- `/services/iot-machine-automation.html` — IoT & Smart Machine OEM SEO landing page
- `/services/web-mobile-app-development.html` — Flutter, Web & Desktop SEO landing page
- `/services/ai-workflow-automation.html` — AI, ERP, Tally/WhatsApp & Legacy PHP/Java Rescue SEO landing page
- `/insights/` — Engineering Insights hub + 3 pillar articles
- `/privacy.html` & `/terms.html` — Trust & Free Preview scope policy pages
- `/404.html` — Branded GitHub Pages 404 page
- `CNAME`, `.nojekyll`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, `favicon.svg`, `assets/images/og-image.png`
