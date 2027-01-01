"""Rebuild the local editorial database from checked case records."""
from calendar import monthrange
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
from urllib.parse import urlsplit
import json
import sqlite3
import statistics


ROOT = Path(__file__).parent
AS_OF = datetime.now(timezone(timedelta(hours=3))).date()
year, month = divmod(AS_OF.year * 12 + AS_OF.month - 19, 12)
WINDOW_START = date(year, month + 1, min(AS_OF.day, monthrange(year, month + 1)[1]))
records = json.loads((ROOT / "verified-cases.json").read_text(encoding="utf-8"))
database = ROOT / "baza.sqlite"

schema = f"""
PRAGMA foreign_keys=ON;
CREATE TABLE sources (
  id INTEGER PRIMARY KEY, url TEXT UNIQUE NOT NULL, kind TEXT NOT NULL, checked_at TEXT NOT NULL
);
CREATE TABLE cases (
  id TEXT PRIMARY KEY, case_group TEXT NOT NULL, company_id TEXT, title TEXT NOT NULL,
  niche TEXT NOT NULL, platform TEXT, geo TEXT, published_at TEXT, segment TEXT,
  status TEXT NOT NULL CHECK(status IN ('ready','review')), notes TEXT NOT NULL
);
CREATE TABLE case_sources (
  case_id TEXT REFERENCES cases(id), source_id INTEGER REFERENCES sources(id),
  PRIMARY KEY(case_id, source_id)
);
CREATE TABLE tags (
  case_id TEXT REFERENCES cases(id), tag TEXT NOT NULL, PRIMARY KEY(case_id,tag)
);
CREATE TABLE observations (
  id INTEGER PRIMARY KEY, case_id TEXT NOT NULL REFERENCES cases(id),
  start TEXT, end TEXT, tax TEXT NOT NULL CHECK(tax IN ('included','excluded','unknown')),
  spend_kopecks INTEGER CHECK(spend_kopecks >= 0),
  vat_rate REAL, vat_source TEXT, gross_spend_kopecks INTEGER CHECK(gross_spend_kopecks >= 0),
  approximate INTEGER NOT NULL DEFAULT 0 CHECK(approximate IN (0,1)),
  notes TEXT NOT NULL
);
CREATE TABLE figures (
  observation_id INTEGER REFERENCES observations(id), metric TEXT NOT NULL,
  value REAL NOT NULL CHECK(value >= 0), PRIMARY KEY(observation_id,metric)
);
CREATE INDEX observations_period ON observations(start,end);
CREATE INDEX cases_filters ON cases(status,niche,platform,geo);
CREATE VIEW active_observations AS
  SELECT o.*,c.case_group,c.company_id,c.title,c.niche,c.platform,c.geo,c.published_at,c.segment
  FROM observations o JOIN cases c ON c.id=o.case_id
  WHERE c.status='ready' AND o.start>='{WINDOW_START}' AND o.end<='{AS_OF}';
"""

def kopecks(value):
    if value is None:
        return None
    return int((Decimal(str(value))*100).quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def gross_spend(observation):
    spend = observation["spend"]
    if spend is None:
        return None
    if observation["tax"] in {"included", "unknown"}:
        return Decimal(str(spend))
    if observation["tax"] == "excluded" and observation.get("vatRate") is not None:
        return Decimal(str(spend)) * (1 + Decimal(str(observation["vatRate"])) / 100)
    return None


def check_case(record):
    url = record["source"]["url"]
    link = urlsplit(url)
    if (link.scheme != "https" or not link.hostname or link.username is not None
            or link.query or link.fragment or not link.path.strip("/") or "\\" in url
            or any(c.isspace() for c in url)):
        raise ValueError(f'Некорректная ссылка на оригинал кейса {record["id"]}')
    if record["publishedAt"]:
        assert date.fromisoformat(record["publishedAt"]) <= AS_OF
    assert record["observations"], record["id"]
    if record["status"] == "ready":
        assert record["geo"] and record["platform"], record["id"]
    for observation in record["observations"]:
        assert observation["tax"] in {"included", "excluded", "unknown"}
        if record["source"]["kind"] == "own":
            assert observation["tax"] == "included", record["id"]
        if observation.get("vatRate") is not None:
            assert observation["tax"] == "excluded" and observation.get("vatSource")
        start, end = observation["start"], observation["end"]
        if start is not None and end is not None:
            assert date.fromisoformat(start) <= date.fromisoformat(end)
        if record["status"] == "ready":
            assert start and end and observation["metrics"], record["id"]
            assert date.fromisoformat(end) <= AS_OF
            assert observation["spend"] is None or observation["spend"] > 0
            m = observation["metrics"]
            if "qualified" in m and "leads" in m:
                assert m["qualified"] <= m["leads"], record["id"]
        assert all(isinstance(value, (int, float)) and value >= 0
                   for value in observation["metrics"].values())


def insert_source(db, url, kind, checked_at):
    db.execute("INSERT OR IGNORE INTO sources(url,kind,checked_at) VALUES (?,?,?)",
               (url, kind, checked_at))
    return db.execute("SELECT id FROM sources WHERE url=?", (url,)).fetchone()[0]


def comparable_prices(records, metric):
    """One comparable estimate per case group and platform."""
    direct_metric = {"leads": "publishedCpl", "subscriptions": "publishedSubscriptionCost",
                     "qualified": "publishedCpql", "botStarts": "publishedBotStartCost"}
    grouped = {}
    for record in records:
        if record["status"] != "ready":
            continue
        group = (record.get("caseGroup", record["id"]), record["platform"], record["niche"])
        entries = grouped.setdefault(group, [])
        for obs in record["observations"]:
            spend = gross_spend(obs)
            result = obs["metrics"].get(metric)
            if result is not None and spend is not None:
                entries.append((spend, result, None))
            elif obs["tax"] in {"included", "unknown"} and direct_metric.get(metric) in obs["metrics"]:
                entries.append((None, None, Decimal(str(obs["metrics"][direct_metric[metric]]))))
    by_niche = {}
    for (_, _, niche), entries in grouped.items():
        if not entries:
            continue
        if all(spend is not None for spend, _, _ in entries) and sum(n for _, n, _ in entries):
            price = sum(spend for spend, _, _ in entries) / sum(n for _, n, _ in entries)
        elif len(entries) == 1 and entries[0][2] is not None:
            price = entries[0][2]
        else:
            continue
        by_niche.setdefault(niche, []).append(price)
    return by_niche


assert len({r["id"] for r in records}) == len(records)
assert kopecks(gross_spend({"tax": "excluded", "spend": 100, "vatRate": 22})) == 12200
assert kopecks(gross_spend({"tax": "unknown", "spend": 100})) == 10000
for record in records:
    check_case(record)

# Build in memory, then write the validated database as a single file.
with sqlite3.connect(":memory:") as db:
    db.executescript(schema)
    for record in records:
        source = record["source"]
        db.execute(
            "INSERT INTO cases VALUES (?,?,?,?,?,?,?,?,?,?,?)",
            (record["id"], record.get("caseGroup", record["id"]), record["companyId"],
             record["title"], record["niche"], record["platform"], record["geo"],
             record["publishedAt"], record["segment"], record["status"], record["notes"]),
        )
        for url in filter(None, [source["url"], record.get("additionalSource")]):
            source_id = insert_source(db, url, source["kind"], source["checkedAt"])
            db.execute("INSERT INTO case_sources VALUES (?,?)", (record["id"], source_id))
        db.executemany("INSERT INTO tags VALUES (?,?)",
                       [(record["id"], tag) for tag in dict.fromkeys(record["tags"])])
        for obs in record["observations"]:
            observation_id = db.execute(
                """INSERT INTO observations
                (case_id,start,end,tax,spend_kopecks,vat_rate,vat_source,gross_spend_kopecks,approximate,notes)
                VALUES (?,?,?,?,?,?,?,?,?,?)""",
                (record["id"], obs["start"], obs["end"], obs["tax"], kopecks(obs["spend"]),
                 obs.get("vatRate"), obs.get("vatSource"), kopecks(gross_spend(obs)), obs.get("approximate", False), obs["notes"]),
            ).lastrowid
            db.executemany("INSERT INTO figures VALUES (?,?,?)",
                           [(observation_id, name, value) for name, value in obs["metrics"].items()])
    assert db.execute("PRAGMA integrity_check").fetchone()[0] == "ok"
    assert not db.execute("PRAGMA foreign_key_check").fetchall()
    assert db.execute("SELECT count(*) FROM cases").fetchone()[0] == len(records)
    ready = db.execute("SELECT count(DISTINCT case_group) FROM active_observations").fetchone()[0]
    ready_niches = db.execute("SELECT count(DISTINCT niche) FROM active_observations").fetchone()[0]
    ready_platforms = db.execute("SELECT count(DISTINCT platform) FROM active_observations").fetchone()[0]
    gross_count = db.execute("SELECT count(*) FROM active_observations WHERE gross_spend_kopecks IS NOT NULL").fetchone()[0]
    observation_count = db.execute("SELECT count(*) FROM observations").fetchone()[0]
    db.commit()
    with sqlite3.connect(database) as output:
        db.backup(output)
    print("case records", len(records), "ready unique cases", ready)
    print("observations", observation_count)
    print("ready observations", db.execute("SELECT count(*) FROM active_observations").fetchone()[0])
    print("sources", db.execute("SELECT count(*) FROM sources").fetchone()[0])
    print("ready niches", ready_niches)
    print("ready platforms", ready_platforms)

active = []
expired = []
for record in records:
    if record["status"] != "ready":
        continue
    valid = []
    for obs in record["observations"]:
        if obs["start"] < WINDOW_START.isoformat():
            expired.append(f'{record["id"]} ({obs["start"]} - {obs["end"]})')
        else:
            valid.append(obs)
    if valid:
        active.append({**record, "observations": valid})
assert ready == len({r.get("caseGroup", r["id"]) for r in active})
summary = {metric: comparable_prices(active, metric) for metric in ("leads", "qualified", "subscriptions", "botStarts", "sales")}
for metric, niches in summary.items():
    for niche, values in sorted(niches.items()):
        median = round(statistics.median(values), 2) if len(values) >= 3 else None
        print(metric, niche, len(values), median)

labels = {
    "leads": "заявки", "qualified": "квал. заявки", "sales": "оплаты", "subscriptions": "подписки",
    "contracts": "договоры", "revenue": "выручка, ₽", "goalConversions": "достижения целей",
    "formLeads": "формы", "calls": "звонки", "phoneClicks": "клики по телефону",
    "newCustomers": "новые клиенты", "qualifiedRate": "доля квал. заявок, %", "meetings": "встречи",
    "consultations": "консультации", "botStarts": "старты бота", "publishedCpl": "CPL автора, ₽",
    "publishedSubscriptionCost": "цена подписчика автора, ₽", "publishedBotStartCost": "цена запуска бота автора, ₽",
    "publishedGoalCost": "цена цели автора, ₽",
    "registrations": "регистрации", "publishedDrr": "ДРР автора, %", "contactEvents": "события обращения",
    "orderGoalEvents": "цели оформления заказа", "publishedCpql": "цена квалифицированной заявки, ₽",
    "bookings": "брони", "deals": "сделки", "newLeads": "новые лиды в CRM",
    "messages": "сообщения", "prepayments": "предоплаты", "publishedRegistrationCost": "цена регистрации, ₽",
    "appointments": "записи", "visits": "визиты",
    "publishedCallCost": "цена звонка автора, ₽",
}

def show_number(value):
    formatted = f"{value:,.2f}".rstrip("0").rstrip(".")
    whole, _, fraction = formatted.partition(".")
    whole = whole.replace(",", " ") if value >= 10000 else whole.replace(",", "")
    return whole + ("," + fraction if fraction else "")


def public_case(record, group, demo):
    row = {key: record[key] for key in ("niche", "platform", "geo", "publishedAt", "segment", "title")}
    row.update(group=group, own=record["source"]["kind"] == "own",
               original=record["source"]["url"], observations=[])
    if record["source"].get("originalUnavailable"):
        row["originalUnavailable"] = True
    if not demo:
        row.update(tags=record["tags"], notes=record.get("publicNotes", record["notes"]))
    for obs in record["observations"]:
        start, end = map(date.fromisoformat, (obs["start"], obs["end"]))
        gross = gross_spend(obs)
        monthly = None
        if not obs.get("approximate") and start.day == 1 and end.day == monthrange(end.year, end.month)[1] and gross is not None:
            months = (end.year - start.year)*12 + end.month - start.month + 1
            monthly = float(gross / months)
        metrics = obs["metrics"]
        assert set(metrics) <= labels.keys(), record["id"]
        if demo:
            metrics = {k: v for k, v in metrics.items() if k in
                       {"leads", "subscriptions", "botStarts", "publishedCpl", "publishedSubscriptionCost", "contracts"}}
        row["observations"].append(dict(start=obs["start"], end=obs["end"], tax=obs["tax"],
            spend=obs["spend"], gross=float(gross) if gross is not None else None, monthly=monthly,
            metrics=metrics, notes="" if demo else obs["notes"]))
        if obs.get("approximate"):
            row["observations"][-1]["approximate"] = True
            assert monthly is None
    return row


site_baza = ROOT.parent.parent / "baza"
companies = len({r["companyId"] for r in active if r["companyId"]})
samples = ["Инфобизнес", "Банкротство физических лиц"]
niches = samples + sorted({r["niche"] for r in active} - set(samples))
assert len(niches) == ready_niches
groups = {}
for demo, filename in [(False, "cases-local.js"), (True, "demo-local.js")]:
    rows = []
    for r in active:
        if demo and r["niche"] not in samples:
            continue
        group = groups.setdefault(r.get("caseGroup", r["id"]), len(groups))
        rows.append(public_case(r, group, demo))
    payload = dict(rows=rows, niches=niches, companies=companies, platforms=ready_platforms,
                   start=WINDOW_START.isoformat(), end=AS_OF.isoformat(),
                   updated=max(r["source"]["checkedAt"] for r in active))
    data = json.dumps(payload, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
    assert data.count("https:") == len(rows)
    assert all(x not in data.lower() for x in ("http:", "review", "companyid", "vatsource", "checkedat", "additionalsource"))
    destination = site_baza if demo else site_baza / "statistika"
    (destination / filename).write_text("const baza = " + data + ";\n", encoding="utf-8")

report = [
    "# Выпуск данных базы",
    "",
    f"Окно рекламных периодов с {WINDOW_START:%d.%m.%Y} по {AS_OF:%d.%m.%Y}.",
    "",
    "Выпуск содержит первичные данные и очередь уточнения. Это внутренний реестр, размещать его на хостинге нельзя.",
    "",
    "- Прошли машинный отбор 45 личных кейсов и 363 статьи. Отобраны 134 фрагмента для дальнейшей сверки.",
    f"- Записей по кампаниям и площадкам {len(records)}, отчётных срезов {observation_count}. В готовой выборке кейсов {ready}, ниш {ready_niches}, площадок {ready_platforms}.",
    f"- Записей для уточнения {sum(r['status']=='review' for r in records)}. Указана конкретная причина в графе «Условия».",
    f"- Срезов с расходами, учитываемыми с НДС, {gross_count}. Суммы без уточнения НДС принимаются как суммы с НДС, явно указанные без НДС пересчитываются по подтверждённой ставке. Исходный налоговый статус сохранён.",
    "- В личных кейсах суммы и цены уже включают НДС по подтверждению автора от 31.12.2026.",
    "- В каждой выборке сопоставимых цен пока меньше трёх. Медианы ещё не выводятся." if not any(len(prices)>=3 for niches in summary.values() for prices in niches.values()) else "- Медианы доступны для выборок от трёх сопоставимых цен.",
    f"- В выборке {companies} идентификаторов рекламодателей. Анонимные кабинеты без установленной связи с компанией не увеличивают счётчик компаний.",
    "- Если дата публикации неизвестна, кейс размещается после датированных. Дата публикации не заменяет период работы рекламы.",
    "- Один проект на одной площадке даёт одну цену на показатель. При разбивке на месяцы делю сумму расходов на сумму результатов, включая расходы за месяцы с нулевым результатом. Несколько готовых цен без общего расхода не усредняю.",
    f"- Срезов за рамками окна {len(expired)}. " + ", ".join(expired),
    "",
    "## Покрытие по нишам и площадкам",
    "",
    "В столбцах показателей указано число сопоставимых цен с НДС. При трёх и более ценах в скобках указаны медиана и диапазон в рублях.",
    "",
    "| Ниша | Площадка | Кейсы | Заявки | Квалифицированные | Подписки | Запуски бота | Продажи |",
    "|---|---|---|---|---|---|---|---|",
]
def price_cell(values):
    if len(values) < 3:
        return str(len(values))
    return f"{len(values)} ({show_number(statistics.median(values))}, {show_number(min(values))} - {show_number(max(values))})"

for niche in niches:
    subset = [r for r in active if r["niche"] == niche]
    platforms = sorted({r["platform"] for r in subset})
    for platform in (["Все"] if len(platforms)>1 else []) + platforms:
        part = [r for r in subset if platform == "Все" or r["platform"] == platform]
        count = len({r.get("caseGroup", r["id"]) for r in part})
        cells = [price_cell(comparable_prices(part, key).get(niche, [])) for key in summary]
        report.append(f"| {niche} | {platform} | {count} | " + " | ".join(cells) + " |")
report.extend([
    "",
    "## Активные записи",
    "",
])
for status in ("ready", "review"):
    if status == "review":
        report.extend(["", "## Записи для уточнения", ""])
    report.extend([
        "| Ниша и площадка | Период | Расход и показатели | Условия | Источник |",
        "|---|---|---|---|---|",
    ])
    for record in active if status == "ready" else records:
        if record["status"] != status:
            continue
        for obs in record["observations"]:
            period = f'{obs["start"]} - {obs["end"]}' if obs["start"] and obs["end"] else "Не подтверждён"
            if obs.get("approximate"):
                period += " (ориентировочно, без помесячной статистики)"
            spend = "Бюджет не раскрыт" if obs["spend"] is None else show_number(obs["spend"]) + " ₽"
            spend += ", " + {
                "included": "с НДС", "excluded": "без НДС", "unknown": "НДС не указан"
            }[obs["tax"]]
            if obs.get("vatRate"):
                spend += " (с НДС по ставке Директа " + str(obs["vatRate"]) + "% - " + show_number(float(gross_spend(obs))) + " ₽)"
            numbers = ", ".join(f"{labels.get(metric, metric)} {show_number(value)}" for metric, value in obs["metrics"].items())
            description = f'{record["niche"]}, {record["title"]}, {record["platform"] or "площадка не подтверждена"}'
            context = " ".join(x for x in (record["geo"], record["notes"], obs["notes"]) if x)
            source_label = "Первоисточник недоступен. Доступный материал" if record["source"].get("originalUnavailable") else "Первоисточник"
            report.append(f'| {description} | {period} | {spend}. {numbers} | {context} | [{source_label}]({record["source"]["url"]}) |')
report.extend(["", "## Оставшаяся работа", "",
               "Числа из разных кабинетов одного автора не дают репрезентативной оценки всего рынка. По части ниш ещё нет трёх независимых цен с НДС. В карточках остаются фактические результаты без обобщения. Данные и демоверсия собраны только для локального просмотра."])
(ROOT / "INITIAL-RESEARCH.md").write_text("\n".join(report) + "\n", encoding="utf-8")
