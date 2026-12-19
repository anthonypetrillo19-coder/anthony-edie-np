"""Offline integrity checks for the static psychiatric practice website."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import json
import re
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "docs"
ORIGIN = "https://anthony-edie-np.netlify.app"
BOOK = "https://growtherapy.com/invite/dpu04bgvrn2s"
errors = []


class Page(HTMLParser):
    def __init__(self, file):
        super().__init__(convert_charrefs=True)
        self.file = file
        self.ids = set()
        self.links = []
        self.meta = {}
        self.canonical = []
        self.h1 = self.main = self.title = 0
        self.html_lang = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.html_lang = a.get("lang")
        if "id" in a:
            if a["id"] in self.ids:
                errors.append(f"{self.file}: duplicate id {a['id']}")
            self.ids.add(a["id"])
        if tag in ("h1", "main", "title"):
            setattr(self, tag, getattr(self, tag) + 1)
        if tag == "meta":
            self.meta[a.get("name", a.get("property", ""))] = a.get("content", "")
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical.append(a.get("href"))
        if tag == "img" and "alt" not in a:
            errors.append(f"{self.file}: image missing alt")
        if tag == "a" and a.get("target") == "_blank" and "noopener" not in a.get("rel", "").split():
            errors.append(f"{self.file}: external new tab missing noopener")
        if tag in ("a", "link", "script", "img"):
            attr = "href" if tag in ("a", "link") else "src"
            if a.get(attr):
                self.links.append(a[attr])


pages = {}
for file in sorted(SITE.glob("*.html")):
    page = Page(file.name)
    page.feed(file.read_text())
    pages[file.name] = page
    if page.h1 != 1 or page.main != 1 or page.title != 1 or page.html_lang != "en":
        errors.append(f"{file.name}: expected one h1, main, title and English language")
    if file.name == "404.html":
        if page.meta.get("robots") != "noindex":
            errors.append("404.html must not be indexed")
        continue
    expected = ORIGIN + ("/" if file.name == "index.html" else "/" + file.stem)
    if page.canonical != [expected] or not page.meta.get("description"):
        errors.append(f"{file.name}: missing or incorrect canonical/description")
    if "#main" not in page.links:
        errors.append(f"{file.name}: missing skip link")

for name, page in pages.items():
    for link in page.links:
        u = urlsplit(link)
        if u.scheme and u.scheme != "https":
            errors.append(f"{name}: unexpected URL scheme: {link}")
        if u.netloc and u.netloc != urlsplit(ORIGIN).netloc:
            continue
        path = unquote(u.path)
        if not path:
            dest = SITE / name
        else:
            dest = SITE / path.lstrip("/")
            if dest.is_dir():
                dest /= "index.html"
            elif not dest.exists() and not dest.suffix:
                dest = dest.with_suffix(".html")
        if not dest.is_file() or not dest.resolve().is_relative_to(SITE.resolve()):
            errors.append(f"{name}: missing or unsafe local target {link}")
        elif u.fragment and dest.name in pages and u.fragment not in pages[dest.name].ids:
            errors.append(f"{name}: missing fragment {link}")

for name in ("index.html", "contact.html"):
    booking_links = [link for link in pages[name].links if "growtherapy.com/" in link and urlsplit(link).netloc == "growtherapy.com"]
    if not booking_links or any(link != BOOK for link in booking_links):
        errors.append(f"{name}: booking links must use approved invite URL")

ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
urls = {el.text for el in ET.parse(SITE / "sitemap.xml").findall("s:url/s:loc", ns)}
expected_urls = {p.canonical[0] for name, p in pages.items() if name != "404.html"}
if urls != expected_urls:
    errors.append("Sitemap URLs do not match indexable pages")
if f"Sitemap: {ORIGIN}/sitemap.xml" not in (SITE / "robots.txt").read_text():
    errors.append("robots.txt sitemap URL missing")
contact = (SITE / "assets/contact.js").read_text()
if "48bc89bf-e667-4b06-a611-2761f15f9b0e" not in contact or "248264506" not in contact:
    errors.append("HubSpot professional form identifiers changed")
for name in pages:
    for raw in re.findall(r'<script type="application/ld\+json">(.*?)</script>', (SITE / name).read_text(), re.S):
        try:
            json.loads(raw)
        except ValueError as exc:
            errors.append(f"{name}: invalid JSON-LD: {exc}")
if errors:
    print("\n".join(errors), file=sys.stderr)
    sys.exit(1)
print(f"PASS: {len(pages)} pages, local links/assets/fragments, booking URLs, sitemap, robots and form identifiers.")
