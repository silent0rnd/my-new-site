const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { parseHTML } = require("linkedom");

const root = path.resolve(__dirname, "../..");
const source = "C:/Users/user/Desktop/НОВЫЕ СТАТЬИ/prodvizhenie-horeca-2027";
const read = (file) => fs.readFileSync(file, "utf8");
const local = (...parts) => path.join(root, ...parts);
const parse = (html) => parseHTML(html).document;
const escape = (text) => String(text).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
const typography = (value) => value
  .replace(/[\u2011\u2013\u2014]/gu, "-")
  .replace(/(?<!\d)(\d{1,3}(?: \d{3})+)(?!\d)/gu, (group) => {
    const digits = group.replaceAll(" ", "");
    return digits.length <= 4 ? digits : group.replaceAll(" ", "\u00a0");
  })
  .replace(/(?<=\d) (?=₽|тыс\.|млн\b)/gu, "\u00a0");
const normalize = (text) => typography(text).replace(/\s+/gu, " ").trim();
const meta = Object.fromEntries([...read(path.join(source, "article.md"))
  .match(/<SEO-META>\s*([\s\S]+?)\s*<\/SEO-META>/u)[1].matchAll(/^(\w+): (.+)$/gmu)]
  .map(([, key, value]) => [key, value.trim()]));
for (const key of ["article_type", "seo_title", "h1", "meta_description", "slug", "canonical", "primary_query", "secondary_queries"]) {
  assert.ok(meta[key], key);
}
const { slug, canonical, h1, seo_title: title, meta_description: description } = meta;
assert.equal(meta.article_type, "FORECAST");
assert.equal(canonical, "https://naklikay.ru/blog/" + slug + "/");
const instructions = read(path.join(source, "publication.md"));
assert.ok(instructions.includes("Действие: create."));
assert.ok(instructions.includes("URL: " + canonical));
const articlePath = local("blog", slug, "index.html");
const archivePath = local("blog", "index.html");
const template = (file) => read(local(".agents", "skills", "blog", "templates", file));
const firstReference = local("blog", "prodvizhenie-goncharnoy-masterskoy", "index.html");
const date = "2026-12-16";
const dateRu = "16 декабря 2026";
const specifications = read(path.join(source, "image-specs.md"))
  .split(/^## IMAGE-SPEC-\d\s*$/gmu).slice(1).map((section) => {
    const field = (name) => {
      const match = new RegExp("^" + name + ": (.+)$", "mu").exec(section);
      assert.ok(match, name);
      return match[1].trim();
    };
    assert.equal(field("Статус"), "GENERATE");
    const filename = field("Имя").replaceAll(String.fromCharCode(96), "");
    const placement = field("Место");
    const heading = placement.match(/H2 «([^»]+)»/u)[1];
    return { filename, heading, alt: typography(field("Alt")), caption: typography(field("Видимая подпись")) };
  });
const placement = [
  "Кейтеринг, корпоративные обеды",
  "Таблица описывает назначение каналов",
  "Брендовый спрос измеряйте отдельно",
  "У поставщика оборудования",
  "Если в первый заказ клиента",
];
assert.equal(specifications.length, placement.length);
const preview = slug + "/" + specifications[0].filename.replace(/\.jpg$/u, "-1080.webp");
const previewURL = "https://naklikay.ru/blog/" + preview;
const fill = (html, fields) => html.replace(/\{\{([A-Z0-9_]+)\}\}/g, (_, key) => {
  assert.ok(Object.hasOwn(fields, key), key);
  return fields[key];
});
const sourceDocument = parse("<html><body>" + read(path.join(__dirname, "markdown-rendered.html")) + "</body></html>");
const sourceBlocks = [...sourceDocument.body.children];
const signature = (blocks) => blocks.map((block) => ({
  tag: block.matches(".article-table-wrap") ? "TABLE" : block.tagName,
  text: normalize(block.textContent),
  links: [...block.querySelectorAll("a[href]")].map((link) => [normalize(link.textContent), link.getAttribute("href")]),
  rows: [...block.querySelectorAll("tr")].map((row) => [...row.children].map((cell) => [cell.tagName, normalize(cell.textContent)])),
  list: [...block.querySelectorAll("ol, ul, li")].map((entry) => [entry.tagName, normalize(entry.textContent)]),
}));
const expected = signature(sourceBlocks);
const bodyNodes = (document) => [...document.querySelector("article.legal-document").children]
  .filter((node) => !node.matches("nav, aside, section, figure, .article-meta"));
const stagedPath = path.join(__dirname, "index.html");
const cardPath = path.join(__dirname, "card.html");

function verifyBody(document) {
  assert.deepEqual(signature(bodyNodes(document)), expected);
  assert.equal(document.querySelectorAll("h1").length, 1);
  assert.equal(document.querySelector("h1").textContent, h1);
  assert.equal(document.title, title);
  assert.equal(document.querySelector('meta[name="description"]').getAttribute("content"), description);
  assert.equal(document.querySelector('link[rel="canonical"]').getAttribute("href"), canonical);
  assert.equal(document.querySelector('meta[property="og:image"]').getAttribute("content"), previewURL);
  const schemas = [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) => JSON.parse(script.textContent));
  assert.equal(schemas.length, 2);
  assert.equal(schemas[0].headline, h1);
  assert.equal(schemas[0].dateModified, date);
  assert.equal(schemas[1].itemListElement.at(-1).item, canonical);
  const figures = [...document.querySelectorAll(".article-figure")];
  assert.equal(figures.length, 5);
  for (const [index, figure] of figures.entries()) {
    const spec = specifications[index];
    const image = figure.querySelector("img");
    assert.equal(image.getAttribute("src"), "./" + spec.filename);
    assert.equal(normalize(image.getAttribute("alt")), normalize(spec.alt));
    assert.equal(normalize(figure.querySelector("figcaption").textContent), normalize(spec.caption));
    assert.ok(normalize(figure.nextElementSibling.textContent).startsWith(placement[index]));
  }
}

function prepare() {
  assert.ok(!fs.existsSync(articlePath), articlePath);
  assert.ok(!read(local("sitemap.xml")).includes("<loc>" + canonical + "</loc>"));
  assert.equal(sourceDocument.querySelectorAll("h1").length, 1);
  assert.equal(sourceBlocks[0].textContent, h1);
  for (const anchor of sourceDocument.querySelectorAll("a[href]")) {
    const url = new URL(anchor.getAttribute("href"));
    assert.equal(url.origin, "https://naklikay.ru");
    const dest = local(url.pathname.slice(1), "index.html");
    assert.ok(fs.existsSync(dest), url.pathname);
    if (url.hash) assert.ok(parse(read(dest)).getElementById(decodeURIComponent(url.hash.slice(1))), url.href);
    anchor.setAttribute("target", "_blank");
    anchor.setAttribute("rel", "noopener");
  }
  const walker = sourceDocument.createTreeWalker(sourceDocument.body, 4);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) node.nodeValue = typography(node.nodeValue);
  for (const table of sourceDocument.querySelectorAll("table")) {
    table.className = "article-table";
    const labels = [...table.querySelectorAll("th")].map((cell) => {
      cell.setAttribute("scope", "col");
      return cell.textContent.trim();
    });
    for (const row of table.querySelectorAll("tbody tr")) {
      assert.equal(row.children.length, labels.length);
      [...row.children].forEach((cell, index) => cell.setAttribute("data-label", labels[index]));
    }
    const wrapper = sourceDocument.createElement("div");
    wrapper.className = "article-table-wrap";
    table.before(wrapper);
    wrapper.append(table);
  }
  const [heading, lead] = sourceBlocks;
  assert.equal(lead.tagName, "P");
  const takeaway = sourceBlocks.find((node) => node.textContent.startsWith("Договор не обязательно означает оплаченный заказ"));
  assert.ok(takeaway);
  takeaway.className = "content-key-point";
  for (const [index, spec] of specifications.entries()) {
    const targets = sourceBlocks.filter((node) => node.tagName === "P" && node.textContent.startsWith(placement[index]));
    assert.equal(targets.length, 1, placement[index]);
    const target = targets[0];
    const previousHeading = sourceBlocks.slice(0, sourceBlocks.indexOf(target)).filter((node) => node.tagName === "H2").at(-1);
    assert.equal(normalize(previousHeading.textContent), normalize(spec.heading));
    const figure = sourceDocument.createElement("figure");
    figure.className = "article-figure";
    figure.innerHTML = '<img src="./' + spec.filename + '" alt="' + escape(spec.alt) + '" width="2896" height="2172" loading="lazy" decoding="async" /><figcaption>' + escape(spec.caption) + "</figcaption>";
    target.before(figure);
  }
  const articleBody = [...sourceDocument.body.children].filter((node) => node !== heading && node !== lead)
    .map((node) => node.outerHTML).join("\n");
  const referenceHtml = read(firstReference);
  const assetVersion = referenceHtml.match(/styles\.css\?v=([^"]+)/)[1];
  const tableStyles = referenceHtml.match(/<style>\s*\.legal-document \.article-table-wrap\b[\s\S]*?<\/style>/u)[0];
  const fields = {
    SEO_TITLE: escape(title), DESCRIPTION: escape(description), H1: escape(h1), SLUG: slug,
    ASSET_VERSION: assetVersion, OG_IMAGE: preview, IMAGE_WIDTH: 1080, IMAGE_HEIGHT: 810,
    DATE_ISO: date, DATE_RU: dateRu, LEAD: lead.innerHTML, ARTICLE_BODY: articleBody,
  };
  const extraMeta = [
    ["property", "og:url", canonical], ["property", "og:image:type", "image/webp"],
    ["property", "og:image:alt", specifications[0].alt], ["property", "article:published_time", date],
    ["property", "article:modified_time", date], ["name", "twitter:title", title],
    ["name", "twitter:description", description], ["name", "twitter:image", previewURL],
    ["name", "twitter:image:alt", specifications[0].alt],
  ].map(([attr, name, value]) => '  <meta ' + attr + '="' + name + '" content="' + escape(value) + '" />');
  const html = fill(template("new-article.html"), fields)
    .replace(/(  <link rel="icon"[^\n]+\n)/, '$1  <link rel="icon" href="/favicon.ico" sizes="any" />\n  <link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32" />\n')
    .replace("</head>", "  " + tableStyles + "\n</head>")
    .replace('  <meta name="twitter:card"', extraMeta.join("\n") + '\n  <meta name="twitter:card"')
    .replace(/(<script type="application\/ld\+json">)(.+?)(<\/script>)/g, (_, open, data, close) => {
      const schema = JSON.parse(data);
      if (schema["@type"] === "BlogPosting") {
        Object.assign(schema, {
          headline: h1, description, publisher: { "@type": "Organization", name: "Naklikay.ru", url: "https://naklikay.ru/" },
          mainEntityOfPage: { "@type": "WebPage", "@id": canonical }, inLanguage: "ru",
        });
      } else {
        schema.itemListElement.at(-1).name = h1;
      }
      return open + JSON.stringify(schema).replaceAll("<", "\\u003c") + close;
    });
  const card = fill(template("new-article-card.html"), {
    ...fields, CARD_WEBP: preview, CARD_IMAGE: preview, CARD_ALT: escape(specifications[0].alt),
  }).replace(/<picture><source[^>]+\/><(img[^>]+\/)><\/picture>/u, "<$1>")
    .replace(/ <span aria-hidden="true">\u2192<\/span>/gu, "");
  const forbidden = /[\u2011\u2013\u2014\u2190-\u21ff�]|\{\{|<SEO-META>|<ARTICLE-BODY>|(?:-+>|<-+)/u;
  assert.ok(!forbidden.test((html + card).replace(/<!--[\s\S]*?-->/gu, "")));
  verifyBody(parse(html));
  fs.writeFileSync(stagedPath, html);
  fs.writeFileSync(cardPath, card);
  console.log(JSON.stringify({ slug, headings: sourceDocument.querySelectorAll("h2, h3").length, blocks: expected.length, tables: sourceDocument.querySelectorAll("table").length, links: sourceDocument.querySelectorAll("a").length, figures: specifications.length }));
}

async function verify() {
  const document = parse(read(articlePath));
  verifyBody(document);
  const toc = document.querySelectorAll("a[data-article-anchor]");
  const tocTargets = new Set([...toc].map((anchor) => anchor.getAttribute("href").slice(1)));
  for (const heading of document.querySelectorAll("article.legal-document > h2")) assert.ok(tocTargets.has(heading.id), heading.textContent);
  const sharp = require("sharp");
  for (const figure of document.querySelectorAll(".article-figure")) {
    const img = figure.querySelector("img");
    const variants = figure.querySelector("source").getAttribute("srcset").split(/,\s*/u).map((item) => item.split(/\s+/u));
    assert.deepEqual(variants.map(([, width]) => width), ["640w", "1080w", "1720w"]);
    for (const [file, width] of [[img.getAttribute("src"), "2896w"], ...variants]) {
      const metadata = await sharp(path.resolve(path.dirname(articlePath), file)).metadata();
      assert.equal(metadata.width, parseInt(width, 10), file);
      assert.equal(metadata.height, metadata.width * 3 / 4, file);
      assert.equal(metadata.format, width === "2896w" ? "jpeg" : "webp", file);
    }
  }
  const card = parse(read(archivePath)).querySelector('.blog-card__title a[href="' + slug + '/"]').closest(".blog-card");
  assert.equal(card.querySelector("h2").textContent, h1);
  assert.equal(card.querySelector(".blog-card__text").textContent, description);
  assert.equal(card.querySelector("img").getAttribute("src"), preview);
  assert.ok(read(local("sitemap.xml")).includes("<loc>" + canonical + "</loc><lastmod>" + date + "</lastmod>"));
  assert.ok(!/[\u2011\u2013\u2014\u2190-\u21ff�]|\{\{|<SEO-META>|<ARTICLE-BODY>|(?:-+>|<-+)/u.test(read(articlePath).replace(/<!--[\s\S]*?-->/gu, "")));
  const related = [...document.querySelectorAll(".related-article-card")]
    .map((card) => [card.getAttribute("href"), card.querySelector(".related-article-card__title")?.textContent]);
  assert.equal(related.length, 3);
  console.log(JSON.stringify({ canonical, h2: document.querySelectorAll("article.legal-document > h2").length, related, sitemap: true, masters: 5, webps: 15 }));
}

async function exportMastersAndPage(paths) {
  const sharp = require("sharp");
  assert.equal(paths.length, specifications.length);
  assert.ok(!fs.existsSync(path.dirname(articlePath)), articlePath);
  const html = read(stagedPath);
  verifyBody(parse(html));
  const masters = await Promise.all(paths.map(async (file) => {
    const source = sharp(file);
    const metadata = await source.metadata();
    assert.equal(metadata.width * 3, metadata.height * 4, file);
    const { data, info } = await source.resize({ width: 2896 })
      .jpeg({ quality: 93, mozjpeg: true, chromaSubsampling: "4:4:4" }).toBuffer({ resolveWithObject: true });
    assert.deepEqual([info.width, info.height, info.format], [2896, 2172, "jpeg"]);
    return data;
  }));
  fs.mkdirSync(path.dirname(articlePath));
  for (const [index, master] of masters.entries()) {
    fs.writeFileSync(path.join(path.dirname(articlePath), specifications[index].filename), master, { flag: "wx" });
  }
  fs.writeFileSync(articlePath, html, { flag: "wx" });
  console.log("Exported " + masters.length + " masters and wrote " + slug + "/index.html");
}

function registerCard() {
  const html = read(archivePath);
  assert.ok(!html.includes('href="' + slug + '/"'));
  const marker = /(<div class="blog-list" data-blog-archive data-blog-page="1">\r?\n)/u;
  assert.ok(marker.test(html));
  const newline = html.includes("\r\n") ? "\r\n" : "\n";
  const card = read(cardPath).trim().replace(/\r?\n/gu, newline);
  fs.writeFileSync(archivePath, html.replace(marker, (match) => match + card + newline));
}

if (process.argv.includes("--verify")) {
  verify().catch((error) => { console.error(error.message.slice(0, 900)); process.exitCode = 1; });
} else if (process.argv[2] === "--export") {
  exportMastersAndPage(process.argv.slice(3)).catch((error) => { console.error(error.message); process.exitCode = 1; });
} else if (process.argv[2] === "--register-card") {
  registerCard();
} else {
  prepare();
}
