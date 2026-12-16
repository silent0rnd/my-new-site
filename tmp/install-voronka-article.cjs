const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const slug = "voronka-prodazh-v-infobiznese";
const canonical = `https://naklikay.ru/blog/${slug}/`;
const articleDir = path.join("blog", slug);
const relatedSlug = "kak-nachat-prodavat-onlayn-kursy-s-nulya";
const relatedDir = path.join("blog", relatedSlug, "index.html");
const archivePath = path.join("blog", "index.html");
const sitemapPath = "sitemap.xml";
const sitemapUrl = `https://naklikay.ru/blog/${relatedSlug}/`;
const names = ["01-arhitektura-voronki", "02-vidy-voronok", "03-trafik-yandex-direct", "04-ekonomika-voronki", "05-diagnostika-poter"];
const sources = process.argv.slice(2);
const read = (file) => fs.readFileSync(file, "utf8");

function replaceOnly(text, pattern, replacement) {
  const found = [...text.matchAll(pattern)];
  assert.equal(found.length, 1, String(pattern));
  return text.replace(pattern, replacement);
}

async function install() {
  assert.equal(sources.length, names.length);
  assert.ok(!fs.existsSync(articleDir));
  const html = read("tmp/voronka-article.html");
  const js = read("tmp/voronka-funnel-calculator.js");
  const card = read("tmp/voronka-card.html");
  const archive = read(archivePath);
  const sitemap = read(sitemapPath);
  const prior = read(relatedDir);
  assert.ok(!prior.includes(canonical));
  assert.ok(!sitemap.includes(canonical));
  assert.ok(!archive.includes(`href="${slug}/"`));
  const revisedArchive = replaceOnly(archive, /(<div class="blog-list" data-blog-archive data-blog-page="1">)/g, (_, heading) => `${heading}\n${card.trim()}\n`);
  const revisedPrior = replaceOnly(
    prior,
    /(<p>Воронка - это путь, который проходит покупатель от первого знакомства с курсом до оплаты\. Начинающему автору не обязательно строить автовебинар\. Удобнее выбирать модель по сложности продукта и количеству вопросов перед покупкой\.)(<\/p>)/g,
    (_, paragraph, closing) => `${paragraph} В отдельной статье я разобрал, <a href="${canonical}" target="_blank" rel="noopener noreferrer">как построить воронку продаж в инфобизнесе и рассчитать её окупаемость</a>.${closing}`,
  );
  const revisedDates = replaceOnly(
    replaceOnly(revisedPrior, /(<meta property="article:modified_time" content=")2026-11-06(")/g, "$12026-12-16$2"),
    /("dateModified":")2026-11-06(")/g, "$12026-12-16$2",
  );
  const revisedSitemap = replaceOnly(
    sitemap,
    new RegExp(`(<loc>${sitemapUrl.replaceAll(".", "\\.")}</loc><lastmod>)2026-11-06(</lastmod>)`, "g"),
    "$12026-12-16$2",
  );
  assert.equal((revisedDates.match(/2026-12-16/g) || []).length, (prior.match(/2026-12-16/g) || []).length + 2);

  const jpegFiles = [];
  for (const [index, original] of sources.entries()) {
    const meta = await sharp(original).metadata();
    assert.equal(meta.width * 3, meta.height * 4, `figure ${index + 1} aspect ratio`);
    const { data, info } = await sharp(original)
      .resize({ width: 2896, height: 2172, fit: "inside", kernel: "lanczos3" })
      .jpeg({ quality: 93 })
      .toBuffer({ resolveWithObject: true });
    assert.equal(info.width, 2896);
    assert.equal(info.height, 2172);
    jpegFiles.push(data);
  }
  fs.mkdirSync(articleDir);
  jpegFiles.forEach((data, index) => fs.writeFileSync(path.join(articleDir, `${names[index]}.jpg`), data));
  fs.writeFileSync(path.join(articleDir, "index.html"), html);
  fs.writeFileSync(path.join(articleDir, "funnel-calculator.js"), js);
  fs.writeFileSync(archivePath, revisedArchive);
  fs.writeFileSync(relatedDir, revisedDates);
  fs.writeFileSync(sitemapPath, revisedSitemap);
  console.log(`Installed page, local calculator, archive card, backlink and ${jpegFiles.length} JPG originals.`);
}

install().catch((error) => { console.error(error); process.exitCode = 1; });
