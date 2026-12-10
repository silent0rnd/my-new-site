from pathlib import Path
import csv
import json
from collections import defaultdict

ROOT = Path(r"C:\Users\user\Desktop\my new site\tmp\seo-audit-review\input")
PREFIX = "SEO мониторинг naklikay.ru - "


def load(name):
    with (ROOT / (PREFIX + name + ".csv")).open("r", encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def num(value):
    value = str(value or "").strip().replace("\xa0", "").replace(" ", "")
    if not value:
        return None
    try:
        return float(value.replace(",", "."))
    except ValueError:
        return None


queries = load("Запросы")
pages = {r["URL"]: r for r in load("Страницы")}
by_url = defaultdict(list)
for row in queries:
    pos = num(row["Позиция 7 дн"])
    imp = num(row["Показы 7 дн"]) or 0
    if pos is not None and 4 <= pos <= 15 and imp > 0:
        by_url[row["URL"]].append(row)

result = []
for path, rows in by_url.items():
    full_url = "https://naklikay.ru" + path if path.startswith("/") else path
    page = pages.get(full_url, {})
    impressions = sum(num(r["Показы 7 дн"]) or 0 for r in rows)
    clicks = sum(num(r["Клики 7 дн"]) or 0 for r in rows)
    weighted_position = sum((num(r["Позиция 7 дн"]) or 0) * (num(r["Показы 7 дн"]) or 0) for r in rows) / impressions
    top_queries = sorted(rows, key=lambda r: num(r["Показы 7 дн"]) or 0, reverse=True)[:4]
    result.append({
        "url": path,
        "group": page.get("Группа", ""),
        "page_status": page.get("Статус", ""),
        "queries_4_15": len(rows),
        "impressions": impressions,
        "clicks": clicks,
        "weighted_position": round(weighted_position, 2),
        "top_queries": [r["Запрос"] for r in top_queries],
    })
result.sort(key=lambda r: r["impressions"], reverse=True)
print("### Агрегация возможностей по страницам")
print(json.dumps({
    "urls_with_opportunities": len(result),
    "group1_urls": sum(r["group"] == "1" for r in result),
    "group1_impressions": sum(r["impressions"] for r in result if r["group"] == "1"),
    "top_pages": result[:20],
}, ensure_ascii=False, indent=2))

metrika = load("Метрика")
nonzero90 = sorted(
    [r for r in metrika if (num(r["Визиты 90 дн"]) or 0) > 0],
    key=lambda r: num(r["Визиты 90 дн"]) or 0,
    reverse=True,
)
print("\n### Ненулевые 90 дней в недостоверной Метрике")
print(json.dumps([{
    "url": r["URL"],
    "visits28": r["Визиты 28 дн"],
    "visits90": r["Визиты 90 дн"],
    "goals90": r["Избранные цели 90 дн"],
    "status": r["Статус Метрики"],
} for r in nonzero90], ensure_ascii=False, indent=2))
