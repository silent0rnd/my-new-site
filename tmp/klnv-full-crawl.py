import concurrent.futures as futures
import html
import json
import os
import re
import threading
import time
import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit

import requests


root = Path(os.environ['TEMP'])
base = 'https://klnv.ru'
thread = threading.local()


def fetch(url):
    if not hasattr(thread, 'session'):
        thread.session = requests.Session()
        thread.session.trust_env = False
        thread.session.headers['User-Agent'] = 'Mozilla/5.0'
    for delay in (0, 0.8, 2.5):
        time.sleep(delay)
        try:
            r = thread.session.get(url, timeout=16)
            r.raise_for_status()
            return r.content.decode('utf-8', 'replace'), r.url
        except requests.RequestException as error:
            last = str(error)
    raise RuntimeError(last)


def clean(s):
    return ' '.join(html.unescape(re.sub(r'<[^>]*>', ' ', s)).split())


def category(task):
    cat, page = task
    s, _ = fetch(base + cat + ('?page=' + str(page) if page > 1 else ''))
    cards = []
    for m in re.findall(r'<h3 class="post_card__title">(.*?)</h3>', s, re.S):
        link = re.search(r'href="(/blog/[^"]+)"', m)
        if link:
            cards.append([link.group(1).rstrip('/'), clean(m)])
    if not cards:
        raise RuntimeError(task)
    last = max((int(x) for x in re.findall(re.escape(cat) + r'\?page=(\d+)"[^>]*>\s*\1\s*</a>', s)), default=1)
    return cat, page, cards, last


def article(path):
    try:
        raw, final = fetch(base + path)
        start = re.search(r'<h1\b[^>]*id="main-title"', raw, re.I)
        if not start:
            start = re.search(r'<h1\b', raw, re.I)
        if not start:
            raise RuntimeError('no h1')
        s = raw[start.start():]
        s = re.split(r'Похоже на то, что вы искали|<footer\b|<article class="post_card"', s, maxsplit=1)[0]
        tags = [(k.lower(), clean(v)) for k, v in re.findall(r'<(h[1-4])\b[^>]*>(.*?)</\1>', s, re.S | re.I)]
        if not tags or tags[0][0] != 'h1':
            raise RuntimeError('no title')
        canonical = re.search(r'<link[^>]+rel="canonical"[^>]+href="([^"]+)"', raw, re.I)
        desc = re.search(r'<meta[^>]+name="description"[^>]+content="([^"]+)"', raw, re.I)
        return path, {'tags': tags, 'canonical': canonical.group(1) if canonical else '',
                      'description': html.unescape(desc.group(1)) if desc else '',
                      'final': final, 'words': len(clean(s).split())}
    except Exception as error:
        return path, {'error': str(error)}


sitemap = fetch(base + '/sitemap.xml')[0]
locs = [e.text for e in ET.fromstring(sitemap).iter() if e.tag.endswith('}loc')]
paths = [urlsplit(x).path.rstrip('/') for x in locs]
site_articles = {x for x in paths if x.startswith('/blog/') and x.count('/') == 2}
blog = fetch(base + '/blog')[0]
cats = {x for x in paths if x.startswith('/blog/category/')}
cats.update(re.findall(r'href="(/blog/category/[^"/?]+)"', blog))
with futures.ThreadPoolExecutor(10) as pool:
    first = list(pool.map(category, [(c, 1) for c in sorted(cats)]))
    cat_pages = first + list(pool.map(category, [(c, n) for c, _, _, last in first for n in range(2, last + 1)]))
    for c in sorted(cats):
        items = [x for x in cat_pages if x[0] == c]
        assert len(items) == max(x[3] for x in items)
        flat = [p for _, _, cards, _ in items for p, _ in cards]
        print(c, len(items), len(flat), len(set(flat)), flush=True)
    archive_articles = {p for _, _, cards, _ in cat_pages for p, _ in cards}
    print('Archive only:', sorted(archive_articles - site_articles), flush=True)
    print('Sitemap only:', sorted(site_articles - archive_articles), flush=True)
    with (root / 'klnv-full-inventory.json').open('w', encoding='utf-8') as f:
        json.dump({'pages': cat_pages, 'sitemap': sorted(site_articles), 'locs': locs}, f, ensure_ascii=False)
    queue = sorted(site_articles | archive_articles)
    target = root / 'klnv-full-articles.jsonl'
    existing = {}
    if target.exists():
        existing = dict(json.loads(line) for line in target.read_text(encoding='utf-8').splitlines())
    remaining = [p for p in queue if 'tags' not in existing.get(p, {})]
    print('Start article audit', len(queue), 'Remaining', len(remaining), flush=True)
    with target.open('a', encoding='utf-8') as f:
        tasks = [pool.submit(article, path) for path in remaining]
        for i, task in enumerate(futures.as_completed(tasks), 1):
            path, row = task.result()
            existing[path] = row
            f.write(json.dumps([path, row], ensure_ascii=False) + '\n')
            if i % 250 == 0 or i == len(remaining):
                f.flush()
                print('Read', i, 'of', len(remaining), flush=True)
    errors = {p: existing[p] for p in queue if 'tags' not in existing[p]}
    print('Verified', len(queue) - len(errors), 'Errors', errors, flush=True)
    print('Redirects', [(p, existing[p]['final']) for p in queue if 'final' in existing[p] and urlsplit(existing[p]['final']).path.rstrip('/') != p], flush=True)
