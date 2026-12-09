import re
import json
import runpy
import sys
from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path
from html import unescape
from collections import Counter

root = Path.cwd()
arguments = sys.argv[:]
sys.argv = sys.argv[:1]
with redirect_stdout(StringIO()):
    compact = runpy.run_path('tmp/year-compact.py')
sys.argv=arguments
groups = list(compact['groups'])
index = compact['d']
today = '2026-12-09'
visible = '9 декабря 2026'
write = '--write' in sys.argv
counts = Counter()
updates = {}
originals = {}
substantive = {}
field_changes = {}
headings = set()
orig_pub = {}
get = lambda f: f.read_bytes().decode('utf-8')
put = lambda f,s: f.write_bytes(s.encode('utf-8'))
month = compact['month']
blocked = re.compile('[\u2013\u2014\u2011\u2190-\u2199\u21d0-\u21d4]|(?:&rarr;|&larr;|&harr;|-->|->|=>)', re.I)


def year(text):
    return re.sub(r'(?<![\w/.-])2026(?![\w/.-]|-\d\d)', '2027', text)


def plain(text):
    return re.sub(r'\s+', ' ', unescape(re.sub(r'<[^>]+>', '', text))).strip()


def tag(html, name):
    m = re.search(r'<'+name+r'\b[^>]*>(.*?)</'+name+'>', html, re.S|re.I)
    return plain(m.group(1)) if m else ''


def meta(html, name):
    m = re.search(r'<meta\s+(?:name|property)="'+re.escape(name)+r'"\s+content="([^"]*)"', html)
    return unescape(m.group(1)) if m else ''


def toc(html):
    m = re.search(r'<!-- article-toc:start -->(.*?)<!-- article-toc:end -->', html, re.S)
    return m.group(1) if m else ''


def sync_toc(html):
    outline = {}
    for m in re.finditer(r'<h[23]\b[^>]*\bid="([^"]+)"[^>]*>(.*?)</h[23]>', html, re.S):
        outline[m.group(1)] = plain(m.group(2))
    def update(m):
        body = re.sub(r'(<a\b[^<>]*href="#([^"]+)"[^<>]*>)(.*?)(</a>)', lambda a: a[1]+year(a[3])+a[4] if a[2] in outline and plain(year(a[3])) == outline[a[2]] else a[0], m[0], flags=re.S)
        def aria(a):
            return year(a[0]) if plain(year(a[2])) in outline.values() else a[0]
        return re.sub(r'(aria-label="[^"]*?: )([^"]*2026[^"]*)"', aria, body)
    return re.sub(r'<!-- article-toc:start -->.*?<!-- article-toc:end -->', update, html, flags=re.S)


for row in Path('tmp/year-decisions.txt').read_text(encoding='utf-8').splitlines():
    number, *ids = map(int,row.split())
    slug = groups[number-1]
    file = Path('blog') / slug / 'index.html'
    src = get(file)
    originals[file] = src
    by_id = {i:(offset, kind, context) for i,offset,kind,context in index[slug]}
    selected = set(ids)
    fields = {by_id[i][1] for i in selected}
    twins = set()
    if 'title' in fields:
        twins |= {'og:title','twitter:title'}
    if 'description' in fields:
        twins |= {'og:description','twitter:description','ld:description'}
    if 'h1' in fields:
        twins |= {'ld:headline','ld:name','og:image:alt'}
    if fields & {'h2','h3'}:
        headings.add(slug)
    for i, (offset, kind, context) in by_id.items():
        if kind in twins or ('title' in fields and 'h1' not in fields and kind == 'ld:headline' and meta(src,'og:title') == tag(src,'title') and tag(src,'h1') == tag(src,'title')):
            selected.add(i)
    changed = src
    for offset in sorted((by_id[i][0] for i in selected), reverse=True):
        assert changed[offset:offset+4] == '2026'
        changed = changed[:offset]+'2027'+changed[offset+4:]
    if slug == 'a-b-testirovanie-sayta':
        changed = changed.replace('По состоянию на 2027 год A/B-эксперименты', 'A/B-эксперименты', 1)
        counts['removed-year'] += 1
    if slug in headings:
        changed = sync_toc(changed)
    assert changed != src
    if re.search(r'"dateModified"\s*:\s*"\d{4}-\d{2}-\d{2}', changed):
        changed = re.sub(r'("dateModified"\s*:\s*")\d{4}-\d{2}-\d{2}(?=")',r'\g<1>'+today,changed)
    else:
        changed = re.sub(r'("datePublished"\s*:\s*"\d{4}-\d{2}-\d{2}")',r'\1,"dateModified":"'+today+'"',changed,count=1)
    assert '"dateModified"' in changed, slug
    if meta(changed,'article:modified_time'):
        changed = re.sub(r'(<meta\s+property="article:modified_time"\s+content=")\d{4}-\d{2}-\d{2}',r'\g<1>'+today,changed)
    else:
        changed = re.sub(r'(<meta\s+property="article:published_time"[^>]*>)',r'\1<meta property="article:modified_time" content="'+today+'" />',changed,count=1)
    changed = re.sub(r'(<span data-article-updated>[^<]*<time datetime=")[^"]+(">)[^<]*(</time>)',r'\g<1>'+today+r'\g<2>'+visible+r'\g<3>',changed)
    names = {name:(tag(src,name),tag(changed,name)) for name in ('h1','title')}
    names.update({name:(meta(src,name),meta(changed,name)) for name in ('description','og:image:alt')})
    field_changes[slug] = {key:value for key,value in names.items() if value[0]!=value[1]}
    substantive[slug] = sorted(selected)
    updates[file] = changed
    counts['article-core'] += changed.count('2027')-src.count('2027')


def article_links(html):
    def update(m):
        attr, href, body = m[1], m[2], m[3]
        path = href.split('#',1)[0].split('?',1)[0].rstrip('/')
        if not path or path.startswith(('http://','https://')) and not path.startswith('https://naklikay.ru/blog/'):
            return m[0]
        slug = path.rsplit('/',1)[-1]
        changes = field_changes.get(slug,{})
        if not changes.keys() & {'h1','title','description'}:
            return m[0]
        if not re.search(r'2026\b',body):
            return m[0]
        if 'related-article-card' in attr:
            for name,element in [('h1','title'),('description','description')]:
                if name in changes:
                    body = re.sub(r'(<(?:h3|p) class="related-article-card__'+element+r'">)(.*?)(</(?:h3|p)>)',lambda n:n[1]+year(n[2])+n[3],body,flags=re.S)
        elif ('h1' in changes or 'title' in changes) and not re.search(r'\b(?:кейс|исследование)\b',plain(body),re.I):
            body = re.sub(r'(^|>)([^<>]*2026[^<>]*)(?=<|$)',lambda n:n[1]+year(n[2]),body)
        return attr+body+'</a>'
    return re.sub(r'(<a\b[^>]*\bhref="([^"]+)"[^>]*>)(.*?)</a>',update,html,flags=re.S|re.I)


for f in sorted(Path('blog').glob('*/index.html')):
    old = updates.get(f) or get(f)
    new = article_links(old)
    if new != old:
        counts['links'] += new.count('2027')-old.count('2027')
        originals.setdefault(f,get(f))
        updates[f]=new


def update_archive(src):
    def card(m):
        body=m[0]
        href=re.search(r'<h2 class="blog-card__title">\s*<a href="(?:\.\./)*([^/"]+)/',body)
        if not href:
            return body
        fields=field_changes.get(href[1],{})
        patterns={'h1':r'(<h2 class="blog-card__title">\s*<a [^>]+>)(.*?)(</a>)','description':r'(<p class="blog-card__text">)(.*?)(</p>)','og:image:alt':r'(<img[^>]*?\balt=")([^"]*)(")'}
        for field in fields.keys() & patterns.keys():
            body=re.sub(patterns[field],lambda x:x[1]+year(x[2])+x[3],body,flags=re.S)
        return body
    src = re.sub(r'<article class="blog-card">.*?</article>',card,src,flags=re.S)
    def search_index(m):
        def item(n):
            row=json.loads(n[0])
            fields=field_changes.get(row.get('slug') or (row.get('u') or row.get('url','')).rstrip('/').split('/')[-1],{})
            updated=n[0]
            for key,field in [('t','h1'),('title','h1'),('description','description')]:
                if field in fields:
                    updated=re.sub(r'("'+key+r'"\s*:\s*")((?:[^"\\]|\\.)*)(")',lambda a:a[1]+year(a[2])+a[3],updated)
            return updated
        return m[1]+re.sub(r'\{(?:[^{}"\\]|"(?:[^"\\]|\\.)*")*\}',item,m[2])+m[3]
    return re.sub(r'(<script[^>]*data-blog-index[^>]*>)(.*?)(</script>)',search_index,src,flags=re.S)


for f in [Path('blog/index.html'), *sorted(Path('blog/page').glob('*/index.html'))]:
    src=get(f)
    changed=update_archive(src)
    if changed != src:
        counts['archive']+=changed.count('2027')-src.count('2027')
        originals[f]=src
        updates[f]=changed

sitemap=Path('sitemap.xml')
src=get(sitemap)
found=set()
def sitemap_entry(m):
    loc=re.search(r'<loc>https://naklikay.ru/blog/([^/<]+)/</loc>',m[0])
    if loc and loc[1] in substantive:
        found.add(loc[1])
        assert '<lastmod>' in m[0]
        return re.sub(r'(<lastmod>)[^<]+',r'\g<1>'+today,m[0],count=1)
    return m[0]
changed=re.sub(r'<url>.*?</url>',sitemap_entry,src,flags=re.S)
assert found==set(substantive),(set(substantive)-found)
updates[sitemap]=changed

links = lambda html: Counter(re.findall(r'\b(?:href|src|srcset|id)="([^"]*)"', html))
dates = lambda html: re.findall(r'"datePublished"\s*:\s*"[^"]+"|<meta property="article:published_time"[^>]*>',html)
for file,old in originals.items():
    new=updates[file]
    assert links(old)==links(new),file
    assert dates(old)==dates(new),file
    old_c=Counter(blocked.findall(old))
    new_c=Counter(blocked.findall(new))
    assert not (new_c-old_c),file
    assert new.count('\ufffd')<=old.count('\ufffd'),file
    for m in re.finditer(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', new, re.S):
        json.loads(m[1])

if write:
    for file,new in updates.items():
        put(file,new)
    manifest={'substantive':substantive,'counts':counts,'files':[f.as_posix() for f in updates],'headings':sorted(headings),'fields':field_changes}
    put(Path('tmp/year-applied.json'),json.dumps(manifest,ensure_ascii=False,indent=2))
print(json.dumps({'substantive':len(substantive),'files':len(updates),'counts':counts,'headings':len(headings)},ensure_ascii=False))
