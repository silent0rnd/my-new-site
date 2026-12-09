import re
import json
from pathlib import Path
from html.parser import HTMLParser
from html import unescape
from urllib.parse import unquote

root = Path.cwd()
task = root / 'tmp'
pages = sorted(root.glob('blog/*/index.html'))
year = re.compile(r'(?<!\d)2026(?!\d)')
iso = re.compile(r'\b2026-\d\d-\d\d')


class Review(HTMLParser):
    def __init__(self, source, file):
        super().__init__(convert_charrefs=False)
        self.source = source
        self.file = file
        self.lines = [0] + [m.end() for m in re.finditer('\n', source)]
        self.segments = []
        self.images = set()
        self.text = []
        self.script = False
        self.related = False
        self.toc = False
        self.block = ''
        self.feed(source)

    def add(self, data, offset, kind):
        for m in year.finditer(data):
            left = data[:m.start()]
            if re.search(r'[\w/.:?%+~-]$', left) or iso.match(data, m.start()):
                continue
            if re.match(r'[-./][\w/]', data[m.end():]) and not re.match(r'-20\d\d\b', data[m.end():]):
                continue
            index = offset + m.start()
            assert self.source[index:index + 4] == '2026'
            context = unescape(self.source[max(0,index-120):index+155])
            context = re.sub(r'<[^<>]*>', ' ', context)
            context = re.sub(r'\s+', ' ', context).strip()
            self.segments.append((index, kind, context))

    def source_offset(self):
        row, col = self.getpos()
        return self.lines[row - 1] + col

    def handle_comment(self, data):
        if 'related-articles:' in data:
            self.related = 'start' in data
        if 'article-toc:' in data:
            self.toc = 'start' in data

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ('title','h1','h2','h3','p','li','td','th','figcaption'):
            self.block = tag
            self.text.append('\n')
        if tag == 'script':
            self.script = attrs.get('type') or 'js'
        if tag == 'img' or (tag == 'meta' and attrs.get('property') == 'og:image'):
            reference = attrs.get('src') or attrs.get('content') or ''
            if reference.startswith('https://naklikay.ru/'):
                reference = reference.removeprefix('https://naklikay.ru')
            reference = unquote(reference.split('?')[0])
            if not reference.startswith(('http','data:','//')) and reference:
                path = (root / reference.lstrip('/') if reference.startswith('/') else self.file.parent / reference).resolve()
                if path.is_file() and path.suffix.lower() in ('.png','.jpg','.jpeg','.webp','.avif'):
                    self.images.add(path.relative_to(root).as_posix())
        raw = self.get_starttag_text()
        keys = {'alt','title','aria-label'} if tag != 'meta' else set()
        if tag == 'meta' and (attrs.get('name') in ('description','twitter:title','twitter:description') or attrs.get('property') in ('og:title','og:description','og:image:alt','article:tag')):
            keys.add('content')
        for m in re.finditer(r'([\w:-]+)\s*=\s*(["\'])(.*?)\2', raw, re.S):
            if m.group(1).lower() in keys:
                kind = 'related' if self.related else attrs.get('property') or attrs.get('name') or m.group(1)
                self.add(m.group(3), self.source_offset() + m.start(3), kind)

    def handle_endtag(self, tag):
        if tag == 'script':
            self.script = False
        if tag == self.block:
            self.block = ''
            self.text.append('\n')

    def handle_data(self, data):
        if self.script == 'application/ld+json':
            for m in re.finditer(r'"(headline|description|name|text|caption|alternativeHeadline|keywords|articleSection)"\s*:\s*"((?:[^"\\]|\\.)*)"', data):
                self.add(m.group(2), self.source_offset() + m.start(2), 'ld:' + m.group(1))
        elif not self.script:
            if not self.related and not self.toc:
                self.text.append(data)
            kind = 'related' if self.related else 'toc' if self.toc else self.block or 'text'
            self.add(data, self.source_offset(), kind)

    def handle_entityref(self, name):
        self.text.append(unescape('&' + name + ';'))

    handle_charref = lambda self, name: self.handle_entityref('#' + name)


if __name__ == '__main__':
    index = {}
    image_index = {}
    corpus = {}
    for file in pages:
        p = Review(file.read_bytes().decode('utf-8'), file)
        slug = file.parent.name
        corpus[slug] = '\n'.join(re.sub(r'[\t \xa0]+',' ',line).strip() for line in ''.join(p.text).splitlines() if line.strip())
        for i, (offset, kind, context) in enumerate(p.segments, 1):
            index.setdefault(slug, []).append((i, offset, kind, context))
        for image in p.images:
            image_index.setdefault(image, []).append(slug)
    (task / 'year-index.json').write_text(json.dumps(index, ensure_ascii=False), encoding='utf-8')
    (task / 'year-corpus.json').write_text(json.dumps(corpus, ensure_ascii=False), encoding='utf-8')
    (task / 'year-images.json').write_text(json.dumps(image_index, ensure_ascii=False), encoding='utf-8')
    (task / 'year-image-paths.txt').write_text('\n'.join(image_index), encoding='utf-8')
    print(f'{len(pages)} pages; {len(index)} with candidates; {sum(map(len,index.values()))} candidates; {len(image_index)} image originals; {sum(len(s.split()) for s in corpus.values())} words')
