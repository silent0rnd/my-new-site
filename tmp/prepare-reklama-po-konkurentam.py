import html, json, pathlib, re
from markdown_it import MarkdownIt
from PIL import Image

root = pathlib.Path('.')
source = pathlib.Path(r'C:\Users\user\Desktop\НОВЫЕ СТАТЬИ\reklama-po-konkurentam')
stage = root / 'blog/reklama-po-konkurentam/drafts'
stage.mkdir(parents=True, exist_ok=True)
raw = (source / 'article.md').read_text(encoding='utf-8')
meta_text = re.search(r'<SEO-META>\s*([\s\S]*?)\s*</SEO-META>', raw).group(1)
meta = dict(line.split(': ', 1) for line in meta_text.splitlines())
body = re.search(r'<ARTICLE-BODY>\s*([\s\S]*?)\s*</ARTICLE-BODY>', raw).group(1)
assert meta['slug'] == 'reklama-po-konkurentam' and meta['canonical'] == 'https://naklikay.ru/blog/reklama-po-konkurentam/'
assert len(re.findall(r'^# ', body, re.M)) == 1 and body.splitlines()[0] == '# ' + meta['h1']
images = [
 ('exec-9cc550f4-74a8-424f-b4d1-9b04180158c2.png','01-sposoby-reklamy.jpg','Способы рекламы по конкурентам: Поиск, автотаргетинг, интересы РСЯ, свои сегменты Метрики и Карты.','Способы привлечения аудитории конкурентов в Яндекс Директе.'),
 ('exec-50f4c8bc-fe91-4222-8ae8-bb4da8f1cd10.png','02-metrika-i-segmenty.jpg','Открытые цели стороннего счётчика для оптимизации и ретаргетинг по собственным сегментам Метрики.','Открытые цели не дают права строить ретаргетинг; собственный сегмент используется для повторных показов.'),
 ('exec-88c53be6-56e7-4eba-ad60-b39b6bc5d780.png','03-keis-stomatologii.jpg','Стоматология в Тюмени: Поиск 17 кваллидов по 2029 ₽, РСЯ на компьютерах 6 по 3733 ₽, смартфоны без кваллидов при расходе 15 400 ₽.','Сравнение конкурентных кампаний стоматологии, февраль-март 2026 года.'),
 ('exec-2242a0a3-72d9-4740-b9b2-db91c0d9a98d.png','04-ekonomika-testa.jpg','Расчётный пример: бюджет 50 000 ₽, 500 кликов, 20 заявок, 10 кваллидов и 2 продажи.','Рабочий сценарий теста при CPC 100 ₽, конверсии 4%, квалификации 50% и продаже 20% кваллидов.'),
]
gen = pathlib.Path(r'C:\Users\user\.codex\generated_images\01a28954-6745-77b3-a324-7a0d54f0976c')
for origin, name, alt, cap in images:
 with Image.open(gen / origin) as im:
  assert im.width * 3 == im.height * 4
  im.convert('RGB').resize((2896,2172), Image.Resampling.LANCZOS).save(stage / name, quality=93, subsampling=0)
md = MarkdownIt('commonmark', {'html':False}).enable('table')
body = re.sub(r'(?<!\d)(\d) (\d{3})(?!\d)', r'\1\2', body)
body = re.sub(r'(?<!\d)(\d{2,3}) (\d{3})(?!\d)', r'\1&nbsp;\2', body)
body = re.sub(r'(?<=\d) ₽', '&nbsp;₽', body)
rendered = md.render(body)
rendered = re.sub(r'^<h1>.*?</h1>\s*', '', rendered, count=1)
rendered = rendered.replace('<p>', '<p class="article-lead">', 1)
rendered = rendered.replace('<table>', '<div class="table-scroll"><table>').replace('</table>', '</table></div>')
rendered = re.sub(r'<a href="(https://naklikay\.ru/[^"]+)">', r'<a href="\1" target="_blank" rel="noopener noreferrer">', rendered)
figs=[]
for _,name,alt,cap in images:
 figs.append(f'<figure class="article-figure"><img src="{name}" alt="{html.escape(alt,quote=True)}" width="2896" height="2172" loading="lazy" decoding="async" /><figcaption>{html.escape(cap)}</figcaption></figure>')
markers=['<h2>Когда конкурентная реклама имеет смысл</h2>','<h2>Дополнительные способы привлечения аудитории конкурентов</h2>','<p>Агентство снизило ставки на смартфоны','<p>В рабочем сценарии']
for fig, mark in zip(figs,markers):
 assert rendered.count(mark)==1, mark
 rendered=rendered.replace(mark, fig+'\n'+mark,1)
tpl=(root/'.agents/skills/blog/templates/new-article.html').read_text(encoding='utf-8')
ref=(root/'blog/yandex-direct-v-uzkoy-nishe/index.html').read_text(encoding='utf-8')
author=re.search(r'<aside class="article-author"[\s\S]*?</aside>',ref).group(0)
tpl=re.sub(r'<aside class="article-author"[\s\S]*?</aside>',lambda _:author,tpl,count=1)
tpl=tpl.replace('<p class="article-lead">{{LEAD}}</p>\n      {{ARTICLE_BODY}}','{{ARTICLE_BODY}}')
tpl=tpl.replace('<meta property="og:type" content="article" />','<meta property="og:type" content="article" />\n  <meta property="article:published_time" content="2026-12-18" />\n  <meta property="article:modified_time" content="2026-12-18" />')
replacements={'SEO_TITLE':meta['seo_title'],'DESCRIPTION':meta['meta_description'],'SLUG':meta['slug'],'H1':meta['h1'],'ASSET_VERSION':'20261126-related-binder','OG_IMAGE':meta['slug']+'/01-sposoby-reklamy-1080.webp','IMAGE_WIDTH':'1080','IMAGE_HEIGHT':'810','DATE_ISO':'2026-12-18','DATE_RU':'18 декабря 2026','ARTICLE_BODY':rendered}
for k,v in replacements.items(): tpl=tpl.replace('{{'+k+'}}',v)
assert '{{' not in tpl and len(re.findall(r'<h1>',tpl))==1 and tpl.count('<figure class="article-figure">')==4
(stage/'index.html').write_text(tpl,encoding='utf-8')
print('Staged HTML and four JPG masters')
