from pathlib import Path
import csv
import json
from collections import Counter
from datetime import datetime, date
from statistics import median

ROOT = Path(r"C:\Users\user\Desktop\my new site\tmp\seo-audit-review\input")
PREFIX = "SEO мониторинг naklikay.ru - "


def load(name):
    path = ROOT / (PREFIX + name + ".csv")
    with path.open("r", encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def num(value):
    value = str(value or "").strip().replace("\xa0", "").replace(" ", "")
    if not value:
        return None
    try:
        return float(value.replace(",", "."))
    except ValueError:
        return None


def dt(value):
    value = str(value or "").strip()
    for fmt in ("%Y-%m-%d", "%d.%m.%Y"):
        try:
            return datetime.strptime(value, fmt).date()
        except ValueError:
            pass
    return None


def compact(rows, fields, limit=8):
    return [{k: row.get(k, "") for k in fields} for row in rows[:limit]]


def dump(label, value):
    print("\n### " + label)
    print(json.dumps(value, ensure_ascii=False, indent=2, default=str))


files = sorted(ROOT.glob("*.csv"))
dump("Файлы и размеры", [{"name": p.name, "rows": max(0, sum(1 for _ in p.open("r", encoding="utf-8-sig")) - 1)} for p in files])

pages = load("Страницы")
queries = load("Запросы")
problems = load("Проблемы")
weekly = load("Недельная история")
pro = load("Запросы по страницам")
metrika = load("Метрика")
metrika_history = load("История Метрики")
goals = load("Цели Метрики")
journal = load("Журнал усилений")

dump("Страницы: состав", {
    "rows": len(pages),
    "unique_urls": len({r["URL"] for r in pages}),
    "missing_group": sum(not r["Группа"].strip() for r in pages),
    "groups": Counter(r["Группа"] or "пусто" for r in pages),
    "types": Counter(r["Тип"] or "пусто" for r in pages),
    "statuses": Counter(r["Статус"] or "пусто" for r in pages),
    "history_days_min": min(num(r["Дней истории"]) or 0 for r in pages),
    "history_days_median": median(num(r["Дней истории"]) or 0 for r in pages),
    "history_days_max": max(num(r["Дней истории"]) or 0 for r in pages),
})

page_totals = {}
for key in ("Показы 7 дн", "Было", "Клики 7 дн", "Показы 28 дн", "Клики 28 дн", "Показы 90 дн", "Клики 90 дн"):
    page_totals[key] = sum(num(r[key]) or 0 for r in pages)
page_totals["rows_7_impressions_gt_28"] = sum((num(r["Показы 7 дн"]) or 0) > (num(r["Показы 28 дн"]) or 0) for r in pages)
page_totals["rows_7_clicks_gt_28"] = sum((num(r["Клики 7 дн"]) or 0) > (num(r["Клики 28 дн"]) or 0) for r in pages)
page_totals["rows_28_impressions_gt_90"] = sum((num(r["Показы 28 дн"]) or 0) > (num(r["Показы 90 дн"]) or 0) for r in pages)
page_totals["rows_28_and_90_all_equal"] = sum(
    all(r[a] == r[b] for a, b in (
        ("Показы 28 дн", "Показы 90 дн"),
        ("Клики 28 дн", "Клики 90 дн"),
        ("CTR 28 дн, %", "CTR 90 дн, %"),
        ("Позиция 28 дн", "Позиция 90 дн"),
    )) for r in pages
)
dump("Страницы: согласованность окон", page_totals)
bad_pages = sorted(
    [r for r in pages if (num(r["Показы 7 дн"]) or 0) > (num(r["Показы 28 дн"]) or 0)],
    key=lambda r: (num(r["Показы 7 дн"]) or 0) - (num(r["Показы 28 дн"]) or 0),
    reverse=True,
)
dump("Страницы: примеры 7 дней больше 28", compact(bad_pages, ["URL", "Показы 7 дн", "Показы 28 дн", "Показы 90 дн", "Дней истории"], 10))

opp = []
for r in queries:
    pos = num(r["Позиция 7 дн"])
    imp = num(r["Показы 7 дн"]) or 0
    clicks = num(r["Клики 7 дн"]) or 0
    if pos is not None and 4 <= pos <= 15 and imp > 0:
        opp.append(r)
opp.sort(key=lambda r: (num(r["Показы 7 дн"]) or 0), reverse=True)
dump("Запросы: состав и возможности", {
    "rows": len(queries),
    "unique_queries": len({r["Запрос"] for r in queries}),
    "unique_urls": len({r["URL"] for r in queries}),
    "missing_group": sum(not r["Группа"].strip() for r in queries),
    "groups": Counter(r["Группа"] or "пусто" for r in queries),
    "statuses": Counter(r["Статус"] or "пусто" for r in queries),
    "impressions": sum(num(r["Показы 7 дн"]) or 0 for r in queries),
    "clicks": sum(num(r["Клики 7 дн"]) or 0 for r in queries),
    "position_present": sum(num(r["Позиция 7 дн"]) is not None for r in queries),
    "top3": sum((num(r["Позиция 7 дн"]) or 9999) <= 3 for r in queries),
    "top5": sum((num(r["Позиция 7 дн"]) or 9999) <= 5 for r in queries),
    "top10": sum((num(r["Позиция 7 дн"]) or 9999) <= 10 for r in queries),
    "top30": sum((num(r["Позиция 7 дн"]) or 9999) <= 30 for r in queries),
    "opportunities_4_15": len(opp),
    "opportunities_4_15_impressions": sum(num(r["Показы 7 дн"]) or 0 for r in opp),
    "opportunities_4_15_zero_clicks": sum((num(r["Клики 7 дн"]) or 0) == 0 for r in opp),
    "demand_present": sum(num(r["Спрос 7 дн"]) is not None for r in queries),
})
dump("Запросы: крупнейшие возможности 4-15", compact(opp, ["Запрос", "URL", "Позиция 7 дн", "Было", "Показы 7 дн", "Клики 7 дн", "Спрос 7 дн", "Группа"], 15))

dump("Проблемы", {
    "rows": len(problems),
    "priorities": Counter(r["Приоритет"] for r in problems),
    "categories": Counter(r["Категория"] for r in problems),
    "problem_types": Counter(r["Проблема"] for r in problems),
    "periods": Counter(r["Дата / период"] for r in problems),
    "unique_objects": len({r["Объект"] for r in problems}),
    "truncation_warning": sum("обрезан" in r["Проблема"].lower() for r in problems),
})

weekly_parsed = []
for r in weekly:
    report_date = dt(r["Дата отчёта"])
    start_text, end_text = [x.strip() for x in r["Период"].split("-", 1)] if False else (None, None)
    parts = [x.strip() for x in r["Период"].split(" - ")]
    start = dt(parts[0]) if len(parts) == 2 else None
    end = dt(parts[1]) if len(parts) == 2 else None
    weekly_parsed.append((report_date, start, end, r))
gaps = []
for prev, cur in zip(weekly_parsed, weekly_parsed[1:]):
    if prev[0] and cur[0]:
        gaps.append({"from": prev[0], "to": cur[0], "days": (cur[0] - prev[0]).days})
dump("Недельная история", {
    "rows": len(weekly),
    "first_report": weekly_parsed[0][0],
    "last_report": weekly_parsed[-1][0],
    "window_days": sorted({(e - s).days + 1 for _, s, e, _ in weekly_parsed if s and e}),
    "gaps_over_10_days": [g for g in gaps if g["days"] > 10],
    "latest": weekly[-1] if weekly else None,
})

dump("PRO-отчёт", {
    "rows": len(pro),
    "unique_urls": len({r["URL"] for r in pro}),
    "unique_queries": len({r["Запрос"] for r in pro}),
    "impressions": sum(num(r["Показы"]) or 0 for r in pro),
    "clicks": sum(num(r["Клики"]) or 0 for r in pro),
    "first_date": min((r["Первая дата"] for r in pro if r["Первая дата"]), default=""),
    "last_date": max((r["Последняя дата"] for r in pro if r["Последняя дата"]), default=""),
    "archive_days": Counter(r["URL-дней в архиве"] for r in pro),
    "days_with_impressions_gt_archive_days": sum((num(r["Дней с показами"]) or 0) > (num(r["URL-дней в архиве"]) or 0) for r in pro),
    "urls": Counter(r["URL"] for r in pro),
})
dump("PRO: внутренние противоречия", compact(
    [r for r in pro if (num(r["Дней с показами"]) or 0) > (num(r["URL-дней в архиве"]) or 0)],
    ["URL", "Запрос", "Дней с показами", "URL-дней в архиве", "Первая дата", "Последняя дата"],
    10,
))

valid_metrika = [r for r in metrika if not r["Статус Метрики"].startswith("Недостоверно")]
dump("Метрика", {
    "rows": len(metrika),
    "unique_urls": len({r["URL"] for r in metrika}),
    "periods": Counter(r["Период"] for r in metrika),
    "statuses": Counter(r["Статус Метрики"] for r in metrika),
    "reliable_rows": len(valid_metrika),
    "reliable_nonzero_visits": sum((num(r["Визиты 28 дн"]) or 0) > 0 for r in valid_metrika),
    "all_visits_28": sum(num(r["Визиты 28 дн"]) or 0 for r in metrika),
    "all_previous_visits_28": sum(num(r["Визиты пред. 28 дн"]) or 0 for r in metrika),
    "all_visits_90": sum(num(r["Визиты 90 дн"]) or 0 for r in metrika),
    "all_messenger_28": sum(num(r["Переходы в мессенджер 28 дн"]) or 0 for r in metrika),
    "all_favorite_goals_28": sum(num(r["Избранные цели 28 дн"]) or 0 for r in metrika),
    "unreliable_with_nonzero_visits": sum((num(r["Визиты 28 дн"]) or 0) > 0 for r in metrika if r["Статус Метрики"].startswith("Недостоверно")),
})
top_metrika = sorted(valid_metrika, key=lambda r: num(r["Визиты 28 дн"]) or 0, reverse=True)
dump("Метрика: страницы с визитами", compact(top_metrika, ["URL", "Визиты 28 дн", "Визиты пред. 28 дн", "Переходы в мессенджер 28 дн", "Статус Метрики"], 15))

snapshot_counts = Counter(r["Дата снимка"] for r in metrika_history)
snapshot_details = []
for snapshot in sorted(snapshot_counts):
    rows = [r for r in metrika_history if r["Дата снимка"] == snapshot]
    snapshot_details.append({
        "snapshot": snapshot,
        "rows": len(rows),
        "periods": Counter(r["Период"] for r in rows),
        "visits": sum(num(r["Визиты"]) or 0 for r in rows),
        "nonzero_urls": sum((num(r["Визиты"]) or 0) > 0 for r in rows),
        "statuses": Counter(r["Статус"] for r in rows),
        "unique_urls": len({r["URL"] for r in rows}),
    })
dump("История Метрики", {
    "rows": len(metrika_history),
    "snapshots": snapshot_details,
    "duplicate_snapshot_url_rows": len(metrika_history) - len({(r["Дата снимка"], r["URL"]) for r in metrika_history}),
})

dump("Цели Метрики", {
    "rows": len(goals),
    "favorite": [r for r in goals if r["Избранная"].strip().lower() == "да"],
    "types": Counter(r["Тип"] for r in goals),
})

changed = [r for r in journal if r["Что изменили"].strip()]
today = date(2026, 12, 10)
overdue = []
for r in changed:
    control = dt(r["Контроль после"])
    if control and control < today and r["Результат"].strip().lower() in ("ждём", "ждем", ""):
        overdue.append(r)
overdue.sort(key=lambda r: dt(r["Контроль после"]))
dump("Журнал усилений", {
    "rows": len(journal),
    "with_change": len(changed),
    "unique_urls": len({r["Ссылка"] for r in changed}),
    "results": Counter(r["Результат"] or "пусто" for r in changed),
    "missing_control_date": sum(not dt(r["Контроль после"]) for r in changed),
    "missing_baseline": sum(num(r["Показы до"]) is None for r in changed),
    "missing_last_check": sum(not dt(r["Последняя проверка"]) for r in changed),
    "overdue_waiting": len(overdue),
    "awaiting_upload_mentions": sum("ожида" in (r["Что изменили"] + " " + r["Служебная заметка"]).lower() and "загруз" in (r["Что изменили"] + " " + r["Служебная заметка"]).lower() for r in changed),
    "change_dates_min": min((dt(r["Когда"]) for r in changed if dt(r["Когда"])), default=None),
    "change_dates_max": max((dt(r["Когда"]) for r in changed if dt(r["Когда"])), default=None),
})
dump("Журнал: просроченные проверки", compact(overdue, ["Ссылка", "Когда", "Контроль после", "Результат", "Последняя проверка", "Показы до", "Позиция до"], 12))
