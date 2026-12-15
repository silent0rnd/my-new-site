const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { parseHTML } = require("linkedom");

const root = path.resolve(__dirname, "../..");
const source = "C:/Users/user/Desktop/НОВЫЕ СТАТЬИ/prodvizhenie-sluzhby-dezinfekcii-2027";
const read = (file) => fs.readFileSync(file, "utf8");
const articleSource = read(path.join(source, "article.md"));
const publication = read(path.join(source, "publication.md"));
const metadata = Object.fromEntries(articleSource.match(/<SEO-META>\s*([\s\S]*?)\s*<\/SEO-META>/)[1]
  .split(/\r?\n/).map((line) => [line.slice(0, line.indexOf(":")), line.slice(line.indexOf(":") + 1).trim()]));
for (const key of ["article_type", "seo_title", "h1", "meta_description", "slug", "canonical", "primary_query", "secondary_queries"]) {
  assert.ok(metadata[key], key);
}
const { slug, canonical, h1, seo_title: title, meta_description: description } = metadata;
assert.equal(metadata.article_type, "FORECAST");
assert.match(slug, /^[a-z0-9-]+$/);
assert.equal(canonical, `https://naklikay.ru/blog/${slug}/`);
assert.ok(publication.includes("Тип: create / FORECAST."));
assert.ok(publication.includes(`Целевой URL: ${canonical}`));

const parse = (html) => parseHTML(html).document;
const document = parse(`<html><body>${read(path.join(__dirname, "markdown-rendered.html"))}</body></html>`);
assert.equal(document.querySelectorAll("h1").length, 1);
assert.equal(document.querySelector("h1").textContent, h1);
const typography = (value) => value
  .replace(/[\u2011\u2013\u2014]/gu, "-")
  .replace(/(?<!\d)(\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?!\d)/gu, (match) => {
    const digits = match.replace(/\s/gu, "");
    return digits.length <= 4 ? digits : match.replace(/\s/gu, "\u00a0");
  })
  .replace(/(?<=\d) (?=₽)/gu, "\u00a0");
const normalize = (value) => typography(value).replace(/\s+/gu, " ").trim();
const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
const signature = (node) => ({
  tag: node.className === "article-table-wrap" ? "TABLE" : node.tagName,
  text: normalize(node.textContent),
  cells: [...node.querySelectorAll("th, td")].map((cell) => [cell.tagName, normalize(cell.textContent)]),
  links: [...node.querySelectorAll("a[href]")].map((link) => [normalize(link.textContent), link.getAttribute("href")]),
});
const sourceSignature = [...document.body.children].map(signature);
const headings = [...document.querySelectorAll("h2, h3")];
assert.equal(new Set(headings.map((node) => node.textContent)).size, headings.length);
const links = [...document.querySelectorAll("a[href]")];
for (const link of links) {
  const url = new URL(link.getAttribute("href"));
  assert.equal(url.origin, "https://naklikay.ru");
  const html = read(path.join(root, url.pathname, "index.html"));
  if (url.hash) assert.ok(parse(html).getElementById(decodeURIComponent(url.hash.slice(1))), url.href);
  link.setAttribute("target", "_blank");
  link.setAttribute("rel", "noopener");
}
const walker = document.createTreeWalker(document.body, 4);
for (let node = walker.nextNode(); node; node = walker.nextNode()) node.nodeValue = typography(node.nodeValue);

for (const table of document.querySelectorAll("table")) {
  table.className = "article-table";
  const labels = [...table.querySelectorAll("thead th")].map((cell) => {
    cell.setAttribute("scope", "col");
    return cell.textContent.trim();
  });
  for (const row of table.querySelectorAll("tbody tr")) {
    assert.equal(row.children.length, labels.length);
    [...row.children].forEach((cell, index) => cell.setAttribute("data-label", labels[index]));
  }
  const wrapper = document.createElement("div");
  wrapper.className = "article-table-wrap";
  table.before(wrapper);
  wrapper.append(table);
}

const placements = [
  ["Целевая аудитория службы дезинфекции", "", "У частников часто важна деликатность", "DIV"],
  ["Какие каналы привлекают клиентов службе дезинфекции", "", "Если компания небольшая", "DIV"],
  ["Реклама дезинфекции и дезинсекции в Яндекс Директе", "Структура кампаний: поиск, РСЯ и отдельные предложения", "Фразы в таблице являются примерами", "DIV"],
  ["Прогноз рекламного бюджета и стоимости лида на 2027 год", "Как рассчитать допустимую цену заявки", "Стоимость обычного и квалифицированного лида из Яндекс Директа", "P"],
  ["Прогноз рекламного бюджета и стоимости лида на 2027 год", "Стоимость обычного и квалифицированного лида из Яндекс Директа", "Даже рабочий сценарий", "DIV"],
];
const specs = read(path.join(source, "image-specs.md"))
  .split(/^## IMAGE-SPEC-\d\s*$/m).slice(1).map((section) => {
    const field = (name) => {
      const match = new RegExp(`^${name}: (.+)$`, "m").exec(section);
      assert.ok(match, name);
      return match[1].trim();
    };
    assert.equal(field("Статус"), "GENERATE");
    return {
      filename: field("Файл").replaceAll(String.fromCharCode(96), ""),
      alt: typography(field("Alt")), caption: typography(field("Видимая подпись")),
      place: field("Место"),
    };
  });
assert.equal(specs.length, placements.length);
const blocks = [...document.body.children];
for (const [index, spec] of specs.entries()) {
  const [section, subsection, next, previousTag] = placements[index];
  assert.ok(spec.place.includes(section) && spec.place.includes(subsection) && spec.place.includes(next));
  const targets = blocks.filter((node) => node.textContent.startsWith(next));
  assert.equal(targets.length, 1, next);
  const target = targets[0];
  const preceding = blocks.slice(0, blocks.indexOf(target));
  assert.equal(preceding.filter((node) => node.tagName === "H2").at(-1).textContent, section);
  if (subsection) assert.equal(preceding.filter((node) => node.tagName === "H3").at(-1).textContent, subsection);
  assert.equal(target.previousElementSibling.tagName, previousTag);
  if (previousTag === "DIV") assert.equal(target.previousElementSibling.className, "article-table-wrap");
  else assert.ok(target.previousElementSibling.textContent.startsWith("Это условный расчёт"));
  const figure = document.createElement("figure");
  figure.className = "article-figure";
  figure.innerHTML = `<img src="./${spec.filename}" alt="${escape(spec.alt)}" width="2896" height="2172" loading="lazy" decoding="async" /><figcaption>${escape(spec.caption)}</figcaption>`;
  target.before(figure);
}
const [, lead] = blocks;
assert.equal(lead.tagName, "P");
lead.className = "article-lead";
const conclusion = blocks.find((node) => node.textContent.startsWith("Даже рабочий сценарий"));
conclusion.className = "content-key-point";

const articleBody = [...document.body.children].slice(2).map((node) => node.outerHTML).join("\n");
const template = (file) => read(path.join(root, ".agents/skills/blog/templates", file));
const assetVersion = read(path.join(root, "blog/prodvizhenie-kliningovyh-uslug/index.html")).match(/styles\.css\?v=([^"]+)/)[1];
const timezone = "Europe/Moscow";
const date = new Intl.DateTimeFormat("sv-SE", { timeZone: timezone }).format(new Date());
const dateRu = new Intl.DateTimeFormat("ru-RU", { timeZone: timezone, day: "numeric", month: "long", year: "numeric" })
  .format(new Date()).replace(/\s+г\.$/, "");
const preview = `${slug}/${specs[0].filename.replace(/\.jpg$/u, "-1080.webp")}`;
const previewUrl = `https://naklikay.ru/blog/${preview}`;
const fill = (html, fields) => html.replace(/\{\{([A-Z0-9_]+)\}\}/g, (_, key) => {
  assert.ok(Object.hasOwn(fields, key), key);
  return fields[key];
});
const fields = {
  SEO_TITLE: escape(title), DESCRIPTION: escape(description), H1: escape(h1), SLUG: slug,
  ASSET_VERSION: assetVersion, OG_IMAGE: preview, IMAGE_WIDTH: 1080, IMAGE_HEIGHT: 810,
  DATE_ISO: date, DATE_RU: dateRu, LEAD: lead.innerHTML, ARTICLE_BODY: articleBody,
};
const html = fill(template("new-article.html"), fields)
  .replace(/(  <link rel="icon"[^\n]+\n)/, '$1  <link rel="icon" href="/favicon.ico" sizes="any" />\n  <link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32" />\n')
  .replace('  <meta name="twitter:card"', `  <meta property="og:url" content="${canonical}" />
  <meta property="og:image:type" content="image/webp" />
  <meta property="og:image:alt" content="${escape(specs[0].alt)}" />
  <meta property="article:published_time" content="${date}" />
  <meta property="article:modified_time" content="${date}" />
  <meta name="twitter:title" content="${escape(title)}" />
  <meta name="twitter:description" content="${escape(description)}" />
  <meta name="twitter:image" content="${previewUrl}" />
  <meta name="twitter:image:alt" content="${escape(specs[0].alt)}" />
  <meta name="twitter:card"`)
  .replace(/(<script type="application\/ld\+json">)(.+?)(<\/script>)/g, (_, open, data, close) => {
    const schema = JSON.parse(data);
    if (schema["@type"] === "BlogPosting") {
      schema.headline = h1;
      schema.description = description;
      schema.publisher = { "@type": "Organization", name: "Naklikay.ru", url: "https://naklikay.ru/" };
      schema.mainEntityOfPage = { "@type": "WebPage", "@id": canonical };
      schema.inLanguage = "ru";
    } else {
      schema.itemListElement[2].name = h1;
    }
    return open + JSON.stringify(schema) + close;
  });
const card = fill(template("new-article-card.html"), {
  ...fields, CARD_WEBP: preview, CARD_IMAGE: preview, CARD_ALT: escape(specs[0].alt),
}).replace(/<picture><source[^>]+\/><(img[^>]+\/)><\/picture>/, "<$1>")
  .replace(/ <span aria-hidden="true">\u2192<\/span>/g, "");
const forbidden = /[\u2011\u2013\u2014\u2190-\u21ff�]|\{\{|<SEO-META>|<ARTICLE-BODY>|(?:-+>|<-+)/u;
assert.doesNotMatch(html + card, forbidden);

const selectBody = (page) => [...page.querySelector("article.legal-document").children]
  .filter((node) => !node.matches("nav, aside, section, .article-meta"));
assert.deepEqual(selectBody(parse(html)).filter((node) => node.tagName !== "FIGURE").map(signature), sourceSignature);
const archivePath = path.join(root, "blog/index.html");
const sitemapPath = path.join(root, "sitemap.xml");
const articlePath = path.join(root, "blog", slug, "index.html");

async function main() {
  if (!process.argv.includes("--verify")) {
    assert.ok(!fs.existsSync(path.dirname(articlePath)));
    assert.ok(!read(sitemapPath).includes(canonical));
    const blog = path.join(root, "blog");
    const descriptors = [...read(sitemapPath).matchAll(/<loc>https:\/\/naklikay\.ru\/blog\/([a-z0-9-]+)\/<\/loc>/g)];
    for (const [, existing] of descriptors) {
      const existingPath = path.join(blog, existing, "index.html");
      if (!fs.existsSync(existingPath)) continue;
      const file = fs.openSync(existingPath, "r");
      const buffer = Buffer.alloc(32768);
      const length = fs.readSync(file, buffer, 0, buffer.length, 0);
      fs.closeSync(file);
      const sample = buffer.subarray(0, length).toString("utf8");
      assert.ok(!sample.includes(`<title>${escape(title)}</title>`), `Duplicate title: ${existing}`);
      assert.ok(!sample.includes(`<h1>${escape(h1)}</h1>`), `Duplicate H1: ${existing}`);
      assert.ok(!sample.includes(`<meta name="description" content="${escape(description)}"`), `Duplicate description: ${existing}`);
    }
    fs.writeFileSync(path.join(__dirname, "index.html"), html);
    fs.writeFileSync(path.join(__dirname, "card.html"), card);
  } else {
    const actualHtml = read(articlePath);
    const page = parse(actualHtml);
    assert.deepEqual(selectBody(page).filter((node) => node.tagName !== "FIGURE").map(signature), sourceSignature);
    assert.equal(page.title, title);
    assert.equal(page.querySelector("h1").textContent, h1);
    const expected = parse(html);
    for (const selector of ["head meta", "head link", 'head script[type="application/ld+json"]']) {
      assert.deepEqual([...page.querySelectorAll(selector)].map((node) => node.outerHTML),
        [...expected.querySelectorAll(selector)].map((node) => node.outerHTML));
    }
    const sharp = require("sharp");
    const figures = [...page.querySelectorAll("figure.article-figure")];
    assert.equal(figures.length, specs.length);
    for (const [index, figure] of figures.entries()) {
      const spec = specs[index];
      const original = figure.querySelector("img");
      assert.equal(original.getAttribute("src"), `./${spec.filename}`);
      assert.equal(original.getAttribute("alt"), spec.alt);
      assert.equal(original.getAttribute("loading"), "lazy");
      assert.equal(figure.querySelector("figcaption").textContent, spec.caption);
      assert.ok(figure.nextElementSibling.textContent.startsWith(placements[index][2]));
      assert.equal(figure.previousElementSibling.tagName, placements[index][3]);
      const variants = figure.querySelector("source").getAttribute("srcset").split(/,\s*/u);
      const widths = [640, 1080, 1720];
      assert.deepEqual(variants, widths.map((width) => `${spec.filename.replace(".jpg", "")}-${width}.webp ${width}w`));
      for (const [file, width, format] of [[spec.filename, 2896, "jpeg"],
        ...variants.map((variant, i) => [variant.split(" ")[0], widths[i], "webp"])]) {
        const info = await sharp(path.join(path.dirname(articlePath), file)).metadata();
        assert.deepEqual([info.width, info.height, info.format], [width, width * 0.75, format], file);
      }
    }
    const archive = parse(read(archivePath));
    const archiveCard = archive.querySelector(`.blog-card__title a[href="${slug}/"]`)?.closest(".blog-card");
    assert.ok(archiveCard);
    assert.equal(archiveCard.querySelector("h2").textContent, h1);
    assert.equal(archiveCard.querySelector(".blog-card__text").textContent, description);
    assert.equal(archiveCard.querySelector("img").getAttribute("src"), preview);
    assert.equal(archiveCard.querySelector("img").getAttribute("alt"), specs[0].alt);
    assert.ok(read(sitemapPath).includes(`<loc>${canonical}</loc><lastmod>${date}</lastmod>`));
    assert.doesNotMatch(actualHtml.replace(/<!--[\s\S]*?-->/g, "") + archiveCard.outerHTML, forbidden);
    console.log("Проверены текст, таблицы, ссылки, пять позиций, 20 файлов, карточка, метаданные и sitemap.");
  }
  console.log(JSON.stringify({ date, slug, blocks: sourceSignature.length, headings: headings.length, tables: document.querySelectorAll("table").length, links: links.length, figures: specs.length }));
}

main().catch((error) => {
  console.error(error.stack.slice(0, 1200));
  process.exitCode = 1;
});
