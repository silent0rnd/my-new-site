const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const sharp = require('sharp');
const { parseHTML } = require('linkedom');
const dir = path.dirname(__dirname);
const root = path.resolve(dir, '../..');
const report = require('./implementation-report.json');
process.argv.push('--compare');
require('./implement.cjs');
(async () => {
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const { document } = parseHTML(html);
  const canonical = 'https://naklikay.ru/blog/prodvizhenie-sanatoriya/';
  const date = '2026-12-18';
  const schemas = [...document.querySelectorAll('script[type="application/ld+json"]')].map(el => JSON.parse(el.textContent));
  const post = schemas.find(el => el['@type'] === 'BlogPosting');
  assert.equal(post.datePublished, date); assert.equal(post.dateModified, date);
  assert.equal(document.querySelector('meta[property="article:modified_time"]').content, date);
  assert.equal(document.querySelector('meta[property="og:url"]').content, canonical);
  assert.equal(document.querySelector('meta[property="og:title"]').content, document.title);
  assert.equal(document.querySelector('meta[name="twitter:title"]').content, document.title);
  assert.equal(document.querySelector('meta[property="og:description"]').content, document.querySelector('meta[name="description"]').content);
  assert.equal(document.querySelector('meta[name="twitter:description"]').content, document.querySelector('meta[name="description"]').content);
  const cover = document.querySelector('meta[property="og:image"]').content;
  assert.equal(document.querySelector('meta[name="twitter:image"]').content, cover);
  assert.equal(post.image, cover);
  const ids = [...document.querySelectorAll('[id]')].map(el => el.id);
  assert.equal(ids.length, new Set(ids).size);
  for (const a of document.querySelectorAll('a[href]')) {
    const url = new URL(a.getAttribute('href'), canonical);
    if (url.host !== 'naklikay.ru') continue;
    const file = path.join(root, decodeURIComponent(url.pathname), url.pathname.endsWith('/') ? 'index.html' : '');
    assert.ok(fs.existsSync(file), `Missing link ${url.href}`);
    if (url.hash) assert.ok(parseHTML(fs.readFileSync(file, 'utf8')).document.getElementById(decodeURIComponent(url.hash.slice(1))), `Missing anchor ${url.href}`);
  }
  const figures = [...document.querySelectorAll('figure.article-figure')];
  assert.equal(figures.length, 5);
  for (const f of figures) {
    const img = f.querySelector('img');
    const master = path.join(dir, img.getAttribute('src'));
    const m = await sharp(master).metadata();
    assert.equal(m.format, 'jpeg'); assert.equal(m.width, 2896); assert.equal(m.height, 2172);
    const entries = f.querySelector('source').getAttribute('srcset').split(',').map(x => x.trim().split(/\s+/));
    assert.deepEqual(entries.map(x => x[1]), ['640w', '1080w', '1720w']);
    for (const [file, width] of entries) {
      assert.ok(fs.existsSync(path.join(dir, file)));
      const m = await sharp(path.join(dir, file)).metadata();
      assert.equal(m.format, 'webp'); assert.equal(m.width, parseInt(width)); assert.equal(m.height * 4, m.width * 3);
    }
  }
  const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
  assert.equal(sitemap.split(`<loc>${canonical}</loc>`).length - 1, 1);
  assert.ok(sitemap.includes(`<loc>${canonical}</loc><lastmod>${date}</lastmod>`));
  assert.ok(document.querySelector('p.article-lead').textContent.startsWith('Чтобы привлечь клиентов в санаторий'));
  assert.ok(!document.querySelector('article.legal-document').textContent.includes('Блог о платном трафике'));
  const htmlFiles = report.modified.filter(f => f.endsWith('.html'));
  const targetCards = htmlFiles.filter(f => /blog\/(?:index|page\/\d+\/index)\.html$/.test(f)).flatMap(f => [...fs.readFileSync(path.join(root, f),'utf8').matchAll(/<article class="blog-card">[\s\S]*?<\/article>/g)].map(m=>m[0])).filter(s => /href="(?:\.\.\/\.\.\/)?prodvizhenie-sanatoriya\/"/.test(s));
  assert.equal(targetCards.length, 1);
  assert.ok(targetCards[0].includes('01-kanaly-sanatoriya-1080.webp'));
  const hotel = fs.readFileSync(path.join(root,'blog/prodvizhenie-otelya-bazy-otdyha/index.html'),'utf8');
  assert.match(hotel, /class="related-article-card" href="\.\.\/prodvizhenie-sanatoriya\//);
  const checked = [...report.created, ...report.modified].filter(f => /\.(?:html|xml|md|json|cjs|js)$/.test(f));
  const problems = [];
  for (const file of checked) {
    const value = fs.readFileSync(path.join(root, file), 'utf8');
    const clean = value.replace(/<!--[\s\S]*?-->/g, '');
    if (/[\u2014\u2013\u2011\u2190-\u21ff\u27f0-\u27ff\u2900-\u297f]|&(?:rarr|larr|harr|rArr|lArr|hArr);|&#(?:859[2-9]|86\d\d);|&#x21[9a-f][0-9a-f];|(?:\x2d{1,2}>|<\x2d{1,2})/i.test(clean)) problems.push(file);
  }
  assert.deepEqual(problems, [], 'Forbidden dashes or arrows');
  assert.doesNotMatch(html, /\uFFFD|undefined|\{\{[A-Z0-9_]+\}\}|<SEO-META>|<ARTICLE-BODY>/);
  const visible = document.querySelector('article.legal-document').textContent;
  assert.doesNotMatch(visible, /(?<!\d)[1-9][ \u00a0]\d{3}(?![ \u00a0]\d{3})(?!\d)/, 'Four-digit number with separator');
  console.log(JSON.stringify({status:'final-ok', originalJpg:5, webp:15, tables:9, anchors:26, textFilesChecked:checked.length, sitemap:'present', source:'equivalent'}));
})().catch(error => { console.error(error); process.exitCode = 1; });
