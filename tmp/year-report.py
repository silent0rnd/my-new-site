import json
import re
from pathlib import Path
from html import unescape
from urllib.request import urlopen
from concurrent.futures import ThreadPoolExecutor

destination = Path(r'C:\Users\user\.codex\visualizations\2026\12\09\01a25a6e-3a50-7c73-8652-c453f19ccddc')
manifest = json.loads(Path('tmp/year-applied.json').read_text(encoding='utf-8'))
tests = json.loads(Path('tmp/year-tests.json').read_text(encoding='utf-8'))
verification = json.loads(Path('tmp/year-validation.json').read_text(encoding='utf-8'))
assert not verification
local = 'http://127.0.0.1:8765/blog/'

def title(slug):
    p = Path('blog') / slug / 'index.html'
    if not p.is_file():
        raise ValueError(slug)
    m = re.search(r'<h1\b[^>]*>(.*?)</h1>',p.read_text(encoding='utf-8'),re.S|re.I)
    return re.sub(r'\s+',' ',unescape(re.sub(r'<[^>]+>','',m[1]))).strip()

def article(slug):
    return f'[{title(slug)}]({local}{slug}/)'

groups = {
    'Рекламные бюджеты, CPC, CPL, CPA и продажи': '''
        import-iz-kitaya
        kuhni-na-zakaz-2026
        online-shkola-psihologii
        prodvizhenie-ar-vr-razrabotki
        prodvizhenie-avtolizinga
        prodvizhenie-avtosalona-2026
        prodvizhenie-avtoshkoly
        prodvizhenie-biznes-foruma
        prodvizhenie-brenda-obuvi
        prodvizhenie-buhgalterskih-uslug
        prodvizhenie-deteylinga
        prodvizhenie-ekologicheskih-uslug-2026
        prodvizhenie-gruzoperevozok-2026
        prodvizhenie-kliningovyh-uslug
        prodvizhenie-kottedzhnogo-poselka
        prodvizhenie-lazernoy-epilyacii
        prodvizhenie-medicinskoy-kliniki-2026
        prodvizhenie-montazha-ventilyacii
        prodvizhenie-novostroek-v-2026-godu
        prodvizhenie-onlayn-kursov-kitayskogo-yazyka-2026
        prodvizhenie-onlayn-shkoly-pohudeniya
        prodvizhenie-online-shkoly-angliyskogo
        prodvizhenie-plastikovyh-okon
        prodvizhenie-remonta-kvartir-v-2026-godu
        prodvizhenie-restorana-i-dostavki-edy-v-2026-godu
        prodvizhenie-stroitelnoy-kompanii-v-2026-godu
        prodvizhenie-tarologa-v-2026-godu
        prodvizhenie-telegram-bota
        prodvizhenie-uslug-1c-v-2026-godu
        prodvizhenie-ustanovki-kondicionerov
        prodvizhenie-ustanovki-lestnic-2026
        prodvizhenie-ustanovki-vorot
        prodvizhenie-ustanovki-zaborov-2026
        reklama-avto-pod-zakaz
        reklama-kreditov-mfo
        reklama-salona-krasoty-kosmetologii-yandex-direct
        reklama-septikov
        reklama-strahovyh-finansovykh-uslug
        stoimost-kontekstnoy-reklamy
        franshizy-proizvodstva-produktov-i-napitkov
    '''.split(),
    'Цены, тарифы и рыночные ориентиры': '''
        geomarketing
        kakaya-konversiya-reklamy-schitaetsya-horoshey
        nastroyka-yandex-direct-cena
        prodvizhenie-umnogo-doma-pod-klyuch
        skolko-stoit-sayt-v-2026-godu
        stoimost-uslug-direktologa
        vedenie-yandex-direct-cena
    '''.split(),
    'Telegram и MAX': '''
        kak-privlech-podpischikov-v-telegram-i-max
        zapusk-telegram-ads-2026
    '''.split(),
}
reasons = {
    'Рекламные бюджеты, CPC, CPL, CPA и продажи': 'Для обновления расчётов нужны ставки и спрос по тем же регионам и услугам, а также данные по квалификации и продажам. Публичные кейсы сохранены с их исходными датами и цифрами.',
    'Цены, тарифы и рыночные ориентиры': 'Нужны новые прайсы, подтверждение собственных тарифов или сопоставимые исследования. Опубликованные показатели сохранены с их периодом.',
    'Telegram и MAX': 'Нужно сверить пороги пополнения и цены привлечения для конкретных способов размещения, а также правовой режим после завершения переходного периода ФАС в конце 2026 года.',
}
forecast_count = sum(map(len,groups.values()))
failures = [r for r in tests if r['status']]
counts = manifest['counts']
updates = len(manifest['substantive'])
html = [f for f in manifest['files'] if f.endswith('/index.html')]
def serves(file):
    with urlopen('http://127.0.0.1:8765/'+file.removesuffix('index.html'),timeout=8) as response:
        return response.status == 200 and response.read() == Path(file).read_bytes()
with ThreadPoolExecutor(max_workers=6) as pool:
    http = sum(pool.map(serves,html))
assert http == len(html)

text = [
    '# Актуализация статей Naklikay на 2027 год',
    '',
    'Дата локального изменения - 9 декабря 2026 года.',
    '',
    '## Итоги',
    '',
    '- Автоматически обработан полный HTML 312 локальных статей. Контексты упоминаний 2026 года разобраны редакционно. Сплошное ручное чтение всех статей не проводилось.',
    f'- Содержательно обновлена {updates} статья. В 41 дополнительной статье синхронизированы подписи ссылок или карточек. Обновлена 21 страница архива блога.',
    f'- Заменено {counts["article-core"] + counts["links"] + counts["archive"]} вхождений года. В самих материалах и их метаданных - {counts["article-core"]}, в подписях внутренних ссылок и карточках связанных статей - {counts["links"]}, в архиве и его поисковом индексе - {counts["archive"]}. Ещё {counts["removed-year"]} устаревшие привязки ко времени сняты формулировкой без года.',
    '- Сохранены URL, canonical, имена каталогов, даты публикации, якоря и исходные периоды кейсов, исследований и изменений законодательства.',
    '- Sitemap - проверен lastmod для всех 81 содержательно обновлённых статей. Для остальных URL прежние даты сохранены. В локальном Sitemap 311 статей из 312. Отсутствие страницы про онлайн-школу английского языка зафиксировано при проверке.',
    f'- Локальный сервер - HTTP 200 и совпадение с файлами для {http} HTML-страниц.',
    f'- Адресный валидатор дат, оглавлений, якорей, canonical и заголовков микроразметки прошли все {updates} обновлённых страниц. Штатный расширенный тест прошли {updates-len(failures)} страниц. У {len(failures)} остались перечисленные ниже ошибки разметки.',
    '',
    '## Иллюстрации для актуализации',
    '',
    'OCR проверил 1503 растровых файла, используемых в статьях и их метаданных. Найденные надписи сверены визуально. Даты на статистических иллюстрациях, в примерах интерфейса и на схеме перехода 1С с 2026 на 2027 год сохраняют исходный смысл.',
    '',
    '- [04-kanaly-prodvizheniya-agentstva-nedvizhimosti.jpg](http://127.0.0.1:8765/blog/04-kanaly-prodvizheniya-agentstva-nedvizhimosti.jpg) - заголовок схемы каналов продвижения агентства недвижимости указывает 2026 год.',
    '- [03-franshiza-proizvodstva.jpg](http://127.0.0.1:8765/blog/03-franshiza-proizvodstva.jpg) - на упаковке общая надпись «Пищевое производство 2026». Для актуальной версии схемы нужно сверить требования к маркировке и документам.',
    '',
    '## Статьи для дополнительного исследования',
    '',
    f'В списке {forecast_count} статей. Проверка справки подтверждает, что оценка поискового бюджета зависит от региона, периода, ключевых фраз и аукциона. Доступные источники не подтвердили перенос конкретных диапазонов расходов и цен на 2027 год. [Прогноз бюджета Яндекс Директа](https://yandex.ru/support/direct/ru/impressions/budget-estimation) · [Разъяснения ФАС](https://www.consultant.ru/document/cons_doc_LAW_529901/)',
]
for group,slugs in groups.items():
    text += ['',f'### {group}','',reasons[group],'']
    text += [f'- {article(slug)}' for slug in slugs]

text += ['', '## Содержательно обновлённые статьи','']
text += ['- '+article(slug) for slug in manifest['substantive']]
text += ['', '## Замечания штатной проверки','']
for r in failures:
    message=r['message'].lower()
    reason = (
        'Устаревшая разметка таблицы.' if 'table' in message else
        'Устаревшая разметка иллюстраций.' if 'not responsive' in message else
        'У иллюстраций отсутствуют подписи.' if 'figcaption' in message else
        'Поле автора в микроразметке не соответствует требованиям теста.'
    )
    text.append(f'- {article(r["slug"])} - {reason}')
text += ['', '## Изменённые файлы сайта','']
for file in manifest['files']:
    url = 'http://127.0.0.1:8765/'+file.removesuffix('index.html')
    text.append(f'- [{file}]({url})')
text += ['', 'Удалено: ничего.', '']
document = '\n'.join(text).translate(str.maketrans({'—':'-','–':'-','‑':'-','\x60':''}))
assert not re.search(r'[\u2011\u2013\u2014\u2190-\u2199\u21d0-\u21d4]|(?:&rarr;|&larr;|-->|->|=>)',document)
(destination/'naklikay-2027-report.md').write_text(document,encoding='utf-8')
print(json.dumps({'report':str(destination/'naklikay-2027-report.md'),'forecasts':forecast_count,'http':http,'files':len(manifest['files']),'tests':updates-len(failures),'test_failures':len(failures)},ensure_ascii=False))
