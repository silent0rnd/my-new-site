import re
import json
from pathlib import Path
from html import unescape

manifest = Path('tmp/year-applied.json')
report = json.loads(manifest.read_text(encoding='utf-8'))
paths = set(report['files'])
files = {}
get = lambda f: files.get(f) or f.read_bytes().decode('utf-8')
plain = lambda x: unescape(re.sub(r'<[^>]+>', '', x)).strip()

for slug in ('kak-otklyuchit-avtotargeting-yandex-direct', 'kakaya-reklama-samaya-effektivnaya', 'prodvizhenie-brenda-obuvi'):
    f = Path(f'blog/{slug}/index.html')
    old = get(f)
    h1 = plain(re.search(r'<h1\b[^>]*>(.*?)</h1>',old,re.S)[1])
    new = re.sub(r'("headline"\s*:\s*)"(?:[^"\\]|\\.)*"',lambda m:m[1]+json.dumps(h1,ensure_ascii=False),old,count=1)
    files[f] = new

for slug,old_phrase,new_phrase in [
    ('lending-v-yandex-direct','По состоянию на 2027 год Яндекс указывает','Яндекс указывает'),
    ('bfl-bankrotstvo-fizicheskih-lits','на требования законодательства 2027 года','на соответствие действующим требованиям законодательства'),
]:
    f=Path(f'blog/{slug}/index.html')
    old=get(f)
    assert old.count(old_phrase)==1,slug
    files[f]=old.replace(old_phrase,new_phrase,1)
    report['counts']['article-core']-=1
    report['counts']['removed-year']+=1

for slug, fragment in [
    ('prodvizhenie-novostroek-v-2026-godu','Реклама новостроек и ЖК в '),
    ('prodvizhenie-remonta-kvartir-v-2026-godu','Продвижение ремонта квартир в '),
]:
    old_phrase=fragment+'2026 году:'
    new_phrase=fragment+'2027 году:'
    f = Path(f'blog/{slug}/index.html')
    old=get(f)
    def update(m):
        return m[0].replace(old_phrase,new_phrase)
    new=re.sub(r'<meta (?:name|property)="(?:description|og:description|twitter:description)"\s+content="[^"]*"[^>]*>|"description"\s*:\s*"(?:[^"\\]|\\.)*"',update,old)
    assert old != new
    desc=re.search(r'<meta name="description" content="([^"]*)"',old)[1]
    report['fields'][slug]['description']=[unescape(desc),unescape(desc.replace(old_phrase,new_phrase))]
    files[f]=new
    report['counts']['article-core']+=new.count('2027')-old.count('2027')
    for f in [Path('blog/index.html'), *Path('blog/page').glob('*/index.html'), *Path('blog').glob('*/index.html')]:
        old=get(f)
        new=re.sub(r'(<p class="(?:blog-card__text|related-article-card__description)">)[^<]*(</p>)',update,old)
        if old!=new:
            category='archive' if f.parent==Path('blog') or f.parent.parent==Path('blog/page') else 'links'
            report['counts'][category]+=new.count('2027')-old.count('2027')
            files[f]=new
for f,new in files.items():
    f.write_bytes(new.encode('utf-8'))
    paths.add(f.as_posix())
report['files']=sorted(paths)
manifest.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(report['counts'],len(paths))
