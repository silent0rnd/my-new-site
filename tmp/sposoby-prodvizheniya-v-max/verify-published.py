import re
import sys
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import urlopen
from xml.etree import ElementTree

from PIL import Image


ROOT = Path.cwd()
URL = "http://127.0.0.1:8731"
PATH = "/blog/sposoby-prodvizheniya-v-max/"
OFFICIAL = "https://naklikay.ru"
DATE = "2026-12-15"
CHANGED_PAGES = (
    "/blog/reklama-v-max-cherez-yandex-direct/",
    "/blog/kak-privlech-podpischikov-v-telegram-i-max/",
    "/cases/max-podpischiki-onlayn-shkola-yandex-direct/",
)


class ArticleLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = set()

    def handle_starttag(self, tag, attrs):
        href = dict(attrs).get("href", "")
        if tag == "a" and href.startswith(OFFICIAL + "/"):
            self.paths.add(urlparse(href).path)


def fetch(path):
    with urlopen(URL + path, timeout=10) as response:
        assert response.status == 200 and urlparse(response.url).path == path, path
        return response.read().decode("utf-8")


article_path = ROOT / PATH.strip("/")
images = sorted(article_path.glob("*.jpg"))
variants = sorted(article_path.glob("*.webp"))
assert len(images) == 5 and len(variants) == 15
for image_path in images:
    for candidate, expected_size, expected_format in (
        (image_path, (2896, 2172), "JPEG"),
        *((image_path.with_name(f"{image_path.stem}-{width}.webp"), (width, width * 3 // 4), "WEBP")
          for width in (640, 1080, 1720)),
    ):
        with Image.open(candidate) as binary:
            assert binary.size == expected_size and binary.format == expected_format, candidate.name
            binary.load()

article = fetch(PATH)
assert article == (article_path / "index.html").read_bytes().decode("utf-8")
parser = ArticleLinks()
parser.feed(article)
assert len(parser.paths) == 7
checks = sorted(parser.paths.union(CHANGED_PAGES))
with ThreadPoolExecutor(max_workers=5) as pool:
    responses = dict(zip(checks, pool.map(fetch, checks), strict=True))
for page in CHANGED_PAGES:
    href = f'href="{OFFICIAL + PATH}"' if page.startswith("/blog/") else f'href="{PATH}"'
    assert responses[page].count(href) == 1, page
    assert f'property="article:modified_time" content="{DATE}"' in responses[page]
    assert re.search(r'"dateModified"\s*:\s*"' + DATE + '"', responses[page]), page

ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
sitemap = ElementTree.fromstring(fetch("/sitemap.xml"))
for page in [PATH, *CHANGED_PAGES]:
    records = [item for item in sitemap.findall("s:url", ns) if item.findtext("s:loc", namespaces=ns) == OFFICIAL + page]
    assert len(records) == 1 and records[0].findtext("s:lastmod", namespaces=ns) == DATE, page

paths = [Path(file) for file in sys.argv[1:]]
violations = []
for file in paths:
    content = file.read_text(encoding="utf-8")
    plain = re.sub(r"<[^>]*>", "", re.sub(r"(?s)<!--.*?-->|<script\b[^>]*>.*?</script>", "", content))
    typography = r"[\u2011\u2013\u2014\u2190-\u21ff\u27f5-\u27ff]|&(?:[lr]arr|[lr]Arr|rarrw);"
    if re.search(typography, content) or (file.suffix == ".html" and re.search(r"--?>|=>|<-", plain)):
        violations.append(file)
print(f"HTTP 200: article and {len(checks)} distinct destinations. Sitemap: {len(CHANGED_PAGES) + 1} verified URLs.")
print(f"Image totals: {len(images)} JPEG, {len(variants)} WebP. 1080px preview: {next(article_path.glob('01-*-1080.webp')).stat().st_size} bytes.")
assert not violations, f"Forbidden typography: {violations}"
print(f"Typography: {len(paths)} files checked.")
