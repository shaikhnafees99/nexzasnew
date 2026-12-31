"""Build a fresh, allowlisted GitHub Pages artifact and check page invariants."""
import json
import shutil
import struct
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "_site"
ORIGIN = 'https://' + (ROOT / 'CNAME').read_text().strip()
PUBLIC = [
    'index.html', '404.html', 'terms.html', 'privacy.html', 'CNAME', '.nojekyll',
    'config.js', 'robots.txt', 'sitemap.xml', 'llms.txt', 'site.webmanifest',
    'nexzas-intelligence.vcf', 'favicon.svg', 'favicon-64.png',
    'services/*.html', 'insights/*.html', 'assets/css/*.css', 'assets/js/*.js',
    'assets/images/*.webp', 'assets/motion/hero-*.mp4', 'assets/motion/card-*.mp4',
    'assets/fonts/*.woff2', 'assets/fonts/*-LICENSE.txt', 'assets/images/*.png', 'assets/images/*.svg',
]


def check(site):
    pages = {}
    for file in site.rglob('*.html'):
        path = '/' + file.relative_to(site).as_posix().removesuffix('index.html')
        pages[path] = BeautifulSoup(file.read_text(), 'html.parser')
    sitemap = ElementTree.parse(site / 'sitemap.xml')
    urls = [item.text for item in sitemap.findall('.//{*}loc')]
    assert len(urls) == len(set(urls)) == 13
    assert len(pages) == 15
    assert 'Sitemap: ' + ORIGIN + '/sitemap.xml' in (site / 'robots.txt').read_text()
    titles, descriptions, linked, indexable = set(), set(), set(), set()
    for path, page in pages.items():
        ids = [tag['id'] for tag in page.select('[id]')]
        assert len(ids) == len(set(ids)), path
        for tag in page.select('video'):
            assert all(tag.has_attr(a) for a in ('autoplay', 'muted', 'loop', 'playsinline')), path
            for attr in ('data-src' if tag.has_attr('data-src') else 'src', 'poster'):
                assert (site / tag[attr].lstrip('/')).is_file()
        for tag in page.select('[href], [src]'):
            url = urlsplit(urljoin(ORIGIN + path, tag.get('href') or tag.get('src')))
            if url.netloc != urlsplit(ORIGIN).netloc:
                continue
            if url.path in pages:
                if url.fragment:
                    assert pages[url.path].find(id=url.fragment), (path, url)
                if tag.name == 'a' and url.path != path and path != '/404.html':
                    linked.add(url.path)
            else:
                assert (site / url.path.lstrip('/')).is_file(), (path, url)
        assert not page.select('img:not([alt])'), path
        if 'noindex' in page.select_one('meta[name=robots]')['content']:
            continue
        indexable.add(ORIGIN + path)
        assert len(page.select('h1')) == len(page.select('title')) == 1, path
        assert len(page.select('meta[name=description]')) == len(page.select('link[rel=canonical]')) == 1
        assert page.select_one('link[rel=canonical]')['href'] == ORIGIN + path
        assert page.select_one('meta[property="og:url"]')['content'] == ORIGIN + path
        title = page.title.get_text(strip=True)
        desc = page.select_one('meta[name=description]')['content']
        assert title and desc and title not in titles and desc not in descriptions, path
        titles.add(title)
        descriptions.add(desc)
        image = page.select_one('meta[property="og:image"]')['content']
        assert image == page.select_one('meta[name="twitter:image"]')['content']
        png = site / urlsplit(image).path.lstrip('/')
        assert struct.unpack('>II', png.read_bytes()[16:24]) == (1200, 630)
        graph = json.loads(page.select_one('script[type="application/ld+json"]').string)['@graph']
        for item in graph:
            if item['@type'] == 'FAQPage':
                assert [(q['name'], q['acceptedAnswer']['text']) for q in item['mainEntity']] == [
                    (d.summary.get_text(' ', strip=True), d.select_one('.faq-body').get_text(' ', strip=True))
                    for d in page.select('details')
                ], path
            if item['@type'] == 'Article':
                assert item['headline'] == page.h1.get_text(' ', strip=True)
                assert item['image'] == image
    assert set(urls) == indexable
    assert indexable <= {ORIGIN + path for path in linked}
    form = pages['/'].select_one('#inquiry-form')
    assert form['method'].lower() == 'post' and form['action'].startswith('https://formspree.io/f/')
    assert not form.has_attr('novalidate')
    tracks = {option['data-track'] for option in form.select('[data-track]')}
    assert len(tracks) == 8
    for page in pages.values():
        for link in page.select('a[href*="?service="]'):
            assert link['href'].split('=')[1].split('#')[0] in tracks
    for icon in json.loads((site / 'site.webmanifest').read_text())['icons']:
        assert (site / icon['src'].lstrip('/')).is_file()
    assert not list(site.rglob('*.md'))
    print('Passed page checks for', len(pages), 'documents and', len(urls), 'sitemap URLs')


if __name__ == '__main__':
    with TemporaryDirectory(dir=ROOT) as directory:
        stage = Path(directory)
        for pattern in PUBLIC:
            for src in ROOT.glob(pattern):
                assert src.is_file() and not src.is_symlink()
                dest = stage / src.relative_to(ROOT)
                dest.parent.mkdir(exist_ok=True, parents=True)
                shutil.copyfile(src, dest)
        check(stage)
        if SITE.exists():
            if not (SITE / '.nojekyll').exists():
                raise RuntimeError('Unexpected output directory')
            shutil.rmtree(SITE)
        stage.rename(SITE)
