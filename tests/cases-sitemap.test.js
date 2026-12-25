const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { syncCaseSitemap } = require("../scripts/case-sitemap");

const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const sandbox = { window: {} };
vm.runInNewContext(read("cases-data.js"), sandbox);
const cases = sandbox.window.siteCases;
const xml = read("sitemap.xml");
const entries = xml.match(/<url>[\s\S]*?<\/url>/g);
assert.ok(cases.length && new Set(cases.map((c) => c.slug)).size === cases.length);
for (const item of cases) {
  const url = "https://naklikay.ru/cases/" + item.slug + "/";
  const html = read("cases/" + item.slug + "/index.html");
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const article = schema["@graph"].find((node) => node["@type"] === "Article");
  assert.equal(article.url, url);
  assert.equal(article.dateModified, item.dateModified || item.datePublished, url);
  assert.equal(article.inLanguage, "ru-RU", url);
  assert.equal(article.mainEntityOfPage["@id"], url);
  assert.equal(article.author["@id"], "https://naklikay.ru/#maxim-miroshnikov", url);
  assert.equal(article.publisher["@id"], article.author["@id"], url);
  assert.ok(article.author.jobTitle, url);
  const matches = entries.filter((entry) => entry.includes("<loc>" + url + "</loc>"));
  assert.equal(matches.length, 1, url);
  assert.deepEqual([...matches[0].matchAll(/<lastmod>(.*?)<\/lastmod>/g)].map((m) => m[1]), [article.dateModified], url);
}

function page(slug, dateModified) {
  const url = "https://naklikay.ru/cases/" + slug + "/";
  const data = JSON.stringify({ "@graph": [{ "@type": "Article", url, dateModified }] });
  return { slug, html: '<script type="application/ld+json">' + data + '</script>' };
}
const other = "<url><loc>https://naklikay.ru/blog/</loc><lastmod>2025-01-01</lastmod></url>";
const base = "<urlset>\r\n" + other + "\r\n</urlset>";
const first = page("alpha", "2026-10-01");
const second = page("beta", "2026-11-02");
const created = syncCaseSitemap(base, [first, second]);
assert.ok(created.includes(other));
assert.ok(created.includes("<loc>https://naklikay.ru/cases/alpha/</loc>\r\n    <lastmod>2026-10-01</lastmod>"));
assert.ok(created.includes("<loc>https://naklikay.ru/cases/beta/</loc>\r\n    <lastmod>2026-11-02</lastmod>"));
assert.equal(syncCaseSitemap(created, [first, second]), created);
assert.equal(syncCaseSitemap(created, [page("alpha", "2026-12-01")]), created.replace("2026-10-01", "2026-12-01"));
assert.equal(syncCaseSitemap(created.replace("\r\n    <lastmod>2026-10-01</lastmod>", ""), [first]), created);
assert.throws(() => syncCaseSitemap(created.replace("/beta/", "/alpha/"), [first]), /Duplicate sitemap URL/);
assert.throws(() => syncCaseSitemap(base, [page("beta", "2026-02-30")]), /dateModified/);
assert.throws(() => syncCaseSitemap(base, [page("beta")]), /dateModified/);
console.log("Case sitemap and JSON-LD verified: " + cases.length + " cases. Sync scenarios passed.");
