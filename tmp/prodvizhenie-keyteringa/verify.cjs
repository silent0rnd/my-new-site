const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const sharp = require("sharp");
const { parseHTML } = require("linkedom");

const root = path.resolve(__dirname, "../..");
const slug = "prodvizhenie-keyteringa";
const articlePath = path.join(root, "blog", slug);
const read = (file) => fs.readFileSync(file, "utf8");
const parse = (file) => parseHTML(read(file)).document;
const canonical = `https://naklikay.ru/blog/${slug}/`;
const staged = parse(path.join(__dirname, "index.html"));
const html = read(path.join(articlePath, "index.html"));
const page = parseHTML(html).document;
const content = (document) => [...document.querySelector("article.legal-document").children]
  .filter((node) => !node.matches("nav, aside, section, .article-meta"));
const blocks = (document) => content(document).map((node) => ({
  tag: node.tagName,
  text: node.textContent.replace(/\s+/gu, " ").trim(),
  links: [...node.querySelectorAll("a[href]")].map((link) => [link.textContent, link.getAttribute("href")]),
  cells: [...node.querySelectorAll("th, td")].map((cell) => [cell.tagName, cell.textContent, cell.getAttribute("data-label")]),
}));

async function main() {
  assert.deepEqual(blocks(page), blocks(staged));
  assert.equal(page.title, staged.title);
  const attr = (document, selector, name = "content") => document.querySelector(selector)?.getAttribute(name);
  for (const [selector, name] of [
    ['link[rel="canonical"]', "href"], ['meta[name="description"]'], ['meta[property="og:title"]'],
    ['meta[property="og:description"]'], ['meta[property="og:image"]'], ['meta[property="og:url"]'],
    ['meta[name="twitter:title"]'], ['meta[name="twitter:description"]'], ['meta[name="twitter:image"]'],
    ['meta[property="article:published_time"]'], ['meta[property="article:modified_time"]'],
  ]) {
    assert.ok(attr(staged, selector, name), selector);
    assert.equal(attr(page, selector, name), attr(staged, selector, name), selector);
  }
  const schemas = (document) => [...document.querySelectorAll('script[type="application/ld+json"]')]
    .map((script) => JSON.parse(script.textContent));
  assert.deepEqual(schemas(page), schemas(staged));
  const withoutComments = html.replace(/<!--[\s\S]*?-->/g, "");
  assert.equal(withoutComments.match(/[\u2011\u2013\u2014\u2190-\u21ff�]|\{\{|<SEO-META>|<ARTICLE-BODY>|(?:-+>|<-+)/u)?.[0], undefined);
  const figures = [...page.querySelectorAll(".article-figure")];
  assert.equal(figures.length, 4);
  for (const [index, figure] of figures.entries()) {
    const img = figure.querySelector("img");
    const original = img.getAttribute("src");
    assert.equal(original, staged.querySelectorAll(".article-figure img")[index].getAttribute("src"));
    assert.equal(img.getAttribute("alt"), staged.querySelectorAll(".article-figure img")[index].getAttribute("alt"));
    assert.equal(img.getAttribute("loading"), "lazy");
    assert.equal(figure.nextElementSibling.textContent, staged.querySelectorAll(".article-figure")[index].nextElementSibling.textContent);
    const source = figure.querySelector("source");
    const widths = [640, 1080, 1720];
    const variants = source.getAttribute("srcset").split(", ").map((item) => item.split(" "));
    assert.deepEqual(variants.map(([, width]) => width), widths.map((width) => `${width}w`));
    const images = [[original, 2896, "jpeg"], ...variants.map(([file], variant) => [file, widths[variant], "webp"])];
    for (const [file, width, format] of images) {
      const { width: actualWidth, height, format: actualFormat } = await sharp(path.join(articlePath, file)).metadata();
      assert.deepEqual([actualWidth, height, actualFormat], [width, width * 3 / 4, format], file);
    }
  }
  const links = content(page).flatMap((node) => [...node.querySelectorAll("a[href]")]);
  assert.equal(links.length, 10);
  for (const link of links) {
    assert.equal(link.getAttribute("target"), "_blank");
    const url = new URL(link.getAttribute("href"));
    assert.equal(url.origin, "https://naklikay.ru");
    assert.ok(fs.existsSync(path.join(root, url.pathname, "index.html")), url.pathname);
  }
  const archive = parse(path.join(root, "blog/index.html"));
  const card = archive.querySelector(`.blog-card__title a[href="${slug}/"]`)?.closest(".blog-card");
  assert.ok(card);
  assert.equal(card.querySelector("h2").textContent, page.querySelector("h1").textContent);
  assert.equal(card.querySelector(".blog-card__text").textContent, attr(page, 'meta[name="description"]'));
  const preview = new URL(attr(page, 'meta[property="og:image"]'));
  assert.equal(`/blog/${card.querySelector("img").getAttribute("src")}`, preview.pathname);
  const sitemap = read(path.join(root, "sitemap.xml"));
  assert.ok(sitemap.includes(`<loc>${canonical}</loc><lastmod>2026-12-13</lastmod>`));
  const recommendations = [...page.querySelectorAll(".related-article-card")].map((card) => ({
    url: card.getAttribute("href"),
    title: card.querySelector(".related-article-card__title")?.textContent,
  }));
  console.log(JSON.stringify({ canonical, figures: figures.length, originals: 4, webps: 12, links: links.length, recommendations }));
}

main().catch((error) => {
  console.error(error.message.slice(0, 450));
  process.exitCode = 1;
});
