const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { parseHTML } = require("linkedom");
const JSZip = require("jszip");
const sharp = require("sharp");
const { escapeAttribute, escapeHtml, readArgument } = require("./blog-refresh-lib");
const { optimizeArticle } = require("./optimize-blog-images");
const { main: syncCard } = require("./sync-blog-card");
const { articleFields } = require("./article-schema");
const { typography, norm, fragment, renderMarkdown, bodySignature, html, forbidden } = require("./blog-package-markdown");

const root = path.resolve(__dirname, "..");
const site = "https://naklikay.ru";
const fields = ["article_type", "seo_title", "h1", "meta_description", "slug", "canonical", "primary_query", "secondary_queries"];
const fileNames = ["article.md", "publication.md", "image-specs.md"];
const cleanName = /^[a-z0-9][a-z0-9-]*\.(?:jpg|jpeg|png)$/i;
const read = (file) => fs.readFileSync(file, "utf8");

async function readPackage(input) {
  if (fs.statSync(input).isDirectory()) return Object.fromEntries(fileNames.map((file) => [file, read(path.join(input, file))]));
  const zip = await JSZip.loadAsync(fs.readFileSync(input));
  const files = {};
  for (const name of fileNames) {
    const matches = Object.values(zip.files).filter((entry) => !entry.dir && path.posix.basename(entry.name) === name);
    assert.equal(matches.length, 1, `В ZIP должен быть один ${name}`);
    assert.ok(!matches[0].unsafeOriginalName || matches[0].unsafeOriginalName === matches[0].name, `Небезопасный путь ZIP: ${name}`);
    files[name] = await matches[0].async("string");
  }
  return files;
}

function parsePackage(files) {
  const article = files["article.md"];
  const metadataBlocks = [...article.matchAll(/<SEO-META>\s*([\s\S]*?)\s*<\/SEO-META>/gi)];
  const bodies = [...article.matchAll(/<ARTICLE-BODY>\s*([\s\S]*?)\s*<\/ARTICLE-BODY>/gi)];
  assert.equal(metadataBlocks.length, 1, "Нужна одна секция SEO-META");
  assert.equal(bodies.length, 1, "Нужна одна секция ARTICLE-BODY");
  const seo = {};
  for (const [, key, value] of metadataBlocks[0][1].matchAll(/^([a-z0-9_]+):\s*(.+)$/gim)) {
    assert.ok(!Object.hasOwn(seo, key), `Повтор SEO-META.${key}`);
    seo[key] = value.trim();
  }
  const body = bodies[0][1];
  fields.forEach((key) => assert.ok(seo[key], `Отсутствует SEO-META.${key}`));
  assert.ok(["STANDARD", "FORECAST"].includes(seo.article_type), "Неизвестный article_type");
  assert.match(seo.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.equal(seo.canonical, `${site}/blog/${seo.slug}/`, "Canonical и slug не совпадают");
  const declaration = files["publication.md"].match(/^\s*(?:-\s+)?(?:Тип(?: операции)?|Задача|Действие|Режим|action|operation)\s*:\s*`?(create|update)\b/im);
  assert.ok(declaration, "В publication.md нужно однозначно указать create или update");
  assert.ok(files["publication.md"].includes(seo.canonical), "Canonical отсутствует в publication.md");
  for (const [, target] of files["publication.md"].matchAll(/^\s*(?:-\s+)?(?:url|canonical|Целевой URL(?: и canonical)?)\s*:\s*(?:\r?\n\s*)?`?(https?:\/\/[^\s`]+)/gim)) {
    assert.equal(target.replace(/[.,;]+$/, ""), seo.canonical, "Целевой URL в publication.md отличается от SEO-META");
  }
  for (const key of ["h1", "seo_title", "meta_description"]) {
    seo[key] = typography(seo[key]);
    assert.ok(!forbidden.test(seo[key]), `Запрещённые символы в ${key}`);
  }
  const specs = [];
  const chunks = [...files["image-specs.md"].matchAll(/^#{1,4}\s+IMAGE-SPEC-(\d+)\b([^\n]*)\n([\s\S]*?)(?=^#{1,4}\s+IMAGE-SPEC-\d+|(?![\s\S]))/gim)];
  for (const [, number, title, text] of chunks) {
    const value = (label) => text.match(new RegExp(`^\\s*(?:-\\s+)?(?:${label})\\s*:\\s*(.+)$`, "im"))?.[1].trim().replace(/^`|`$/g, "") || "";
    const action = (title.match(/\b(GENERATE|KEEP)\b/i)?.[1] || value("Статус|Action")).toUpperCase();
    assert.ok(["GENERATE", "KEEP"].includes(action), `IMAGE-SPEC-${number}: отсутствует статус GENERATE или KEEP`);
    const file = value("Файл|Имя файла|Имя JPG|Имя|Мастер-файл|Существующий файл|File");
    assert.ok(file && (action === "KEEP" || cleanName.test(file)), `IMAGE-SPEC-${number}: некорректное имя файла`);
    const spec = { number: Number(number), action, file, alt: typography(value("Alt")), caption: typography(value("Видимая подпись|Подпись")), position: value("Место вставки|Место|Точка вставки|Размещение") };
    if (spec.action === "GENERATE") {
      assert.ok(spec.alt && spec.caption && spec.position, `IMAGE-SPEC-${number}: требуются alt, подпись и место`);
      assert.ok(/промт|prompt/i.test(text), `IMAGE-SPEC-${number}: отсутствует промт`);
    }
    specs.push(spec);
  }
  assert.equal(new Set(specs.map((s) => s.number)).size, specs.length, "Повтор номера IMAGE-SPEC");
  assert.equal(new Set(specs.map((s) => s.file)).size, specs.length, "Повтор файла IMAGE-SPEC");
  const headingCount = (files["image-specs.md"].match(/^#{1,4}\s+IMAGE-SPEC-\d+/gim) || []).length;
  assert.equal(specs.length, headingCount, "Не все IMAGE-SPEC удалось прочитать");
  if (!specs.length) assert.match(files["image-specs.md"], /(?:новые (?:изображения|иллюстрации|картинки) не (?:нужны|требуются)|без (?:новых )?(?:иллюстраций|изображений)|no (?:new )?images|не (?:требуется|предусмотрено) (?:генерации|изображений|иллюстраций))/i, "Нет явного режима без новых изображений");
  return { seo, body, specs, action: declaration[1].toLowerCase() };
}

function documentOf(raw) { return parseHTML(raw).document; }
function siteFile(url, projectRoot = root) {
  const parsed = new URL(url, site);
  assert.equal(parsed.hostname, "naklikay.ru", `Внешний URL: ${url}`);
  const pathname = decodeURIComponent(parsed.pathname);
  const full = path.resolve(projectRoot, `.${pathname}`);
  assert.ok(full === projectRoot || !path.relative(projectRoot, full).startsWith(".."), `Недопустимый путь ${url}`);
  return fs.existsSync(full) && fs.statSync(full).isDirectory() ? path.join(full, "index.html") : full;
}

function figuresIn(raw) {
  return [...documentOf(raw).querySelectorAll("article.legal-document figure.article-figure")].map((figure) => ({
    element: figure, src: figure.querySelector("img").getAttribute("src"),
  }));
}

function anchorFor(content, position, number) {
  const key = position.before ? "before" : "after";
  assert.ok(Boolean(position.before) !== Boolean(position.after), `IMAGE-SPEC-${number}: укажите одну границу before или after`);
  const text = norm(typography(position[key]));
  assert.ok(text, `IMAGE-SPEC-${number}: пустая граница вставки`);
  const matches = [...content.children].filter((element) => !element.matches("figure,h1") && norm(element.textContent).startsWith(text));
  assert.equal(matches.length, 1, `IMAGE-SPEC-${number}: найдено ${matches.length} совпадений границы ${text.slice(0, 100)}`);
  return { element: matches[0], key };
}

function verifyLinks(content, canonical, projectRoot) {
  for (const a of content.querySelectorAll("a")) {
    const href = new URL(a.getAttribute("href"), canonical);
    if (href.pathname === new URL(canonical).pathname) continue;
    const file = siteFile(href, projectRoot);
    assert.ok(fs.existsSync(file), `Внутренняя ссылка отсутствует: ${href}`);
    if (href.hash && /\.html$/i.test(file)) assert.ok(documentOf(read(file)).getElementById(decodeURIComponent(href.hash.slice(1))), `Якорь отсутствует: ${href}`);
  }
}

function prepareBody(pkg, manifest, existingRaw, articlePath, projectRoot = root) {
  const content = renderMarkdown(pkg.body, pkg.seo.canonical);
  assert.equal(norm(content.querySelector("h1").textContent), norm(pkg.seo.h1), "H1 текста отличается от SEO-META");
  const originalFigures = existingRaw ? figuresIn(existingRaw) : [];
  const specs = [...pkg.specs];
  const placements = manifest.placements || [];
  assert.ok(Array.isArray(placements), "placements должен быть массивом");
  if (!specs.length && originalFigures.length) {
    for (const [index, original] of originalFigures.entries()) specs.push({ number: index + 1, action: "KEEP", file: original.src });
  }
  const placeholderImages = [...content.querySelectorAll("img")];
  const plans = [];
  const retained = new Set();
  for (const spec of specs) {
    const matches = placements.filter((item) => item.number === spec.number);
    const markers = placeholderImages.filter((image) => path.posix.basename(image.getAttribute("src")) === path.posix.basename(spec.file));
    assert.ok(matches.length <= 1 && markers.length <= 1, `IMAGE-SPEC-${spec.number}: повтор позиции`);
    const placement = matches[0] || {};
    assert.ok(markers.length || (placement.before || placement.after), `IMAGE-SPEC-${spec.number}: отсутствует точная граница вставки`);
    let markup, source;
    if (spec.action === "KEEP") {
      const candidates = originalFigures.filter((item) => item.src === spec.file || path.posix.basename(item.src) === path.posix.basename(spec.file));
      assert.equal(candidates.length, 1, `KEEP-${spec.number}: существующая фигура не определена однозначно`);
      const original = candidates[0];
      const figure = original.element.cloneNode(true);
      if (spec.alt) figure.querySelector("img").setAttribute("alt", spec.alt);
      if (spec.caption) figure.querySelector("figcaption").textContent = spec.caption;
      assert.ok(figure.querySelector("figcaption")?.textContent.trim(), `KEEP-${spec.number}: отсутствует подпись`);
      retained.add(original.src);
      markup = html(figure);
    } else {
      assert.match(spec.file, /\.jpg$/i, `IMAGE-SPEC-${spec.number}: мастер должен иметь расширение JPG`);
      assert.ok(placement.source, `IMAGE-SPEC-${spec.number}: нужен путь к принятому изображению`);
      source = path.resolve(placement.source);
      assert.ok(fs.existsSync(source) && fs.statSync(source).isFile(), `Исходник не найден: ${source}`);
      assert.ok(!fs.existsSync(path.join(path.dirname(articlePath), spec.file)), `Конфликт файла ${spec.file}. Для замены подготовьте новое согласованное имя.`);
      markup = `<figure class="article-figure"><img src="${escapeAttribute(spec.file)}" alt="${escapeAttribute(spec.alt)}" width="2896" height="2172" loading="lazy" decoding="async" /><figcaption>${escapeHtml(spec.caption)}</figcaption></figure>`;
    }
    const node = fragment(markup).firstElementChild;
    if (markers.length) {
      const placeholder = markers[0].parentElement;
      if (spec.alt) assert.equal(norm(typography(markers[0].getAttribute("alt"))), norm(spec.alt), `IMAGE-SPEC-${spec.number}: alt в ARTICLE-BODY и задании различается`);
      assert.ok(placeholder.parentElement === content && placeholder.tagName === "P" && placeholder.children.length === 1 && !norm(placeholder.textContent), `IMAGE-SPEC-${spec.number}: картинка должна быть отдельным блоком`);
      assert.ok(!placement.before && !placement.after, `IMAGE-SPEC-${spec.number}: две явные позиции вставки`);
      placeholder.replaceWith(node);
      placeholderImages.splice(placeholderImages.indexOf(markers[0]), 1);
    } else {
      const anchor = anchorFor(content, placement, spec.number);
      anchor.element[anchor.key](node);
    }
    plans.push({ ...spec, source, markup, src: node.querySelector("img").getAttribute("src") });
  }
  assert.ok(!placeholderImages.length, "В ARTICLE-BODY есть изображения без IMAGE-SPEC");
  assert.ok(placements.every((item) => specs.some((spec) => spec.number === item.number)), "В placements есть неизвестный номер");
  const lost = originalFigures.filter((item) => !retained.has(item.src));
  assert.ok(!lost.length || manifest.replaceExistingFigures === true, "Существующие фигуры не сопоставлены с KEEP. При явной замене укажите replaceExistingFigures в плане.");
  const lead = content.querySelector("h1").nextElementSibling;
  assert.equal(lead?.tagName, "P", "После H1 нужен вступительный абзац");
  lead.classList.add("article-lead");
  verifyLinks(content, pkg.seo.canonical, projectRoot);
  return { content, plans, expected: bodySignature(content.children) };
}

function metadata(raw, pkg, cover, date, published) {
  const { seo } = pkg;
  const document = documentOf(raw);
  const attr = (selector, name, value) => {
    const element = document.querySelector(selector);
    if (element) element.setAttribute(name, value);
    else {
      const match = selector.match(/^meta\[(name|property)="(.+)"\]$/);
      assert.ok(match, `Не найден обязательный элемент ${selector}`);
      const node = document.createElement("meta");
      node.setAttribute(match[1], match[2]);
      node.setAttribute(name, value);
      document.head.appendChild(node);
    }
  };
  document.title = seo.seo_title;
  attr('meta[name="description"]', "content", seo.meta_description);
  attr('link[rel="canonical"]', "href", seo.canonical);
  attr('meta[name="robots"]', "content", "index,follow,max-image-preview:large");
  const values = { "og:type": "article", "og:site_name": "Максим Мирошников", "og:url": seo.canonical, "og:title": seo.seo_title, "og:description": seo.meta_description, "og:image": cover.url, "og:image:width": String(cover.width), "og:image:height": String(cover.height), "og:image:alt": cover.alt, "article:published_time": published, "article:modified_time": date, "article:author": "Максим Мирошников" };
  for (const [property, value] of Object.entries(values)) attr(`meta[property="${property}"]`, "content", value);
  const twitter = { card: "summary_large_image", title: seo.seo_title, description: seo.meta_description, image: cover.url, "image:alt": cover.alt };
  for (const [name, value] of Object.entries(twitter)) attr(`meta[name="twitter:${name}"]`, "content", value);
  for (const node of document.querySelectorAll('meta[property="og:image:type"]')) node.remove();
  attr('meta[property="og:image:type"]', "content", cover.url.endsWith(".webp") ? "image/webp" : "image/jpeg");
  const items = [];
  for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
    const data = JSON.parse(script.textContent);
    const records = data["@graph"] || [data];
    for (const item of records) {
      items.push(item["@type"]);
      if (["BlogPosting", "Article"].includes(item["@type"])) {
        Object.assign(item, { headline: seo.h1, description: seo.meta_description, url: seo.canonical, datePublished: published, dateModified: date, image: cover.url });
        Object.assign(item, articleFields(seo.canonical));
      }
      if (item["@type"] === "BreadcrumbList") Object.assign(item.itemListElement.at(-1), { name: seo.h1, item: seo.canonical });
    }
    script.textContent = JSON.stringify(data).replace(/</g, "\\u003c");
  }
  assert.ok(items.some((item) => ["Article", "BlogPosting"].includes(item)) && items.includes("BreadcrumbList"), "В оболочке нет штатной микроразметки");
  const head = document.head.outerHTML.replaceAll("\u00a0", "&nbsp;");
  return raw.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, () => head);
}

function fill(template, values) {
  return template.replace(/\{\{([A-Z0-9_]+)\}\}/g, (_, key) => {
    assert.ok(Object.hasOwn(values, key), `Неизвестный шаблон ${key}`);
    return values[key];
  });
}

function existingDate(raw) {
  const d = documentOf(raw);
  const schemas = [...d.querySelectorAll('script[type="application/ld+json"]')].flatMap((script) => {
    const data = JSON.parse(script.textContent);
    return data["@graph"] || [data];
  });
  const schemaDate = schemas.find((item) => ["Article", "BlogPosting"].includes(item["@type"]))?.datePublished;
  const dates = [schemaDate, d.querySelector('meta[property="article:published_time"]')?.getAttribute("content"), d.querySelector(".article-meta time")?.getAttribute("datetime")].filter(Boolean);
  assert.equal(new Set(dates).size, 1, "Дата публикации в существующей статье неоднозначна");
  const date = dates[0];
  assert.match(date || "", /^\d{4}-\d{2}-\d{2}$/);
  return date;
}

function dateRu(date) { return new Date(`${date}T12:00:00`).toLocaleDateString("ru-RU", { year: "numeric", month: "long", day: "numeric" }).replace(/ г\.$/, ""); }

function compose(pkg, prepared, existingRaw, cover, date, projectRoot = root) {
  const { seo } = pkg;
  const elements = [...prepared.content.children];
  const lead = elements[1];
  const published = existingRaw ? existingDate(existingRaw) : date;
  let raw;
  const values = { SEO_TITLE: escapeAttribute(seo.seo_title), DESCRIPTION: escapeAttribute(seo.meta_description), SLUG: seo.slug, H1: escapeAttribute(seo.h1), DATE_ISO: published, DATE_RU: dateRu(published), LEAD: lead.innerHTML, ARTICLE_BODY: elements.slice(2).map(html).join("\n"), OG_IMAGE: escapeAttribute(cover.url.replace(`${site}/blog/`, "")), IMAGE_WIDTH: cover.width, IMAGE_HEIGHT: cover.height, ASSET_VERSION: "20261218-author-max" };
  if (existingRaw) {
    const d = documentOf(existingRaw);
    const article = d.querySelector("article.legal-document");
    const h1 = article?.querySelector("h1"), author = article?.querySelector("aside.article-author");
    assert.ok(h1?.parentElement === article && author?.parentElement === article, "Необычная оболочка обновляемой статьи: нужна адресная вёрстка без потери структуры");
    const h1Match = existingRaw.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/i);
    const authorMatch = existingRaw.match(/<aside class="article-author"/i);
    assert.ok(h1Match && authorMatch && h1Match.index < authorMatch.index, "Не найдены границы содержимого статьи");
    const visibleDate = `<p class="article-meta"><time datetime="${published}">${dateRu(published)}</time><span>·</span><span>Максим Мирошников</span></p>`;
    const prefix = existingRaw.slice(0, h1Match.index).replace(/<p class="article-meta"[^>]*>[\s\S]*?<\/p>/i, "");
    raw = `${prefix}<h1>${values.H1}</h1>\n${visibleDate}\n${elements.slice(1).map(html).join("\n")}\n${existingRaw.slice(authorMatch.index)}`;
    raw = raw.replace(/(<nav class="article-breadcrumbs"[\s\S]*?)(<span[^>]*>)([^<]*)(<\/span>\s*<\/nav>)/i, (_, start, open, old, end) => start + open + values.H1 + end);
  } else {
    // JSON placeholders need JSON escaping, while HTML placeholders need HTML escaping.
    const template = read(path.join(projectRoot, ".agents/skills/blog/templates/new-article.html"));
    const jsonValues = { ...values, SEO_TITLE: seo.seo_title, DESCRIPTION: seo.meta_description, H1: seo.h1, OG_IMAGE: cover.url.replace(`${site}/blog/`, "") };
    raw = template.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (_, json) => {
      const data = fill(json, Object.fromEntries(Object.entries(jsonValues).map(([key, value]) => [key, JSON.stringify(String(value)).slice(1, -1).replace(/</g, "\\u003c")])));
      return `<script type="application/ld+json">${data}</script>`;
    });
    raw = fill(raw, values);
    raw = raw.replace(/<link rel="icon"[^>]*>/i, '<link rel="icon" href="/favicon.ico" sizes="any" />\n  <link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32" />');
  }
  return { raw: metadata(raw, pkg, cover, date, published), published };
}

function contentOf(raw) {
  const d = documentOf(raw);
  const article = d.querySelector("article.legal-document");
  const list = [...article.children];
  const start = list.findIndex((e) => e.tagName === "H1");
  const end = list.findIndex((e) => e.matches("aside.article-author"));
  assert.ok(start >= 0 && end > start, "Не найдены границы статьи");
  return bodySignature(list.slice(start, end));
}

function verifyContent(raw, pkg, prepared, cover, date, published) {
  const actual = contentOf(raw);
  assert.equal(actual.length, prepared.expected.length, "Число блоков отличается от пакета");
  const mismatch = actual.findIndex((value, index) => JSON.stringify(value) !== JSON.stringify(prepared.expected[index]));
  if (mismatch >= 0) throw new Error(`Текст, структура, ссылки или позиции иллюстраций отличаются от пакета: блок ${mismatch + 1}; ожидалось ${JSON.stringify(prepared.expected[mismatch]).slice(0, 180)}; получено ${JSON.stringify(actual[mismatch]).slice(0, 180)}`);
  const d = documentOf(raw);
  assert.equal(d.title, pkg.seo.seo_title);
  assert.equal(d.querySelectorAll("title").length, 1);
  assert.equal(d.querySelectorAll("h1").length, 1);
  const exact = (selector, attribute, value) => {
    const elements = d.querySelectorAll(selector);
    assert.equal(elements.length, 1, `Нужен один ${selector}`);
    assert.equal(elements[0].getAttribute(attribute), value, `Расхождение ${selector}`);
  };
  exact('meta[name="description"]', "content", pkg.seo.meta_description);
  exact('link[rel="canonical"]', "href", pkg.seo.canonical);
  exact('meta[property="og:title"]', "content", pkg.seo.seo_title);
  exact('meta[property="og:description"]', "content", pkg.seo.meta_description);
  exact('meta[property="og:image"]', "content", cover.url);
  exact('meta[property="og:image:alt"]', "content", cover.alt);
  exact('meta[name="twitter:image"]', "content", cover.url);
  exact('meta[property="article:published_time"]', "content", published);
  exact('meta[property="article:modified_time"]', "content", date);
  const schemas = [...d.querySelectorAll('script[type="application/ld+json"]')].flatMap((script) => {
    const data = JSON.parse(script.textContent);
    return data["@graph"] || [data];
  });
  const posts = schemas.filter((item) => ["Article", "BlogPosting"].includes(item["@type"]));
  assert.equal(posts.length, 1, "Нужна одна схема статьи");
  assert.deepEqual([posts[0].headline, posts[0].description, posts[0].url, posts[0].datePublished, posts[0].dateModified, posts[0].image], [pkg.seo.h1, pkg.seo.meta_description, pkg.seo.canonical, published, date, cover.url], "Расхождение JSON-LD статьи");
  assert.equal(schemas.filter((item) => item["@type"] === "BreadcrumbList").length, 1, "Нужна одна схема хлебных крошек");
  assert.ok(!/\{\{[A-Z0-9_]+\}\}|<SEO-META>|<ARTICLE-BODY>|\ufffd/.test(raw), "Обнаружены служебные маркеры");
  assert.ok(!forbidden.test(d.querySelector("article.legal-document").textContent), "Запрещённые символы в статье");
}

function checkSite(pkg, projectRoot = root) {
  const target = path.join(projectRoot, "blog", pkg.seo.slug, "index.html");
  const exists = fs.existsSync(target);
  assert.equal(exists, pkg.action === "update", `Путь ${pkg.seo.slug}: конфликт ${pkg.action}`);
  const sitemap = read(path.join(projectRoot, "sitemap.xml"));
  const urls = [...sitemap.matchAll(/<loc>(https:\/\/naklikay\.ru\/blog\/[a-z\d-]+\/)\s*<\/loc>/g)].map((item) => item[1]);
  assert.equal(urls.includes(pkg.seo.canonical), pkg.action === "update", "Конфликт URL в sitemap");
  for (const url of urls) {
    if (url === pkg.seo.canonical) continue;
    const file = siteFile(url, projectRoot);
    if (!fs.existsSync(file)) continue;
    const raw = read(file);
    const title = raw.match(/<title>([\s\S]*?)<\/title>/i)?.[1];
    const h1 = raw.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1];
    const description = raw.match(/<meta name="description" content="([^"]*)"/i)?.[1];
    for (const [value, field] of [[title, "seo_title"], [h1, "h1"], [description, "meta_description"]]) {
      if (value) assert.notEqual(norm(typography(fragment(value).textContent)), norm(pkg.seo[field]), `Дубликат ${field}: ${url}`);
    }
  }
  const existing = exists ? read(target) : "";
  if (existing) {
    const d = documentOf(existing);
    assert.equal(d.querySelector('link[rel="canonical"]').getAttribute("href"), pkg.seo.canonical, "Canonical существующей страницы отличается");
    assert.ok(!/noindex/i.test(d.querySelector('meta[name="robots"]')?.getAttribute("content") || ""), "В существующей статье установлен noindex. Автоматически менять его запрещено.");
  }
  return { target, existing };
}

async function coverFor(pkg, prepared, existing, manifest, projectRoot = root) {
  const first = manifest.cover ? prepared.plans.find((p) => p.file === manifest.cover) : existing ? undefined : prepared.plans.find((p) => p.action === "GENERATE");
  if (manifest.cover) assert.ok(first, "Обложка не найдена в IMAGE-SPEC");
  if (first?.action === "GENERATE") return { url: `${pkg.seo.canonical}${first.file.replace(/\.jpg$/i, "-1080.webp")}`, width: 1080, height: 810, alt: first.alt };
  if (first?.action === "KEEP") {
    const figure = fragment(first.markup).firstElementChild;
    const rendition = figure.querySelector("source")?.getAttribute("srcset")?.split(",").map((part) => part.trim().split(/\s+/)).find((p) => p[1] === "1080w")?.[0];
    assert.ok(rendition, "Для выбранной обложки KEEP нет WebP 1080");
    return { url: new URL(rendition, pkg.seo.canonical).href, width: 1080, height: 810, alt: figure.querySelector("img").getAttribute("alt") };
  }
  if (existing) {
    const d = documentOf(existing);
    return { url: d.querySelector('meta[property="og:image"]').getAttribute("content"), width: Number(d.querySelector('meta[property="og:image:width"]')?.getAttribute("content") || 1200), height: Number(d.querySelector('meta[property="og:image:height"]')?.getAttribute("content") || 630), alt: d.querySelector('meta[property="og:image:alt"]')?.getAttribute("content") || pkg.seo.h1 };
  }
  const url = site + "/assets/og-cover.jpg";
  const { width, height } = await sharp(siteFile(url, projectRoot)).metadata();
  return { url, width, height, alt: pkg.seo.h1 };
}

function runScript(script, ...args) {
  // The existing generator and target test are synchronous CLI modules.
  // Run them in the same process so Windows sandbox child-process restrictions
  // cannot leave an article half built after a successful export.
  const filename = path.join(root, script);
  const originalArgv = process.argv;
  const originalLog = console.log;
  const output = [];
  try {
    process.argv = [process.execPath, filename, ...args];
    console.log = (...values) => output.push(values.join(" "));
    delete require.cache[require.resolve(filename)];
    require(filename);
    return output.join("\n");
  } finally {
    process.argv = originalArgv;
    console.log = originalLog;
  }
}

function addCard(pkg, cover, published) {
  const file = path.join(root, "blog/index.html");
  const raw = read(file);
  const image = cover.url.replace(`${site}/blog/`, "").replace(site, "");
  const values = { SLUG: pkg.seo.slug, CARD_WEBP: image, CARD_IMAGE: image, CARD_ALT: escapeAttribute(cover.alt), IMAGE_WIDTH: cover.width, IMAGE_HEIGHT: cover.height, DATE_ISO: published, DATE_RU: dateRu(published), H1: escapeHtml(pkg.seo.h1), DESCRIPTION: escapeHtml(pkg.seo.meta_description) };
  let card = fill(read(path.join(root, ".agents/skills/blog/templates/new-article-card.html")), values);
  card = card.replace(/<picture>[\s\S]*?<\/picture>/i, `<img src="${escapeAttribute(image)}" alt="${values.CARD_ALT}" width="${cover.width}" height="${cover.height}" loading="lazy" decoding="async" />`).replace(/\s*<span aria-hidden="true">[^<]*<\/span>/i, "");
  const marker = /<div class="blog-list" data-blog-archive[^>]*>/;
  assert.ok(marker.test(raw), "В архиве отсутствует список карточек");
  fs.writeFileSync(file, raw.replace(marker, (match) => `${match}\n${card}`), "utf8");
}

async function verifyFiles(raw, pkg, cover) {
  const d = documentOf(raw);
  let variants = 0;
  for (const figure of d.querySelectorAll("figure.article-figure")) {
    const source = figure.querySelector("source")?.getAttribute("srcset") || "";
    const paths = source.split(",").map((part) => part.trim().split(/\s+/));
    assert.deepEqual(paths.map((part) => part[1]), ["640w", "1080w", "1720w"], "Неполный srcset");
    for (const [file] of [[figure.querySelector("img").getAttribute("src")], ...paths]) assert.ok(fs.existsSync(siteFile(new URL(file, pkg.seo.canonical))), `Отсутствует файл ${file}`);
    variants += paths.length;
  }
  assert.ok(fs.existsSync(siteFile(cover.url)), "Отсутствует обложка");
  for (const a of d.querySelectorAll("article.legal-document a[href]")) {
    const url = new URL(a.getAttribute("href"), pkg.seo.canonical);
    if (url.hostname !== "naklikay.ru" || !url.hash || url.pathname !== new URL(pkg.seo.canonical).pathname) continue;
    assert.ok(d.getElementById(decodeURIComponent(url.hash.slice(1))), `Не найден якорь ${url.hash}`);
  }
  return variants;
}

async function exportGenerated(stage, generated) {
  // On Windows libvips' file cache can lock staged files during the subsequent rename.
  sharp.cache(false);
  const stagePage = path.join(stage, "index.html");
  for (const plan of generated) {
    const image = sharp(plan.source);
    const dimensions = await image.metadata();
    assert.equal(dimensions.width * 3, dimensions.height * 4, `IMAGE-SPEC-${plan.number}: принятый исходник не 4:3`);
    await image.resize(2896, 2172, { fit: "inside" }).jpeg({ quality: 93, mozjpeg: true }).toFile(path.join(stage, plan.file));
  }
  if (generated.length) await optimizeArticle(stagePage, { blogRoot: stage, imageInputs: generated.map((plan) => plan.file) });
  for (const plan of generated) {
    const stem = plan.file.replace(/\.jpg$/i, "");
    for (const [name, width, format] of [[plan.file, 2896, "jpeg"], ...[640, 1080, 1720].map((w) => [`${stem}-${w}.webp`, w, "webp"])]) {
      const info = await sharp(path.join(stage, name)).metadata();
      assert.deepEqual([info.width, info.height, info.format], [width, width * 3 / 4, format], `Не соответствует экспорт ${name}`);
    }
  }
}

async function main(argv = process.argv.slice(2)) {
  const input = readArgument(argv, "--package");
  assert.ok(input, "Укажите --package <папка или ZIP>");
  const pkg = parsePackage(await readPackage(path.resolve(input)));
  const manifestPath = readArgument(argv, "--placements");
  const manifest = manifestPath ? JSON.parse(read(path.resolve(manifestPath))) : {};
  const { target, existing } = checkSite(pkg);
  if (argv.includes("--inspect")) {
    const content = renderMarkdown(pkg.body, pkg.seo.canonical);
    assert.equal(norm(content.querySelector("h1").textContent), norm(pkg.seo.h1), "H1 текста отличается от SEO-META");
    verifyLinks(content, pkg.seo.canonical, root);
    return { action: pkg.action, slug: pkg.seo.slug, canonical: pkg.seo.canonical, h1: pkg.seo.h1, headings: content.querySelectorAll("h2,h3").length, tables: content.querySelectorAll("table").length, links: content.querySelectorAll("a").length, images: pkg.specs };
  }
  const prepared = prepareBody(pkg, manifest, existing, target);
  const date = new Date().toLocaleDateString("sv-SE");
  const cover = await coverFor(pkg, prepared, existing, manifest);
  const { raw, published } = compose(pkg, prepared, existing, cover, date);
  verifyContent(raw, pkg, prepared, cover, date, published);
  const generated = prepared.plans.filter((plan) => plan.action === "GENERATE");
  for (const plan of prepared.plans.filter((item) => item.action === "KEEP")) {
    const figure = fragment(plan.markup).firstElementChild;
    const variants = figure.querySelector("source")?.getAttribute("srcset")?.split(",").map((part) => part.trim().split(/\s+/)) || [];
    assert.deepEqual(variants.map((part) => part[1]), ["640w", "1080w", "1720w"], `KEEP-${plan.number}: неполный srcset`);
    for (const [file] of [[plan.src], ...variants]) assert.ok(fs.existsSync(siteFile(new URL(file, pkg.seo.canonical))), `KEEP-${plan.number}: отсутствует ${file}`);
  }
  if (!generated.some((plan) => cover.url === pkg.seo.canonical + plan.file.replace(/\.jpg$/i, "-1080.webp"))) assert.ok(fs.existsSync(siteFile(cover.url)), "Отсутствует существующая обложка");
  const summary = { action: pkg.action, slug: pkg.seo.slug, blocks: prepared.expected.length, headings: prepared.content.querySelectorAll("h2,h3").length, tables: prepared.content.querySelectorAll("table").length, links: prepared.content.querySelectorAll("a").length, figures: prepared.plans.length, generate: generated.length };
  if (!argv.includes("--write")) return { ...summary, mode: "check", status: "ok" };
  const stage = fs.mkdtempSync(path.join(root, "tmp", "blog-package-"));
  const stagePage = path.join(stage, "index.html");
  fs.writeFileSync(stagePage, raw, "utf8");
  await exportGenerated(stage, generated);
  const ready = read(stagePage);
  verifyContent(ready, pkg, prepared, cover, date, published);
  const targetDir = path.dirname(target);
  fs.mkdirSync(targetDir, { recursive: true });
  for (const file of fs.readdirSync(stage).filter((file) => file !== "index.html")) assert.ok(!fs.existsSync(path.join(targetDir, file)), `Конфликт файла ${file}`);
  // The target stays untouched until all required artwork has been exported.
  for (const file of fs.readdirSync(stage).filter((file) => file !== "index.html")) fs.renameSync(path.join(stage, file), path.join(targetDir, file));
  fs.renameSync(stagePage, target);
  if (pkg.action === "create") addCard(pkg, cover, published);
  const cardCheck = syncCard(["--article", pkg.seo.slug]);
  if (cardCheck.changed) syncCard(["--article", pkg.seo.slug, "--write"]);
  const build = runScript("scripts/generate-blog-archive.js", "--article", pkg.seo.slug);
  const test = JSON.parse(runScript("tests/blog-article-target.test.js", "--article", pkg.seo.slug));
  const final = read(target);
  verifyContent(final, pkg, prepared, cover, date, published);
  const variants = await verifyFiles(final, pkg, cover);
  return { ...summary, mode: "write", status: "ok", variants, build, test, sitemap: pkg.seo.canonical, preview: `/blog/${pkg.seo.slug}/` };
}

if (require.main === module) main().then((result) => console.log(JSON.stringify(result))).catch((error) => { console.error(error.message); process.exitCode = 1; });
module.exports = { readPackage, parsePackage, prepareBody, coverFor, compose, verifyContent, checkSite, exportGenerated, main };
