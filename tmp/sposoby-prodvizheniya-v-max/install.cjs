const assert = require("node:assert/strict");
const { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } = require("node:fs");
const path = require("node:path");

const slug = "sposoby-prodvizheniya-v-max";
const date = "2026-12-15";
const dateLabel = "15 декабря 2026";
const caseSlug = "max-podpischiki-onlayn-shkola-yandex-direct";
const site = "https://naklikay.ru";
const articleDir = path.join("blog", slug);
const work = __dirname;
const write = process.argv.includes("--write");
const changes = new Map();
const read = file => readFileSync(file, "utf8");

function replaceOnce(content, target, replacement, description) {
  const parts = content.split(target);
  assert.equal(parts.length, 2, description);
  return parts.join(replacement);
}

const referenceLinks = [
  {
    slug: "reklama-v-max-cherez-yandex-direct",
    paragraph: "Новый формат точно стоит протестировать. Но решение о масштабировании должно приниматься не по размеру аудитории MAX и не по новизне инструмента, а по стоимости целевого действия, качеству аудитории и итоговым продажам.",
    intro: "Как сравнивать каналы по заявкам и продажам и рассчитывать бюджет, разобрал в ",
    link: "инструкции по продвижению бизнеса в MAX",
  },
  {
    slug: "kak-privlech-podpischikov-v-telegram-i-max",
    paragraph: "В 2026 году для продвижения Telegram-каналов и каналов MAX доступны разные инструменты, но их эффективность нужно оценивать по единому принципу: сколько стоит реальный подписчик и какую пользу он приносит.",
    intro: "Если после подписки нужно получить заявки и продажи, см. ",
    link: "как выстроить продвижение бизнеса в MAX",
  },
];

for (const item of referenceLinks) {
  const file = path.join("blog", item.slug, "index.html");
  let html = read(file);
  const oldDate = html.match(/<meta property="article:modified_time" content="(\d{4}-\d{2}-\d{2})"/u)[1];
  assert.ok(oldDate < date);
  assert.ok(!html.includes(`/${slug}/`));
  const paragraph = `<p>${item.paragraph}</p>`;
  const link = `<p>${item.intro}<a href="${site}/blog/${slug}/" target="_blank" rel="noopener noreferrer">${item.link}</a>.</p>`;
  const newline = html.includes("\r\n") ? "\r\n" : "\n";
  html = replaceOnce(html, paragraph, `${paragraph}${newline}${link}`, item.slug);
  html = replaceOnce(html, `property="article:modified_time" content="${oldDate}"`, `property="article:modified_time" content="${date}"`, item.slug);
  html = replaceOnce(html, `"dateModified":"${oldDate}"`, `"dateModified":"${date}"`, item.slug);
  html = replaceOnce(html, new RegExp(`<time datetime="${oldDate}">[^<]+</time>`, "u"), `<time datetime="${date}">${dateLabel}</time>`, item.slug);
  changes.set(file, html);
}

const caseData = "cases-data.js";
const caseSource = read(caseData);
const caseStart = caseSource.indexOf("      id: maxSchoolSlug,");
const caseEnd = caseSource.indexOf("      images: [maxStats", caseStart);
assert.ok(caseStart >= 0 && caseEnd > caseStart);
const currentCase = caseSource.slice(caseStart, caseEnd);
const caseDate = currentCase.match(/dateModified: "(\d{4}-\d{2}-\d{2})"/u)[1];
assert.ok(caseDate < date);
const caseParagraph = '            { text: "Другие способы набора аудитории разобрали в статье ", blogSlug: "kak-privlech-podpischikov-v-telegram-i-max", linkText: "«Как привлечь подписчиков в Telegram и MAX»" },';
const caseLink = `            { text: "Как учесть удержание подписчиков и переход к продажам при расчёте бюджета, показал в ", blogSlug: "${slug}", linkText: "инструкции по продвижению бизнеса в MAX" },`;
let nextCase = replaceOnce(currentCase, caseParagraph, `${caseParagraph}${caseSource.includes("\r\n") ? "\r\n" : "\n"}${caseLink}`, caseSlug);
nextCase = replaceOnce(nextCase, `dateModified: "${caseDate}"`, `dateModified: "${date}"`, caseSlug);
changes.set(caseData, caseSource.slice(0, caseStart) + nextCase + caseSource.slice(caseEnd));

const sitemapPath = "sitemap.xml";
let sitemap = read(sitemapPath);
assert.ok(!sitemap.includes(`/blog/${slug}/`));
for (const [section, target] of [
  ...referenceLinks.map(item => ["blog", item.slug]),
  ["cases", caseSlug],
]) {
  const entry = new RegExp(`(<loc>${site}/${section}/${target}/</loc>\\s*<lastmod>)\\d{4}-\\d{2}-\\d{2}(</lastmod>)`, "u");
  assert.match(sitemap, entry);
  sitemap = sitemap.replace(entry, `$1${date}$2`);
}
changes.set(sitemapPath, sitemap);

const indexPath = path.join("blog", "index.html");
const archive = read(indexPath);
assert.ok(!archive.includes(`href="${slug}/"`));
const marker = '<div class="blog-list" data-blog-archive data-blog-page="1">';
const card = read(path.join(work, "card-ready.html"));
changes.set(indexPath, replaceOnce(archive, marker, `${marker}\n${card.trimEnd()}`, "archive card slot"));

assert.ok(!existsSync(articleDir), "Target article path already exists");
const article = read(path.join(work, "article-ready.html"));
const jpgFiles = [...article.matchAll(/<img src="([^"]+\.jpg)"/gu)].map(match => match[1]).filter(file => !file.includes("/"));
assert.equal(jpgFiles.length, 5);
if (write) {
  for (const file of jpgFiles) assert.ok(existsSync(path.join(work, file)), file);
  mkdirSync(articleDir);
  for (const file of jpgFiles) copyFileSync(path.join(work, file), path.join(articleDir, file));
  writeFileSync(path.join(articleDir, "index.html"), article);
  for (const [file, contents] of changes) writeFileSync(file, contents);
}
console.log(JSON.stringify({ staged: !write, changes: [...changes.keys()], images: jpgFiles.length }));
