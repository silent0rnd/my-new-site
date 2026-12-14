const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root, "cases-data.js"), "utf8"), sandbox);

const cases = sandbox.window.siteCases;
assert.strictEqual(cases.length, 45, "Expected all 45 cases");
const casePageScript = fs.readFileSync(path.join(root, "case-page.js"), "utf8");
const styles = fs.readFileSync(path.join(root, "styles.css"), "utf8");
assert.match(casePageScript, /aside\.dataset\.authorCard = "interactive"/, "Case runtime author must use the interactive card");
assert.match(casePageScript, /article-author__page--contact/, "Case runtime author must include the contact screen");
assert.match(styles, /\.case-detail > \.article-author\s*\{[\s\S]*?margin-top:\s*0;/, "Case author must use the shared section spacing");
assert.match(styles, /\.related-cases\s*\{[\s\S]*?border-top:\s*0;/, "Related cases must not have a separator line");

function sectionIllustrations(section) {
  return [
    section.illustration,
    section.illustrationAfterParagraph,
    ...(Array.isArray(section.illustrationsAfterParagraph) ? section.illustrationsAfterParagraph : []),
    section.illustrationAfterListItem,
  ].filter(Boolean);
}

for (const caseItem of cases) {
  if (caseItem.slug === "max-podpischiki-onlayn-shkola-yandex-direct") {
    assert.strictEqual(caseItem.category, "max");
    assert.strictEqual(caseItem.categoryLabel, "MAX");
    assert.strictEqual(caseItem.h1Title, "Кейс по продвижению онлайн-школы по лозоплетению в MAX");
    assert.ok(caseItem.intro.includes("без лид-магнита, лендинга и приветственного поста"));
    assert.strictEqual(caseItem.shortResult, "3083 подписчика по 90,93₽");
    assert.strictEqual(caseItem.images.length, 4);
    assert.strictEqual(caseItem.sections.flatMap(section => section.paragraphs).filter(p => p.blogSlug).length, 2);
  }
  const prefix = caseItem.slug === "geoservices-promotion" ? "Кейсы по продвижению " : "Кейс по продвижению ";
  assert.ok(caseItem.h1Title.startsWith(prefix), caseItem.slug);
  assert.ok(caseItem.intro && !caseItem.intro.startsWith("Кейс") && !caseItem.intro.includes("Результат -"), caseItem.slug);

  const pagePath = path.join(root, "cases", caseItem.slug, "index.html");
  const html = fs.readFileSync(pagePath, "utf8");
  assert.ok(html.includes('<p class="case-hero__lead">' + caseItem.intro + '</p>'), caseItem.slug);
  const h1 = html.match(/<h1>([^<]+)<\/h1>/)?.[1];
  assert.strictEqual(h1, caseItem.h1Title, `${caseItem.slug}: generated H1 differs from h1Title`);
  assert.ok(html.includes(`<span aria-current="page">${caseItem.title}</span>`), `${caseItem.slug}: breadcrumb must keep card title`);
  assert.ok(html.includes('<aside class="article-author case-author" data-author-card="interactive"'), `${caseItem.slug}: interactive case author is missing`);
  assert.strictEqual((html.match(/data-author-card="interactive"/g) || []).length, 1, `${caseItem.slug}: case author must have one interactive card`);
  assert.ok(html.includes('class="article-author__label">Автор кейса</p>'), `${caseItem.slug}: case author label is missing`);
  assert.ok(html.includes('class="article-author__toggle article-author__fabric-tab"'), `${caseItem.slug}: case author contact toggle is missing`);
  assert.ok(/case-page\.js\?v=(?:20261125-interactive-case-author|20261214-max-category)"/.test(html), `${caseItem.slug}: case runtime asset version is stale`);
  assert.ok(html.includes("styles.css?v=20261125-case-author-exact"), `${caseItem.slug}: case styles asset version is stale`);
  assert.ok(!html.includes('<section class="case-cta">'), `${caseItem.slug}: CTA block must be absent`);
  assert.ok(html.includes('class="case-gallery__caption"'), `${caseItem.slug}: visible gallery caption is missing`);
  assert.ok(html.includes('class="case-lightbox__counter"'), `${caseItem.slug}: separate lightbox counter is missing`);

  for (const [sectionIndex, section] of (caseItem.sections || []).entries()) {
    for (const illustration of sectionIllustrations(section)) {
      const sourcePath = path.join(root, ...illustration.src.split("/"));
      assert.ok(fs.existsSync(sourcePath), `${caseItem.slug}: illustration source is missing in section ${sectionIndex + 1}: ${illustration.src}`);
      assert.ok(html.includes(`src="${illustration.src.startsWith("/") ? "" : "../../"}${illustration.src}"`), `${caseItem.slug}: generated page does not reference illustration source in section ${sectionIndex + 1}: ${illustration.src}`);

      for (const width of illustration.responsiveWidths || []) {
        const responsiveSrc = illustration.src.replace(/\.[^.]+$/, `-${width}.webp`);
        const responsivePath = path.join(root, ...responsiveSrc.split("/"));
        assert.ok(fs.existsSync(responsivePath), `${caseItem.slug}: responsive illustration is missing in section ${sectionIndex + 1}: ${responsiveSrc}`);
        assert.ok(html.includes(`${responsiveSrc.startsWith("/") ? "" : "../../"}${responsiveSrc} ${width}w`), `${caseItem.slug}: generated page does not reference responsive illustration in section ${sectionIndex + 1}: ${responsiveSrc}`);
      }
    }
  }

  if (caseItem.seoTitle) {
    assert.ok(html.includes(`<title>${caseItem.seoTitle}</title>`), `${caseItem.slug}: SEO title changed`);
  } else {
    assert.ok(html.match(/<title>[^<]*Открытие бизнеса в ОАЭ[^<]*<\/title>/), `${caseItem.slug}: fallback SEO title must use card title`);
  }

  if (caseItem.seoDescription) {
    assert.ok(html.includes(`content="${caseItem.seoDescription}"`), `${caseItem.slug}: SEO description changed`);
  }

  if (caseItem.datePublished) {
    assert.ok(html.includes(`datetime="${caseItem.datePublished}"`), `${caseItem.slug}: publication date is missing`);
  }
  if (caseItem.dateModified) {
    assert.ok(html.includes(`datetime="${caseItem.dateModified}"`), `${caseItem.slug}: modified date is missing`);
  }

  const schemaText = html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1];
  const schema = JSON.parse(schemaText);
  const article = schema["@graph"].find((item) => item["@type"] === "Article");
  const breadcrumbs = schema["@graph"].find((item) => item["@type"] === "BreadcrumbList");
  assert.strictEqual(article.name, caseItem.h1Title, `${caseItem.slug}: schema name must use H1`);
  assert.strictEqual(article.about, caseItem.h1Title, `${caseItem.slug}: schema about must use H1`);
  assert.strictEqual(article.author["@id"], "https://naklikay.ru/#maxim-miroshnikov", `${caseItem.slug}: author entity is not linked`);
  assert.strictEqual(breadcrumbs.itemListElement[2].name, caseItem.title, `${caseItem.slug}: schema breadcrumb must keep card title`);
}

const uae = fs.readFileSync(path.join(root, "cases", "business-setup-uae-yandex-direct", "index.html"), "utf8");
assert.ok(uae.includes("<dt>Обновлено</dt>"), "Show the known modification date");
assert.ok(!uae.includes("<dt>Опубликовано</dt>") && !uae.includes('"datePublished"'), "Do not invent a publication date");

console.log("case SEO enhancement checks passed");
