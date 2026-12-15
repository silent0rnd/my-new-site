import os
import re
from html import escape
from pathlib import Path

from markdown_it import MarkdownIt
from markdown_it.token import Token


ROOT = Path.cwd()
WORK = Path(__file__).parent
PACKAGE = next((Path(os.environ["USERPROFILE"]) / "Desktop").glob("*/prodvizhenie-v-max-codex-final"))
DATE = "2026-12-15"
SLUG = "sposoby-prodvizheniya-v-max"
TEMPLATES = ROOT / ".agents/skills/blog/templates"


def section(source, name):
    return re.search(rf"(?s)<{name}>\n(.*?)\n</{name}>", source)[1]


def typography(value):
    value = value.translate(str.maketrans({"\u2011": "-", "\u2013": "-", "\u2014": "-"}))
    value = re.sub(r"(?<![\d.,])\d{1,3}(?:[ \u00a0]\d{3})+(?!\d)", format_number, value)
    return re.sub(r"(?<=\d) (?=₽|%|тыс\.|млн\b)", "\u00a0", value)


def format_number(match):
    digits = match[0].replace(" ", "").replace("\u00a0", "")
    return digits if len(digits) < 5 else f"{int(digits):,}".replace(",", "\u00a0")


def fill(template, values):
    return re.sub(r"\{\{([A-Z0-9_]+)\}\}", lambda match: values[match[1]], template)


source = (PACKAGE / "article.md").read_text(encoding="utf-8-sig")
metadata = dict(line.split(": ", 1) for line in section(source, "SEO-META").splitlines())
canonical = f"https://naklikay.ru/blog/{SLUG}/"
assert metadata["canonical"] == canonical and metadata["slug"] == SLUG and metadata["article_type"] == "FORECAST"
assert all(metadata[key] for key in ("seo_title", "h1", "meta_description", "primary_query", "secondary_queries"))
body = section(source, "ARTICLE-BODY")
markdown = MarkdownIt("commonmark", {"html": False}).enable("table")
raw_tokens = markdown.parse(body)
assert raw_tokens[0].tag == "h1" and raw_tokens[1].content == metadata["h1"]
assert sum(token.type == "heading_open" and token.tag == "h1" for token in raw_tokens) == 1
(WORK / "body-reference.html").write_text(markdown.render(body), encoding="utf-8")

specs = (PACKAGE / "image-specs.md").read_text(encoding="utf-8-sig")
specs = re.split(r"^## IMAGE-SPEC-\d - GENERATE\s*$", specs, flags=re.M)[1:]
images = [
    {key: typography(re.search(rf"^{key}: (.+)$", block, re.M)[1].strip("`")) for key in ("Файл", "Alt", "Подпись")}
    for block in specs
]
before = (
    "Не смешивайте место показа и место назначения.",
    "Простой старт для продвижения канала",
    "Автор презентации «Как получать трафик из МАКС»",
    "Другие опубликованные кейсы: Директ, VK, Авито и посевы",
    "Сколько закладывать на прямые заявки",
)
assert len(images) == len(before)

tokens = markdown.parse(body)
assert [item.type for item in tokens[3:6]] == ["paragraph_open", "inline", "paragraph_close"]
tokens[3].attrSet("class", "article-lead")
column_labels = []
column = 0
positions = []
for index, token in enumerate(tokens):
    if token.type == "table_open":
        token.attrSet("class", "article-table")
        column_labels = []
    elif token.type == "tr_open":
        column = 0
    elif token.type == "th_open":
        token.attrSet("scope", "col")
        column_labels.append(typography(tokens[index + 1].content))
    elif token.type == "td_open":
        token.attrSet("data-label", column_labels[column])
        column += 1
    elif token.type == "inline":
        if token.content.startswith((
            "Не смешивайте место показа и место назначения.",
            "Для бизнеса, который только начинает использовать MAX, главный критерий масштабирования",
        )):
            assert tokens[index - 1].type == "paragraph_open"
            tokens[index - 1].attrSet("class", "content-key-point")
        for marker, image in zip(before, images, strict=True):
            if token.content.startswith(marker):
                assert tokens[index - 1].type in {"paragraph_open", "heading_open"}
                positions.append((index - 1, image))
        for child in token.children:
            if child.type == "text":
                child.content = typography(child.content)
            elif child.type == "link_open":
                child.attrSet("target", "_blank")
                child.attrSet("rel", "noopener noreferrer")

assert [image for _, image in positions] == images
for position, image in reversed(positions):
    figure = Token("html_block", "", 0)
    figure.content = (
        f'<figure class="article-figure"><img src="{image["Файл"]}" alt="{escape(image["Alt"])}" '
        f'width="2896" height="2172" loading="lazy" decoding="async" />'
        f'<figcaption>{escape(image["Подпись"])}</figcaption></figure>\n'
    )
    tokens.insert(position, figure)

lead = markdown.renderer.render(tokens[4:5], markdown.options, {})
rendered_body = markdown.renderer.render(tokens[6:], markdown.options, {})
rendered_body = rendered_body.replace('<table class="article-table">', '<div class="article-table-wrap"><table class="article-table">')
rendered_body = rendered_body.replace("</table>", "</table></div>")

cover = images[0]["Файл"].removesuffix(".jpg") + "-1080.webp"
cover_url = canonical + cover
image_alt = escape(images[0]["Alt"])
values = {
    "SLUG": SLUG,
    "SEO_TITLE": escape(metadata["seo_title"]),
    "H1": escape(metadata["h1"]),
    "DESCRIPTION": escape(metadata["meta_description"]),
    "ASSET_VERSION": "20261126-related-binder",
    "OG_IMAGE": f"{SLUG}/{cover}",
    "CARD_IMAGE": f"{SLUG}/{cover}",
    "CARD_WEBP": f"{SLUG}/{cover}",
    "CARD_ALT": image_alt,
    "DATE_ISO": DATE,
    "DATE_RU": "15 декабря 2026",
    "IMAGE_WIDTH": "1080",
    "IMAGE_HEIGHT": "810",
    "ARTICLE_BODY": rendered_body,
    "LEAD": lead,
}

template = (TEMPLATES / "new-article.html").read_text(encoding="utf-8")
template = template.replace(
    '<link rel="icon" href="/assets/avatar-donut.svg?v=2" type="image/svg+xml" />',
    '<link rel="icon" href="/assets/avatar-donut.svg?v=2" type="image/svg+xml" />\n'
    '  <link rel="icon" href="/favicon.ico" sizes="any" />\n'
    '  <link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32" />',
)
tags = {
    "og:url": canonical,
    "og:image:alt": image_alt,
    "og:image:type": "image/webp",
    "article:published_time": DATE,
    "article:modified_time": DATE,
    "twitter:title": "{{SEO_TITLE}}",
    "twitter:description": "{{DESCRIPTION}}",
    "twitter:image": cover_url,
    "twitter:image:alt": image_alt,
}
extra = "\n".join(
    f'  <meta {"name" if key.startswith("twitter:") else "property"}="{key}" content="{value}" />'
    for key, value in tags.items()
)
template = template.replace("</head>", extra + "\n</head>")
page = fill(template, values).replace("\u00a0", "&nbsp;")
card_template = (TEMPLATES / "new-article-card.html").read_text(encoding="utf-8")
card = fill(card_template, values).replace(' <span aria-hidden="true">\u2192</span>', "")
(WORK / "article-ready.html").write_text(page, encoding="utf-8")
(WORK / "card-ready.html").write_text(card, encoding="utf-8")
print("Article and archive card are staged.")
