"""Render the website's social preview layouts as static PNGs using Chrome."""
import base64
import html
import json
from html.parser import HTMLParser
from pathlib import Path
from playwright.sync_api import sync_playwright


class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta = {}

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == 'meta' and 'property' in attributes:
            self.meta[attributes['property']] = attributes['content']


TEMPLATE = """
<style>
body{background:radial-gradient(ellipse at 90% 80%,#073346,transparent 65%),#030912;
 color:#eef6ff; margin:0; padding:62px 80px; font: bold 23px Menlo,monospace}
header,footer{display:flex;justify-content:space-between;align-items:center}
img{width:212px}
header{color:#00e5ff;letter-spacing:3px;text-transform:uppercase}
main{display:flex;align-items:center;height:361px}
h1{margin:0;max-width:1000px;font:bold 84px/1.08 Arial,sans-serif;letter-spacing:-2.5px;text-wrap:balance}
footer{border-top:2px solid #266377;padding-top:25px;color:#a9c7d5}
b{color:#ffaa00;letter-spacing:5px}
</style>
<header><img src="data:image/png;base64,LOGO">CATEGORY</header>
<main><h1>TITLE</h1></main>
<footer>nexzasintelligence.com<b>››</b></footer>
"""
images = Path("assets/images")
logo = base64.b64encode((images / "nexzas-logo.png").read_bytes()).decode()
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome")
    tab = browser.new_page(viewport={"width": 1200, "height": 630})
    for path in [*Path(".").glob("*.html"), *Path("services").glob("*.html"), *Path("insights").glob("*.html")]:
        head = Head()
        head.feed(path.read_text())
        if 'og:image' not in head.meta:
            continue
        category = {"services": "Services", "insights": "Engineering guides"}.get(path.parent.name, "Nexzas Intelligence")
        title = html.escape(head.meta['og:title'].split(' | ')[0])
        tab.set_content(TEMPLATE.replace("TITLE", title).replace("CATEGORY", category).replace("LOGO", logo))
        assert tab.locator("h1").bounding_box()["height"] <= 360, path
        tab.screenshot(path=images / Path(head.meta['og:image']).name)
    browser.close()
