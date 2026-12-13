const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { parseHTML } = require("linkedom");

const root = path.resolve(__dirname, "../..");
const source = "C:/Users/user/Desktop/Новые статьи/prodvizhenie-keyteringa-2027-obnovleno";
const read = (file) => fs.readFileSync(file, "utf8");
const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
const articleSource = read(path.join(source, "article.md"));
const publication = read(path.join(source, "publication.md"));
const metadata = Object.fromEntries(articleSource.match(/<SEO-META>\s*([\s\S]*?)\s*<\/SEO-META>/)[1]
  .split(/\r?\n/).map((line) => [line.slice(0, line.indexOf(":")), line.slice(line.indexOf(":") + 1).trim()]));
for (const key of ["article_type", "seo_title", "h1", "meta_description", "slug", "canonical", "primary_query", "secondary_queries"]) {
  assert.ok(metadata[key], key);
}
const { slug, canonical, h1, seo_title: title, meta_description: description } = metadata;
assert.equal(metadata.article_type, "FORECAST");
assert.equal(canonical, `https://naklikay.ru/blog/${slug}/`);
assert.ok(publication.includes(`CREATE. Новый материал FORECAST. Целевой URL: ${canonical}`));

const input = read(path.join(__dirname, "markdown-rendered.html"));
const document = parseHTML(`<html><body>${input}</body></html>`).document;
assert.equal(document.querySelectorAll("h1").length, 1);
assert.equal(document.querySelector("h1").textContent, h1);
const headings = [...document.querySelectorAll("h2, h3")];
assert.equal(new Set(headings.map((node) => node.textContent)).size, headings.length);
for (const heading of headings) heading.removeAttribute("id");
const typography = (value) => value
  .replace(/[\u2011\u2013\u2014]/gu, "-")
  .replace(/(?<!\d)(\d{1,3}(?: \d{3})+)(?!\d)/gu, (match) => {
    const digits = match.replaceAll(" ", "");
    return digits.length <= 4 ? digits : match.replaceAll(" ", "\u00a0");
  })
  .replace(/(?<=\d) (?=₽)/gu, "\u00a0");
const normalize = (value) => typography(value).replace(/\s+/gu, " ").trim();
const blocks = [...document.body.children];
const original = blocks.slice(1).map((node) => normalize(node.textContent));

for (const link of document.querySelectorAll("a[href]")) {
  const url = new URL(link.getAttribute("href"));
  assert.equal(url.origin, "https://naklikay.ru");
  assert.ok(fs.existsSync(path.join(root, url.pathname, "index.html")), url.pathname);
  link.setAttribute("target", "_blank");
  link.setAttribute("rel", "noopener");
}
const walker = document.createTreeWalker(document.body, 4);
for (let node = walker.nextNode(); node; node = walker.nextNode()) node.nodeValue = typography(node.nodeValue);

for (const table of document.querySelectorAll("table")) {
  table.className = "article-table";
  const labels = [...table.querySelectorAll("th")].map((cell) => {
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

const [, lead] = blocks;
assert.equal(lead.tagName, "P");
lead.className = "article-lead";
const summary = blocks.find((node) => node.textContent.startsWith("Сценарии отличаются тремя допущениями"));
assert.ok(summary);
summary.className = "content-key-point";

const specs = read(path.join(source, "image-specs.md"))
  .split(/^## IMAGE-SPEC-\d \| GENERATE\s*$/m).slice(1).map((section) => {
    const field = (name) => {
      const match = new RegExp(`^${name}: (.+)$`, "m").exec(section);
      assert.ok(match, name);
      return match[1].trim();
    };
    const filename = field("Файл").replaceAll(String.fromCharCode(96), "");
    return { filename, alt: field("Alt"), caption: field("Видимая подпись"), heading: field("H2") };
  });
const nextText = [
  "Уточните не только средний чек",
  "Стратегия и распределение бюджета",
  "Отдельно фиксируйте, если отказ вызван отсутствием свободной даты",
  "Для регулярного офисного питания",
];
assert.equal(specs.length, nextText.length);
for (const [index, spec] of specs.entries()) {
  const targets = blocks.filter((node) => node.textContent.startsWith(nextText[index]));
  assert.equal(targets.length, 1, nextText[index]);
  const target = targets[0];
  assert.equal(blocks.slice(0, blocks.indexOf(target)).filter((node) => node.tagName === "H2").at(-1).textContent, spec.heading);
  const figure = document.createElement("figure");
  figure.className = "article-figure";
  figure.innerHTML = `<img src="./${spec.filename}" alt="${escape(typography(spec.alt))}" width="2896" height="2172" loading="lazy" decoding="async" /><figcaption>${escape(typography(spec.caption))}</figcaption>`;
  target.before(figure);
}
document.querySelector("h1").remove();
assert.deepEqual([...document.body.children].filter((node) => node.tagName !== "FIGURE")
  .map((node) => normalize(node.textContent)), original);
const articleBody = [...document.body.children].filter((node) => node !== lead).map((node) => node.outerHTML).join("\n");

const template = (file) => read(path.join(root, ".agents/skills/blog/templates", file));
const assetVersion = read(path.join(root, "blog/prodvizhenie-event-agentstva-yandex-direct/index.html")).match(/styles\.css\?v=([^"]+)/)[1];
const date = "2026-12-13";
const preview = `${slug}/${specs[0].filename.replace(/\.jpg$/u, "-1080.webp")}`;
const previewURL = `https://naklikay.ru/blog/${preview}`;
const dateRu = "13 декабря 2026";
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
  <meta name="twitter:image" content="${previewURL}" />
  <meta name="twitter:image:alt" content="${escape(specs[0].alt)}" />
  <meta name="twitter:card"`)
  .replace(/(<script type="application\/ld\+json">)(.+?)(<\/script>)/g, (_, open, data, close) => {
    const schema = JSON.parse(data);
    if (schema["@type"] === "BlogPosting") {
      schema.publisher = { "@type": "Organization", name: "Naklikay.ru", url: "https://naklikay.ru/" };
      schema.mainEntityOfPage = { "@type": "WebPage", "@id": canonical };
      schema.inLanguage = "ru";
    }
    return open + JSON.stringify(schema) + close;
  });
const card = fill(template("new-article-card.html"), {
  ...fields, CARD_WEBP: preview, CARD_IMAGE: preview, CARD_ALT: escape(specs[0].alt),
}).replace(/<picture><source[^>]+\/><(img[^>]+\/)><\/picture>/, "<$1>")
  .replace(/ <span aria-hidden="true">→<\/span>/g, "");
assert.equal((html + card).match(/[\u2011\u2013\u2014\u2190-\u21ff�]|\{\{|<SEO-META>|<ARTICLE-BODY>/u)?.[0], undefined);

const page = parseHTML(html).document;
const textBlocks = [...page.querySelector("article.legal-document").children]
  .filter((node) => !["NAV", "H1", "FIGURE", "ASIDE"].includes(node.tagName) && node.className !== "article-meta");
assert.deepEqual(textBlocks.map((node) => normalize(node.textContent)), original);
assert.deepEqual([...page.querySelectorAll(".article-figure")].map((node) => ({
  filename: node.querySelector("img").getAttribute("src").slice(2),
  alt: normalize(node.querySelector("img").getAttribute("alt")),
  caption: normalize(node.querySelector("figcaption").textContent),
})), specs.map(({ filename, alt, caption }) => ({ filename, alt: normalize(alt), caption: normalize(caption) })));
fs.writeFileSync(path.join(__dirname, "index.html"), html);
fs.writeFileSync(path.join(__dirname, "card.html"), card);
console.log(JSON.stringify({ slug, headings: headings.length, contentBlocks: original.length, tables: page.querySelectorAll("table").length, images: specs.length, links: document.querySelectorAll("a").length }));
