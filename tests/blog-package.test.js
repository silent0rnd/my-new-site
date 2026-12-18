const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const sharp = require("sharp");
const { parsePackage, prepareBody, coverFor, compose, verifyContent, exportGenerated } = require("../scripts/prepare-blog-package");
const { renderMarkdown } = require("../scripts/blog-package-markdown");

const root = path.resolve(__dirname, "..");
const canonical = "https://naklikay.ru/blog/package-test/";
const target = path.join(root, "tmp", "package-test-unused", "index.html");
const body = `# Проверка "пакета"

Первый абзац с [внутренней ссылкой](${"https://naklikay.ru/"}) и [внешней ссылкой](https://example.org/). Расход 5 000 ₽.

## Раздел

- Первый пункт
  - Вложенный пункт с **выделением**
- Второй пункт

| Условие | Значение |
|---|---:|
| 1-3 месяца | 120 000 ₽ |

Формула: 120 000 / 3 = 40 000. Сохранить результат.
`;

function files(specs = "Новые иллюстрации не нужны.", action = "create", text = body) {
  return {
    "article.md": `<SEO-META>\narticle_type: FORECAST\nseo_title: Текст "пакета"\nh1: Проверка "пакета"\nmeta_description: Описание "пакета"\nslug: package-test\ncanonical: ${canonical}\nprimary_query: проверка\nsecondary_queries: тест\n</SEO-META>\n<ARTICLE-BODY>\n${text}\n</ARTICLE-BODY>`,
    "publication.md": `- Задача: ${action}\nЦелевой URL: ${canonical}`,
    "image-specs.md": specs,
  };
}

test("prepares nested Markdown, quoted metadata, links, numbers and a no-image article", async () => {
  const pkg = parsePackage(files());
  const prepared = prepareBody(pkg, {}, "", target);
  assert.equal(prepared.content.querySelectorAll("ul ul").length, 1);
  assert.equal(prepared.content.querySelectorAll("table.article-table td[data-label]").length, 2);
  assert.equal(prepared.content.querySelectorAll("a").length, 1);
  assert.match(prepared.content.textContent, /5000\s*₽/);
  assert.match(prepared.content.textContent, /120\u00a0000/);
  const cover = await coverFor(pkg, prepared, "", {});
  const page = compose(pkg, prepared, "", cover, "2026-12-18");
  verifyContent(page.raw, pkg, prepared, cover, "2026-12-18", "2026-12-18");
  assert.throws(() => verifyContent(page.raw.replace("Вложенный пункт", "Пункт"), pkg, prepared, cover, "2026-12-18", "2026-12-18"), /отличаются/);
});

test("does not silently lose table cells, duplicate metadata or unsupported HTML", () => {
  assert.throws(() => renderMarkdown(body.replace("| 1-3 месяца | 120 000 ₽ |", "| 1-3 месяца | 120 000 ₽ | лишняя |"), canonical), /ячеек/);
  const duplicate = files();
  duplicate["article.md"] = duplicate["article.md"].replace("slug: package-test", "slug: package-test\nslug: other");
  assert.throws(() => parsePackage(duplicate), /Повтор SEO-META/);
  assert.throws(() => renderMarkdown(body + '<iframe src="x"></iframe>', canonical), /HTML/);
});

test("validates exact positions and keeps figure metadata during update", async () => {
  const specs = `## IMAGE-SPEC-1\n- Статус: GENERATE\n- Имя JPG: 01-test.jpg\n- Место вставки: перед формулой\n- Alt: Иллюстрация расчёта\n- Видимая подпись: Пример расчёта\n- Полный промт: тестовая сцена`;
  const pkg = parsePackage(files(specs));
  const source = path.join(root, "assets", "og-cover.jpg");
  const plan = { placements: [{ number: 1, before: "Формула:", source }] };
  const prepared = prepareBody(pkg, plan, "", target);
  assert.equal(prepared.content.querySelector("figure").nextElementSibling.textContent.startsWith("Формула:"), true);
  assert.throws(() => prepareBody(pkg, { placements: [{ number: 1, before: "Нет совпадения", source }] }, "", target), /0 совпадений/);
  const cover = await coverFor(pkg, prepared, "", plan);
  const page = compose(pkg, prepared, "", cover, "2026-12-18");
  verifyContent(page.raw, pkg, prepared, cover, "2026-12-18", "2026-12-18");
  const update = parsePackage(files("## IMAGE-SPEC-1 | KEEP\nФайл: 01-test.jpg", "update"));
  const retained = prepareBody(update, { placements: [{ number: 1, before: "Формула:" }] }, page.raw, target);
  const updateCover = await coverFor(update, retained, page.raw, {});
  const refreshed = compose(update, retained, page.raw, updateCover, "2026-12-19");
  verifyContent(refreshed.raw, update, retained, updateCover, "2026-12-19", "2026-12-18");
  assert.equal(retained.content.querySelector("figure img").getAttribute("alt"), "Иллюстрация расчёта");
});

test("exports the master and all responsive variants in staging before site writes", async () => {
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), "blog-package-test-"));
  const source = path.join(stage, "fixture.png");
  const page = path.join(stage, "index.html");
  try {
    await sharp({ create: { width: 400, height: 300, channels: 3, background: "#c0c0c0" } }).png().toFile(source);
    fs.writeFileSync(page, '<figure class="article-figure"><img src="01-test.jpg" alt="Test" /><figcaption>Test</figcaption></figure>');
    await exportGenerated(stage, [{ number: 1, source, file: "01-test.jpg" }]);
    const markup = fs.readFileSync(page, "utf8");
    assert.match(markup, /01-test-640\.webp 640w, 01-test-1080\.webp 1080w, 01-test-1720\.webp 1720w/);
    assert.match(markup, /<img[^>]+src="01-test\.jpg"/);
    assert.ok(fs.existsSync(path.join(stage, "01-test.jpg")));
    assert.ok(fs.existsSync(source));
  } finally {
    for (const name of ["fixture.png", "index.html", "01-test.jpg", "01-test-640.webp", "01-test-1080.webp", "01-test-1720.webp"]) {
      const file = path.join(stage, name);
      if (fs.existsSync(file)) fs.unlinkSync(file);
    }
    fs.rmdirSync(stage);
  }
});

test("runs the actual archive builder, target test and sitemap in an isolated synthetic blog", async () => {
  const tmp = fs.realpathSync(path.join(root, "tmp"));
  const fixture = fs.mkdtempSync(path.join(tmp, "blog-package-integration-"));
  const put = (relative, text) => {
    const file = path.join(fixture, relative);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text, "utf8");
  };
  const copy = (relative) => put(relative, fs.readFileSync(path.join(root, relative), "utf8"));
  try {
    for (const relative of ["scripts/prepare-blog-package.js", "scripts/blog-package-markdown.js", "scripts/blog-refresh-lib.js", "scripts/optimize-blog-images.js", "scripts/sync-blog-card.js", "scripts/generate-blog-archive.js", "scripts/blog-figure-captions.js", "scripts/partner-promo.js", "tests/blog-article-target.test.js", ".agents/skills/blog/templates/new-article.html", ".agents/skills/blog/templates/new-article-card.html"]) copy(relative);
    put("index.html", "<!doctype html><html><body>Fixture</body></html>");
    fs.mkdirSync(path.join(fixture, "tmp"));
    fs.mkdirSync(path.join(fixture, "assets"));
    const source = path.join(fixture, "assets", "og-cover.jpg");
    await sharp({ create: { width: 400, height: 300, channels: 3, background: "#d0d0d0" } }).jpeg().toFile(source);
    const cards = [];
    const urls = [];
    for (const number of [1, 2, 3]) {
      const slug = `fixture-${number}`;
      const url = `https://naklikay.ru/blog/${slug}/`;
      const article = `<html><head><title>Статья ${number}</title><meta name="description" content="Описание ${number}"><meta property="article:modified_time" content="2026-01-01"></head><body><main><article class="legal-document"><h1>Статья ${number}</h1><p>Тестовая статья.</p><h2>Раздел ${number}</h2><p>Текст.</p><aside class="article-author"><p class="article-author__name">Максим Мирошников</p></aside></article></main></body></html>`;
      put(`blog/${slug}/index.html`, article);
      cards.push(`<div class="case-card-reveal"><article class="blog-card"><a class="blog-card__media" href="${slug}/"><img src="/assets/og-cover.jpg" alt="Статья ${number}" width="400" height="300" /></a><div class="blog-card__body"><p class="blog-card__meta"><time datetime="2026-01-01">1 января 2026</time></p><h2 class="blog-card__title"><a href="${slug}/">Статья ${number}</a></h2><p class="blog-card__text">Описание ${number}</p><a class="blog-card__link" href="${slug}/">Читать статью</a></div></article></div>`);
      urls.push(`<url><loc>${url}</loc><lastmod>2026-01-01</lastmod></url>`);
    }
    put("blog/index.html", `<html><body><div class="blog-list" data-blog-archive>${cards.join("\n")}</div></body></html>`);
    put("sitemap.xml", `<urlset>${urls.join("\n")}</urlset>`);
    const specs = "## IMAGE-SPEC-1 | GENERATE\nФайл: 01-test.jpg\nМесто: перед формулой\nAlt: Тестовая фигура\nВидимая подпись: Пример\nПромт: тест";
    for (const [file, text] of Object.entries(files(specs))) put(`package/${file}`, text);
    put("plan.json", JSON.stringify({ placements: [{ number: 1, before: "Формула:", source }] }));
    const api = require(path.join(fixture, "scripts", "prepare-blog-package.js"));
    const args = ["--package", path.join(fixture, "package"), "--placements", path.join(fixture, "plan.json")];
    const report = await api.main([...args, "--write"]);
    assert.equal(report.test.status, "ok");
    assert.equal(report.variants, 3);
    assert.ok(fs.readFileSync(path.join(fixture, "sitemap.xml"), "utf8").includes(canonical));
    assert.ok(fs.existsSync(path.join(fixture, "blog", "package-test", "index.html")));
    const master = path.join(fixture, "blog", "package-test", "01-test.jpg");
    const original = fs.readFileSync(master);
    const updatedBody = body.replace("## Раздел", "Новый абзац после вступления.\n\n## Раздел");
    const updateFiles = files("## IMAGE-SPEC-1 | KEEP\nФайл: 01-test.jpg", "update", updatedBody);
    for (const [file, text] of Object.entries(updateFiles)) put(`package/${file}`, text);
    put("plan.json", JSON.stringify({ placements: [{ number: 1, before: "Формула:" }] }));
    const updated = await api.main([...args, "--write"]);
    assert.equal(updated.test.status, "ok");
    assert.equal(updated.generate, 0);
    assert.deepEqual(fs.readFileSync(master), original);
    assert.equal(fs.readFileSync(path.join(fixture, "sitemap.xml"), "utf8").split(canonical).length, 2);
  } finally {
    // Only the newly created test fixture is removed.
    assert.ok(fs.realpathSync(fixture).startsWith(tmp + path.sep + "blog-package-integration-"));
    fs.rmSync(fixture, { recursive: true, force: true });
  }
});
