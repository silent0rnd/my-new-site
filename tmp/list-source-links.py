from pathlib import Path
from bs4 import BeautifulSoup

source = Path("blog/minus-frazy-yandex-direct/drafts/yandex-update.html")
soup = BeautifulSoup(source.read_text(encoding="utf-8"), "html.parser")
article = soup.find("article")
for link in article.find_all("a", href=True):
    text = " ".join(link.get_text(" ", strip=True).split())
    href = link["href"]
    if text or "yandex" in href:
        print(f"{text}\t{href}")
