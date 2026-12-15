const assert = require("node:assert/strict");
const { readFileSync, existsSync } = require("node:fs");
const path = require("node:path");
const { parseHTML } = require("linkedom");

const slug = "sposoby-prodvizheniya-v-max";
const canonical = `https://naklikay.ru/blog/${slug}/`;
const staged = process.argv.includes("--staged");
const articleDir = path.join("blog", slug);
const ready = path.join(__dirname, "article-ready.html");
const html = readFileSync(staged ? ready : path.join(articleDir, "index.html"), "utf8");
const document = parseHTML(html).document;
const referenceHtml = readFileSync(path.join(__dirname, "body-reference.html"), "utf8");
const reference = parseHTML(`<html><body>${referenceHtml}</body></html>`).document.body;
const article = document.querySelector("article.legal-document");
const bodySelectors = "h1,h2,h3,p,li,th,td";

function normalizeText(value) {
  return value
    .replace(/[\u2011\u2013\u2014]/gu, "-")
    .replace(/(?<=\d)[\u00a0 ](?=\d{3}(?!\d))/gu, "")
    .replace(/\s+/gu, " ")
    .trim();
}

function bodyElements(node) {
  return Array.from(node.querySelectorAll(bodySelectors), element => [element.localName, normalizeText(element.textContent)]);
}

function links(node) {
  return Array.from(node.querySelectorAll("a[href]"), anchor => [anchor.getAttribute("href"), anchor.textContent]);
}

const isolated = article.cloneNode(true);
isolated.querySelectorAll("nav,aside,.article-meta,.related-articles,figure").forEach(element => element.remove());
const actualElements = bodyElements(isolated);
const expectedElements = bodyElements(reference);
assert.equal(actualElements.length, expectedElements.length);
expectedElements.forEach((element, index) => assert.deepEqual(actualElements[index], element, `Source block ${index + 1}`));
assert.deepEqual(links(isolated), links(reference));
assert.equal(isolated.querySelectorAll(".article-table-wrap > table").length, 10);
assert.equal(document.querySelector("link[rel=canonical]").getAttribute("href"), canonical);
const idList = Array.from(document.querySelectorAll("[id]"), element => element.id);
assert.equal(new Set(idList).size, idList.length);
const schema = Array.from(document.querySelectorAll('script[type="application/ld+json"]'), script => JSON.parse(script.textContent));
const posting = schema.find(item => item["@type"] === "BlogPosting");
const expectedDoc = parseHTML(readFileSync(ready, "utf8")).document;
assert.equal(posting.url, canonical);
assert.equal(posting.headline, reference.querySelector("h1").textContent);
assert.equal(posting.datePublished, "2026-12-15");
assert.equal(posting.dateModified, document.querySelector('meta[property="article:modified_time"]').content);
for (const selector of ["title", 'meta[name="description"]', 'meta[property^="og:"]', 'meta[name^="twitter:"]']) {
  const entries = doc => Array.from(doc.querySelectorAll(selector), el => el.getAttribute("content") ?? el.textContent);
  assert.deepEqual(entries(document), entries(expectedDoc));
}
assert.equal(schema.find(item => item["@type"] === "BreadcrumbList").itemListElement.at(-1).item, canonical);
assert.ok(!schema.some(item => item["@type"] === "FAQPage"));
assert.doesNotMatch(html, /<\/?(?:SEO-META|ARTICLE-BODY)>|IMAGE-SPEC|\{\{[A-Z0-9_]+\}\}/u);

const figures = Array.from(article.querySelectorAll("figure.article-figure"));
const stagedFigures = Array.from(expectedDoc.querySelectorAll("figure.article-figure"));
assert.equal(figures.length, 5);
figures.forEach((figure, index) => {
  const image = figure.querySelector("img");
  assert.equal(image.getAttribute("src"), stagedFigures[index].querySelector("img").getAttribute("src"));
  assert.equal(image.getAttribute("alt"), stagedFigures[index].querySelector("img").getAttribute("alt"));
  assert.equal(figure.querySelector("figcaption").textContent, stagedFigures[index].querySelector("figcaption").textContent);
  assert.equal(figure.nextElementSibling.textContent, stagedFigures[index].nextElementSibling.textContent);
  if (!staged) {
    const src = image.getAttribute("src");
    const source = figure.querySelector("picture > source");
    const expected = [640, 1080, 1720].map(width => [`${src.replace(/\.jpg$/u, "")}-${width}.webp`, width]);
    assert.deepEqual(source.getAttribute("srcset").split(",").map(value => value.trim()), expected.map(([file, width]) => `${file} ${width}w`));
    for (const file of [src, ...expected.map(([name]) => name)]) assert.ok(existsSync(path.join(articleDir, file)), file);
  }
});

for (const source of [isolated.textContent, ...figures.map(figure => figure.textContent)]) {
  assert.doesNotMatch(source, /[\u0060\u2011\u2013\u2014\u2190-\u21ff\u27f5-\u27ff]|(?:-|=)>/u);
}
if (!staged) {
  const expectedDate = posting.dateModified;
  const sitemap = readFileSync("sitemap.xml", "utf8");
  assert.ok(sitemap.includes(`<loc>${canonical}</loc><lastmod>${expectedDate}</lastmod>`));
  const archive = parseHTML(readFileSync("blog/index.html", "utf8")).document;
  const card = archive.querySelector(`.blog-card:has(.blog-card__title a[href="${slug}/"])`);
  assert.equal(card.querySelector("h2").textContent, posting.headline);
  assert.equal(card.querySelector("img").getAttribute("src"), posting.image.replace("https://naklikay.ru/blog/", ""));
}
console.log(JSON.stringify({ staged, elements: bodyElements(reference).length, tables: 10, links: links(reference).length, figures: figures.length, status: "ok" }));
