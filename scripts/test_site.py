"""Exercise the built site with a loopback server and intercepted external requests."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import unquote
from playwright.sync_api import sync_playwright
from build import SITE, check


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def test(browser, origin):
    errors, posts = [], []
    status = 200

    def intercept(route):
        request = route.request
        if request.url.startswith(origin):
            return route.continue_()
        if request.url.startswith('https://formspree.io/'):
            posts.append((request.method, request.url, request.post_data))
            return route.fulfill(status=status, json={'ok': status == 200}, headers={'Access-Control-Allow-Origin': '*'})
        if request.url.startswith('https://countriesnow.space/'):
            return route.fulfill(json={'data': ['Mumbai', 'Delhi']}, headers={'Access-Control-Allow-Origin': '*'})
        return route.abort()

    def new_page(js=True):
        page = browser.new_page(java_script_enabled=js, reduced_motion='reduce', viewport={'width': 390, 'height': 844})
        page.set_default_timeout(5000)
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.route('**/*', intercept)
        return page

    page = new_page()
    for path in sorted(SITE.rglob('*.html')):
        url = origin + path.relative_to(SITE).as_posix()
        assert page.goto(url).ok
        if 'php-java' in url:
            page.wait_for_url('**/modernize-legacy-software-systems.html')
        assert not page.locator('[data-motion-toggle], .play-label, .film-viewer, video[controls]').count()
        if path == SITE / 'index.html' or 'services/' in url:
            videos = page.locator('video')
            assert videos.count() == (6 if path == SITE / 'index.html' else 1)
            if path == SITE / 'index.html':
                assert page.locator('video[src]').count() == 1
                assert page.locator('video[data-src]:not([src])').count() == 5
            for video in videos.all():
                video.scroll_into_view_if_needed()
                page.wait_for_function("""v => v.autoplay && v.loop && v.muted && v.playsInline &&
                    !v.paused && v.currentTime > 0 && v.duration === 6""", arg=video.element_handle())
            if path == SITE / 'index.html':
                page.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
                page.wait_for_function("!document.querySelector('video').paused")
        for width in (320, 390, 768, 900, 980, 1024, 1440):
            page.set_viewport_size({'width': width, 'height': 844})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (url, width)
        page.set_viewport_size({'width': 390, 'height': 844})
        for wrapper in page.locator('.table-wrap').all():
            wrapper.focus()
            page.keyboard.press('ArrowRight')
            page.wait_for_function('el=>el.scrollLeft>0', arg=wrapper.element_handle())
        if 'services/' in url:
            track = page.get_attribute('body', 'data-service')
            assert 'Pay Later' not in unquote(page.get_attribute('.wa-float', 'href'))
            page.goto(origin.rstrip('/') + page.get_attribute('a.header-cta', 'href'))
            assert page.get_attribute('#inq-service option:checked', 'data-track') == track
    print('Inline autoplay, page widths, redirects, tables and service handoffs passed')
    for path in ('README.md', 'SOW.md', 'scripts/build.py', 'missing-test'):
        assert page.request.get(origin + path).status == 404
    page.goto(origin)
    assert page.is_visible('.header-actions .wa-float')
    page.click('#drawer-open')
    page.wait_for_selector('dialog[open]')
    page.keyboard.press('Escape')
    page.wait_for_selector('dialog', state='hidden')
    for view in ('scada', 'growth', 'business'):
        page.click('[data-view=' + view + ']')
        assert page.get_attribute('[data-view=' + view + ']', 'aria-pressed') == 'true'
        page.click('#device-sim-btn')
        assert page.inner_text('#device-sim-btn').lower() == 'reset'
        page.click('#device-sim-btn')
    for button in page.locator('[data-exp]').all():
        button.click()
        assert button.get_attribute('aria-expanded') == 'true'
    page.click('[type=submit]')
    assert page.evaluate('document.activeElement.id') == 'inq-name'
    page.fill('#inq-country', 'Indi')
    page.press('#inq-country', 'ArrowDown')
    page.press('#inq-country', 'Enter')
    assert page.input_value('#inq-dial') == '+91'
    page.focus('#inq-city')
    page.wait_for_selector('#city-listbox .combo-option')
    page.fill('#inq-city', 'Mumbai')
    page.fill('#inq-country', 'Unknown')
    assert not page.input_value('#inq-dial') and not page.input_value('#inq-city')
    for i in range(1, 9):
        value = page.select_option('#inq-service', index=i)[0]
        assert value in unquote(page.get_attribute('.wa-float', 'href'))
        if i == 2:
            assert 'upfront' in page.inner_text('#billing-note')
    print('Menu, dashboard, explorer, validation, location and eight service options passed')

    def fill_form(tab):
        for field, value in [('name', 'Example'), ('email', 'demo@example.org'), ('country', 'India'), ('msg', 'Example project inquiry')]:
            tab.fill('#inq-' + field, value)
        tab.select_option('#inq-service', index=2)

    fill_form(page)
    status = 500
    page.click('[type=submit]')
    page.wait_for_selector('#form-result a[href^="mailto:"]')
    assert page.input_value('#inq-msg') == 'Example project inquiry'
    assert 'Pay Later' not in unquote(page.get_attribute('#form-result a[href^="https:"]', 'href'))
    status = 200
    page.click('[type=submit]')
    page.wait_for_function("document.getElementById('form-result').textContent.includes('Thanks')")
    assert not page.input_value('#inq-country') and not page.input_value('#inq-dial')
    for key in ['Enter', 'click']:
        native = new_page(False)
        native.goto(origin)
        fill_form(native)
        with native.expect_request('https://formspree.io/**'):
            if key == 'click':
                native.click('[type=submit]')
            else:
                native.press('#inq-name', 'Enter')
        native.wait_for_load_state()
        native.close()
    assert len(posts) == 4, posts
    assert all(method == 'POST' and '?' not in url and 'Example' in data for method, url, data in posts)
    assert not errors, errors
    print('Mocked error, retry, reset and native POST by Enter and click passed')


if __name__ == '__main__':
    check(SITE)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(SITE))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel=os.environ.get('CHROME_CHANNEL', 'chrome'))
            test(browser, f'http://127.0.0.1:{server.server_port}/')
            browser.close()
        server.shutdown()
