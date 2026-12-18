const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { parseHTML } = require('linkedom');
const root = path.resolve(__dirname, '../../..');
const dir = path.dirname(__dirname);
const source = 'C:/Users/user/Desktop/НОВЫЕ СТАТЬИ/prodvizhenie-sanatoriya-2027';
const read = f => fs.readFileSync(f, 'utf8');
const article = read(path.join(source, 'article.md')).replace(/\r/g, '');
const body = article.match(/<ARTICLE-BODY>\s*([\s\S]*?)\s*<\/ARTICLE-BODY>/)[1];
const meta = Object.fromEntries(article.match(/<SEO-META>\s*([\s\S]*?)\s*<\/SEO-META>/)[1].split('\n').map(l => { const i = l.indexOf(':'); return [l.slice(0, i), l.slice(i + 1).trim()]; }));
const slug = meta.slug;
assert.equal(slug, 'prodvizhenie-sanatoriya');
assert.equal(meta.canonical, `https://naklikay.ru/blog/${slug}/`);
assert.equal(meta.article_type, 'FORECAST');
const specsText = read(path.join(source, 'image-specs.md'));
const specs = [...specsText.matchAll(/## IMAGE-SPEC-(\d+) \| GENERATE([\s\S]*?)(?=\r?\n## IMAGE-SPEC-|$)/g)].map(m => ({
  n: Number(m[1]), file: m[2].match(/Имя файла: `([^`]+)`/)[1],
  alt: m[2].match(/Alt: (.+)/)[1].trim(), caption: m[2].match(/Видимая подпись: (.+)/)[1].trim(),
  prompt: m[2].match(/```text\s*([\s\S]*?)\s*```/)[1],
}));
assert.equal(specs.length, 5);
const blocks = body.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);
assert.equal(blocks.filter(x => /^# /.test(x)).length, 1);
assert.equal(blocks[0].slice(2), meta.h1);
const norm = v => String(v).replace(/[\u2014\u2013\u2011]/g, '-').replace(/\u00a0|&nbsp;/g, ' ').replace(/(?<!\d)([1-9]) (\d{3})(?!(?: )\d{3})(?!\d)/g, '$1$2').replace(/\s+/g, ' ').trim();
function type(s) { return s.startsWith('### ') ? 'h3' : s.startsWith('## ') ? 'h2' : s.startsWith('# ') ? 'h1' : s.startsWith('|') ? 'table' : /^- /.test(s) ? 'ul' : /^\d+\. /.test(s) ? 'ol' : 'p'; }
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function typo(s) {
  return s.replace(/[\u2014\u2013\u2011]/g, '-').replace(/\u00a0/g, ' ')
    .replace(/(?<!\d)([1-9]) (\d{3})(?! \d{3})(?!\d)/g, '$1$2')
    .replace(/(?<![\d.,])\d{1,3}(?: \d{3})+(?!\d)/g, n => n.replace(/ /g, '&nbsp;'));
}
function inline(s) {
  return typo(esc(s)).replace(/\[([^\]]+)\]\(([^\s)]+)\)/g, '<a href="$2">$1</a>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}
const text = s => parseHTML(`<html><body>${s}</body></html>`).document.body.textContent;
function rows(s) { return s.split('\n').filter((_, i) => i !== 1).map(l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())); }
function renderBlock(s) {
  const t = type(s);
  if (/^h[123]$/.test(t)) return `<${t}>${inline(s.replace(/^#+ /, ''))}</${t}>`;
  if (t === 'table') {
    const [heads, ...data] = rows(s);
    assert.ok(data.every(r => r.length === heads.length));
    return `<div class="article-table-wrap"><table class="article-table"><thead><tr>${heads.map(x => `<th scope="col">${inline(x)}</th>`).join('')}</tr></thead><tbody>${data.map(r => `<tr>${r.map((x, i) => `<td data-label="${inline(heads[i])}">${inline(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  if (t === 'ul' || t === 'ol') return `<${t}>${s.split('\n').map(x => `<li>${inline(x.replace(/^(?:- |\d+\. )/, ''))}</li>`).join('')}</${t}>`;
  return `<p>${inline(s)}</p>`;
}
const positions = new Map();
function afterPrefix(n, prefix) { const found = blocks.map((s, i) => s.startsWith(prefix) ? i : -1).filter(i => i >= 0); assert.equal(found.length, 1, prefix); positions.set(found[0], n); }
function afterTable(n, heading) { const i = blocks.indexOf(heading); assert.ok(i >= 0); const j = blocks.findIndex((s, k) => k > i && type(s) === 'table'); assert.ok(j > i); positions.set(j, n); }
afterTable(1, '## Какие каналы продвижения санатория использовать');
afterTable(2, '## Целевая аудитория санатория: кто выбирает и кто оплачивает путёвку');
afterPrefix(3, 'Для условного стартового медиабюджета 150 000 ₽');
afterPrefix(4, 'Рабочий сценарий показывает');
afterPrefix(5, 'Для 45 фактических заездов');
function figure(n) { const s = specs[n - 1]; return `<figure class="article-figure"><img src="${s.file}" alt="${inline(s.alt)}" width="2896" height="2172" loading="lazy" decoding="async" /><figcaption>${inline(s.caption)}</figcaption></figure>`; }
function compare(html) {
  const { document } = parseHTML(html);
  const content = document.querySelector('article.legal-document');
  assert.ok(content);
  const selected = [];
  for (const el of content.children) {
    if (el.matches('aside.article-author')) break;
    if (el.matches('h1,h2,h3,p,ul,ol,div.article-table-wrap') && !el.matches('.article-meta')) selected.push(el);
  }
  assert.equal(selected.length, blocks.length, 'Block count differs');
  blocks.forEach((s, i) => {
    const el = selected[i], t = type(s);
    if (t === 'table') {
      assert.equal(el.tagName, 'DIV');
      assert.deepEqual([...el.querySelectorAll('tr')].map(tr => [...tr.children].map(c => norm(c.textContent))), rows(s).map(r => r.map(c => norm(text(inline(c))))), `Table block ${i}`);
    } else {
      assert.equal(el.tagName.toLowerCase(), t);
      const expected = /^h/.test(t) ? s.replace(/^#+ /, '') : t === 'ul' || t === 'ol' ? s.split('\n').map(l => l.replace(/^(?:- |\d+\. )/, '')).join('') : s;
      assert.equal(norm(el.textContent), norm(text(inline(expected))), `Block ${i}`);
    }
  });
  const actualLinks = selected.flatMap(el => [...el.querySelectorAll('a[href]')].map(a => [a.textContent, a.getAttribute('href')]));
  const expectedLinks = [...body.matchAll(/\[([^\]]+)\]\(([^\s)]+)\)/g)].map(m => [m[1], m[2]]);
  assert.deepEqual(actualLinks.map(([a, u]) => [norm(a), u]), expectedLinks.map(([a, u]) => [norm(a), u]));
  for (const [i, n] of positions) {
    const f = selected[i].nextElementSibling;
    assert.ok(f.matches('figure.article-figure'), `Figure ${n} position`);
    assert.equal(f.querySelector('img').getAttribute('src'), specs[n - 1].file);
    assert.equal(norm(f.querySelector('img').getAttribute('alt')), norm(specs[n - 1].alt));
    assert.equal(norm(f.querySelector('figcaption').textContent), norm(specs[n - 1].caption));
  }
  assert.equal(document.querySelector('title').textContent, meta.seo_title);
  assert.equal(document.querySelector('meta[name=description]').getAttribute('content'), meta.meta_description);
  assert.equal(document.querySelector('link[rel=canonical]').getAttribute('href'), meta.canonical);
  return { blocks: blocks.length, headings: selected.filter(el => /^H[123]$/.test(el.tagName)).length, tables: selected.filter(el => el.tagName === 'DIV').length, links: actualLinks.length, figures: specs.length };
}
const archiveFiles = [path.join(root, 'blog/index.html')];
const pageRoot = path.join(root, 'blog/page');
for (const d of fs.readdirSync(pageRoot)) if (/^\d+$/.test(d)) archiveFiles.push(path.join(pageRoot, d, 'index.html'));
if (process.argv.includes('--preflight')) {
  assert.ok(!fs.existsSync(path.join(dir, 'index.html')), 'Page exists');
  assert.ok(!read(path.join(root, 'sitemap.xml')).includes(`<loc>${meta.canonical}</loc>`));
  const duplicates = [];
  for (const d of fs.readdirSync(path.join(root, 'blog'), { withFileTypes: true })) {
    if (!d.isDirectory() || d.name === slug || d.name === 'page') continue;
    const f = path.join(root, 'blog', d.name, 'index.html');
    if (!fs.existsSync(f)) continue;
    const { document } = parseHTML(read(f));
    if (document.querySelector('title')?.textContent === meta.seo_title || document.querySelector('h1')?.textContent === meta.h1 || document.querySelector('meta[name=description]')?.getAttribute('content') === meta.meta_description) duplicates.push(d.name);
  }
  assert.deepEqual(duplicates, []);
  const links = [...body.matchAll(/\[([^\]]+)\]\(([^\s)]+)\)/g)];
  for (const m of links) {
    const u = new URL(m[2]); assert.equal(u.host, 'naklikay.ru');
    const local = path.join(root, decodeURIComponent(u.pathname), u.pathname.endsWith('/') ? 'index.html' : '');
    assert.ok(fs.existsSync(local), `Link missing: ${u.pathname}`);
    if (u.hash) assert.ok(parseHTML(read(local)).document.getElementById(decodeURIComponent(u.hash.slice(1))), `Anchor missing: ${u.href}`);
  }
  const budget = 150000, qualified = [140, 90, 50], paid = [42, 22.5, 10];
  const economics = qualified.map((q, i) => ({ cpql: Math.round(budget / q), paid: paid[i], arrival: paid[i] * .9, cpa: Math.round(budget / (paid[i] * .9)) }));
  assert.deepEqual(economics.map(x => x.cpa), [3968, 7407, 16667]);
  assert.equal(100 * 30 * (.75 - .60), 450.00000000000006);
  assert.equal(Math.ceil((45 / .9 / .25) / .6) * 1000, 334000);
  console.log(JSON.stringify({ slug, status: 'preflight-ok', blocks: blocks.length, links: links.length, duplicates, economics }));
} else if (process.argv.includes('--write')) {
  for (const s of specs) assert.ok(fs.existsSync(path.join(dir, s.file)), `Missing illustration ${s.file}`);
  const rendered = blocks.slice(2).map((s, i) => renderBlock(s) + (positions.has(i + 2) ? '\n' + figure(positions.get(i + 2)) : '')).join('\n');
  const date = '2026-12-18';
  const values = { SEO_TITLE: meta.seo_title, DESCRIPTION: meta.meta_description, SLUG: slug, ASSET_VERSION: '20261216-partner-promo', H1: meta.h1, DATE_ISO: date, DATE_RU: '18 декабря 2026', LEAD: inline(blocks[1]), ARTICLE_BODY: rendered, OG_IMAGE: `${slug}/${specs[0].file.replace('.jpg', '-1080.webp')}`, IMAGE_WIDTH: '1080', IMAGE_HEIGHT: '810' };
  let html = read(path.join(root, '.agents/skills/blog/templates/new-article.html')).replace(/\{\{([A-Z0-9_]+)\}\}/g, (_, key) => { assert.ok(key in values, key); return ['ARTICLE_BODY', 'LEAD'].includes(key) ? values[key] : esc(values[key]); });
  html = html.replace(/<link rel="icon"[^>]+>/, '<link rel="icon" href="/favicon.ico" sizes="any" />\n  <link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32" />');
  html = html.replace('</head>', `  <meta property="og:url" content="${meta.canonical}" />\n  <meta property="og:site_name" content="Naklikay.ru" />\n  <meta property="og:image:alt" content="${inline(specs[0].alt)}" />\n  <meta property="og:image:type" content="image/webp" />\n  <meta property="article:published_time" content="${date}" />\n  <meta property="article:modified_time" content="${date}" />\n  <meta property="article:author" content="Максим Мирошников" />\n  <meta name="twitter:title" content="${esc(meta.seo_title)}" />\n  <meta name="twitter:description" content="${esc(meta.meta_description)}" />\n  <meta name="twitter:image" content="https://naklikay.ru/blog/${values.OG_IMAGE}" />\n  <meta name="twitter:image:alt" content="${inline(specs[0].alt)}" />\n</head>`);
  compare(html);
  assert.ok(!fs.existsSync(path.join(dir, 'index.html')));
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  const cv = { ...values, CARD_IMAGE: `${slug}/${specs[0].file.replace('.jpg', '-1080.webp')}`, CARD_WEBP: `${slug}/${specs[0].file.replace('.jpg', '-1080.webp')}`, CARD_ALT: inline(specs[0].alt) };
  const card = read(path.join(root, '.agents/skills/blog/templates/new-article-card.html')).replace(/\{\{([A-Z0-9_]+)\}\}/g, (_, key) => { assert.ok(key in cv, key); return cv[key]; }).replace(/<span aria-hidden="true">[^<]*<\/span>/, '');
  const archivePath = archiveFiles[0], archive = read(archivePath);
  assert.ok(!archive.includes(`href="${slug}/"`));
  assert.ok(archive.includes('<div class="case-card-reveal">'));
  fs.writeFileSync(archivePath, archive.replace('<div class="case-card-reveal">', card + '\n<div class="case-card-reveal">'));
  console.log(JSON.stringify({ status: 'written', ...compare(html), page: path.join(dir, 'index.html') }));
} else if (process.argv.includes('--compare')) {
  console.log(JSON.stringify({ status: 'source-equivalent', ...compare(read(path.join(dir, 'index.html'))) }));
}
