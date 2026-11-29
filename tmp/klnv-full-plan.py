import html
import json
import os
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit


root = Path(os.environ['TEMP'])
inventory = json.loads((root / 'klnv-full-inventory.json').read_text(encoding='utf-8'))
article_file = root / 'klnv-full-articles.jsonl'
articles = dict(json.loads(line) for line in article_file.read_text(encoding='utf-8').splitlines() if line.endswith(']'))
local_pages = json.loads((root / 'klnv-nak-audit.json').read_text(encoding='utf-8'))['nak']
editorial = {
    'marketing-prodvizhenie-dlya-biznesa': 'promotion',
    'poisk-klientov': 'leads',
    'tselevaya-auditoriya': 'audience',
    'utp-dlya-biznesa': 'offer',
    'idei-aktsiy': 'actions',
    'kontent-plan-dlya-biznesa': 'content',
    'klyuchevye-partnery-dlya-biznesa': 'partners',
    'idei-nazvaniy-dlya-biznesa': 'names',
    'slogany-dlya-biznesa': 'slogans',
    'reklama-and-marketing': 'general',
}
prefixes = {
    'promotion': r'^маркетинг и продвижение\s+',
    'leads': r'^как найти клиентов\s+(?:(?:на|для|в)\s+)?',
    'audience': r'^(?:анализ целевой аудитории|целевая аудитория)\s+',
    'offer': r'^(?:\d+\s+)?(?:уникальн\w* торгов\w* предложен\w*|УТП)\s+(?:для\s+)?',
    'actions': r'^(?:\d+\s+)?продающих акций\s+для\s+',
    'content': r'^(?:продающий\s+)?контент[ -]план\s+для\s+',
    'partners': r'^(?:основные|ключевые) партн[её]ры\s+для\s+',
    'names': r'^нетипичные названия\s+для\s+',
    'slogans': r'^(?:топ[ -]+)?(?:\d+\s+)?слоган\w*\s+для\s+',
}


def tidy(value):
    return re.sub(r'\s+', ' ', value.translate(str.maketrans('—–‑→←↔`', '---    '))).strip()


def stem(word):
    word = word.replace('ё', 'е')
    match = re.match(r'^.*?[аеиоуыэюя](.*)$', word)
    if not match or len(word) <= 3:
        return word
    prefix, tail = word[:match.start(1)], match.group(1)
    before = tail
    tail = re.sub(r'(?:ившись|ывшись|ивши|ывши|ив|ыв|(?<=[ая])(?:вшись|вши|в))$', '', tail)
    if before == tail:
        tail = re.sub(r'(?:ся|сь)$', '', tail)
        before = tail
        tail = re.sub(r'(?:ими|ыми|его|ого|ему|ому|ее|ие|ые|ое|ей|ий|ый|ой|ем|им|ым|ом|их|ых|ую|юю|ая|яя|ою|ею)$', '', tail)
        if before != tail:
            tail = re.sub(r'(?:ивш|ывш|ующ|(?<=[ая])(?:ем|нн|вш|ющ|щ))$', '', tail)
        else:
            before = tail
            tail = re.sub(r'(?:ила|ыла|ена|ейте|уйте|ите|или|ыли|ило|ыло|ено|ят|ует|уют|ит|ыт|ены|ить|ыть|ишь|ую|ю|(?<=[ая])(?:ла|на|ете|йте|ли|й|л|ем|н|ло|но|ет|ют|ны|ть|ешь|нно))$', '', tail)
            if before == tail:
                tail = re.sub(r'(?:иями|ями|ами|ией|иям|ием|иях|ию|ью|ия|ья|ев|ов|ие|ье|еи|ии|ей|ой|ий|й|ям|ям|ем|ам|ом|ах|иях|ях|ы|ь|а|е|и|й|о|у|ю|я)$', '', tail)
    tail = re.sub(r'и$', '', tail)
    tail = re.sub(r'(?:ость|ост|ейше|ейш|ь)$', '', tail)
    tail = re.sub(r'нн$', 'н', tail)
    return prefix + tail


def niche_key(niche):
    words = re.findall(r'[а-яёa-z0-9]+', re.sub(r'\([^)]*\)', '', niche.lower()))
    return ' '.join(sorted(stem(w) for w in words if w not in {'и', 'в', 'на', 'по', 'с', 'для', 'под', 'из'}))


def concept(title, kind):
    title = tidy(title).replace('спецтехкини', 'спецтехники').replace('лабаратории', 'лаборатории')
    title = re.sub(r'\.\s*Полное руководство\.?$', '', title, flags=re.I)
    if kind == 'general' or not re.match(prefixes[kind], title, re.I):
        return 'general', title
    title = re.sub(prefixes[kind], '', title, flags=re.I)
    return kind, title.rstrip(' .:?')

aliases = """
парфюмерного магазина | духи | духов | парфюмерии | парфюмерию
проката автомобилей | автопроката | аренды авто | аренду авто | авто проката
аренды спецтехники | аренду спецтехники | аренды сцептехники
аренды инструментов | аренду инструментов
глэмпинга | глемпинга | аренды глемпинга | аренду глэмпинга | аренды глэмпинга
банкротства физлиц | банкротства физ. лиц | банкротство физлиц | банкротства физических лиц
бургерной | бургера
монтажа вентиляции | вентиляции | монтаж вентиляции
веломагазина | магазина велосипедов | веломагазину
доставки вок | вок-еды | вок-еду
частного психолога | врача психолога
выездной церемонии | выездной регистрации | выездную церемонию
горнолыжного курорта | горнолыжки
ресторана при отеле | гостиничного ресторана | ресторану при отеле
диагностического центра | диагностического медцентра | диагностическому медцентру | диагностического мед центра
строительства домов под ключ | дома под ключ | домов и коттеджей под ключ | строительства домов | строительства коттеджей
доставки еды | службы доставки еды
корпоративных туров | корпоративных туров (MICE)
кофейного островка | кофейный островок
косметолога | частного косметолога
помощи на дорогах | службы помощи на дорогах | службе помощи на дорогах
эвакуатора | услуги эвакуатора
изготовления ключей | изготовление ключей
йога-ретрита | йога-ретрит
студии йоги | йоги
студии растяжки | растяжки
фитнес-клуба | фитнес-центра | тренажерного зала | тренажёрного зала
персонального тренера | персональных тренировок | персональные тренировки | фитнес-тренера
частного барбера | барбера
частного парикмахера | парикмахера
магазина климатической техники | климатического магазина | магазину климатической техники
магазина мотоциклов | мотосалона | мотосалону
магазина электроники | магазина техники
магазина спорттоваров | спортивного магазина
магазина туристического снаряжения | магазина снаряжения для туризма
салона оптики | магазина оптики
ювелирного магазина | магазина украшений | магазина ювелирных украшений
цветочного магазина | магазина цветов
продуктового магазина | магазина продуктов
частного детского сада | детского сада
агрегатора туров | маркетплейс туров | маркетплейса туров (Агрегатора)
туристического агентства | турфирмы | тур фирмы
частного гида | экскурсовода | частной экскурсии
фастфуда | фастфуда (QSR)
организатора выставок | организатора выставки | организатору выставок
обмена валют | обмен валют
новостроек | новостройки
мороженого | продажу мороженого
приёмщика квартир | риёмщика квартир | приёмки квартир
производства ЖБИ | производителю ЖБИ
производства кирпича | производителю кирпича
строительства бань | производства бань
пошива свадебных платьев | пошив свадебных платьев
ремонта и отделочных работ | отделочные работы
ремонта крыш | ремонт крыш
реставрации ванн | рестоврации ванн | реставрацию ванн
ресторана | ресторану
ресторана и кафе | общепита
ресторана на крыше | ресторану на крыше
ресторана русской кухни | ресторану русской кухни
ресторана грузинской кухни | ресторану грузинской кухни
ресторана кавказской кухни | ресторану кавказской кухни
речных круизов | речные круизы | речных круизов (по Волге и России)
тура на Эльбрус | поездки на Эльбрус | поездок на Эльбрус
туров на Новый год | компании туров на Новый год | компании по организации туров на Новый год
салона татуажа | салона татуажа (Permanent Makeup)
свадебного агентства | свадебного агентства (организатора) | свадебного организатора | свадьбу под ключ
свадебного декоратора | оформление зала на свадьбу | свадебного оформления
свадебной площадки | свдебной площадки | свадебной площадке | свадебного банкетного зала
свадебного ведущего | ведущего на свадьбу
частного аэродрома | частный аэродром
шаурмичной | шаурмы
студии красоты | салона красоты
укладки плитки | плиточника
фасадных работ | фасадные работы | отделки фасадов
производителя окон | производителю окон
установки окон | монтажа окон
фотографа | фотографа и видеоографа | фотографу
"""
aliases = [line.strip().split(' | ') for line in aliases.strip().splitlines()]
canonical = {niche_key(alias): family[0] for family in aliases for alias in family}


archive = defaultdict(list)
for category, page, rows, _ in inventory['pages']:
    kind = editorial[category.rsplit('/', 1)[-1]]
    for path, title in rows:
        archive[path].append((kind, category, page, title))

rows = []
for path in sorted(set(inventory['sitemap']) | set(archive)):
    source = articles.get(path, {})
    if archive.get(path):
        kind, _, _, title = archive[path][0]
    else:
        kind = next((kind for marker, kind in [('42-', 'offer'), ('analiz-', 'audience'), ('top-', 'slogans')] if path[6:].startswith(marker)), 'general')
        tags = source.get('tags')
        if not tags:
            continue
        title = tags[0][1]
    kind, niche = concept(title, kind)
    normalized = canonical.get(niche_key(niche))
    if kind == 'general' and re.search(r'konsulta(?:ts|c)iy', path):
        normalized = 'Консультация маркетолога'
    key = niche_key(normalized or niche)
    if normalized:
        niche = normalized
    rows.append({'path': path, 'kind': kind, 'niche': niche, 'key': key, 'sort': niche.lower().replace('ё', 'е')})

by_key = defaultdict(list)
for row in rows:
    by_key[row['key']].append(row)

if '--inspect' in sys.argv:
    print('Rows', len(rows), 'keys', len(by_key))
    for key, data in sorted(by_key.items(), key=lambda x: min(r['sort'] for r in x[1])):
        names = sorted({r['niche'] for r in data})
        types = Counter(r['kind'] for r in data)
        print(key, '|', ' / '.join(names), '|', ','.join(k + str(n) for k, n in types.items()))
    sys.exit()


existing_spec = """
автосалона | prodvizhenie-avtosalona-2026
автосервиса | prodvizhenie-avtoservisa-sto
автошколы | prodvizhenie-avtoshkoly
агентства недвижимости | prodvizhenie-agentstva-nedvizhimosti
адвоката | yandex-direct-dlya-yuridicheskih-uslug
базы отдыха | prodvizhenie-otelya-bazy-otdyha
банкротства физлиц | bfl-bankrotstvo-fizicheskih-lits
бренда косметики | prodvizhenie-kosmeticheskogo-brenda
бурения скважин | prodvizhenie-bureniya-skvazhin
бухгалтерских услуг | prodvizhenie-buhgalterskih-uslug
доставки еды | prodvizhenie-restorana-i-dostavki-edy-v-2026-godu
детейлинга авто | prodvizhenie-deteylinga
застройщика | yandex-direct-dlya-zastroyshchika
клининг | prodvizhenie-kliningovyh-uslug
клиники косметологии | reklama-salona-krasoty-kosmetologii-yandex-direct
косметолога | reklama-salona-krasoty-kosmetologii-yandex-direct
криптовалютной биржи | prodvizhenie-kriptovalyutnyh-proektov
лазерной эпиляции | prodvizhenie-lazernoy-epilyacii
салона лазерной эпиляции | prodvizhenie-lazernoy-epilyacii
мастера лазерной эпиляции | prodvizhenie-lazernoy-epilyacii
магазина БАДов | prodvizhenie-badov
магазина мотоциклов | prodvizhenie-mototekhniki
магазина обуви | prodvizhenie-brenda-obuvi
ювелирного магазина | prodvizhenie-yuvelirnogo-magazina
маникюрного салона | prodvizhenie-manikyurnogo-salona
медицинского центра | prodvizhenie-medicinskoy-kliniki-2026
металлопроката | prodvizhenie-metalloprokata-metalloobrabotki
металлоконструкций | prodvizhenie-metalloprokata-metalloobrabotki
монтажа вентиляции | prodvizhenie-montazha-ventilyacii
микрозаймов | reklama-kreditov-mfo
натяжных потолков | prodvizhenie-natyazhnyh-potolkov
новостроек | prodvizhenie-novostroek-v-2026-godu
онлайн-школы | nastroyka-reklamy-onlayn-shkoly
организатора авторских туров | prodvizhenie-avtorskih-turov
отеля | prodvizhenie-otelya-bazy-otdyha
производства | reklama-proizvodstvennoy-kompanii
ремонта квартир | prodvizhenie-remonta-kvartir-v-2026-godu
ресторана | prodvizhenie-restorana-i-dostavki-edy-v-2026-godu
ресторана и кафе | prodvizhenie-restorana-i-dostavki-edy-v-2026-godu
риэлторов | prodvizhenie-agentstva-nedvizhimosti
стоматологии | reklama-stomatologii
страховой компании | reklama-strahovyh-finansovykh-uslug
строительного магазина | reklama-stroitelnogo-magazina
строительства домов под ключ | reklama-domov-pod-klyuch
строительства заборов | prodvizhenie-ustanovki-zaborov-2026
студии красоты | reklama-salona-krasoty-kosmetologii-yandex-direct
транспортной компании | prodvizhenie-gruzoperevozok-2026
туристического агентства | reklama-turov-yandex-direct
установки окон | prodvizhenie-plastikovyh-okon
фитнес-клуба | prodvizhenie-fitnes-kluba
фотографа | prodvizhenie-fotografa-i-fotostudii
центра психологии | prodvizhenie-psihologicheskogo-centra
юридической компании | prodvizhenie-yuridicheskih-uslug
юридической консультации | prodvizhenie-yuridicheskih-uslug
юриста | prodvizhenie-yuridicheskih-uslug
"""
existing = {niche_key(name): page for name, page in (line.split(' | ') for line in existing_spec.strip().splitlines())}
assert set(existing.values()) <= set(local_pages), set(existing.values()) - set(local_pages)

# These families are held for review when the candidate's promise readily overlaps a live URL.
adjacent_rules = [
    (r'фотограф|видеограф', 'prodvizhenie-fotografa-i-fotostudii', 'зафиксировать особую услугу и сценарий покупки'),
    (r'автомойк', 'prodvizhenie-deteylinga', 'отделить поток обычной мойки от записи на детейлинг'),
    (r'мастер.*маникюр', 'prodvizhenie-manikyurnogo-salona', 'проверить отличие одного мастера от студии с несколькими местами'),
    (r'маникюр|ресниц|бровист|стилист|колорист|парикмах|шугаринг|депиляц|татуаж|кератин|барбер|соляр|спа[ -]', 'reklama-salona-krasoty-kosmetologii-yandex-direct', 'выделить одну услугу и собственный сценарий записи'),
    (r'кроссов', 'prodvizhenie-brenda-obuvi', 'сверить товарную подкатегорию с широким гайдом по обуви'),
    (r'магазин.*двер|строительн.*смес|кровельн.*материал|тротуарн.*плитк', 'reklama-stroitelnogo-magazina', 'отделить профильную продажу категории от универсального строймагазина'),
    (r'каркасн.*дом|строительн.*бригад', 'yandex-direct-stroitelstvo-domov', 'сверить предмет договора и запрос на конкретный тип строительства'),
    (r'ремонт.*отдел|отделочн.*работ', 'prodvizhenie-remonta-kvartir-v-2026-godu', 'выделить самостоятельный подряд и коммерческий объект'),
    (r'металлоконструкц|токарн', 'prodvizhenie-metalloprokata-metalloobrabotki', 'разграничить изготовление по ТЗ и уже раскрытые заявки на металлообработку'),
    (r'доставк.*(?:суш|пицц|вок|обед)|ресторан|кафе|пиццери|фастфуд|бургерн|чебуреч|шаурм|суши-бар', 'prodvizhenie-restorana-i-dostavki-edy-v-2026-godu', 'привязать статью к отдельной модели заказов, а кухню использовать только как существенный признак'),
    (r'глэмпинг|отел|гостиниц|хостел|кемпинг|пансионат|баз.*алта', 'prodvizhenie-otelya-bazy-otdyha', 'отделить формат размещения, гостя и способ бронирования'),
    (r'тур(?:а|ов|оператор|ист|изм|ы|е)|круиз|экскурс|гид', 'reklama-turov-yandex-direct', 'связать тему с конкретным форматом продукта и воронкой, проверить близость общих советов'),
    (r'стоматолог', 'reklama-stomatologii', 'отделить частный кабинет от продвижения стоматологической клиники'),
    (r'диагност|клиник|частн.*(?:врач|педиатр|невролог|уролог)|(?:кабинет.*(?:мрт|узи))|(?:лаборатор.*анализ)|хирург|поликлиник|скор.*помощ', 'prodvizhenie-medicinskoy-kliniki-2026', 'зафиксировать самостоятельный маршрут записи и услуги специализации'),
    (r'психолог', 'prodvizhenie-psihologicheskogo-centra', 'отделить запись к самостоятельному специалисту от агрегированного спроса на центр'),
    (r'юрист|нотариус', 'prodvizhenie-yuridicheskih-uslug', 'проверить, образует ли специализация самостоятельный спрос и посадочную'),
    (r'платеж|ипотек|обмен.*валют|ломбард|финанс.*консульт|инвестицион|брокер|банк', 'reklama-strahovyh-finansovykh-uslug', 'разделить продукты и целевое действие, уточнить применимость к финансам'),
    (r'свадебн|свадьб|ведущ.*меропри|шоу|выставк', 'prodvizhenie-event-agentstva-yandex-direct', 'развести продажу одной услуги, аренду площадки и организацию под ключ'),
    (r'бытов.*техник|климатическ.*техник', 'prodvizhenie-oborudovaniya', 'проверить отличие розничной продажи от общей темы оборудования'),
    (r'балет|фитнес|тренер|трениров|йог|пилатес|растяжк', 'prodvizhenie-fitnes-kluba', 'отделить продажи конкретных занятий или персональной работы от абонемента клуба'),
    (r'детск.*(?:сад|лагер)|языков.*лагер', 'prodvizhenie-detskih-centrov-kruzhkov-sekcij', 'отделить длительную программу, проживание или полный день от записи в кружок'),
    (r'косметик|уходов|шампун|(?:^мыла?$)', 'prodvizhenie-kosmeticheskogo-brenda', 'отделить магазин или товарную подкатегорию от запуска косметического бренда'),
    (r'продаж.*квартир|загородн.*недвижим|агентств.*недвижим', 'reklama-nedvizhimosti-v-yandex-direct', 'развести сделку с конкретным типом объекта, услуги и общий маркетинг недвижимости'),
    (r'полиграф|типограф', 'prodvizhenie-reklamnogo-proizvodstva', 'развести заказы на тираж и изготовление наружной рекламы'),
]
assert {slug for _, slug, _ in adjacent_rules} <= set(local_pages)

# Distinct output or buyer in these borderline cases is already explicit in the brief.
confirmed_differences = {
    niche_key(name) for name in ('свадебной площадки', 'пекарни', 'магазина инструментов', 'изготовления ключей',
                                 'аренды спецтехники', 'аренды инструментов', 'кофейни',
                                 'строительства бассейнов', 'строительства ангаров', 'монтажа перегородок',
                                 'ремонта офисов', 'ландшафтного дизайна', 'бетонного завода', 'демонтажа')
}

niche_name_priority = {'audience': 0, 'promotion': 1, 'content': 2, 'offer': 3, 'names': 4,
                       'actions': 5, 'slogans': 6, 'partners': 7, 'leads': 8, 'general': 9}
manual_names = {
    niche_key('пекарни'): 'пекарни',
    niche_key('ремонт офисов'): 'ремонта офисов',
    niche_key('монтаж перегородок'): 'монтажа перегородок',
    niche_key('демонтаж'): 'демонтажа',
    niche_key('детейлинг авто'): 'детейлинга',
    niche_key('монтаж дверей'): 'монтажа дверей',
    niche_key('ремонт квартир'): 'ремонта квартир',
    niche_key('клининг'): 'клининга',
    niche_key('купить бельё'): 'постельного белья',
    niche_key('корпоративные туры'): 'корпоративных туров',
}
assert len({r['path'] for r in rows}) == len(rows)

for row in rows:
    row['family'] = 'acquisition' if row['kind'] in {'promotion', 'leads'} else row['kind']

groups = []
for key, candidates in by_key.items():
    name = manual_names.get(key) or min(candidates, key=lambda r: (niche_name_priority[r['kind']], not bool(archive.get(r['path']))))['niche']
    name = re.sub(r'\s*\([^)]*(?:QSR|MICE|полное руководство)[^)]*\)', '', name, flags=re.I)
    for fam in sorted({r['family'] for r in candidates}):
        sources = [r for r in candidates if r['family'] == fam]
        sources.sort(key=lambda r: (r['kind'] != 'promotion', not bool(archive.get(r['path'])), r['path']))
        groups.append({'key': key, 'family': fam, 'name': name, 'sources': sources})
groups.sort(key=lambda g: g['name'].lower().replace('ё', 'е'))

def own_link(slug, label='Naklikay'):
    return f'[{label}]({local_pages[slug]["url"]})'


def source_link(path, label):
    uri = quote(path)
    if 'тату-мастера' in path:
        uri = re.sub(r'%[0-9A-F]{2}', lambda match: match[0].lower(), uri)
    return f'[{label}](https://klnv.ru{uri})'


general = {
    'kak-vybrat-marketologa': (
        'Как выбрать маркетолога для бизнеса: критерии и вопросы',
        'Как проверить маркетолога перед наймом или договором',
        'Разные роли и задачи; проверка опыта по данным кейса; сценарий интервью, тестового задания и согласования результата.',
        'kak-vybrat-direktologa', 'маркетолог отвечает за продукт, воронку и каналы, а соседний материал оценивает специалиста по Директу'),
    'chto-daet-konsultatsiya-marketologa': (
        'Консультация маркетолога: задачи, формат и стоимость',
        'Что даёт консультация маркетолога и как выбрать формат',
        'Задачи разовой консультации; исходные данные и результат на выходе; из чего складывается цена и как сравнить предложения.',
        'internet-marketolog-rostov', 'гайд о выборе консультации и сравнении форматов отделён от страницы услуги'),
    'kak-vybrat-sayt-dlya-seo-i-reklamy': (
        'Как выбрать платформу для сайта под рекламу и продвижение',
        'Как сравнить конструктор, CMS и собственную разработку для рекламного сайта',
        'Сравнить скорость изменений и контроль над формами; проверить аналитику и ограничения передачи данных; посчитать стоимость запуска и поддержки.',
        'lending-v-yandex-direct', 'речь о платформе и сопровождении, существующая статья помогает выбрать формат посадочной'),
}

sector_rules = [
    (r'парфюмер|дух[ио]', ('покупка вслепую, знакомство через пробник и подарок', 'переход с пробника на полный флакон', 'пробный набор, чек и повторная покупка')),
    (r'фотограф|видеограф|видеопро|кавер|музыкант', ('повод съёмки или выступления, заказчик и конечный пользователь', 'портфолио, календарь, права использования и срок', 'обращение, занятая дата и предоплата')),
    (r'спецтехник', ('срочная подача, работа на объекте и долгосрочная аренда', 'смена, оператор, перебазировка и зона подачи', 'подтверждённая смена и загрузка парка')),
    (r'аренд.*инструмент|прокат.*автомоб', ('разовый прокат, повторная аренда и сезонный спрос', 'доступность, залог, доставка и возврат', 'подтверждённая бронь и загрузка единицы парка')),
    (r'ангара|производств|завод|металл|токар|промышлен|кирпич|жби', ('инициатор закупки, снабжение и техническое согласование', 'спецификация, партия, логистика и срок', 'технический запрос, коммерческое предложение и отгрузка')),
    (r'ремонт.*офис|перегород|демонтаж|строительств|фундамент|подряд|электромонтаж|сантех|монтаж|ремонт|окон|кровел|фасад|ландшафт|скважин|плитк|утеплен|отделк', ('тип объекта, стадия проекта и лицо, утверждающее смету', 'исходные данные, реализованные объекты и условия выезда', 'выезд, смета и договор')),
    (r'стоматолог|поликлин|клиник|медицин|мрт|узи|врача|анализов|массаж|хирург|педиатр|диагност|уролог|невролог|аллерг|ортопед', ('повод обращения, направивший специалист и записывающийся', 'фактические услуги, цена, доступность записи и информация о специалистах', 'обращение, подтверждённая запись и состоявшийся визит')),
    (r'бухгалтер|юрист|адвокат|консульт|банкрот|ипотек|кредит|финанс|страх|обмен.*валют|банка|нотариус|оценк', ('событие, запускающее запрос, и лицо, согласующее условия', 'формат первого контакта, границы услуги и требуемые исходные данные', 'квалифицированная заявка, консультация и договор')),
    (r'кофейн|пекар|кондитер|доставк.*(?:ед|пицц|суш|вок|обед)|ресторан|кафе|бургер|бар[аа -]|фастфуд|закусоч|шоколад|торт|шаурм|фудтрак|десерт|мороже|выпеч', ('повод визита, порция или набор, заказ в точке либо онлайн', 'меню, время готовности, зона обслуживания и предзаказ', 'визит, заказ и маржа с учётом списаний')),
    (r'площадк|свадьб|свадеб|банкет|кейтеринг|ведущ', ('дата, формат события, организатор и плательщик', 'вместимость, свободные даты, условия и доказательства по формату', 'просмотр, резерв даты или подтверждённая бронь')),
    (r'глэмпинг|гостиниц|отел|хостел|кемпинг|санатор|баз[аыу]|пансионат', ('цель поездки, состав гостей, срок до заезда', 'условия заезда, отмены, состав тарифа и доступность дат', 'бронь, заезд и доля отмен')),
    (r'тур[аыео]|туризм|экскурс|круиз|гид|альп|эльбрус|курорт', ('состав группы, повод поездки и срок бронирования', 'маршрут, календарь, что входит и условия оплаты', 'заполненное место, предоплата или бронь')),
    (r'клининг|химчист|прачеч|дезинфекц', ('разовый заказ, регулярный договор и тип объекта или вещи', 'срок, состав работ, доступ и условия приёмки', 'выезд, выполненная услуга и повторный заказ')),
    (r'автошкол|лагер|школ|детск.*сад|курсы|обучен', ('цель поступления, график, программа и плательщик', 'формат пробного этапа, преподаватель, стоимость и расписание', 'запись, посещение и оплата обучения')),
    (r'авто|шиномонтаж|мотосалон|мотоцикл|эвакуат|дорогах|детейлинг', ('срочная ситуация, плановая покупка или обслуживание', 'наличие, совместимость, география и время ожидания', 'подтверждённая запись, продажа и повторный заказ')),
    (r'фитнес|тренер|йог|растяж|пилатес|дайвинг|серфинг', ('цель занятия, уровень подготовки, район и график', 'расписание, пробный визит, тренер и условия абонемента', 'пробное занятие, покупка абонемента и удержание')),
    (r'красот|косметолог|эпиляц|маникюр|тату|ресниц|шугар|спа|барбер|стилист|парикмахер|колорист|бровист|выпрямлен|депиляц|соляр', ('разовый повод, регулярная запись и уровень доверия к мастеру', 'портфолио услуги, прозрачная цена, запись и условия переноса', 'состоявшийся визит и повторная запись')),
    (r'магазин|товар|маркетплейс|мыла|космет|корма|баллон|бель|шампун|одежд|продаж.*мед', ('повседневная покупка, запрос на конкретную модель и подарок', 'ассортимент, наличие, доставка, самовывоз и возвраты', 'продажа, маржа и повторная покупка')),
    (r'недвижим|квартир|риэлтор|застройщик|жиль', ('тип сделки, бюджет покупателя и стадия выбора', 'наличие, условия сделки, проверяемые характеристики объекта', 'показ, предметная заявка и сделка')),
    (r'изготовлен.*ключ', ('срочный дубликат, комплект для семьи и повторный партнёрский заказ', 'наличие заготовок, адрес, график и сдача заказа', 'визит и оплаченный заказ по типу услуги')),
]

hooks = """
аренды спецтехники | Привязать трафик к календарю доступных смен, а расчёт эффективности - к оплаченной загрузке парка.
строительства бассейнов | Развести частные проекты и коммерческие объекты. Сравнить заявки, дошедшие до обследования и сметы.
строительства ангаров | Найти сигналы начинающегося проекта у проектировщиков и поставщиков, собрать бриф с назначением, площадью и стадией.
ремонта офисов | Развести переезды арендаторов и работы действующего офиса. Проверить поток от УК, брокеров и архитекторов.
бетонного завода | Начать с зоны эффективной доставки, загрузки машин и цены повторной отгрузки.
пекарни | Развести продажи с витрины, покупку по предзаказу и комплектацию регулярных заказов.
кофейни | Проверить утренний, дневной и выходной потоки по фактическим чекам и повторным визитам.
магазина инструментов | Отделить розничную покупку инструмента от профессиональной закупки расходников и кросс-продаж оснастки.
аренды инструментов | Проработать карточку доступности, срок, залог и выдачу комплекта, посчитать стоимость оплаченной брони.
монтажа перегородок | Собрать бриф по плану, типу системы и графику работ; проверить каналы проектных заказов у арендных и отделочных команд.
ландшафтного дизайна | Отделить платный проект участка от реализации по чужому проекту. Собрать связку с архитекторами и питомниками.
демонтажа | Развести отдельный демонтажный подряд и этап комплексного ремонта. Учитывать выезд, объём, сроки и вывоз.
свадебной площадки | Измерять показы объекта, внесённые брони и заполнение свободных дат по типу события.
изготовления ключей | Сравнить срочные визиты с плановыми партнёрскими заказами. Измерять покупки в точке после просмотра карточки.
химчистки | Развести сдачу вещи в точку, курьерский сбор и договор с партнёром. Опираться на оплаченный заказ и возврат клиента.
магазина автошин | Развести поиск по размеру, сезонную замену и покупку комплекта вместе с монтажом.
магазина автозапчастей | Оценивать заказы после проверки совместимости; отдельно считать возвраты и заявки от СТО.
магазина электроники | Разделить артикульный спрос, сравнение моделей и самовывоз. Оценивать прибыль после возвратов.
автомойки | Сравнить обычную мойку, абонемент и договор с автопарком. Учитывать загрузку постов по часам.
фотографа | Разметить поводы съёмки: семья, свадьба, личный бренд и контент для бизнеса; выделить плательщика и критерии выбора.
автошколы | Разделить новичков, смену категории и восстановление навыков; сравнить вопросы при поступлении и причины отказа.
автосервиса | Сегментировать срочную поломку, ТО, устранение дефекта после диагностики и обслуживание парка по заказ-нарядам.
бухгалтерских услуг | Сопоставить разовое восстановление, регулярный учёт, запуск компании и смену подрядчика.
клининга | Разделить жильё, уборку после ремонта, подготовку помещения к сдаче и регулярные B2B-договоры.
стоматологии | Анализировать обезличенную связь причины звонка, записи и визита; выделить срочные, плановые, детские и эстетические обращения.
монтажа вентиляции | Разметить инженерные заявки по типу объекта, стадиям, ролям и причинам потери после осмотра.
отеля | Сегментировать бронирования по цели поездки, сроку до заезда, длительности и причинам отмен.
металлопроката | Отделить розничную покупку, снабжение подрядчика и регулярную закупку производства по типу спецификации.
установки окон | Развести срочную замену, новую квартиру, остекление дома и закупку для объекта.
парфюмерного магазина | Разметить покупки для себя, подарки и пробные заказы. Проверить переход от пробника или консультации к покупке флакона.
""".strip().splitlines()
hook_map = {niche_key(name): hook for name, hook in (line.split(' | ') for line in hooks)}

focus = [
    ('audience', 'фотографа'), ('audience', 'автошколы'), ('audience', 'автосервиса'),
    ('acquisition', 'аренды спецтехники'), ('acquisition', 'строительства бассейнов'),
    ('acquisition', 'строительства ангаров'), ('acquisition', 'ремонта офисов'),
    ('acquisition', 'бетонного завода'), ('acquisition', 'магазина автошин'),
    ('acquisition', 'магазина автозапчастей'), ('acquisition', 'химчистки'),
    ('acquisition', 'пекарни'), ('acquisition', 'кофейни'), ('audience', 'парфюмерного магазина'),
]
focus_map = {(fam, niche_key(name)): i for i, (fam, name) in enumerate(focus, 1)}


def details(group):
    name = group['name']
    lines = next((args for pattern, args in sector_rules if re.search(pattern, name, re.I)),
                 ('повод покупки, участники выбора и причина отказа',
                  'конкретная услуга, срок получения и доказательство качества', 'обращение, подтверждённый заказ и повторная покупка'))
    return lines


def brief(group):
    n, fam = group['name'], group['family']
    who, proof, result = details(group)
    hook = hook_map.get(group['key'], '')
    match fam:
        case 'acquisition':
            has_promo = any(r['kind'] == 'promotion' for r in group['sources'])
            title = f'Продвижение {n}: каналы, заявки и продажи' if has_promo else f'Где искать клиентов для {n}: каналы и первые заказы'
            h1 = f'Как выстроить продвижение {n}' if has_promo else f'Как организовать поиск клиентов для {n}'
            first = hook or f'Начать с сегментации спроса: {who}.'
            plan = f'{first} Сопоставить источник и посадочную, раскрыть на ней {proof}. Измерить {result} по каждому источнику на примере теста.'
        case 'audience':
            title = f'Целевая аудитория {n}: сегменты и критерии выбора'
            h1 = f'Как определить целевую аудиторию {n}'
            first = hook or f'Выделить сценарии: {who}.'
            plan = f'{first} Описать критерии выбора и возражения, проверить их по заказам и интервью. Дать таблицу сегментов с релевантными доказательствами.'
        case 'offer':
            title = f'УТП для {n}: примеры и проверка офферов'
            h1 = f'Как сформулировать и проверить УТП для {n}'
            plan = f'Выбрать 2-3 сценария покупки, учитывая {who}. Составить офферы, которые подтверждают {proof}. Сравнить реакции на формулировки по качеству заявок.'
        case 'actions':
            title = f'Акции для {n}: идеи и расчёт окупаемости'
            h1 = f'Как придумать акции для {n} и проверить их прибыльность'
            plan = f'Подобрать механику по ситуациям покупки и повторного заказа: {who}. Для каждого предложения рассчитать затраты, маржу и порог окупаемости. Определить контрольную покупку и срок теста.'
        case 'content':
            title = f'Контент-план для {n}: рубрики и календарь на месяц'
            h1 = f'Как составить контент-план для {n}'
            plan = f'Разложить вопросы покупателей по этапам: {who}. Составить месячный календарь с доказательствами и ответами про {proof}. Оценить целевые переходы и заявки по рубрикам.'
        case 'partners':
            title = f'Партнёры для {n}: где искать и как договориться'
            h1 = f'Как найти партнёров для привлечения клиентов {n}'
            plan = f'Найти смежных участников до и после покупки с учётом того, кто принимает решение. Составить карту взаимной выгоды и шаблон первого обращения. Протестировать обмен рекомендациями и посчитать {result}.'
        case 'names':
            title = f'Названия для {n}: идеи и критерии выбора'
            h1 = f'Как выбрать название для {n}'
            plan = f'Составить бриф на название, учитывая {who}. Показать оригинальные варианты по 3 принципам. Отобрать читаемые варианты и проверить их на совпадения и доступность.'
        case 'slogans':
            title = f'Слоганы для {n}: примеры и проверка формулировок'
            h1 = f'Как написать слоган для {n}'
            plan = f'Определить одно обещание по критериям выбора, таким как {proof}. Предложить собственные формулировки для рекламы и для сайта. Проверить запоминаемость и соответствие реальному предложению.'
        case 'general':
            path = group['sources'][0]['path']
            slug = path.split('/')[-1]
            match = next((f for k, f in general.items() if slug.startswith(k)), None)
            if match is not None:
                title, h1, plan, _, _ = match
            elif re.search(r'konsulta(?:ts|c)iy', slug):
                title, h1, plan, _, _ = general['chto-daet-konsultatsiya-marketologa']
            else:
                title = 'Как оценить автоматизацию общения в Telegram для бизнеса'
                h1 = 'Как выбрать задачи для бота в Telegram и оценить результат'
                plan = 'Выделить задачи поддержки и модерации; задать правила прозрачного общения с подписчиками; сравнить время ответа, качество диалогов и подписки с ручным сценарием.'
    return title, h1, plan.replace(';', '.')


families = {
    'acquisition': 'Продвижение и поиск клиентов',
    'audience': 'Целевая аудитория',
    'offer': 'УТП и рекламные предложения',
    'actions': 'Акции и повторные покупки',
    'content': 'Контент-планы',
    'partners': 'Партнёрства',
    'names': 'Названия для бизнеса',
    'slogans': 'Слоганы',
    'general': 'Общие темы маркетинга',
}
rubrics = {
    'promotion': 'Как продвинуть бизнес',
    'leads': 'Поиск клиентов',
    'audience': 'Целевая аудитория',
    'offer': 'УТП для бизнеса',
    'actions': 'Идеи акций',
    'content': 'Контент-план для бизнеса',
    'partners': 'Ключевые партнёры',
    'names': 'Названия для бизнеса',
    'slogans': 'Слоганы для бизнеса',
    'general': 'Реклама и маркетинг',
}


def status(group):
    fam, key, name = group['family'], group['key'], group['name']
    if fam == 'acquisition':
        if key == niche_key('парфюмерного магазина'):
            return 'in_progress', 'По сообщению владельца один материал уже в работе и охватывает продвижение магазина и поиск покупателей духов.'
        if key in existing:
            slug = existing[key]
            return 'existing', 'Этот URL уже отвечает на вопрос о привлечении клиентов, заявок или продвижении ниши. ' + own_link(slug, 'Действующая статья')
        neighbour = next(((slug, reason) for expr, slug, reason in adjacent_rules if re.search(expr, name, re.I)), None)
        if key not in confirmed_differences and neighbour:
            slug, reason = neighbour
            return 'check', reason.capitalize() + '. ' + own_link(slug, 'Ближайшая статья')
        if key in confirmed_differences:
            if re.search(r'инструмент|ключ|кофейн', name, re.I):
                slug = 'reklama-stroitelnogo-magazina' if 'магазина инструментов' == name else 'geomarketing'
            elif re.search(r'свадебн', name, re.I):
                slug = 'prodvizhenie-event-agentstva-yandex-direct'
            elif re.search(r'спецтехник', name, re.I):
                slug = 'prodvizhenie-oborudovaniya'
            elif re.search(r'пекар', name, re.I):
                slug = 'prodvizhenie-restorana-i-dostavki-edy-v-2026-godu'
            else:
                slug = 'reklama-stroitelnoy-kompanii'
            return 'core', 'Предмет статьи - отдельная услуга, продукт или способ продажи. ' + own_link(slug, 'Смежный материал')
        return 'core', ''
    if fam == 'audience':
        slug = existing.get(key)
        if slug:
            return 'core', 'Сегментация по причинам покупки и данным о заказах. Рекламные каналы, настройки и бюджет раскрыты в действующем гайде. ' + own_link(slug, 'Действующий гайд')
        if key == niche_key('парфюмерного магазина'):
            return 'core', 'Самостоятельная задача: сегменты покупателей и выбор аромата. Поиск клиентов остаётся в статье, которую пишет владелец.'
        return 'core', ''
    if fam == 'general':
        if any('ai-bot' in r['path'] for r in group['sources']):
            return 'check', 'Тема близка к созданию ботов и набору подписчиков. Отдельная статья возможна при фокусе на измерении эффекта автоматизации диалогов. ' + own_link('prodvizhenie-telegram-bota') + ' · ' + own_link('kak-privlech-podpischikov-v-telegram-i-max', 'Набор подписчиков')
        if any('kak-vybrat-sayt' in r['path'] for r in group['sources']):
            _, _, _, slug, reason = general['kak-vybrat-sayt-dlya-seo-i-reklamy']
        else:
            lookup = 'chto-daet-konsultatsiya-marketologa' if 'Консультация' in name else 'kak-vybrat-marketologa'
            _, _, _, slug, reason = general[lookup]
        return 'core', reason.capitalize() + '. ' + own_link(slug)
    if fam in {'names', 'slogans'}:
        return 'low', ''
    return 'support', ''


for group in groups:
    group['status'], group['reason'] = status(group)

for group in groups:
    group['priority'] = focus_map.get((group['family'], group['key']), 999)


if '--review' in sys.argv:
    print('Rows', len(rows), 'Niches', len(by_key))
    print('Groups', len(groups), Counter(g['status'] for g in groups))
    print('Families', Counter(g['family'] for g in groups))
    print('General', [(g['name'], g['status'], [r['path'] for r in g['sources']]) for g in groups if g['family']=='general'])
    print('Existing', [g['name'] for g in groups if g['status']=='existing'])
    print('Overlaps', [g['name'] for g in groups if g['status']=='check'])
    print('First', [(g['priority'],g['name'],g['status']) for g in groups if g['priority'] < 999])
    for g in groups:
        if g['family']=='acquisition' and len(g['sources']) >= 3:
            print('Multi',g['status'],g['name'],[r['path'].rsplit('/',1)[-1] for r in g['sources']])
    sys.exit()


def md(text):
    return tidy(text).replace('|', r'\|')


def source_list(group):
    links = []
    for row in group['sources']:
        p = row['path']
        if archive.get(p):
            _, _, index, _ = archive[p][0]
            label = rubrics[row['kind']] + ', стр. ' + str(index)
        else:
            label = rubrics[row['kind']] + ', sitemap'
        final_path = unquote(urlsplit(articles[p]['final']).path).rstrip('/')
        if final_path != p:
            label += ', редирект'
        links.append(source_link(p, label))
    return '<br>'.join(links)


def format_count(n):
    return f'{n:,}'.replace(',', '\u00a0') if n >= 10000 else str(n)


expected_urls = set(inventory['sitemap']) | set(archive)
assert {r['path'] for r in rows} == expected_urls
assert all('tags' in articles.get(p, {}) for p in expected_urls)
redirects = {p: unquote(urlsplit(articles[p]['final']).path).rstrip('/') for p in expected_urls}
redirects = {p: target for p, target in redirects.items() if p != target}
final_targets = {redirects.get(p, p) for p in expected_urls}
safe = Counter(g['status'] for g in groups)
live_counts = json.loads((root / 'klnv-nak-live-sitemap-recheck.json').read_text(encoding='utf-8'))
in_sitemap = len(live_counts['remote'])
local_articles = len([key for key in local_pages if not key.isdigit()])
main_count = safe['core'] + safe['support'] + safe['low']

out = [
    '# Полный аудит блога KLNV и редакционный план Naklikay',
    '',
    '29 ноября 2026 года',
    '',
    f'**В реестре {format_count(len(expected_urls))} адреса источников, {format_count(len(groups))} редакционных тем и {format_count(main_count)} кандидатов на отдельную статью.** '
    f'Из кандидатов {safe["core"]} относятся к продвижению, аудитории и общему маркетингу, {safe["support"]} - к УТП, акциям, контенту и партнёрствам, {safe["low"]} - к названиям и слоганам. '
    f'Ещё {safe["check"]} тем требуют проверки близкого интента, {safe["existing"]} уже покрыты Naklikay, одна тема в работе у владельца.',
    '',
    '**Парфюмерный магазин** - тема продвижения и поиска покупателей духов учтена как одна статья в работе. '
    'Анализ аудитории парфюмерии оставлен в плане самостоятельной темой с сегментами покупок для себя, в подарок и через пробники.',
    '',
    'Первая очередь внутри разделов обозначена жирным. Порядок основан на профиле Naklikay, ясности отличия от действующих страниц и возможности дать читателю таблицу, расчёт или разбор воронки.',
    '',
    '## Охват и результаты сверки',
    '',
    '| Рубрика KLNV | Страницы пагинации | Карточки | Уникальные адреса в рубрике |',
    '| --- | ---: | ---: | ---: |',
]
for cat in sorted({page[0] for page in inventory['pages']}):
    field = editorial[cat.rsplit('/', 1)[-1]]
    pg = [x for x in inventory['pages'] if x[0] == cat]
    cards = [p for _, _, rr, _ in pg for p, _ in rr]
    out.append(f'| {source_link(cat, rubrics[field])} | {len(pg)} | {len(cards)} | {len(set(cards))} |')
card_count = sum(len(rr) for _, _, rr, _ in inventory['pages'])
sitemap_only = set(inventory['sitemap']) - set(archive)
out.extend([
    f'| Всего | {len(inventory["pages"])} | {card_count} | {len(archive)} |',
    '',
    f'- В sitemap KLNV найдено {len(expected_urls)} уникальных адреса статей, включая {len(sitemap_only)} адресов вне карточек рубрик. Один адрес продублирован в XML и в карточках продвижения. Перепроверены ответы всех адресов, заголовки и структура H1-H4. {len(redirects)} адресов перенаправляют на другие URL. Всего после переходов получено {len(final_targets)} конечных адресов. [Блог KLNV](https://klnv.ru/blog) · [Sitemap](https://klnv.ru/sitemap.xml)',
    f'- Сверено {local_articles} локальные статьи Naklikay и {in_sitemap} статьи в публичном sitemap. Сопоставлены тема, title, H1 и оглавление. Для близких тем также просмотрены действующие разделы, контрольные фразы и сигналы по запросам. Последний период сводки - 16-22 ноября 2026 года. [Sitemap Naklikay](https://naklikay.ru/sitemap.xml) · [Мониторинг Naklikay](https://docs.google.com/spreadsheets/d/1ki2ik3KrdEvWwU21ogK02Fc5nBQECap09rgbyN_w-Fo/edit)',
    '- Страницы услуг, калькуляторы и служебные страницы KLNV находятся за пределами списка статей. Охват задан публичным sitemap и всеми архивами блога. Индексация и спрос по каждой теме отдельно не измерялись.',
    '- У KLNV одна ниша часто представлена и гайдом по продвижению, и статьёй о поиске клиентов. Их источники собраны в одной строке, если ожидаемый результат один. Анализ аудитории идёт отдельной строкой, если читатель получает сегментацию и критерии выбора. УТП, акции, календарь публикаций и партнёрства дают разные рабочие материалы.',
    '- Целевой интент и статус указаны до выхода статьи. Пересечение выдачи проверяется после её публикации по парам «запрос и URL». В пограничных случаях приведена конкретная действующая страница для сравнения. Например, по запросам о продвижении металлоконструкций уже показывается действующий гайд по металлопрокату и металлообработке. ' + own_link('prodvizhenie-metalloprokata-metalloobrabotki'),
    '',
    '## Уже в работе',
    '',
    '| Title / H1 | Статус | Источники KLNV |',
    '| --- | --- | --- |',
])
for g in groups:
    if g['status'] == 'in_progress':
        out.append('| Продвижение парфюмерного магазина и поиск покупателей духов | ' + g['reason'] + ' | ' + source_list(g) + ' |')


def write_table(group_list, with_border=True):
    if with_border:
        out.extend(['| Title и H1 | Основной план и граница темы | Источники KLNV |', '| --- | --- | --- |'])
    else:
        out.extend(['| Title и H1 | Основной план | Источники KLNV |', '| --- | --- | --- |'])
    for g in group_list:
        title, heading, plan = brief(g)
        heading_cell = f'**Title** - {md(title)}<br>**H1** - {md(heading)}'
        if g['priority'] < 999:
            heading_cell = '**Первая очередь**<br>' + heading_cell
        reason = ('<br>**Граница** - ' + md(g['reason'])) if g['reason'] else ''
        out.append(f'| {heading_cell} | {md(plan)}{reason} | {source_list(g)} |')
    out.append('')


for fam in ['acquisition', 'audience', 'general']:
    eligible = [g for g in groups if g['status'] == 'core' and g['family'] == fam]
    eligible.sort(key=lambda g: (g['priority'], g['name'].lower().replace('ё', 'е')))
    out.extend(['', f'## {families[fam]} - {len(eligible)} тем', ''])
    write_table(eligible)

out.extend([
    '## Темы с близкими статьями Naklikay',
    '',
    f'Здесь {safe["check"]} пограничных тем. Они сохранены с черновым планом и точным URL для сверки. '
    'Перед отдельной публикацией нужно подтвердить самостоятельный предмет статьи по результатам поиска и запросам действующего URL. Граница указана в каждой строке.',
    '',
])
write_table([g for g in groups if g['status'] == 'check'])

out.extend([
    '## Дополнительные редакционные форматы',
    '',
    'В каждом формате свой результат для читателя: набор проверяемых офферов, модель акции, календарь или список партнёров. '
    'Например, отдельная статья об УТП конкретной ниши может давать примеры с расчётом, а действующий материал Naklikay даёт общую методику. ' + own_link('utp-v-marketinge', 'УТП в маркетинге'),
    '',
])
for fam in ['offer', 'actions', 'content', 'partners']:
    eligible = [g for g in groups if g['status'] == 'support' and g['family'] == fam]
    out.extend([f'### {families[fam]} - {len(eligible)} тем', ''])
    write_table(eligible, False)

out.extend(['## Резерв по брендингу', '', 'Названия и слоганы включены в полный реестр. По приоритету они идут после привлечения клиентов, сегментации и офферов.', ''])
for fam in ['names', 'slogans']:
    eligible = [g for g in groups if g['status'] == 'low' and g['family'] == fam]
    out.extend([f'### {families[fam]} - {len(eligible)} тем', ''])
    write_table(eligible, False)

out.extend(['## Интенты, которые уже закрыты', '', '| Ниша | Почему отдельный материал повторил бы действующий | Источники KLNV |', '| --- | --- | --- |'])
for g in groups:
    if g['status'] == 'existing':
        out.append(f'| {md(g["name"].capitalize())} | {g["reason"]} | {source_list(g)} |')

out.extend([
    '',
    '## Контроль полноты',
    '',
    f'Ссылки в строках реестра покрывают все {len(expected_urls)} исходных адреса статей. Пометка «sitemap» означает, что URL найден в XML вне карточек десяти рубрик. Пометка «редирект» означает переход на другой адрес статьи. Ссылки на такие URL оставлены, чтобы можно было проверить каждый источник из исходного sitemap.',
    '',
])
document = '\n'.join(out)
seen = {unquote(url) for url in re.findall(r'\]\(https://klnv\.ru(/blog/[^)]+)\)', document) if not url.startswith('/blog/category/')}
assert len(seen) == len(expected_urls) and seen == expected_urls, (expected_urls - seen, seen - expected_urls)
assert not re.search(r'[\u2011\u2013\u2014\u2190-\u21ff`]|(?:[-=]>|<[-=])|&(?:rarr|larr|harr);', document)
assert sum(safe.values()) == len(groups)
assert document.count('**Title**') == len(groups) - safe['in_progress'] - safe['existing']

target = Path('deliverables') / 'klnv-naklikay-full-editorial-register.md'
target.write_text(document, encoding='utf-8')
print(json.dumps({'created': str(target.resolve()), 'sources': len(seen), 'terminal': len(final_targets),
                  'redirects': len(redirects), 'archive_only': len(set(archive)-set(inventory['sitemap'])),
                  'sitemap_only': len(sitemap_only), 'groups': len(groups), 'niches': len(by_key)-5,
                  'statuses': dict(safe), 'candidates': main_count, 'size': target.stat().st_size}, ensure_ascii=False))
