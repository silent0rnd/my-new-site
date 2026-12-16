from pathlib import Path
import re

from markdown_it import MarkdownIt

source = Path('C:/Users/user/Desktop/НОВЫЕ СТАТЬИ/prodvizhenie-horeca-2027/article.md')
body = re.search(r'<ARTICLE-BODY>\s*([\s\S]+?)\s*</ARTICLE-BODY>', source.read_text(encoding='utf-8')).group(1)
renderer = MarkdownIt('commonmark', {'html': False}).enable('table')
Path(__file__).with_name('markdown-rendered.html').write_text(renderer.render(body), encoding='utf-8')
