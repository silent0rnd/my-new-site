import re
import sys
import json
from pathlib import Path
from html import unescape
from collections import Counter

d = json.loads(Path('tmp/year-index.json').read_text(encoding='utf-8'))
month = r'января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря'
counts = Counter()
groups = {}
for slug, entries in d.items():
    source = (Path('blog') / slug / 'index.html').read_bytes().decode('utf-8')
    for i, index, kind, context in entries:
        before = source[index-70:index]
        after = source[index+4:index+65]
        if re.search(r'(?:©|&copy;)\s*$',before) or re.match(r'\s+Максим Мирошников',after):
            continue
        if re.search(r'(?:опубликовано|обновлено|pubdate|article-date|datetime|datePublished|dateModified)',before,re.I) and re.search(r'(?:'+month+r')\s*$',before,re.I):
            continue
        if kind in ('related','og:title','og:description','twitter:title','twitter:description','ld:headline','ld:description','ld:name','aria-label','toc','og:image:alt'):
            continue
        if re.search(r'<time\b[^<>]*>(?:(?!</time>).)*$',source[index-190:index],re.S):
            continue
        left, right = source[max(0,index-120):index],source[index+4:index+135]
        compact = lambda x: re.sub(r'\s+',' ',unescape(re.sub(r'<[^<>]*>',' ',x)))
        line = compact(left)[-45:]+'{2026}'+compact(right)[:65]
        groups.setdefault(slug,[]).append((i,kind,line))
        counts[kind]+=1
if len(sys.argv)==1:
    print(len(groups), sum(counts.values()), counts)
    for n,(slug,entries) in enumerate(groups.items(),1):
        labels = ','.join(str(i)+':'+kind for i,kind,_ in entries if kind in ('title','h1','h2','h3'))
        print(f'{n:3} {slug:55} {len(entries):3} {labels}')
else:
    start,end=map(int,sys.argv[1:3])
    for n,(slug,entries) in enumerate(groups.items(),1):
        if start<=n<=end:
            print(f'\n{n} {slug}')
            for i,kind,line in entries:
                print(f'{i:3} {kind:20} {line}')
