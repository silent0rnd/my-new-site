const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {createRequire} = require("node:module");
const {parseHTML} = require("linkedom");

const read = file => fs.readFileSync(file, "utf8");
const manifest = JSON.parse(read("tmp/year-applied.json"));
const results = JSON.parse(read("tmp/year-tests.json"));
const sitemap = read("sitemap.xml");
const errors = [];
const check = (condition, slug, message) => {
  if (!condition) errors.push({slug, message});
};
const script = path.resolve("scripts/generate-blog-archive.js");
const generator = read(script).split('if (process.argv.includes("--related-only")) {')[0];
const context = {require: createRequire(script), __dirname: path.dirname(script), process, console};
const buildToc = vm.runInNewContext(generator + "\nupdateArticleTableOfContents", context);
const normalized = s => s.replace(/\s+/g, " ").trim();
const archiveCards = new Map();
const archiveIndexes = [];
const slugFromHref = href => href.split("/").filter(Boolean).at(-1);
const sitemapEntries = new Map([...sitemap.matchAll(/<loc>(.*?)<\/loc>\s*<lastmod>(.*?)<\/lastmod>/g)].map(m=>[m[1],m[2]]));

for (const file of manifest.files.filter(f => f === "blog/index.html" || f.startsWith("blog/page/"))) {
  const {document} = parseHTML(read(file));
  for (const card of document.querySelectorAll(".blog-card")) {
    const a = card.querySelector(".blog-card__title a");
    const slug = slugFromHref(a.getAttribute("href"));
    check(!archiveCards.has(slug),slug,"duplicate article card");
    archiveCards.set(slug, {title: a.textContent, description: card.querySelector(".blog-card__text")?.textContent || ""});
  }
  const search = document.querySelector("script[data-blog-index]");
  archiveIndexes.push(JSON.parse(search.textContent));
}

for (const [slug, fields] of Object.entries(manifest.fields)) {
  const raw = read("blog/"+slug+"/index.html");
  const {document} = parseHTML(raw);
  const article = document.querySelector("article.legal-document");
  const schema = [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(el => {
    const value = JSON.parse(el.textContent);
    return value["@graph"] || [value];
  });
  const posting = schema.find(x => ["Article", "BlogPosting"].includes(x["@type"]));
  const canonical = "https://naklikay.ru/blog/"+slug+"/";
  const date = "2026-12-09";
  check(posting.headline === normalized(article.querySelector("h1").textContent), slug, "headline / H1");
  check(posting.dateModified === date && document.querySelector('meta[property="article:modified_time"]')?.content === date, slug, "modification dates");
  const published = document.querySelector('meta[property="article:published_time"]')?.content;
  check(!published || posting.datePublished === published, slug, "publication dates");
  check(posting.url === canonical && document.querySelector('link[rel="canonical"]').getAttribute("href") === canonical, slug, "canonical");
  check(sitemapEntries.get(canonical) === date, slug, "sitemap date");
  const toc = article.querySelector('[data-article-toc]') || article.querySelector('.article-toc');
  check(Boolean(toc), slug, "table of contents present");
  for (const link of toc?.querySelectorAll('a[href^="#"]') || []) {
    const target = document.getElementById(link.getAttribute("href").slice(1));
    check(target && normalized(link.textContent) === normalized(target.textContent), slug, "TOC label " + link.getAttribute("href"));
  }
  if (manifest.headings.includes(slug)) {
    const built = buildToc(raw, slug);
    const fragment = s => s.match(/<!-- article-toc:start -->([\s\S]*?)<!-- article-toc:end -->/)[1];
    check(normalized(fragment(built)) === normalized(fragment(raw)), slug, "TOC markup from generator");
  }
  const card = archiveCards.get(slug);
  if (fields.h1 && card) {
    check(!card.title.includes("2026") || fields.h1[1].includes("2026"), slug, "archive title year");
    for (const searchIndex of archiveIndexes) {
      const item = searchIndex.find(row => slugFromHref(row.u) === slug);
      check(item && normalized(item.t) === normalized(card.title), slug, "search title vs archive");
    }
  }
  if (fields.description && card) check(!card.description.includes("2026") || fields.description[1].includes("2026"), slug, "archive description year");
}

for (const row of results.filter(x => x.message.includes("headline differs"))) {
  const p = require("child_process").spawnSync(process.execPath, ["tests/blog-article-target.test.js", "--article", row.slug], {encoding: "utf8"});
  row.status = p.status;
  row.message = (p.stderr || "").split(/\r?\n/).find(line => /(?:AssertionError\s*\[|^Error:)/.test(line)) || "";
}
fs.writeFileSync("tmp/year-tests.json", JSON.stringify(results, null, 2));
fs.writeFileSync("tmp/year-validation.json", JSON.stringify(errors, null, 2));
console.log(JSON.stringify({checked: Object.keys(manifest.substantive).length, passing: results.filter(x => !x.status).length, errors}, null, 2));
if (errors.length) process.exitCode = 1;
