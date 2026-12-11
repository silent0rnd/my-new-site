from pathlib import Path
from urllib.parse import urlparse
import json
import re
from bs4 import BeautifulSoup

root = Path.cwd()
article_path = root / "blog/minus-frazy-yandex-direct/index.html"
sitemap_path = root / "sitemap.xml"
text = article_path.read_text(encoding="utf-8")
sitemap = sitemap_path.read_text(encoding="utf-8")
soup = BeautifulSoup(text, "html.parser")

assert len(soup.find_all("h1")) == 1
assert soup.title.get_text() == "Минус-фразы для Яндекс Директа: как собрать и добавить"
assert soup.h1.get_text() == "Минус-фразы для Яндекс Директа: как собрать список и правильно добавить"
assert soup.find("link", rel="canonical")["href"] == "https://naklikay.ru/blog/minus-frazy-yandex-direct/"
assert soup.find("meta", property="article:published_time")["content"] == "2026-08-21"
assert soup.find("meta", property="article:modified_time")["content"] == "2026-12-11"
assert soup.find("span", attrs={"data-article-updated": True}).find("time")["datetime"] == "2026-12-11"

json_blocks = [json.loads(node.string) for node in soup.find_all("script", type="application/ld+json")]
posting = next(node for node in json_blocks if node.get("@type") == "BlogPosting")
assert posting["datePublished"] == "2026-08-21"
assert posting["dateModified"] == "2026-12-11"

new_heading = "Как работают пересечения ключевых и минус-фраз"
assert len(soup.find_all("h3", string=new_heading)) == 1
assert len(soup.select('a.article-toc__link[href="#section-pochemu-nekotorye-minus-frazy-ne-srabatyvayut"]')) == 1
assert new_heading in soup.select_one('a.article-toc__link[href="#section-pochemu-nekotorye-minus-frazy-ne-srabatyvayut"]').get_text()
for phrase in ["18 января 2027 года", "бесплатная консультация имплантолога", "включая автотаргетинг", "Вкладка «Подобрано»", "библиотечный набор"]:
    assert phrase in text, phrase
assert "Почему некоторые минус-фразы не срабатывают" not in text
assert len(soup.select("figure.article-figure")) == 5

for link in soup.select("nav.article-toc a[href^='#']"):
    assert soup.find(id=link["href"][1:]) is not None, link["href"]

for anchor in soup.select("article a[href]"):
    href = anchor["href"]
    if href.startswith("#") or href.startswith("mailto:"):
        continue
    if href.startswith("https://naklikay.ru/"):
        local = root / urlparse(href).path.lstrip("/")
    elif href.startswith(("../", "./")):
        local = (article_path.parent / href.split("#")[0]).resolve()
    else:
        continue
    if str(local).endswith(("/", "\\")) or local.suffix == "":
        local = local / "index.html"
    assert local.exists(), f"Missing internal link target: {href}"

url = "https://naklikay.ru/blog/minus-frazy-yandex-direct/"
assert sitemap.count(f"<loc>{url}</loc>") == 1
match = re.search(rf"<loc>{re.escape(url)}</loc>\s*<lastmod>([^<]+)</lastmod>", sitemap)
assert match and match.group(1) == "2026-12-11"

for name, content in [("article", text), ("sitemap", sitemap)]:
    for forbidden in ["\u2014", "\u2013", "\u2011", "→", "←", "↔", "⇒", "&rarr;", "&larr;", "`", "\ufffd", "undefined"]:
        assert forbidden not in content, f"Forbidden sequence {forbidden!r} in {name}"
visible_text = soup.get_text(" ", strip=True)
for forbidden in ["->", "=>", "-&gt;"]:
    assert forbidden not in visible_text, f"Forbidden visible arrow {forbidden!r}"

print(json.dumps({"status": "ok", "h1": 1, "tocLinks": len(soup.select("nav.article-toc a[href^='#']")), "figures": 5, "dateModified": "2026-12-11", "sitemapLastmod": "2026-12-11", "internalLinks": "ok", "textRules": "ok"}, ensure_ascii=False))
