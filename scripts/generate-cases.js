/*
 * Статический генератор страниц кейсов.
 * Полная страница и рекомендации формируются из cases-data.js при сборке.
 * Запуск: `npm run build:cases` (или `-- --only <slug>` для одного кейса).
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { createHash } = require("node:crypto");
const { renderPartnerPromo } = require("./partner-promo");
const { articleFields } = require("./article-schema");
const { syncCaseSitemap } = require("./case-sitemap");

const root = path.resolve(__dirname, "..");
const casesDir = path.join(root, "cases");
const siteUrl = "https://naklikay.ru";
const author = "Максим Мирошников";

function assetVersion(file) {
  return createHash("sha256").update(fs.readFileSync(path.join(root, file))).digest("hex").slice(0, 12);
}

const caseStyleVersion = assetVersion("styles.css");
const caseScriptVersion = assetVersion("case-page.js");
const commonScriptVersion = assetVersion("script.js");

const ORB_PATHS = {
  upper: "M107 12C156 14 196 52 198 101C199 151 163 194 112 198C61 201 17 166 12 114C7 62 47 15 95 13",
  middle: "M105 11C158 9 198 46 200 98C203 149 167 190 117 200C65 211 19 177 10 124C2 72 40 25 91 13",
  lower: "M100 14C149 8 190 40 199 89C207 140 171 185 122 198C72 210 24 178 13 130C0 79 35 27 83 16",
};

const NAV_ARROWS = {
  prev: "M29.4 15.7C26.7 18.3 23.5 21.1 20.4 24.3C23.1 27.1 26 30 28.8 32.6",
  next: "M18.6 15.7C21.3 18.3 24.5 21.1 27.6 24.3C24.9 27.1 22 30 19.2 32.6",
};

// Яндекс давно пишет бренд без точки, поисковый запрос тоже чаще без неё.
const SEO_CHANNEL = {
  "Яндекс.Директ": "Яндекс Директ",
  "Telegram Ads": "Telegram Ads",
  "Геосервисы": "Яндекс Карты",
};

function loadSite() {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(root, "cases-data.js"), "utf8"), sandbox);
  const cases = sandbox.window.siteCases;
  if (!Array.isArray(cases) || cases.length === 0) throw new Error("cases-data.js не отдал siteCases.");
  return { cases, categories: sandbox.window.caseCategories || [] };
}

function plural(count, one, few, many) {
  const tail = count % 10;
  const hundred = count % 100;
  if (tail === 1 && hundred !== 11) return one;
  if (tail >= 2 && tail <= 4 && (hundred < 12 || hundred > 14)) return few;
  return many;
}

function esc(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function attr(value) {
  return esc(value).replace(/"/g, "&quot;");
}

function assetPath(src) {
  return src.startsWith("assets/") ? `../../${src}` : src;
}

function assetUrl(src) {
  return `${siteUrl}/${src.replace(/^\/+/, "")}`;
}

function responsiveWebpSrc(src, width) {
  return src.replace(/\.[^.]+$/, `-${width}.webp`);
}

function sectionIllustrations(section) {
  return [
    section.illustration,
    section.illustrationAfterParagraph,
    ...(Array.isArray(section.illustrationsAfterParagraph) ? section.illustrationsAfterParagraph : []),
    section.illustrationAfterListItem,
  ].filter(Boolean);
}

function validateCaseIllustrationAssets(caseItem) {
  for (const image of (caseItem.images || [])) {
    if (!Array.isArray(image.responsiveWidths)) continue;
    for (const src of [image.src, ...image.responsiveWidths.map((width) => responsiveWebpSrc(image.src, width))]) {
      if (!fs.existsSync(path.join(root, src))) throw new Error(`${caseItem.slug}: missing gallery asset: ${src}`);
    }
  }
  for (const [sectionIndex, section] of (caseItem.sections || []).entries()) {
    for (const illustration of sectionIllustrations(section)) {
      const sourcePath = path.join(root, illustration.src);
      if (!fs.existsSync(sourcePath)) {
        throw new Error(`${caseItem.slug}: missing illustration source in section ${sectionIndex + 1}: ${illustration.src}`);
      }

      const responsiveWidths = Array.isArray(illustration.responsiveWidths)
        ? illustration.responsiveWidths.filter((width) => Number.isInteger(width) && width > 0)
        : [];

      for (const width of responsiveWidths) {
        const responsiveSrc = responsiveWebpSrc(illustration.src, width);
        if (!fs.existsSync(path.join(root, responsiveSrc))) {
          throw new Error(`${caseItem.slug}: missing responsive illustration ${width}px in section ${sectionIndex + 1}: ${responsiveSrc}`);
        }
      }
    }
  }
}

function orb(variant) {
  return `<svg class="case-sketch-orb case-sketch-orb--${variant}" viewBox="0 0 210 210" aria-hidden="true" focusable="false" data-case-sketch-orb="${variant}"><path d="${ORB_PATHS[variant]}" vector-effect="non-scaling-stroke"></path></svg>`;
}

function navIcon(direction) {
  return `<svg class="hand-drawn-nav__art" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path class="hand-drawn-nav__paper" d="M24.7 4.1C36.6 3.3 43.1 12.7 43.8 23.4C44.4 34.5 35.8 43.6 24.4 44C12.9 44.4 3.8 36 4.5 24.7C5.2 13.1 13 4.8 24.7 4.1Z"></path><path class="hand-drawn-nav__ring" d="M24.7 4.1C36.6 3.3 43.1 12.7 43.8 23.4C44.4 34.5 35.8 43.6 24.4 44C12.9 44.4 3.8 36 4.5 24.7C5.2 13.1 13 4.8 24.7 4.1Z"></path><path class="hand-drawn-nav__ring hand-drawn-nav__ring--echo" d="M23.9 4.8C34.9 3.7 43.9 12 43.2 24.6C42.6 36.2 34.9 43.1 23.3 43.5C12.3 43.8 4.8 35.9 4.8 23.5C4.9 12.2 13 5.9 23.9 4.8Z"></path><path class="hand-drawn-nav__arrow" d="${NAV_ARROWS[direction]}"></path></svg>`;
}

function heroHtml(caseItem) {
  return [
    `<section class="case-hero">`,
    `<p class="case-hero__meta">${esc(caseItem.categoryLabel)}</p>`,
    `<h1>${esc(caseItem.h1Title || caseItem.title)}</h1>`,
    `<p class="case-hero__lead">${esc(caseItem.intro)}</p>`,
    `<p class="case-hero__result">${esc(caseItem.shortResult)}</p>`,
    `</section>`,
  ].join("");
}

function metricsHtml(metrics = []) {
  const items = metrics
    .map((metric) => `<div class="case-metric"><strong>${esc(metric.value)}</strong><span>${esc(metric.label)}</span></div>`)
    .join("");
  return `<section class="case-metrics" aria-label="Ключевые цифры кейса">${items}</section>`;
}

function factsHtml(facts = []) {
  const rows = facts
    .map((fact) => {
      const parts = fact.split(":");
      const term = parts.length > 1 ? parts.shift().trim() : "Факт";
      const description = parts.join(":").trim() || fact;
      return `<dt>${esc(term)}</dt><dd>${esc(description)}</dd>`;
    })
    .join("");
  return `<dl class="case-facts">${rows}</dl>`;
}

function illustrationHtml(illustration) {
  const image = `<img src="${attr(assetPath(illustration.src))}" alt="${attr(illustration.alt)}" width="${attr(illustration.width)}" height="${attr(illustration.height)}" loading="${attr(illustration.loading)}" decoding="${attr(illustration.decoding)}">`;
  const responsiveWidths = Array.isArray(illustration.responsiveWidths)
    ? illustration.responsiveWidths.filter((width) => Number.isInteger(width) && width > 0)
    : [];
  const media = responsiveWidths.length > 0
    ? `<picture><source type="image/webp" srcset="${attr(responsiveWidths.map((width) => `${assetPath(responsiveWebpSrc(illustration.src, width))} ${width}w`).join(", "))}" sizes="(max-width: 720px) calc(100vw - 36px), 860px">${image}</picture>`
    : image;
  const tapes = illustration.showMarks === false
    ? ""
    : [
      `<span class="case-content-figure__tape case-content-figure__tape--top-left" aria-hidden="true"></span>`,
      `<span class="case-content-figure__tape case-content-figure__tape--bottom-right" aria-hidden="true"></span>`,
    ].join("");
  return [
    `<figure class="case-content-figure">`,
    media,
    tapes,
    `</figure>`,
  ].join("");
}

function getParagraphData(value, defaultEmphasis = "") {
  if (value && typeof value === "object") {
    return {
      text: value.text || "",
      emphasis: value.emphasis || defaultEmphasis,
    };
  }

  return {
    text: value || "",
    emphasis: defaultEmphasis,
  };
}

function paragraphHtml(value, defaultEmphasis = "") {
  const paragraph = getParagraphData(value, defaultEmphasis);
  const className = paragraph.emphasis === "key" ? ' class="content-key-point"' : "";
  const link = value?.blogSlug ? `<a href="/blog/${attr(value.blogSlug)}/">${esc(value.linkText)}</a>.` : "";
  return `<p${className}>${esc(paragraph.text)}${link}</p>`;
}

function sectionsHtml(sections = [], headingTag = "h2", decorations = {}) {
  return sections
    .map((section, index) => {
      const paragraphs = (section.paragraphs || []).map((paragraph) => paragraphHtml(paragraph));
      const items = section.items && section.items.length > 0
        ? `<ul class="case-content-list">${section.items.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`
        : "";
      const illustration = section.illustration ? illustrationHtml(section.illustration) : "";
      const inlineIllustrations = Array.isArray(section.illustrationsAfterParagraph)
        ? section.illustrationsAfterParagraph
        : section.illustrationAfterParagraph
          ? [section.illustrationAfterParagraph]
          : [];
      const listIllustration = section.illustrationAfterListItem;
      let content = "";
      if (inlineIllustrations.length > 0) {
        let paragraphStart = 0;
        inlineIllustrations.forEach((inlineItem) => {
          const inlineIndex = Number.isInteger(inlineItem.index) ? inlineItem.index : paragraphStart;
          const copyClass = paragraphStart === 0 ? "case-content-section__copy" : "case-content-section__copy case-content-section__copy--after-illustration";
          content += `<div class="${copyClass}">${paragraphs.slice(paragraphStart, inlineIndex + 1).join("")}</div>${illustrationHtml(inlineItem)}`;
          paragraphStart = inlineIndex + 1;
        });
        const remainingParagraphs = paragraphs.slice(paragraphStart).join("");
        if (remainingParagraphs || items) {
          content += `<div class="case-content-section__copy case-content-section__copy--after-illustration">${remainingParagraphs}${items}</div>`;
        }
      } else if (listIllustration && section.items && section.items.length > 0) {
        const listIndex = Number.isInteger(listIllustration.index)
          ? Math.max(-1, Math.min(listIllustration.index, section.items.length - 1))
          : section.items.length - 1;
        const beforeItems = section.items
          .slice(0, listIndex + 1)
          .map((item) => `<li>${esc(item)}</li>`)
          .join("");
        const afterItems = section.items
          .slice(listIndex + 1)
          .map((item) => `<li>${esc(item)}</li>`)
          .join("");
        content = `<div class="case-content-section__copy">${paragraphs.join("")}<ul class="case-content-list">${beforeItems}</ul></div>${illustrationHtml(listIllustration)}`;
        if (afterItems) {
          content += `<div class="case-content-section__copy case-content-section__copy--after-illustration"><ul class="case-content-list">${afterItems}</ul></div>`;
        }
      } else {
        content = `<div class="case-content-section__copy">${paragraphs.join("")}${items}</div>`;
      }
      const variant = decorations[index];
      const className = variant ? "case-content-section has-case-sketch-orb" : "case-content-section";
      return [
        `<section class="${className}">`,
        `<${headingTag}>${esc(section.heading)}</${headingTag}>`,
        content,
        illustration,
        variant ? orb(variant) : "",
        `</section>`,
      ].join("");
    })
    .join("");
}

// Повтор updateCoverflowGallery(gallery, 0) из case-page.js: без этих стилей
// первый кадр показал бы стопку картинок вместо веера.
function coverflowStyle(index, count) {
  const raw = index;
  const wrapped = Math.abs(raw) > count / 2 ? raw - Math.sign(raw) * count : raw;
  const clamped = Math.max(-2, Math.min(2, wrapped));
  const isActive = index === 0;
  const z = isActive ? 90 : -Math.abs(clamped) * 120;
  const scale = isActive ? 1 : 0.86 - Math.min(Math.abs(clamped) * 0.08, 0.16);
  const zIndex = 10 - Math.abs(Math.round(clamped));
  const transform = `translate(-50%, -50%) translateX(${clamped * 58}%) translateZ(${z}px) rotateY(${clamped * -18}deg) scale(${scale})`;
  return {
    zIndex,
    button: `--coverflow-transform: ${transform}; --coverflow-x: ${clamped * 72}px; z-index: ${zIndex}; opacity: ${isActive ? 1 : 0.58};`,
    tabIndex: isActive ? 0 : -1,
    current: isActive,
  };
}

function galleryHtml(images, headingTag = "h2") {
  const figures = images
    .map((image, index) => {
      const style = coverflowStyle(index, images.length);
      const alt = image.alt || `Скриншот ${index + 1}`;
      const caption = image.caption || alt;
      return [
        `<figure class="case-gallery__item" style="z-index: ${style.zIndex};">`,
        `<button class="case-gallery__button" type="button" data-lightbox-index="${index}" data-caption="${attr(caption)}"`,
        ` aria-label="${attr(`Открыть скриншот ${index + 1} из ${images.length}`)}"`,
        ` aria-current="${style.current}" tabindex="${style.tabIndex}" style="${attr(style.button)}">`,
        Array.isArray(image.responsiveWidths) ? `<picture><source type="image/webp" srcset="${attr(image.responsiveWidths.map((width) => `${assetPath(responsiveWebpSrc(image.src, width))} ${width}w`).join(", "))}" sizes="(max-width: 720px) calc(100vw - 36px), 860px"><img src="${attr(assetPath(image.src))}" alt="${attr(alt)}" loading="lazy" decoding="async"></picture>` : `<img src="${attr(assetPath(image.src))}" alt="${attr(alt)}" loading="lazy" decoding="async">`,
        `</button></figure>`,
      ].join("");
    })
    .join("");

  const dots = images
    .map((_, index) => `<button class="case-gallery__dot${index === 0 ? " is-active" : ""}" type="button" aria-label="${attr(`Показать скриншот ${index + 1}`)}" aria-current="${index === 0}"></button>`)
    .join("");

  return [
    `<section class="case-gallery-section">`,
    `<${headingTag}>Скриншоты</${headingTag}>`,
    `<div class="case-gallery" data-active-index="0">`,
    `<div class="case-gallery__stage" aria-label="Галерея скриншотов">${figures}</div>`,
    `<button class="case-gallery__nav case-gallery__nav--prev hand-drawn-nav hand-drawn-nav--prev" type="button" aria-label="Предыдущий скриншот">${navIcon("prev")}</button>`,
    `<button class="case-gallery__nav case-gallery__nav--next hand-drawn-nav hand-drawn-nav--next" type="button" aria-label="Следующий скриншот">${navIcon("next")}</button>`,
    `<div class="case-gallery__progress">${dots}</div>`,
    `<p class="case-gallery__caption" aria-live="polite">${esc(images[0].caption || images[0].alt || "Скриншот 1")}</p>`,
    `</div></section>`,
  ].join("");
}

function lightboxHtml() {
  return [
    `<div class="case-lightbox" hidden role="dialog" aria-modal="true" aria-label="Просмотр скриншотов">`,
    `<button class="case-lightbox__backdrop" type="button" aria-label="Закрыть скриншот"></button>`,
    `<figure class="case-lightbox__figure"><img class="case-lightbox__image" decoding="async" alt=""><figcaption class="case-lightbox__caption"><span class="case-lightbox__caption-text"></span><span class="case-lightbox__counter"></span></figcaption></figure>`,
    `<button class="case-lightbox__button case-lightbox__button--prev hand-drawn-nav hand-drawn-nav--prev" type="button" aria-label="Предыдущий скриншот">${navIcon("prev")}</button>`,
    `<button class="case-lightbox__button case-lightbox__button--next hand-drawn-nav hand-drawn-nav--next" type="button" aria-label="Следующий скриншот">${navIcon("next")}</button>`,
    `<button class="case-lightbox__close" type="button" aria-label="Закрыть">×</button>`,
    `</div>`,
  ].join("");
}

// Блок вопросов обязан быть видимым: разметка FAQPage без текста на странице
// считается обманом и снимается поисковиком.
function faqHtml(faq = []) {
  if (faq.length === 0) return "";

  const items = faq
    .map((entry) => `<div class="case-faq__item"><h3 class="case-faq__question">${esc(entry.question)}</h3><p>${esc(entry.answer)}</p></div>`)
    .join("");

  return [
    `<section class="case-content-section case-faq">`,
    `<h2>Частые вопросы</h2>`,
    `<div class="case-content-section__copy">${items}</div>`,
    `</section>`,
  ].join("");
}

function conclusionHtml(caseItem) {
  return [
    `<section class="case-conclusion has-case-sketch-orb">`,
    `<h2>Вывод</h2>`,
    paragraphHtml(caseItem.conclusion, "key"),
    orb("lower"),
    `</section>`,
  ].join("");
}

function formatCaseDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
}

function datesHtml(caseItem) {
  const rows = [];
  if (caseItem.datePublished) rows.push(`<div><dt>Опубликовано</dt><dd><time datetime="${attr(caseItem.datePublished)}">${esc(formatCaseDate(caseItem.datePublished))}</time></dd></div>`);
  if (caseItem.dateModified) rows.push(`<div><dt>Обновлено</dt><dd><time datetime="${attr(caseItem.dateModified)}">${esc(formatCaseDate(caseItem.dateModified))}</time></dd></div>`);
  return rows.length > 0 ? `<dl class="case-dates" aria-label="Даты кейса">${rows.join("")}</dl>` : "";
}

function authorHtml() {
  return `<aside class="article-author case-author" data-author-card="interactive" aria-label="Об авторе кейса">
  <span class="article-author__stud" aria-hidden="true"></span><span class="article-author__stud" aria-hidden="true"></span>
  <div class="article-author__actions">
    <button class="article-author__toggle article-author__fabric-tab" type="button" aria-expanded="false" aria-controls="article-author-pages" aria-label="Показать контакты Максима Мирошникова"><span class="article-author__toggle-text">Задать вопрос</span></button>
    <a class="article-author__channel article-author__fabric-tab" href="https://max.ru/channel_miroshnikov_maxim" target="_blank" rel="noopener noreferrer"><span class="article-author__toggle-text">Подписаться на канал в MAX</span></a>
  </div>
  <div class="article-author__pages" id="article-author-pages">
    <div class="article-author__page article-author__page--profile" aria-hidden="false">
      <div class="article-author__portrait"><img class="article-author__photo" src="../../assets/author-avatar.jpg" alt="Максим Мирошников" width="192" height="192" loading="lazy" decoding="async" /></div>
      <div class="article-author__body">
        <p class="article-author__label">Автор кейса</p>
        <p class="article-author__name">Максим Мирошников</p>
        <p class="article-author__role">Специалист по платному трафику</p>
        <p class="article-author__text">Запускаю рекламу, создаю сайты и воронки, настраиваю аналитику и помогаю связать маркетинг с данными о заявках.</p>
        <div class="article-author__footer">
          <div class="article-author__proofs" aria-label="Опыт и результаты">
            <div class="article-author__proof"><strong>10+</strong><span>лет практики</span></div>
            <div class="article-author__proof"><strong>40+</strong><span>кейсов</span></div>
            <div class="article-author__proof"><strong>200+ млн</strong><span>бюджета освоено</span></div>
          </div>
          <p class="article-author__offer"><span>Ведение вашего проекта</span><strong>от 30&nbsp;000&nbsp;₽</strong><span>в месяц</span></p>
        </div>
      </div>
    </div>
    <div class="article-author__page article-author__page--contact" aria-hidden="true" inert>
      <div class="article-author__contact-body">
        <p class="article-author__label">Связаться со мной</p>
        <p class="article-author__contact-title">Напишите мне</p>
        <p class="article-author__contact-copy">Расскажите о задаче - обсудим проект и подходящий формат консультации.</p>
        <div class="article-author__contacts" aria-label="Контакты Максима Мирошникова">
          <a class="article-author__contact-link" href="mailto:direct@miroshnikov-maxim.ru"><span>Почта</span><b>direct@miroshnikov-maxim.ru</b></a>
          <a class="article-author__contact-link" href="https://max.ru/u/f9LHodD0cOIgA7Bv0YjmbdPunU2SNMxoBHXbc-v6QicEIYa6pEGXQlYaqtE" target="_blank" rel="noopener noreferrer"><span>MAX</span><b>Открыть профиль</b></a>
          <a class="article-author__contact-link" href="https://t.me/miroshnikov_maxim" target="_blank" rel="noopener noreferrer"><span>Telegram</span><b>@miroshnikov_maxim</b></a>
        </div>
      </div>
    </div>
  </div>
</aside>`;
}

function relatedHtml(caseItem, cases) {
  const related = cases.filter((item) => item.category === (caseItem.relatedCategory || caseItem.category) && item.slug !== caseItem.slug);
  const cards = related
    .map((item) => [
      `<a class="related-card" href="../${attr(item.slug)}/" target="_blank" rel="noopener noreferrer">`,
      `<span class="related-card__title">${esc(item.title)}</span>`,
      `<span class="related-card__result">${esc(item.shortResult)}</span>`,
      `<span class="related-card__channel">${esc(item.channel)}</span>`,
      `</a>`,
    ].join(""))
    .join("");

  return [
    `<section class="related-cases"${related.length ? "" : " hidden"}>`,
    `<h2>Другие кейсы в этой нише</h2>`,
    `<div class="related-list-wrap"><div class="related-list">${cards}</div></div>`,
    `</section>`,
  ].join("");
}

function projectHtml(project, index, variant) {
  const gallery = project.images && project.images.length > 0 ? galleryHtml(project.images, "h3") : "";
  return [
    `<section class="case-project">`,
    `<header class="case-project__header">`,
    `<p class="case-project__number">Проект ${String(index + 1).padStart(2, "0")}</p>`,
    `<h2>${esc(project.title)}</h2>`,
    `<p class="case-project__intro">${esc(project.intro)}</p>`,
    `</header>`,
    metricsHtml(project.metrics),
    factsHtml(project.facts),
    sectionsHtml(project.sections, "h3", variant ? { 0: variant } : {}),
    gallery,
    `</section>`,
  ].join("");
}

function bodyHtml(caseItem, cases) {
  const authorAndPromo = authorHtml() + renderPartnerPromo();
  if (caseItem.caseType === "collection") {
    const projects = caseItem.projects || [];
    const middle = Math.floor(projects.length / 2);
    const lower = Math.min(projects.length - 1, Math.max(1, Math.floor(projects.length * 0.6)));
    const blocks = projects.map((project, index) => {
      const variant = index === 0 ? "upper" : index === middle ? "middle" : index === lower ? "lower" : "";
      return projectHtml(project, index, variant);
    });
    return heroHtml(caseItem) + datesHtml(caseItem) + blocks.join("") + faqHtml(caseItem.faq) + authorAndPromo + relatedHtml(caseItem, cases) + lightboxHtml();
  }

  const sections = caseItem.sections || [];
  const middle = Math.floor(sections.length / 2);
  const hasImages = Array.isArray(caseItem.images) && caseItem.images.length > 0;

  return [
    heroHtml(caseItem),
    datesHtml(caseItem),
    metricsHtml(caseItem.metrics),
    factsHtml(caseItem.facts),
    sectionsHtml(sections, "h2", { 0: "upper", [middle]: "middle" }),
    hasImages ? galleryHtml(caseItem.images) : "",
    faqHtml(caseItem.faq),
    conclusionHtml(caseItem),
    authorAndPromo,
    relatedHtml(caseItem, cases),
    hasImages ? lightboxHtml() : "",
  ].join("");
}

function seoChannel(caseItem) {
  return SEO_CHANNEL[caseItem.channel] || caseItem.channel;
}

function buildTitle(caseItem) {
  if (caseItem.seoTitle) return caseItem.seoTitle;
  const suffix = caseItem.caseType === "collection" ? "кейсы" : `кейс ${seoChannel(caseItem)}`;
  const withResult = `${caseItem.title}: ${caseItem.shortResult} - ${suffix}`;
  return withResult.length <= 70 ? withResult : `${caseItem.title} - ${suffix}`;
}

function buildDescription(caseItem) {
  if (caseItem.seoDescription) return caseItem.seoDescription;
  const head = `Кейс ${seoChannel(caseItem)}: ${caseItem.shortResult}. ${caseItem.title}.`;
  const sentences = String(caseItem.intro || "").split(/(?<=\.)\s+/);
  let text = head;
  for (const sentence of sentences) {
    if (`${text} ${sentence}`.length > 175) break;
    text = `${text} ${sentence}`;
  }
  return text.trim();
}

function buildImages(caseItem) {
  if (Array.isArray(caseItem.images) && caseItem.images.length > 0) return caseItem.images.map((image) => assetUrl(image.src));
  const fromProjects = (caseItem.projects || []).flatMap((project) => project.images || []);
  if (fromProjects.length > 0) return fromProjects.slice(0, 5).map((image) => assetUrl(image.src));
  return [`${siteUrl}/assets/avatar-donut.svg`];
}

function buildSchema(caseItem, pageUrl, images, title, description) {
  const caseName = caseItem.h1Title || caseItem.title;
  const article = {
    "@type": "Article",
    "@id": `${pageUrl}#article`,
    headline: title,
    name: caseName,
    description,
    url: pageUrl,
    image: images,
    ...articleFields(pageUrl),
    about: caseName,
    articleSection: caseItem.categoryLabel,
  };

  if (caseItem.datePublished) article.datePublished = caseItem.datePublished;
  if (caseItem.dateModified || caseItem.datePublished) article.dateModified = caseItem.dateModified || caseItem.datePublished;

  const breadcrumbs = {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Главная", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Кейсы", item: `${siteUrl}/cases/` },
      { "@type": "ListItem", position: 3, name: caseItem.title, item: pageUrl },
    ],
  };

  const faq = Array.isArray(caseItem.faq) && caseItem.faq.length > 0
    ? {
      "@type": "FAQPage",
      "@id": `${pageUrl}#faq`,
      mainEntity: caseItem.faq.map((entry) => ({
        "@type": "Question",
        name: entry.question,
        acceptedAnswer: { "@type": "Answer", text: entry.answer },
      })),
    }
    : null;

  return JSON.stringify({ "@context": "https://schema.org", "@graph": faq ? [article, breadcrumbs, faq] : [article, breadcrumbs] });
}

const messengerLinks = `<nav class="messenger-links" aria-label="Мессенджеры">
        <a href="https://t.me/miroshnikov_maxim" target="_blank" rel="noopener noreferrer">Telegram</a>
        <a href="https://max.ru/u/f9LHodD0cOIgA7Bv0YjmbdPunU2SNMxoBHXbc-v6QicEIYa6pEGXQlYaqtE" target="_blank" rel="noopener noreferrer">Макс</a>
      </nav>`;

function pageHtml(caseItem, cases) {
  const pageUrl = `${siteUrl}/cases/${caseItem.slug}/`;
  const title = buildTitle(caseItem);
  const description = buildDescription(caseItem);
  const images = buildImages(caseItem);
  const schema = buildSchema(caseItem, pageUrl, images, title, description);

  return `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" href="/favicon.ico" sizes="any" />
    <link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32" />
    <title>${esc(title)}</title>
    <meta name="description" content="${attr(description)}" />
    <meta name="robots" content="index,follow" />
    <link rel="canonical" href="${pageUrl}" />
    <link rel="preload" href="../../assets/fonts/TTMasters-Regular.ttf" as="font" type="font/ttf" crossorigin />
    <link rel="stylesheet" href="../../styles.css?v=${caseStyleVersion}" />
    <script>
      // Start motion only while the first frame is still being prepared.
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
        const classes = document.documentElement.classList;
        classes.add("case-intro-pending");
        setTimeout(() => classes.remove("case-intro-pending"), 1200);
      }
    </script>
    <script src="../../case-page.js?v=${caseScriptVersion}" defer></script>
    <script src="../../script.js?v=${commonScriptVersion}" defer></script>
    <meta property="og:type" content="article" />
${caseItem.dateModified ? `    <meta property="article:modified_time" content="${attr(caseItem.dateModified)}" />\n` : ""}    <meta property="og:site_name" content="${attr(author)}" />
    <meta property="og:locale" content="ru_RU" />
    <meta property="og:url" content="${pageUrl}" />
    <meta property="og:title" content="${attr(title)}" />
    <meta property="og:description" content="${attr(description)}" />
    <meta property="og:image" content="${attr(images[0])}" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${schema}</script>
  </head>
  <body class="case-detail-page" data-static-case>
    <main class="case-shell" data-case-slug="${attr(caseItem.slug)}">
      ${messengerLinks}
      <nav class="case-breadcrumbs article-breadcrumbs" aria-label="Хлебные крошки">
        <a href="../../">Главная</a>
        <span aria-hidden="true">/</span>
        <a href="../">Кейсы</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">${esc(caseItem.title)}</span>
      </nav>
      <div class="case-detail" data-case-root>${bodyHtml(caseItem, cases)}</div>
    </main>
  </body>
</html>
`;
}

// Раздел /cases/ - узел перелинковки: с него уходят ссылки на все кейсы сразу.
// Список статический, без скриптов: главная показывает по 4 карточки за раз,
// а здесь роботу и человеку нужен полный перечень.
function indexHtml(cases, categories) {
  const pageUrl = `${siteUrl}/cases/`;
  const title = "Кейсы контекстной рекламы - Яндекс Директ и Telegram Ads";
  const description = "Кейсы по платному трафику: Яндекс Директ, Telegram Ads и Яндекс Карты. Ниша, бюджет, стоимость заявки и что именно сделали в каждом проекте.";

  const order = categories.filter((category) => category.id !== "all");
  const known = new Set(order.map((category) => category.id));
  // Категория может не попасть в фильтр главной - тогда подпись берём у самого кейса.
  const extra = [...new Set(cases.filter((caseItem) => !known.has(caseItem.category)).map((caseItem) => caseItem.category))];
  const groups = [
    ...order,
    ...extra.map((id) => ({ id, label: (cases.find((caseItem) => caseItem.category === id) || {}).categoryLabel || id })),
  ];

  const blocks = groups
    .map((group) => {
      const items = cases.filter((caseItem) => caseItem.category === group.id);
      if (items.length === 0) return "";
      const list = items
        .map((caseItem) => `<li><a href="${attr(caseItem.slug)}/">${esc(caseItem.title)}</a> - ${esc(caseItem.shortResult)}. Канал: ${esc(caseItem.channel)}.</li>`)
        .join("");
      return `<h2>${esc(group.label)}</h2><ul>${list}</ul>`;
    })
    .join("");

  const schema = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#page`,
        url: pageUrl,
        name: title,
        description,
        inLanguage: "ru-RU",
        author: { "@type": "Person", name: author, url: `${siteUrl}/` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: cases.map((caseItem, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: caseItem.title,
            url: `${siteUrl}/cases/${caseItem.slug}/`,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Главная", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Кейсы", item: pageUrl },
        ],
      },
    ],
  });

  return `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" href="/favicon.ico" sizes="any" />
    <link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32" />
    <title>${esc(title)}</title>
    <meta name="description" content="${attr(description)}" />
    <meta name="robots" content="index,follow" />
    <link rel="canonical" href="${pageUrl}" />
    <link rel="preload" href="../assets/fonts/TTMasters-Regular.ttf" as="font" type="font/ttf" crossorigin />
    <link rel="stylesheet" href="../styles.css?v=20260810-mobile-layout" />
    <script src="../script.js?v=20260810-mobile-layout" defer></script>
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${attr(author)}" />
    <meta property="og:locale" content="ru_RU" />
    <meta property="og:url" content="${pageUrl}" />
    <meta property="og:title" content="${attr(title)}" />
    <meta property="og:description" content="${attr(description)}" />
    <meta property="og:image" content="${siteUrl}/assets/avatar-donut.svg" />
    <script type="application/ld+json">${schema}</script>
  </head>
  <body class="legal-page article-page">
    <header class="legal-topbar">
      <a class="legal-home-link" href="../">${esc(author)}</a>
      ${messengerLinks}
    </header>
    <main class="legal-shell">
      <div class="legal-document">
        <nav class="article-breadcrumbs" aria-label="Хлебные крошки">
          <a href="../">Главная</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Кейсы</span>
        </nav>
        <p class="legal-kicker">Платный трафик: результаты проектов</p>
        <h1>Кейсы</h1>
        <p class="article-lead">${esc(description)}</p>
        ${blocks}
      </div>
    </main>
  </body>
</html>
`;
}

// A card may change category, disappear from a former group or move in the list.
// On a targeted build only replace changed recommendation sections on other pages.
function relatedUpdates(cases, only) {
  const updates = [];
  if (!only) return updates;
  for (const item of cases) {
    if (item.slug === only) continue;
    const file = path.join(casesDir, item.slug, "index.html");
    const current = fs.readFileSync(file, "utf8");
    const sections = current.match(/<section class="related-cases"(?: hidden)?>[\s\S]*?<\/section>/g);
    if (sections?.length !== 1) throw new Error("Не найден единственный блок похожих кейсов: " + item.slug);
    const block = relatedHtml(item, cases);
    if (sections[0] !== block) updates.push({ file, html: current.replace(sections[0], () => block) });
  }
  return updates;
}

function writeChanged(file, html) {
  if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== html) fs.writeFileSync(file, html, "utf8");
}

const onlyIndex = process.argv.indexOf("--only");
const only = onlyIndex === -1 ? null : process.argv[onlyIndex + 1];
if (onlyIndex !== -1 && !only) throw new Error("Specify a case slug after --only");
const { cases, categories } = loadSite();
const targets = only ? cases.filter((caseItem) => caseItem.slug === only) : cases;

if (only && targets.length === 0) throw new Error(`Кейс «${only}» не найден в cases-data.js.`);

const pages = targets.map((caseItem) => {
  validateCaseIllustrationAssets(caseItem);
  const file = path.join(casesDir, caseItem.slug, "index.html");
  if (!fs.existsSync(path.dirname(file))) throw new Error(`Нет папки для кейса: ${caseItem.slug}`);
  return { file, slug: caseItem.slug, html: pageHtml(caseItem, cases) };
});

const sitemapPath = path.join(root, "sitemap.xml");
const previous = fs.readFileSync(sitemapPath, "utf8");
const sitemap = syncCaseSitemap(previous, pages);
const related = relatedUpdates(cases, only);
const homePath = path.join(root, "index.html");
const home = fs.readFileSync(homePath, "utf8");
const nextHome = home.replace(/(<script src="cases-data\.js\?v=)[^"]+(")/, (_, start, end) =>
  start + assetVersion("cases-data.js") + end);
for (const { file, html } of [...pages, ...related]) writeChanged(file, html);
writeChanged(path.join(casesDir, "index.html"), indexHtml(cases, categories));
writeChanged(homePath, nextHome);
if (sitemap !== previous) fs.writeFileSync(sitemapPath, sitemap, "utf8");

console.log(`Собрано страниц кейсов: ${targets.length}. Дополнительно обновлено блоков рекомендаций: ${related.length}.`);
