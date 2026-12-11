from pathlib import Path
import sys
from bs4 import BeautifulSoup

source = Path(sys.argv[1])
target = Path(sys.argv[2])
soup = BeautifulSoup(source.read_text(encoding="utf-8"), "html.parser")
article = soup.find("article")
if article is None:
    raise SystemExit("Article element not found")
for node in article.find_all(["script", "style", "svg", "form", "button"]):
    node.decompose()
lines = []
for node in article.find_all(["h1", "h2", "h3", "p", "li"]):
    if node.find_parent(["p", "li"]) is not None:
        continue
    text = " ".join(node.get_text(" ", strip=True).split())
    if text:
        lines.append(f"{node.name.upper()}: {text}")
target.write_text("\n".join(lines), encoding="utf-8")
print(f"Extracted {len(lines)} blocks to {target}")
