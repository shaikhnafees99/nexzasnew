"""Run against the built site with Chrome. Produces lab measurements, not field data."""
import csv
import sys
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import sync_playwright
from test_site import Handler
from build import SITE

OBSERVER = """
window.perf = {lcp: 0, cls: 0, long: 0};
for (const type of ["largest-contentful-paint", "layout-shift", "longtask"]) {
  new PerformanceObserver(batch => {
    for (const entry of batch.getEntries()) {
      if (type === "largest-contentful-paint") perf.lcp = Math.round(entry.startTime);
      if (type === "layout-shift" && !entry.hadRecentInput) perf.cls += entry.value;
      if (type === "longtask") perf.long++;
    }
  }).observe({type, buffered: true});
}
"""
READ = """() => [Math.round(performance.getEntriesByName('first-contentful-paint')[0].startTime),
  perf.lcp, perf.cls.toFixed(4), perf.long, document.documentElement.scrollWidth - innerWidth,
  document.querySelectorAll('video[src]').length]"""
QUALITY = """() => [...document.querySelectorAll('video')].map(v=>{
  const q=v.getVideoPlaybackQuality();
  return [q.totalVideoFrames,q.droppedVideoFrames];
})"""


def measure(pw, browser, origin, mobile, writer):
    profile = 'mobile' if mobile else 'desktop'
    options = pw.devices['Pixel 7'] if mobile else {'viewport': {'width': 1440, 'height': 900}}
    ctx = browser.new_context(**options)
    ctx.add_init_script(OBSERVER)
    page = ctx.new_page()
    page.set_default_timeout(15000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    cdp = ctx.new_cdp_session(page)
    cdp.send('Network.enable')
    cdp.send('Network.setCacheDisabled', {'cacheDisabled': True})
    cdp.send('Network.emulateNetworkConditions', dict(offline=False, latency=100 if mobile else 35,
             downloadThroughput=500000 if mobile else 2500000, uploadThroughput=200000))
    cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4 if mobile else 1})
    for path in sorted(SITE.rglob('*.html')):
        name = path.relative_to(SITE).as_posix()
        if 'php-java' in name:  # Redirect tested separately.
            continue
        page.goto(origin + name, wait_until='domcontentloaded')
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(1400)
        result = page.evaluate(READ)
        print(profile, name, result, file=sys.stderr, flush=True)
        writer.writerow([profile, name, *result])
        sys.stdout.flush()
        assert result[4] == 0 and result[1] > 0, name
        if name == 'index.html':
            assert result[5] == 1, "below-fold videos started early"
        if not result[5]:
            continue
        videos = page.locator("video")
        # Measure a full repeat after initial buffering for each visible group.
        groups = [[0]] if name != 'index.html' else ([[0], [1, 2], [3, 4], [5]] if mobile else [[0], [1,2,3,4,5]])
        for indices in groups:
            videos.nth(indices[0]).evaluate("v=>v.scrollIntoView({block:'center',behavior:'instant'})")
            page.wait_for_function("""ids=>ids.every(i=>{
              const v=document.querySelectorAll('video')[i];
              return v.readyState>=3 && !v.paused && v.currentTime>0;
            })""", arg=indices)
            page.wait_for_timeout(800)
            start = page.evaluate(QUALITY)
            page.wait_for_timeout(6400)
            end = page.evaluate(QUALITY)
            for i in indices:
                total, drop = [a-b for a,b in zip(end[i],start[i])]
                assert total > 0, (name, i)
                print('frames',profile,name,i,total,drop,file=sys.stderr,flush=True)
    ctx.close()
    assert not errors, errors


if __name__ == '__main__':
    output = csv.writer(sys.stdout)
    output.writerow(['profile','page','FCP ms','LCP ms','layout shift sum','long tasks','overflow px','videos with src at load'])
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(SITE))) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel='chrome')
            for mobile in [True, False]:
                measure(pw, browser, f'http://127.0.0.1:{server.server_port}/', mobile, output)
            browser.close()
        server.shutdown()
