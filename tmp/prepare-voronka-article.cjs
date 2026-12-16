const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { parseHTML } = require("linkedom");
const { extractSource, parseMarkdown, renderBlock, inlineMarkdown, escapeHtml } = require("../scripts/blog-refresh-lib");

const slug = "voronka-prodazh-v-infobiznese";
const canonical = `https://naklikay.ru/blog/${slug}/`;
const relatedSlug = "kak-nachat-prodavat-onlayn-kursy-s-nulya";
const relatedHref = `https://naklikay.ru/blog/${relatedSlug}/`;
const sourcePath = process.argv[2];
const read = (file) => fs.readFileSync(file, "utf8");
const articleSource = read(path.join(sourcePath, "article.md"));
const { seo, body } = extractSource(articleSource);
seo.h1 = articleSource.match(/<SEO-META>[\s\S]*?^h1: ([^\r\n]+)/m)?.[1];
const publication = read(path.join(sourcePath, "publication.md"));
const spec = read(path.join(sourcePath, "image-specs.md"));
for (const name of ["article_type", "seo_title", "h1", "meta_description", "slug", "canonical", "primary_query", "secondary_queries"]) {
  assert.ok(seo[name], name);
}
assert.equal(seo.slug, slug);
assert.equal(seo.canonical, canonical);
assert.equal(seo.article_type, "FORECAST");
assert.ok(publication.includes(`create / FORECAST. URL ${canonical}`));

const display = (value) => value
  .replace(/[\u2011\u2013\u2014\u2212]/g, "-")
  .replace(/(?<!\d)\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?!\d)/g, (group) => {
    const digits = group.replace(/\s/g, "");
    return digits.length === 4 ? digits : group.replace(/[ \u202f]/g, "\u00a0");
  });
const blocks = parseMarkdown(display(body));
assert.equal(blocks[0].text, seo.h1);
assert.equal(blocks[1].type, "p");
const images = spec.split(/^## IMAGE-SPEC-\d+\r?\n/m).slice(1);
assert.equal(images.length, 5);
const valueOf = (text, prefix) => {
  const found = text.split(/\r?\n/).find((line) => line.startsWith(prefix));
  assert.ok(found, prefix);
  return found.slice(prefix.length);
};
const figures = images.map((content) => {
  assert.equal(valueOf(content, "Статус: "), "GENERATE");
  return {
    filename: valueOf(content, "Файл: ").slice(1, -1),
    alt: display(valueOf(content, "Alt: ")),
    caption: display(valueOf(content, "Видимая подпись: ")),
  };
});

const placements = [
  (block) => block.text?.endsWith("но не обязательно продажи."),
  (block) => block.text?.startsWith("Цены в таблице приведены для иллюстрации выбора"),
  (block) => block.text?.endsWith("укрупняйте рекламные сегменты."),
  (block) => block.text?.startsWith("Выручка при полной оплате без возвратов составит 450\u00a0000 ₽."),
  (block) => block.text?.startsWith("Не делайте вывод о качестве канала по нескольким лидам"),
];

const inserts = new Map();
for (const [index, match] of placements.entries()) {
  const candidates = blocks.map((block, position) => match(block) ? position : -1).filter((position) => position >= 0);
  assert.equal(candidates.length, 1, `figure ${index + 1} placement`);
  const afterTable = index === 1 || index === 4;
  const position = candidates[0] - Number(afterTable);
  if (afterTable) assert.equal(blocks[position].type, "table");
  const { filename, alt, caption } = figures[index];
  const loading = index === 0 ? 'fetchpriority="high"' : 'loading="lazy"';
  inserts.set(position, `<figure class="article-figure"><img src="${filename}" alt="${escapeHtml(alt)}" width="2896" height="2172" ${loading} decoding="async" /><figcaption>${escapeHtml(caption)}</figcaption></figure>`);
}

const calculatorHeading = blocks.findIndex((block) => block.type === "h3" && block.text === "Калькулятор воронки продаж");
assert.ok(calculatorHeading > 0);
assert.equal(blocks[calculatorHeading + 1].type, "p");
assert.equal(blocks[calculatorHeading + 2].type, "h2");
const fields = [
  ["Рекламный бюджет, ₽", 150000, "nonnegative"],
  ["Цена регистрации, ₽", 500, "positive"],
  ["Доходимость, %", 40, "percent"],
  ["Квалификация участников, %", 25, "percent"],
  ["Оплата от квал-лидов, %", 30, "percent"],
  ["Цена курса, ₽", 50000, "nonnegative"],
  ["Маржа с покупателя до рекламы и постоянных затрат, ₽", 30000, "signed"],
  ["Постоянные расходы, ₽", 60000, "nonnegative"],
];
const metrics = [
  ["Регистрации", "registrations", "count"],
  ["Участники", "participants", "count"],
  ["Квалифицированные лиды", "qualified", "count"],
  ["Покупатели", "buyers", "count"],
  ["Стоимость участника", "participantCost", "money"],
  ["Стоимость квал-лида", "qualifiedCost", "money"],
  ["Стоимость покупателя (CAC)", "buyerCost", "money"],
  ["Выручка", "revenue", "money"],
  ["ROAS", "roas", "percent"],
  ["Доля рекламных расходов (ДРР)", "drr", "percent"],
  ["Прибыль", "profit", "money"],
];
const calculator = `<div class="utm-block funnel-calculator" data-funnel-calculator hidden>
  <div class="funnel-calculator__fields">
    ${fields.map(([label, initial, rule]) => `<label class="utm-field"><span class="utm-field__name">${label}</span><input class="utm-input" type="text" inputmode="decimal" autocomplete="off" value="${initial}" data-rule="${rule}" aria-describedby="funnel-calculator-error" /></label>`).join("\n    ")}
  </div>
  <p class="lead-cost-error" id="funnel-calculator-error" data-funnel-error role="status"></p>
  <button class="utm-button utm-button--ghost" type="button">Сбросить значения</button>
  <dl class="funnel-calculator__results" data-funnel-results aria-live="polite">
    ${metrics.map(([label, key, unit]) => `<div><dt>${label}</dt><dd data-result="${key}" data-unit="${unit}"></dd></div>`).join("\n    ")}
  </dl>
</div>`;
inserts.set(calculatorHeading + 1, calculator);

const date = "2026-12-16";
const image = `${slug}/${figures[0].filename.replace(".jpg", "-1080.webp")}`;
const prettify = (html) => html.replaceAll("&#8209;", "-");
const rendered = (block) => prettify(renderBlock(block));
const articleContent = blocks.slice(2).map((block, index) => {
  const insertion = inserts.get(index + 2);
  return insertion ? `${rendered(block)}\n${insertion}` : rendered(block);
}).join("\n");
const values = {
  SEO_TITLE: escapeHtml(seo.seo_title),
  DESCRIPTION: escapeHtml(seo.meta_description),
  SLUG: slug,
  ASSET_VERSION: "20261216-partner-promo",
  OG_IMAGE: image,
  IMAGE_WIDTH: 1080,
  IMAGE_HEIGHT: 810,
  H1: escapeHtml(seo.h1),
  DATE_ISO: date,
  DATE_RU: "16 декабря 2026",
  LEAD: prettify(inlineMarkdown(blocks[1].text)),
  ARTICLE_BODY: [
    articleContent,
    "<!-- article-body:end -->",
    `<p><a href="${relatedHref}" target="_blank" rel="noopener noreferrer">Как начать продавать свои онлайн-курсы с нуля</a></p>`,
  ].join("\n"),
};
function fill(template, fields) {
  return template.replace(/\{\{([A-Z0-9_]+)\}\}/g, (_, key) => {
    assert.ok(Object.hasOwn(fields, key), key);
    return fields[key];
  });
}
const template = ".agents/skills/blog/templates/";
let html = fill(read(template + "new-article.html"), values);
html = html.replace('  <link rel="icon"', '  <link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32" />\n  <link rel="icon" href="/favicon.ico" sizes="any" />\n  <link rel="icon"');
html = html.replace('  <meta property="og:type" content="article" />', `  <meta property="og:type" content="article" />
  <meta property="og:url" content="${canonical}" />
  <meta property="article:published_time" content="${date}" />
  <meta property="article:modified_time" content="${date}" />`);
html = html.replace('  <meta name="twitter:card" content="summary_large_image" />', `  <meta property="og:image:type" content="image/webp" />
  <meta property="og:image:alt" content="${escapeHtml(figures[0].alt)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${values.SEO_TITLE}" />
  <meta name="twitter:description" content="${values.DESCRIPTION}" />
  <meta name="twitter:image" content="https://naklikay.ru/blog/${image}" />
  <meta name="twitter:image:alt" content="${escapeHtml(figures[0].alt)}" />
  <script src="funnel-calculator.js" defer></script>
  <style>
    .funnel-calculator { margin: 32px 0; }
    .funnel-calculator__fields, .funnel-calculator__results {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 245px), 1fr));
      gap: 14px 20px;
    }
    .funnel-calculator__fields .utm-field { align-content: end; }
    .funnel-calculator .utm-input { width: 100%; }
    .funnel-calculator .utm-input[aria-invalid="true"] { border-color: #b42318; }
    .funnel-calculator .lead-cost-error:empty { margin: 0; }
    .funnel-calculator button { margin-top: 16px; }
    .funnel-calculator__results { margin: 20px 0 0; }
    .funnel-calculator__results div { padding: 10px 0; border-top: 1px solid var(--line); }
    .funnel-calculator__results dd { margin: 3px 0 0; font-weight: 700; }
    .funnel-calculator [hidden], .funnel-calculator[hidden] { display: none; }
  </style>`);
const card = fill(read(template + "new-article-card.html"), {
  ...values,
  CARD_WEBP: image,
  CARD_IMAGE: image,
  CARD_ALT: escapeHtml(figures[0].alt),
}).replace(/ <span aria-hidden="true">[^<]+<\/span>/, "");

function verify(html, requireWebp) {
  const content = html.slice(0, html.indexOf("<!-- article-body:end -->"));
  const { document } = parseHTML(content + "</article></main></body></html>");
  const normalize = (text) => text.replace(/\s+/gu, " ").trim();
  const toText = (markdown) => normalize(markdown.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replaceAll("**", ""));
  const actual = [...document.querySelector(".legal-document").children].filter((element) => {
    return /^(H[123]|P|UL|OL)$/.test(element.tagName)
      || element.classList.contains("article-table-wrap");
  }).filter((element) => !element.classList.contains("article-meta"));
  assert.equal(actual.length, blocks.length);
  for (const [index, block] of blocks.entries()) {
    const element = actual[index];
    if (block.type === "table") {
      const actualRows = [...element.querySelectorAll("tr")].map((row) => [...row.children].map((cell) => normalize(cell.textContent)));
      assert.deepEqual(actualRows, [block.headers, ...block.rows].map((row) => row.map(toText)));
    } else if (block.items) {
      assert.equal(element.localName, block.type);
      assert.deepEqual([...element.children].map((item) => normalize(item.textContent)), block.items.map(toText));
    } else {
      assert.equal(element.localName, block.type);
      assert.equal(normalize(element.textContent), toText(block.text), `body block ${index + 1}`);
    }
  }
  const supplied = [...body.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(([, text, href]) => [text, href]);
  const published = actual.flatMap((element) => [...element.querySelectorAll("a")])
    .map((link) => [link.textContent, link.getAttribute("href")]);
  assert.deepEqual(published, supplied);
  supplied.forEach(([, href]) => {
    const url = new URL(href);
    assert.equal(url.host, "naklikay.ru");
    const localPath = path.join(".", url.pathname, "index.html");
    assert.ok(fs.existsSync(localPath), localPath);
  });
  assert.equal(document.title, seo.seo_title);
  assert.equal(document.querySelector('meta[name="description"]').content, seo.meta_description);
  assert.equal(document.querySelector('link[rel="canonical"]').getAttribute("href"), canonical);
  assert.equal(document.querySelectorAll(".article-figure").length, figures.length);
  const validFigures = [...document.querySelectorAll(".article-figure")];
  figures.forEach(({ filename, alt, caption }, index) => {
    const figure = validFigures[index];
    const img = figure.querySelector("img");
    assert.equal(img.getAttribute("src"), filename);
    assert.equal(img.getAttribute("alt"), alt);
    assert.equal(figure.querySelector("figcaption").textContent, caption);
    const position = [...inserts.entries()][index][0];
    assert.equal(figure.previousElementSibling, actual[position]);
    if (index > 0) assert.equal(img.getAttribute("loading"), "lazy");
    if (requireWebp) {
      const variants = [640, 1080, 1720].map((width) => `${filename.replace(".jpg", `-${width}.webp`)} ${width}w`);
      assert.deepEqual(figure.querySelector("source").getAttribute("srcset").split(/,\s*/), variants);
    }
  });
  assert.doesNotMatch(content, /<\/?(?:SEO-META|ARTICLE-BODY)>|\{\{[A-Z0-9_]+\}\}|[\u2011\u2013\u2014\u2190-\u2199]|`/u);
  console.log(`Verified ${blocks.length} article blocks, ${supplied.length} links, ${blocks.filter((block) => block.type === "table").length} tables and ${figures.length} figures.`);
}

if (process.argv.includes("--verify")) {
  verify(read(path.join("blog", slug, "index.html")), true);
  const archive = read("blog/index.html");
  assert.ok(archive.includes(`<img src="${image}"`));
  const sitemap = read("sitemap.xml");
  assert.ok(sitemap.includes(`<loc>${canonical}</loc><lastmod>${date}</lastmod>`));
  assert.ok(sitemap.includes(`<loc>${relatedHref}</loc><lastmod>${date}</lastmod>`));
  const related = read(path.join("blog", relatedSlug, "index.html"));
  const exactBacklink = related.match(new RegExp(`<a href="${canonical.replaceAll(".", "\\.")}" target="_blank" rel="noopener noreferrer">([^<]+)</a>`, "g"));
  assert.equal(exactBacklink?.length, 1);
  assert.doesNotMatch(exactBacklink[0], /[\u2011\u2013\u2014\u2190-\u2199]|`/u);
  const publishedScript = read(path.join("blog", slug, "funnel-calculator.js"));
  assert.doesNotMatch(publishedScript, /[\u2011\u2013\u2014\u2190-\u2199]/u);
  assert.equal(publishedScript, read("tmp/voronka-funnel-calculator.js"));
  const versions = figures.flatMap(({ filename }) => [filename, ...[640, 1080, 1720].map((size) => filename.replace(".jpg", `-${size}.webp`))]);
  versions.forEach((file) => assert.ok(fs.existsSync(path.join("blog", slug, file)), file));
  console.log(`Verified ${versions.length} image files, archive preview, sitemap dates, backlink and help-free client script.`);
} else {
  assert.ok(!fs.existsSync(path.join("blog", slug)));
  assert.ok(!read("sitemap.xml").includes(canonical));
  assert.ok(!read("blog/index.html").includes(values.SEO_TITLE));
  verify(html, false);
  fs.writeFileSync("tmp/voronka-article.html", html, "utf8");
  fs.writeFileSync("tmp/voronka-card.html", card, "utf8");
}
