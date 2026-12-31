# Nexzas Intelligence

Static site for [nexzasintelligence.com](https://nexzasintelligence.com/). The public site includes a homepage, six service pages, an insights hub with three guides, terms and privacy. The error page and the previous modernization guide URL are intentionally excluded from search.

## Build and preview

Use Python 3.10 or newer. Run from the project root. The build creates or refreshes the generated `_site/` directory and validates links, routes, metadata, social previews, FAQ content and form configuration.

```sh
python3 -m pip install beautifulsoup4==4.13.4 playwright
python3 scripts/build.py
python3 scripts/test_site.py
python3 -m http.server 8095 --bind 127.0.0.1 --directory _site
```

Open [the preview](http://127.0.0.1:8095/). The browser tests use installed Google Chrome and a temporary local server. They intercept external requests, including form submissions and city lookups. To use Playwright Chromium instead, install it with `python3 -m playwright install chromium` and set `CHROME_CHANNEL=chromium` when running the test.

## Performance checks

After building, run `python3 scripts/performance.py > performance.csv` with Google Chrome installed. The script records early paint and layout measurements with a cold cache and prints playback frame counts to stderr. Mobile uses 4 Mbps with 100 ms latency and 4× CPU throttling. Desktop uses 20 Mbps with 35 ms latency. Verify real devices and field performance after publishing.

Local Latin fonts come from Fontsource. Keep licenses alongside the WOFF2 files in `assets/fonts`. See [motion production](creative/IMPLEMENTATION.md) for video encoding.

## Editing

- Edit the source HTML. Keep sitemap dates and article modification dates aligned with substantive changes. Update visible FAQs and JSON-LD together. Run `python3 scripts/social_cards.py` after changing Open Graph titles, then rebuild.
- Maintain shared contact settings and optional verified social URLs in `config.js`. Update static contact details, organization markup, `llms.txt` and the vCard together.
- The inquiry form in `index.html` is the single source of its Formspree POST endpoint. Check native and enhanced delivery with an authorized inbox test after deployment. Keep any form recipient settings in Formspree.
- Service links use `/?service=…#contact` and match the option’s `data-track`. Contact interactions dispatch a local `nexzas:contact` event with `event` and `topic` only. Events include `inquiry_sent`, `inquiry_unconfirmed`, `email_click` and `whatsapp_click`. There is no analytics destination by default.
- The historical brief in `.github/SOW.md` records earlier decisions. Use the current pages for the latest content and business terms.

## Publishing

In GitHub Pages settings select **GitHub Actions** as the publishing source and retain the custom domain and HTTPS. The Pages workflow runs on pushes to main or manual dispatch. Only the checked `_site/` artifact is published. Publishing directly from the branch root can expose project files. A public repository remains publicly readable separately from Pages.

After release, verify root and www redirects, the sitemap, a genuine 404, and that README.md, SOW.md and scripts are absent from the site. Confirm the Search Console property and sitemap. GitHub Pages uses an instant HTML redirect for the former article URL. If an HTTP redirect layer is available, use a permanent redirect for that URL and the two index.html aliases to their canonical destinations.
