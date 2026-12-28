/*
 * Статический генератор архива блога.
 * Источник карточек - существующие страницы архива. Добавьте новую карточку в
 * /blog/, затем выполните `npm run build:blog -- --article <slug>`: страницы, ссылки и sitemap
 * пересчитаются без ручного создания /blog/page/N/.
 */
const fs = require("fs");
const path = require("path");
const { assertArticleFigureCaptions } = require("./blog-figure-captions");
const { normalizeArticleSchema } = require("./article-schema");
const { partnerPromoAssetVersion, renderPartnerPromo, removePartnerPromo } = require("./partner-promo");

const root = path.resolve(__dirname, "..");
const blogDir = path.join(root, "blog");
const relatedTopicsPath = path.join(__dirname, "blog-related-topics.json");
const pageSize = 15;
const siteUrl = "https://naklikay.ru";
const blogAssetVersion = "20261126-related-binder";
const articleAuthorPattern = /<aside class="article-author[^"]*"[\s\S]*?<\/aside>/;
const articleArgumentIndex = process.argv.indexOf("--article");
const targetArticleSlug = articleArgumentIndex >= 0 ? process.argv[articleArgumentIndex + 1] : "";
if (articleArgumentIndex >= 0 && !targetArticleSlug) throw new Error("Use --article <slug>.");

function read(file) {
  return fs.readFileSync(file, "utf8");
}

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, "utf8");
}

function updateArticleAssetVersion(html) {
  return html.replace(/(\.\.\/\.\.\/(?:styles\.css|script\.js))(?:\?v=[^"]*)?/g, `$1?v=${partnerPromoAssetVersion}`);
}

function archiveFiles() {
  const files = [path.join(blogDir, "index.html")];
  const pageDirectory = path.join(blogDir, "page");
  if (!fs.existsSync(pageDirectory)) return files;
  const pageDirectories = fs.readdirSync(pageDirectory, { withFileTypes: true })
    .filter((item) => item.isDirectory() && /^\d+$/.test(item.name))
    .sort((a, b) => Number(a.name) - Number(b.name));
  for (const item of pageDirectories) {
    files.push(path.join(blogDir, "page", item.name, "index.html"));
  }
  return files.filter(fs.existsSync);
}

function getCards(html) {
  return [...html.matchAll(/<div class="case-card-reveal">\s*<article class="blog-card">[\s\S]*?<\/article>\s*<\/div>/g)]
    .map((match) => match[0]);
}

function cardKey(card) {
  const match = card.match(/<h2 class="blog-card__title">\s*<a href="(?:\.\.\/\.\.\/)?([^/"]+)\//);
  if (!match) throw new Error("A blog card is missing its article link.");
  return match[1];
}

function cardTitle(card) {
  const match = card.match(/<h2 class="blog-card__title">\s*<a [^>]*>([\s\S]*?)<\/a>/);
  if (!match) throw new Error("A blog card is missing its title.");
  return match[1].trim();
}

function cardDate(card) {
  const match = card.match(/<time datetime="(\d{4}-\d{2}-\d{2})">/);
  return match ? match[1] : "0000-00-00";
}

function decodeHtml(value) {
  return value
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function plainText(value) {
  return decodeHtml(value.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function inlineText(value) {
  return decodeHtml(value.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function cardDescription(card, articleHtml) {
  const match = card.match(/<p class="blog-card__text">([\s\S]*?)<\/p>/);
  if (match) return plainText(match[1]);

  const metaMatch = articleHtml.match(/<meta name="description" content="([^"]+)"\s*\/?\s*>/i);
  if (!metaMatch) throw new Error("A blog card and its article are missing a description.");
  return plainText(metaMatch[1]);
}

function normalizeText(value) {
  return value
    .toLocaleLowerCase("ru")
    .replace(/ё/g, "е")
    .replace(/[^a-zа-я0-9]+/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const topicDefinitions = [
  { id: "real-estate", label: "Недвижимость", patterns: [/недвижимост/, /новостро/, /застройщик/, /жил(?:ой|ого) комплекс/, /\bжк\b/, /квартир/, /коммерческ(?:их|ой) помещен/, /агентств(?:а|о) недвижимости/] },
  { id: "construction", label: "Строительство", patterns: [/строительн/, /строительств(?:о|а) домов/, /домов под ключ/] },
  { id: "ecommerce", label: "Интернет-магазины", patterns: [/интернет магазин/, /товарн(?:ая|ые|ой) кампан/, /товарн(?:ые|ых) объявлен/, /\bфид\b/, /yml/] },
  { id: "education", label: "Онлайн-образование", patterns: [/онлайн школ/, /школ(?:а|ы) массажа/] },
  { id: "legal", label: "Юридические услуги", patterns: [/юридическ/, /\bюрист/, /адвокат/] },
  { id: "healthcare", label: "Медицина и здоровье", patterns: [/стоматолог/, /психологическ/] },
  { id: "production", label: "Производство и B2B", patterns: [/производств/, /промышленн/, /оптов/, /\bb2b\b/, /пошив/] },
  { id: "specialist", label: "Работа со специалистом", patterns: [/директолог/, /частн(?:ый|ого) специалист/, /специалист по яндекс директ/, /агентство.*директ/, /ведение яндекс директ/, /услуг(?:а|и) реклам/, /заказать/] },
  { id: "local-promotion", label: "Локальное продвижение", patterns: [/ростов/, /яндекс карт/, /геореклам/, /локальн/] },
  { id: "channel-choice", label: "Выбор рекламного канала", patterns: [/\bseo\b.*контекст/, /\bавито\b.*директ/, /\bвк\b.*директ/, /контекстн.*таргетирован/, /какая реклама самая эффектив/, /реклама услуг в интернете/, /яндекс бизнес.*яндекс директ/] },
  { id: "social-ads", label: "Реклама в соцсетях", patterns: [/telegram ads/, /telegram канал/, /\bвк\b/, /таргетированн/, /таргетолог/, /реклама в max/] },
  { id: "analytics", label: "Аналитика", patterns: [/аналитик/, /метрик/, /utm/, /коллтрекинг/, /офлайн конверси/, /мастер отчет/, /отчет по площадк/, /цели для marquiz/] },
  { id: "metrics", label: "Показатели рекламы", patterns: [/\bcac\b/, /\bcpa\b/, /\bcpc\b/, /\bcps\b/, /\bctr\b/, /\broi\b/, /\broas\b/, /\bдрр\b/, /конверсия реклам/, /эффективност/, /окупаемост/] },
  { id: "budget", label: "Бюджет и стоимость", patterns: [/стоимост/, /цен(?:а|у|ы) за клик/, /бюджет/, /расход(?:ы|ов)/, /вернуть остаток/, /вывести деньги/] },
  { id: "traffic-quality", label: "Качество трафика", patterns: [/нецелев/, /некачественн.*лид/, /скликиван/, /боты в рся/, /минус площадк/, /не дает заявк/, /сливает бюджет/, /нет показов/] },
  { id: "sites", label: "Сайты и конверсия", patterns: [/лендинг/, /без сайта/, /продающ(?:ий|их) сайт/, /посадочн/, /\bутп\b/, /\bjtbd\b/, /лидогенерац/] },
  { id: "direct-tools", label: "Инструменты Яндекс Директа", patterns: [/мастер кампан/, /динамическ.*мест/, /ретаргетинг/, /автотаргетинг/, /комбинаторн/, /объект продвижения/, /представител/, /управляющ.*аккаунт/, /объявлени/, /оператор/, /минус фраз/, /оплата за конверси/, /поиск или рся/, /что такое рся/] },
  { id: "direct-management", label: "Настройка Яндекс Директа", patterns: [/настро(?:ить|йка)/, /стратеги/, /масштабирован/, /аудит яндекс директ/, /остановить кампан/, /как работает яндекс директ/] },
  { id: "marketing", label: "Маркетинг", patterns: [/маркетинг/, /реклам/] },
];

const tagDefinitions = [
  { id: "commercial-real-estate", patterns: [/коммерческ.*(?:недвижимост|помещен)/] },
  { id: "residential-real-estate", patterns: [/новостро/, /застройщик/, /жил(?:ой|ого) комплекс/, /\bжк\b/, /квартир/] },
  { id: "real-estate-agency", patterns: [/агентств.*недвижимост/] },
  { id: "house-building", patterns: [/строительств.*дом/, /домов под ключ/] },
  { id: "ecommerce", patterns: [/интернет магазин/, /товарн/, /\bфид\b/, /yml/] },
  { id: "education", patterns: [/онлайн школ/, /школ.*массажа/] },
  { id: "legal", patterns: [/юридическ/, /\bюрист/, /адвокат/] },
  { id: "healthcare", patterns: [/стоматолог/, /психологическ/] },
  { id: "manufacturing", patterns: [/производств/, /промышленн/, /пошив/] },
  { id: "b2b", patterns: [/\bb2b\b/, /оптов/, /производств/, /промышленн/] },
  { id: "analytics", patterns: [/аналитик/, /метрик/, /отчет/, /конверси/, /utm/, /коллтрекинг/] },
  { id: "economics", patterns: [/окупаемост/, /бюджет/, /стоимост/, /цена/, /расход/, /деньг/, /остаток/, /возврат/, /\bcac\b/, /\bcpa\b/, /\bcpc\b/, /\bcps\b/, /\broi\b/, /\broas\b/, /\bдрр\b/] },
  { id: "search", patterns: [/поиск(?:е|а|овый|овая)?/, /поисков/] },
  { id: "rsya", patterns: [/\bрся\b/, /сетях яндекса/] },
  { id: "automation", patterns: [/стратеги/, /обучени.*стратег/, /автотаргет/, /оплата за конверси/, /мастер кампан/] },
  { id: "campaign-setup", patterns: [/настройк/, /настроить/, /аудит яндекс директ/] },
  { id: "account-management", patterns: [/представител/, /управляющ.*аккаунт/, /дать доступ/, /объект продвижения/] },
  { id: "ad-formats", patterns: [/объявлен/, /ретаргетинг/, /комбинаторн/, /динамическ.*мест/] },
  { id: "traffic-quality", patterns: [/нецелев/, /некачественн/, /скликиван/, /боты/, /минус площадк/, /сливает бюджет/, /нет показов/] },
  { id: "website", patterns: [/сайт/, /лендинг/, /посадочн/, /tilda/, /marquiz/] },
  { id: "specialist", patterns: [/директолог/, /специалист/, /агентств/, /ведение/, /услуг/, /заказать/] },
  { id: "comparison", patterns: [/\bили\b/, /сравнен/, /что выбрать/, /кого выбрать/, /чем отличается/] },
  { id: "telegram", patterns: [/telegram/] },
  { id: "vk", patterns: [/\bвк\b/] },
  { id: "avito", patterns: [/авито/] },
  { id: "seo", patterns: [/\bseo\b/] },
  { id: "local", patterns: [/ростов/, /яндекс карт/, /локальн/, /геореклам/] },
  { id: "lead-generation", patterns: [/заявк/, /лид/, /клиент/, /продаж/] },
];

function articleHeadings(html) {
  return [...html.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)]
    .map((match) => plainText(match[1]))
    .join(" ");
}

function intentFor(title) {
  if (/\bили\b|что выбрать|кого выбрать|чем отличается|какая реклама/i.test(title)) return "comparison";
  if (/почему|не дает|сливает|нет показов|нецелев|некачествен|скликиван|боты|остановить|отключить|вернуть/i.test(title)) return "problem";
  if (/стоимост|цен[аы]|директолог|специалист|услуг|заказать|ведение|под ключ/i.test(title)) return "service";
  if (/^как |настройк|пошагов|инструкц|добавить|проверить|посмотреть|дать доступ/i.test(title)) return "instruction";
  if (/что такое|как работает|простое объяснение/i.test(title)) return "explanation";
  return "strategy";
}

function classifyArticle(article, articleHtml) {
  if (article.slug === "prodvizhenie-sanatoriya") {
    return { ...article, topic: "sanatorium", topicLabel: "Санатории", tags: ["sanatorium"], intent: "strategy" };
  }
  const titleText = normalizeText(article.title);
  const searchText = normalizeText(`${article.title} ${article.title} ${article.description} ${articleHeadings(articleHtml)}`);
  const tagText = normalizeText(`${article.title} ${article.description}`);
  const isMedicalClinicArticle = article.slug === "prodvizhenie-medicinskoy-kliniki-2026";
  const topic = (article.slug === "gde-buhgalteru-iskat-klientov-na-udalenke" && { id: "accounting", label: "Бухгалтерские услуги" })
    || (article.slug === "kakoy-sayt-nuzhen-biznesu" && { id: "sites", label: "Сайты и конверсия" })
    || (article.slug === "kak-povysit-doverie-k-saytu" && { id: "direct-management", label: "Настройка Яндекс Директа" })
    || (isMedicalClinicArticle && { id: "healthcare", label: "Медицина и здоровье" })
    || (article.slug === "prodvizhenie-medicinskogo-oborudovaniya" && { id: "production", label: "Производство и B2B" })
    || (article.slug === "prodvizhenie-fulfilmenta" && { id: "production", label: "Производство и B2B" })
    || (article.slug === "reklama-betonnogo-zavoda" && { id: "production", label: "Производство и B2B" })
    || (article.slug === "reklama-remonta-ofisov" && { id: "construction", label: "Строительство" })
    || (article.slug === "prodvizhenie-stroitelstva-fundamentov" && { id: "construction", label: "Строительство" })
    || (article.slug === "prodvizhenie-studii-rastyazhki" && { id: "marketing", label: "Маркетинг" })
    || (article.slug === "prodvizhenie-keyteringa" && { id: "marketing", label: "Маркетинг" })
    || topicDefinitions.find((item) => item.patterns.some((pattern) => pattern.test(titleText)))
    || topicDefinitions.find((item) => item.patterns.some((pattern) => pattern.test(searchText)))
    || { id: "direct-management", label: "Настройка Яндекс Директа" };
  const tags = tagDefinitions
    .filter((item) => item.patterns.some((pattern) => pattern.test(tagText)))
    .map((item) => item.id);
  if (isMedicalClinicArticle && !tags.includes("healthcare")) tags.unshift("healthcare");

  return { ...article, topic: topic.id, topicLabel: topic.label, tags, intent: intentFor(titleText) };
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function articleModifiedDate(html, slug) {
  const dates = [
    ...html.matchAll(/<meta property="article:modified_time" content="([^"]+)"\s*\/?\s*>/gi),
    ...html.matchAll(/"dateModified"\s*:\s*"([^"]+)"/g),
  ].map((match) => match[1]);
  const uniqueDates = [...new Set(dates)];
  if (!uniqueDates.length) throw new Error(`Article dateModified is missing: ${slug}`);
  if (uniqueDates.length !== 1) throw new Error(`Article dateModified values differ: ${slug}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(uniqueDates[0])) throw new Error(`Article dateModified is invalid: ${slug}`);
  return uniqueDates[0];
}

const stopWords = new Set([
  "для", "как", "что", "это", "или", "через", "когда", "почему", "который", "которая", "которые",
  "яндекс", "директ", "директа", "директе", "реклама", "рекламы", "рекламе", "настройка", "настроить",
  "получать", "заявки", "заявок", "клиентов", "простыми", "словами", "году", "2026",
]);

function meaningfulWords(article) {
  return new Set(normalizeText(`${article.title} ${article.description}`).split(" ")
    .filter((word) => word.length >= 5 && !stopWords.has(word)));
}

function relatedScore(article, candidate) {
  const topicAffinities = {
    "real-estate": ["construction", "local-promotion"],
    construction: ["real-estate", "production"],
    ecommerce: ["direct-tools", "analytics"],
    education: ["sites", "analytics"],
    legal: ["specialist", "local-promotion"],
    healthcare: ["local-promotion", "sites"],
    production: ["construction", "analytics"],
    specialist: ["budget", "direct-management"],
    "local-promotion": ["healthcare", "channel-choice"],
    "channel-choice": ["social-ads", "local-promotion"],
    "social-ads": ["channel-choice", "analytics"],
    analytics: ["metrics", "direct-tools"],
    metrics: ["analytics", "budget"],
    budget: ["specialist", "metrics"],
    "traffic-quality": ["analytics", "direct-tools"],
    sites: ["marketing", "direct-management"],
    "direct-tools": ["direct-management", "analytics"],
    "direct-management": ["direct-tools", "analytics"],
    marketing: ["sites", "channel-choice"],
  };
  const tagWeights = {
    "commercial-real-estate": 48,
    "residential-real-estate": 48,
    "real-estate-agency": 48,
    "house-building": 48,
    ecommerce: 40,
    education: 40,
    legal: 40,
    healthcare: 40,
    manufacturing: 40,
    b2b: 32,
    telegram: 40,
    vk: 40,
    avito: 40,
    seo: 40,
  };
  let score = article.topic === candidate.topic ? 240 : 0;
  if (topicAffinities[article.topic]?.includes(candidate.topic)) score += 54;
  const candidateTags = new Set(candidate.tags);
  for (const tag of article.tags) {
    if (candidateTags.has(tag)) score += tagWeights[tag] || 14;
  }
  if (article.intent === candidate.intent) score += 10;

  const candidateWords = meaningfulWords(candidate);
  for (const word of meaningfulWords(article)) {
    if (candidateWords.has(word)) score += 3;
  }

  return score;
}

function relatedArticlesFor(article, articles) {
  if (article.slug === "taym-aut-vizita-v-yandex-metrike") {
    return [
      "vebvizor-karta-klikov-i-skrollinga-yandex-metrika",
      "pokazatel-otkazov-v-yandex-metrike",
      "segmenty-v-yandex-metrike",
    ].map((slug) => {
      const relatedArticle = articles.find((candidate) => candidate.slug === slug);
      if (!relatedArticle) throw new Error(`Related article card is missing: ${slug}`);
      return relatedArticle;
    });
  }

  const selectedSlugs = {
    "prodvizhenie-chaynogo-magazina": ["prodvizhenie-fermerskih-produktov", "yunit-ekonomika", "reklama-v-yandex-kartah"],
    "prodvizhenie-uslug-evakuatora": ["avito-ili-yandex-direct", "kvalifikaciya-lidov-v-prodazhah", "stoimost-kontekstnoy-reklamy"],
    "prodvizhenie-yaht-kluba": ["prodvizhenie-otelya-bazy-otdyha", "prodvizhenie-event-agentstva-yandex-direct", "prodvizhenie-sportivnyh-sektsiy"],
    "konsultatsiya-marketologa-online": ["uslugi-direktologa", "audit-yandex-direct", "prognoz-byudzheta-yandex-direct"],
    "prodvizhenie-tatu-salona": ["prodvizhenie-manikyurnogo-salona", "reklama-salona-krasoty-kosmetologii-yandex-direct", "kvalifikaciya-lidov-v-prodazhah"],
    "prodvizhenie-fasadnyh-rabot": ["prodvizhenie-krovelnyh-rabot-2027", "prodvizhenie-stroitelstva-fundamentov", "prodvizhenie-stroitelnoy-kompanii-v-2026-godu"],
    "kakoy-sayt-nuzhen-biznesu": ["lending-v-yandex-direct", "struktura-lendinga", "primery-prodayushchih-saytov"],
    "tsifrovaya-naruzhnaya-reklama-yandex-direct": ["mediynaya-reklama-dlya-biznesa", "kolltreking-dlya-yandeks-direkt", "atributsiya-v-yandex-metrike"],
    "prodvizhenie-koucha": ["kvalifikaciya-lidov-v-prodazhah", "konversiya-lida-v-prodazhu", "stoimost-privlecheniya-klienta-cac"],
    "prodvizhenie-proektirovaniya-domov": ["yandex-direct-stroitelstvo-domov", "prodvizhenie-landshaftnogo-dizayna", "kvalifikaciya-lidov-v-prodazhah"],
    "prodvizhenie-modelnoy-shkoly": ["prodvizhenie-detskih-centrov-kruzhkov-sekcij", "prodvizhenie-studii-tancev", "prodvizhenie-shkoly-vokala"],
    "prodvizhenie-sanatoriya": ["prodvizhenie-otelya-bazy-otdyha", "prodvizhenie-medicinskoy-kliniki-2026", "reklama-turov-yandex-direct"],
    "prodvizhenie-otelya-bazy-otdyha": ["prodvizhenie-detskih-centrov-kruzhkov-sekcij", "prodvizhenie-sanatoriya", "prodvizhenie-sportivnyh-sektsiy"],
    "prodvizhenie-medicinskogo-oborudovaniya": ["prodvizhenie-oborudovaniya", "reklama-promyshlennogo-oborudovaniya", "prodvizhenie-b2b-kompanii"],
    "prodvizhenie-fulfilmenta": ["prodvizhenie-gruzoperevozok-2026", "prodvizhenie-b2b-kompanii", "stoimost-privlecheniya-klienta-cac"],
    "prodvizhenie-oborudovaniya": ["prodvizhenie-medicinskogo-oborudovaniya", "kontekstnaya-reklama-dlya-proizvodstva", "yandex-direct-dlya-proizvodstva"],
    "gde-buhgalteru-iskat-klientov-na-udalenke": ["prodvizhenie-buhgalterskih-uslug", "avito-ili-yandex-direct", "stoimost-privlecheniya-klienta-cac"],
    "prodvizhenie-buhgalterskih-uslug": ["gde-buhgalteru-iskat-klientov-na-udalenke", "reklama-mebeli-na-zakaz-yandex-direct", "prodvizhenie-avtomatizatsii-biznesa-v-2027-godu"],
    "prodvizhenie-platezhnyh-sistem": ["prodvizhenie-fintech-proektov", "reklama-strahovyh-finansovykh-uslug", "kvalifikaciya-lidov-v-prodazhah"],
    "prodvizhenie-keyteringa": ["prodvizhenie-event-agentstva-yandex-direct", "prodvizhenie-restorana-i-dostavki-edy-v-2026-godu", "kvalifikaciya-lidov-v-prodazhah"],
    "prodvizhenie-horeca": ["prodvizhenie-restorana-i-dostavki-edy-v-2026-godu", "prodvizhenie-keyteringa", "kvalifikaciya-lidov-v-prodazhah"],
    "prodvizhenie-edtech": ["kontekstnaya-reklama-dlya-onlayn-shkoly", "yandex-direct-dlya-online-shkoly", "prodvizhenie-it-kompanii-saas"],
    "prodvizhenie-krovelnyh-rabot-2027": ["reklama-stroitelnoy-kompanii", "kvalifikaciya-lidov-v-prodazhah", "kolltreking-dlya-yandeks-direkt"],
    "prodvizhenie-stroitelstva-fundamentov": ["reklama-stroitelnoy-kompanii", "yandex-direct-dlya-stroitelnoy-kompanii", "reklama-domov-pod-klyuch"],
    "prodvizhenie-brenda-odezhdy": ["reklama-wildberries-ozon-yandex-direct", "yunit-ekonomika", "ecommerce-yandex-metrika"],
    "prodvizhenie-bara": ["prodvizhenie-restorana-i-dostavki-edy-v-2026-godu", "reklama-v-yandex-kartah", "kvalifikaciya-lidov-v-prodazhah"],
    "prodvizhenie-arendy-bani-sauny": ["reklama-v-yandex-kartah", "kolltreking-dlya-yandeks-direkt", "yunit-ekonomika"],
    "prodvizhenie-kiberbezopasnosti": ["prodvizhenie-it-kompanii-saas", "yandex-direct-dlya-b2b", "kvalifikaciya-lidov-v-prodazhah"],
    "celevaya-auditoriya-avtoshkoly": ["prodvizhenie-avtoshkoly", "kvalifikaciya-lidov-v-prodazhah", "reklama-kursov-podgotovki-k-ege-i-oge"],
    "celevaya-auditoriya-avtoservisa": ["prodvizhenie-avtoservisa-sto", "kvalifikaciya-lidov-v-prodazhah", "propushchennye-zvonki-klientov"],
    "celevaya-auditoriya-fotografa": ["prodvizhenie-fotografa-i-fotostudii", "kvalifikaciya-lidov-v-prodazhah", "avito-ili-yandex-direct"],
    "prodvizhenie-kofeyni": ["prodvizhenie-restorana-i-dostavki-edy-v-2026-godu", "prodvizhenie-pekarni-i-konditerskoy", "reklama-v-yandex-kartah"],
    "kak-privlech-klientov-kalyannoy": ["reklama-v-yandex-kartah", "kvalifikaciya-lidov-v-prodazhah", "prodvizhenie-restorana-i-dostavki-edy-v-2026-godu"],
    "reklama-betonnogo-zavoda": ["nastroyka-yandex-direct-dlya-proizvodstva", "reklama-optovoy-kompanii", "reklama-proizvodstvennoy-kompanii"],
    "reklama-remonta-ofisov": ["yandex-direct-dlya-stroitelnoy-kompanii", "reklama-stroitelstva-basseynov", "reklama-stroitelnogo-magazina"],
    "prodvizhenie-studii-tancev": ["prodvizhenie-detskih-centrov-kruzhkov-sekcij", "reklama-v-yandex-kartah", "kvalifikaciya-lidov-v-prodazhah"],
    "prodvizhenie-shkoly-vokala": ["prodvizhenie-studii-rastyazhki", "prodvizhenie-goncharnoy-masterskoy", "kross-marketing-dlya-malogo-biznesa"],
    "prodvizhenie-promyshlennogo-alpinizma-2027": ["prodvizhenie-arendy-spectehniki", "propushchennye-zvonki-klientov", "skvoznaya-analitika-yandex-direkt"],
    "prodvizhenie-parfyumerii": ["prodvizhenie-magazina-postelnogo-belya", "yunit-ekonomika", "ecommerce-yandex-metrika"],
    "prodvizhenie-ban-bochek": ["kak-nastroit-avito-reklamu", "ceny-na-sayte-pokazyvat-ili-net", "reklama-stroitelnogo-magazina"],
    "golosovye-roboty-ii-sotrudniki-dlya-biznesa-v-2026-godu": ["prodvizhenie-avtomatizatsii-biznesa-v-2027-godu", "crm-dlya-malogo-biznesa", "propushchennye-zvonki-klientov"],
    "prodvizhenie-arendy-spectehniki": ["prodvizhenie-promyshlennogo-alpinizma-2027", "propushchennye-zvonki-klientov", "prodvizhenie-reklama-prokata-avto"],
    "prodvizhenie-reklama-prokata-avto": ["propushchennye-zvonki-klientov", "kviz-sayt-chto-eto-i-kak-sozdat", "prodvizhenie-arendy-spectehniki"],
    "reklama-stroitelnogo-magazina": ["reklama-v-yandex-kartah", "kak-nastroit-avito-reklamu", "reklama-stroitelnoy-kompanii"],
    "tehnicheskoe-zadanie-na-sayt": ["struktura-lendinga", "skolko-stoit-sayt-v-2026-godu", "audit-sayta-samostoyatelno"],
    "audit-sayta-samostoyatelno": ["skorost-zagruzki-sayta", "yuzabiliti-sayta", "vebvizor-karta-klikov-i-skrollinga-yandex-metrika"],
    "mediynaya-reklama-dlya-biznesa": ["upali-ohvaty-rsya", "atributsiya-v-yandex-metrike", "sroki-seo-prodvizheniya"],
    "prodvizhenie-v-neyrosetyah": ["sroki-seo-prodvizheniya", "audit-sayta-samostoyatelno", "analiz-konkurentov-v-marketinge"],
    "152-fz-dlya-sayta-2027": ["vebvizor-karta-klikov-i-skrollinga-yandex-metrika", "crm-dlya-malogo-biznesa", "tehnicheskoe-zadanie-na-sayt"],
    "struktura-lendinga": ["kak-sostavit-offer", "tehnicheskoe-zadanie-na-sayt", "yuzabiliti-sayta"],
    "analiz-konkurentov-v-marketinge": ["konkurentnye-preimushchestva-kompanii", "swot-analiz-dlya-malogo-biznesa", "analiz-reklamy-konkurentov"],
    "prodvizhenie-avtomatizatsii-biznesa-v-2027-godu": ["crm-dlya-malogo-biznesa", "golosovye-roboty-ii-sotrudniki-dlya-biznesa-v-2026-godu", "kvalifikaciya-lidov-v-prodazhah"],
    "yuzabiliti-sayta": ["vebvizor-karta-klikov-i-skrollinga-yandex-metrika", "audit-sayta-samostoyatelno", "struktura-lendinga"],
    "sroki-seo-prodvizheniya": ["audit-sayta-samostoyatelno", "seo-ili-kontekstnaya-reklama", "yunit-ekonomika"],
    "vebvizor-karta-klikov-i-skrollinga-yandex-metrika": [
      "taym-aut-vizita-v-yandex-metrike",
      "pokazatel-otkazov-v-yandex-metrike",
      "yuzabiliti-sayta",
    ],
    "ceny-na-sayte-pokazyvat-ili-net": [
      "kviz-sayt-chto-eto-i-kak-sozdat",
      "akcii-dlya-privlecheniya-klientov",
      "yunit-ekonomika",
    ],
    "prodvizhenie-magazina-postelnogo-belya": [
      "yunit-ekonomika",
      "ecommerce-yandex-metrika",
      "yandex-direct-dlya-internet-magazina",
    ],
    "programma-loyalnosti": [
      "yunit-ekonomika",
      "akcii-dlya-privlecheniya-klientov",
      "crm-dlya-malogo-biznesa",
    ],
    "kak-sostavit-offer": [
      "konkurentnye-preimushchestva-kompanii",
      "model-aida-v-marketinge",
      "struktura-lendinga",
    ],
    "reklama-stroitelstva-basseynov": [
      "kvalifikaciya-lidov-v-prodazhah",
      "propushchennye-zvonki-klientov",
      "reklama-stroitelnogo-magazina",
    ],
    "dizayn-doverie-klientov": [
      "kak-povysit-doverie-k-saytu",
      "yuzabiliti-sayta",
      "struktura-lendinga",
    ],
    "crm-dlya-malogo-biznesa": [
      "skvoznaya-analitika-yandex-direkt",
      "kvalifikaciya-lidov-v-prodazhah",
      "propushchennye-zvonki-klientov",
    ],
    "propushchennye-zvonki-klientov": [
      "crm-dlya-malogo-biznesa",
      "kolltreking-dlya-yandeks-direkt",
      "yunit-ekonomika",
    ],
    "akcii-dlya-privlecheniya-klientov": [
      "yunit-ekonomika",
      "programma-loyalnosti",
      "ceny-na-sayte-pokazyvat-ili-net",
    ],
    "kak-nastroit-avito-reklamu": [
      "avito-ili-yandex-direct",
      "reklama-stroitelnogo-magazina",
      "prodvizhenie-natyazhnyh-potolkov",
    ],
    "kviz-sayt-chto-eto-i-kak-sozdat": [
      "celi-dlya-marquiza-v-yandex-metrike",
      "ceny-na-sayte-pokazyvat-ili-net",
      "crm-dlya-malogo-biznesa",
    ],
    "kross-marketing-dlya-malogo-biznesa": [
      "akcii-dlya-privlecheniya-klientov",
      "programma-loyalnosti",
      "yunit-ekonomika",
    ],
    "kak-proverit-spros-na-tovar-ili-uslugu": [
      "analiz-konkurentov-v-marketinge",
      "kak-sostavit-offer",
      "prognoz-byudzheta-yandex-direct",
    ],
    "pochemu-ne-rabotaet-reklama-vkontakte": [
      "reklama-vk-ili-yandex-direct",
      "audit-sayta-samostoyatelno",
      "crm-dlya-malogo-biznesa",
    ],
    "swot-analiz-dlya-malogo-biznesa": [
      "analiz-konkurentov-v-marketinge",
      "kak-proverit-spros-na-tovar-ili-uslugu",
      "konkurentnye-preimushchestva-kompanii",
    ],
    "skolko-stoit-sayt-v-2026-godu": [
      "tehnicheskoe-zadanie-na-sayt",
      "struktura-lendinga",
      "yunit-ekonomika",
    ],
    "konkurentnye-preimushchestva-kompanii": [
      "analiz-konkurentov-v-marketinge",
      "kak-sostavit-offer",
      "utp-v-marketinge",
    ],
    "prodvizhenie-studii-rastyazhki": [
      "prodvizhenie-fitnes-kluba",
      "reklama-vk-ili-yandex-direct",
      "kvalifikaciya-lidov-v-prodazhah",
    ],
    "upali-ohvaty-rsya": [
      "pokazatel-otkazov-v-yandex-metrike",
      "minus-ploshchadki-dlya-rsya",
      "mediynaya-reklama-dlya-biznesa",
    ],
    "pokazatel-otkazov-v-yandex-metrike": [
      "vebvizor-karta-klikov-i-skrollinga-yandex-metrika",
      "audit-sayta-samostoyatelno",
      "skorost-zagruzki-sayta",
    ],
    "model-aida-v-marketinge": [
      "kak-sostavit-offer",
      "struktura-lendinga",
      "jtbd-v-marketinge",
    ],
    "yunit-ekonomika": [
      "stoimost-privlecheniya-klienta-cac",
      "akcii-dlya-privlecheniya-klientov",
      "programma-loyalnosti",
    ],
    "prodvizhenie-pekarni-i-konditerskoy": [
      "prodvizhenie-restorana-i-dostavki-edy-v-2026-godu",
      "skolko-deneg-na-test-yandex-direct",
      "yunit-ekonomika",
    ],
    "prodvizhenie-remonta-bytovoy-tehniki": [
      "skolko-deneg-na-test-yandex-direct",
      "konversiya-lida-v-prodazhu",
      "struktura-lendinga",
    ],
    "lichnyy-kabinet-yandex-direct": [
      "master-otchetov-yandex-direct",
      "predstavitel-v-yandex-direct",
      "upravlyayushchiy-akkaunt-yandex-direct",
    ],
    "kak-povysit-doverie-k-saytu": [
      "dizayn-doverie-klientov",
      "ceny-na-sayte-pokazyvat-ili-net",
      "struktura-lendinga",
    ],
  }[article.slug];
  if (selectedSlugs) {
    return selectedSlugs.map((slug) => {
      const relatedArticle = articles.find((candidate) => candidate.slug === slug);
      if (!relatedArticle) throw new Error(`Related article card is missing: ${slug}`);
      return relatedArticle;
    });
  }

  const rankedCandidates = articles
    .filter((candidate) => candidate.slug !== article.slug)
    .filter((candidate) => article.slug !== "zapret-reklamy-telegram-youtube" || candidate.slug !== "prodvizhenie-horeca")
    .map((candidate) => ({ candidate, score: relatedScore(article, candidate) }))
    .sort((a, b) => b.score - a.score
      || b.candidate.date.localeCompare(a.candidate.date)
      || a.candidate.slug.localeCompare(b.candidate.slug));

  const sameTopic = rankedCandidates.filter(({ candidate }) => candidate.topic === article.topic).slice(0, 3);
  const otherTopic = rankedCandidates.filter(({ candidate }) => candidate.topic !== article.topic).slice(0, 3 - sameTopic.length);

  return [...sameTopic, ...otherTopic].map(({ candidate }) => candidate);
}

function relatedArticlesHtml(candidates) {
  const cards = candidates.map(function (candidate) {
    return `        <li>
          <span class="related-articles__hardware" aria-hidden="true"><span class="related-articles__ring"></span></span>
          <a class="related-article-card" href="../${escapeHtml(candidate.slug)}/" target="_blank" rel="noopener noreferrer">
            <div>
              <p class="related-article-card__topic">${escapeHtml(candidate.topicLabel)}</p>
              <h3 class="related-article-card__title">${escapeHtml(candidate.title)}</h3>
            </div>
            <div class="related-article-card__copy">
              <p class="related-article-card__description">${escapeHtml(candidate.description)}</p>
              <span class="related-article-card__action" aria-hidden="true">Читать статью</span>
            </div>
          </a>
        </li>`;
  }).join("\n");

  return `<!-- related-articles:start -->
<section class="related-articles" aria-labelledby="related-articles-title">
  <div class="related-articles__binder">
    <header class="related-articles__heading">
      <h2 id="related-articles-title"><span class="related-articles__title-paper" aria-hidden="true"></span>Похожие статьи</h2>
      <span class="related-articles__cup-mark" aria-hidden="true"></span>
    </header>
    <div class="related-articles__sheets">
      <span class="related-articles__spine" aria-hidden="true"></span>
      <ul class="related-articles__list">
${cards}
      </ul>
    </div>
  </div>
</section>
<!-- related-articles:end -->`;
}

function refreshRelatedArticleLayouts() {
  const updates = [];
  for (const entry of fs.readdirSync(blogDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === "page") continue;
    const file = path.join(blogDir, entry.name, "index.html");
    if (!fs.existsSync(file)) continue;

    const html = read(file);
    const blocks = [...html.matchAll(/<!-- related-articles:start -->[\s\S]*?<!-- related-articles:end -->/g)];
    if (blocks.length !== 1) throw new Error(`Expected one related articles block: ${entry.name}`);
    const block = blocks[0][0];
    const cards = [...block.matchAll(/<a class="related-article-card" href="\.\.\/([^/"]+)\/"[^>]*>([\s\S]*?)<\/a>/g)];
    if (cards.length !== 3) throw new Error(`Expected three related cards: ${entry.name}`);

    const candidates = cards.map(function (card) {
      function field(name) {
        const value = card[2].match(new RegExp(`class="related-article-card__${name}">([^<]+)<`));
        if (!value) throw new Error(`Missing related card ${name}: ${entry.name}`);
        return decodeHtml(value[1]);
      }

      return { slug: card[1], topicLabel: field("topic"), title: field("title"), description: field("description") };
    });
    const nextBlock = html.includes("\r\n") ? relatedArticlesHtml(candidates).replace(/\n/g, "\r\n") : relatedArticlesHtml(candidates);
    const nextHtml = updateArticleAssetVersion(html.replace(block, function () { return nextBlock; }));
    if (nextHtml !== html) updates.push({ file, html: nextHtml });
  }

  for (const update of updates) write(update.file, update.html);
  console.log(`Updated related article layout on ${updates.length} article page(s).`);
}

const headingTransliteration = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y",
  к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f",
  х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};

function headingAnchor(text) {
  const transliterated = Array.from(text.toLocaleLowerCase("ru"))
    .map((character) => headingTransliteration[character] ?? character)
    .join("")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96)
    .replace(/-+$/g, "");

  return `section-${transliterated || "article"}`;
}

function uniqueHeadingAnchor(text, usedIds) {
  const base = headingAnchor(text);
  let candidate = base;
  let suffix = 2;

  while (usedIds.has(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }

  usedIds.add(candidate);
  return candidate;
}

function articleTableOfContentsHtml(outline) {
  const items = outline.map((section, index) => {
    const sectionLink = `      <a class="article-toc__link article-toc__link--section" href="#${section.id}" data-article-anchor>${escapeHtml(section.text)}</a>`;
    if (!section.children.length) return `    <li class="article-toc__item">\n${sectionLink}\n    </li>`;

    const groupId = `article-toc-subsections-${index + 1}`;
    const children = section.children.map((child) => `        <li><a class="article-toc__link article-toc__link--subsection" href="#${child.id}" data-article-anchor>${escapeHtml(child.text)}</a></li>`).join("\n");

    return `    <li class="article-toc__item article-toc__item--has-children">
      <div class="article-toc__section-row">
${sectionLink}
        <button class="article-toc__toggle" type="button" aria-expanded="false" aria-controls="${groupId}" aria-label="Показать подразделы: ${escapeHtml(section.text)}">
          <span aria-hidden="true">${section.children.length}</span>
          <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="m5 7.5 5 5 5-5" /></svg>
        </button>
      </div>
      <ol class="article-toc__sublist" id="${groupId}" hidden>
${children}
      </ol>
    </li>`;
  }).join("\n");

  return `<!-- article-toc:start -->
<nav class="article-toc" id="article-toc" aria-labelledby="article-toc-title">
  <p class="article-toc__eyebrow">Навигация по статье</p>
  <h2 class="article-toc__title" id="article-toc-title">Содержание</h2>
  <ol class="article-toc__list">
${items}
  </ol>
</nav>
<!-- article-toc:end -->`;
}

function updateArticleTableOfContents(html, slug) {
  const withoutExistingToc = html.replace(/\s*<!-- article-toc:start -->[\s\S]*?<!-- article-toc:end -->/g, "");
  const articleOpen = withoutExistingToc.match(/<article class="legal-document"[^>]*>/);
  const authorIndex = withoutExistingToc.indexOf('<aside class="article-author');
  if (!articleOpen || articleOpen.index === undefined) throw new Error(`Article document is missing: ${slug}`);
  if (authorIndex < 0) throw new Error(`Article author block is missing: ${slug}`);

  const contentStart = articleOpen.index + articleOpen[0].length;
  const content = withoutExistingToc.slice(contentStart, authorIndex);
  const headingMatches = [...content.matchAll(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi)];
  if (!headingMatches.some((match) => match[1] === "2")) throw new Error(`Article H2 heading is missing: ${slug}`);
  if (headingMatches[0][1] !== "2") throw new Error(`Article H3 appears before the first H2: ${slug}`);

  const idCounts = new Map();
  for (const match of withoutExistingToc.matchAll(/\sid=(["'])([^"']+)\1/gi)) {
    idCounts.set(match[2], (idCounts.get(match[2]) || 0) + 1);
  }
  const usedIds = new Set(idCounts.keys());
  for (const reservedId of ["article-toc", "article-toc-title"]) {
    if (usedIds.has(reservedId)) throw new Error(`Article uses the reserved id "${reservedId}": ${slug}`);
  }
  usedIds.add("article-toc");
  usedIds.add("article-toc-title");

  const outline = [];
  let currentSection = null;
  const nextContent = content.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi, (fullMatch, level, attributes, innerHtml) => {
    const text = inlineText(innerHtml);
    if (!text) throw new Error(`Article has an empty H${level}: ${slug}`);

    const existingIdMatch = attributes.match(/\sid=(["'])([^"']+)\1/i);
    let id = existingIdMatch ? existingIdMatch[2] : "";
    if (id && (!/^[^\s"'<>]+$/.test(id) || idCounts.get(id) !== 1)) {
      throw new Error(`Article has an invalid or duplicate heading id "${id}": ${slug}`);
    }
    if (!id) id = uniqueHeadingAnchor(text, usedIds);

    const heading = { id, text, children: [] };
    if (level === "2") {
      outline.push(heading);
      currentSection = heading;
    } else {
      if (!currentSection) throw new Error(`Article H3 appears before the first H2: ${slug}`);
      currentSection.children.push(heading);
    }

    return existingIdMatch ? fullMatch : `<h${level}${attributes} id="${id}">${innerHtml}</h${level}>`;
  });

  outline.forEach((section, index) => {
    if (!section.children.length) return;
    const groupId = `article-toc-subsections-${index + 1}`;
    if (usedIds.has(groupId)) throw new Error(`Article uses the reserved id "${groupId}": ${slug}`);
    usedIds.add(groupId);
  });

  const firstHeadingIndex = headingMatches[0].index;
  const lowerContent = content.toLowerCase();
  const sectionOpenIndex = lowerContent.lastIndexOf("<section", firstHeadingIndex);
  const sectionCloseIndex = lowerContent.lastIndexOf("</section>", firstHeadingIndex);
  let insertionIndex = firstHeadingIndex;
  if (sectionOpenIndex > sectionCloseIndex) {
    const sectionTagEnd = content.indexOf(">", sectionOpenIndex) + 1;
    const contentBeforeHeading = content.slice(sectionTagEnd, firstHeadingIndex).trim();
    if (!contentBeforeHeading) insertionIndex = sectionOpenIndex;
  }
  const contentWithToc = `${nextContent.slice(0, insertionIndex)}\n${articleTableOfContentsHtml(outline)}\n${nextContent.slice(insertionIndex)}`;

  return `${withoutExistingToc.slice(0, contentStart)}${contentWithToc}${withoutExistingToc.slice(authorIndex)}`;
}

function articleAuthorHtml(slug) {
  return `<aside class="article-author" data-author-card="interactive" aria-label="Об авторе">
  <span class="article-author__stud" aria-hidden="true"></span><span class="article-author__stud" aria-hidden="true"></span>
  <div class="article-author__actions">
    <button class="article-author__toggle article-author__fabric-tab" type="button" aria-expanded="false" aria-controls="article-author-pages" aria-label="Показать контакты Максима Мирошникова"><span class="article-author__toggle-text">Задать вопрос</span></button>
    <a class="article-author__channel article-author__fabric-tab" href="https://max.ru/channel_miroshnikov_maxim" target="_blank" rel="noopener noreferrer"><span class="article-author__toggle-text">Подписаться на канал в MAX</span></a>
  </div>
  <div class="article-author__pages" id="article-author-pages">
    <div class="article-author__page article-author__page--profile" aria-hidden="false">
      <div class="article-author__portrait"><img class="article-author__photo" src="../../assets/author-avatar.jpg" alt="Максим Мирошников" width="192" height="192" loading="lazy" decoding="async" /></div>
      <div class="article-author__body">
        <p class="article-author__label">Автор статьи</p>
        <p class="article-author__name">Максим Мирошников</p>
        <p class="article-author__role">Специалист по платному трафику</p>
        <p class="article-author__text">Запускаю рекламу, создаю сайты и воронки, настраиваю аналитику и помогаю связать маркетинг с данными о заявках.</p>
        <div class="article-author__footer">
          <div class="article-author__proofs" aria-label="Опыт и результаты">
            <div class="article-author__proof"><strong>10+</strong><span>лет практики</span></div>
            <div class="article-author__proof"><strong>40+</strong><span>кейсов</span></div>
            <div class="article-author__proof"><strong>200+ млн</strong><span>бюджета освоено</span></div>
          </div>
          ${slug === "konsultatsiya-marketologa-online" ? "" : '<p class="article-author__offer"><span>Ведение вашего проекта</span><strong>от 30&nbsp;000&nbsp;₽</strong><span>в месяц</span></p>'}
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

function updateAllArticleAuthorBlocks({ promoOnly = false } = {}) {
  let found = 0;
  let updated = 0;
  const articleDirectories = fs.readdirSync(blogDir, { withFileTypes: true })
    .filter((item) => item.isDirectory() && item.name !== "page");

  for (const item of articleDirectories) {
    const articlePath = path.join(blogDir, item.name, "index.html");
    if (!fs.existsSync(articlePath)) continue;

    const currentHtml = read(articlePath);
    const authorMatch = currentHtml.match(articleAuthorPattern);
    if (!authorMatch) continue;

    found += 1;
    const author = promoOnly ? authorMatch[0] : articleAuthorHtml(item.name);
    const promo = renderPartnerPromo(currentHtml.includes("\r\n") ? "\r\n" : "\n");
    const nextHtml = updateArticleAssetVersion(
      removePartnerPromo(currentHtml).replace(articleAuthorPattern, () => author + promo)
    );
    if (nextHtml === currentHtml) continue;

    write(articlePath, nextHtml);
    updated += 1;
  }

  return { found, updated };
}

function updateRelatedArticles(article, articles) {
  const articlePath = path.join(blogDir, article.slug, "index.html");
  if (!fs.existsSync(articlePath)) throw new Error(`Article page is missing: ${article.slug}`);

  const currentHtml = read(articlePath);
  const articleHtml = !targetArticleSlug || article.slug === targetArticleSlug
    ? normalizeArticleSchema(currentHtml, `${siteUrl}/blog/${article.slug}/`)
    : currentHtml;
  const withoutExistingBlock = removePartnerPromo(articleHtml)
    .replace(/\s*<!-- related-articles:start -->[\s\S]*?<!-- related-articles:end -->/g, "");
  const withTableOfContents = updateArticleTableOfContents(withoutExistingBlock, article.slug);
  if (!articleAuthorPattern.test(withTableOfContents)) throw new Error(`Article author block is missing: ${article.slug}`);

  const candidates = relatedArticlesFor(article, articles);
  const promo = renderPartnerPromo(currentHtml.includes("\r\n") ? "\r\n" : "\n");
  const nextHtml = updateArticleAssetVersion(
    withTableOfContents.replace(articleAuthorPattern, () => articleAuthorHtml(article.slug) + promo + relatedArticlesHtml(candidates))
  );
  if (nextHtml !== currentHtml) write(articlePath, nextHtml);
}

function normalizeCard(card, depth) {
  const prefix = depth === 0 ? "" : "../../";
  return card
    .replace(/href="(?:\.\.\/\.\.\/)?([^/"]+)\//g, `href="${prefix}$1/`)
    .replace(/(srcset|src)="(?:\.\.\/\.\.\/)?(?!\/)([^"]+)"/g, `$1="${prefix}$2"`);
}

function pagination(page, total) {
  if (total < 2) return "";
  const links = Array.from({ length: total }, (_, index) => {
    const number = index + 1;
    const href = number === 1 ? "/blog/" : `/blog/page/${number}/`;
    return number === page
      ? `          <span aria-current="page">${number}</span>`
      : `          <a href="${href}">${number}</a>`;
  });
  const previous = page > 1 ? `\n          <a class="blog-pagination__previous" href="${page === 2 ? "/blog/" : `/blog/page/${page - 1}/`}">Предыдущая</a>` : "";
  const next = page < total ? `\n          <a class="blog-pagination__next" href="/blog/page/${page + 1}/">Следующая</a>` : "";
  return `\n        <nav class="blog-pagination" aria-label="Страницы блога">${previous}\n${links.join("\n")}${next}\n        </nav>`;
}

// Поиск ищет по всем статьям сразу, поэтому список заголовков кладём в каждую
// страницу архива целиком: отдельный запрос не нужен, поиск работает мгновенно.
function searchIndexJson(allCards) {
  const items = allCards.map((card) => ({ t: cardTitle(card), u: `/blog/${cardKey(card)}/` }));
  return JSON.stringify(items).replace(/</g, "\\u003c");
}

function pageHtml(cards, page, total, allCards) {
  const depth = page === 1 ? 0 : 2;
  const assetPrefix = depth === 0 ? "../" : "../../../";
  const canonicalPath = page === 1 ? "/blog/" : `/blog/page/${page}/`;
  const archiveTitle = page === 1
    ? "Блог о платном трафике - Максим Мирошников"
    : `Блог о платном трафике - страница ${page} - Максим Мирошников`;
  const archiveDescription = page === 1
    ? "Статьи о Яндекс Директе и платном трафике простым языком: как устроена реклама, чем отличаются Поиск и РСЯ, что смотреть в аналитике."
    : `Статьи о Яндекс Директе и платном трафике простым языком. Страница ${page} из ${total} в архиве блога.`;
  const title = page === 1
    ? archiveTitle
    : `Блог о Яндекс Директ и платном трафике - страница ${page}`;
  const description = page === 1
    ? archiveDescription
    : `Статьи о Яндекс Директ, контекстной рекламе и аналитике. Страница ${page} блога Максима Мирошникова о привлечении клиентов из платного трафика.`;
  const cardsHtml = cards.map((card) => normalizeCard(card, depth)).join("\n\n");
  return `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" href="/favicon.ico" sizes="any" />
    <link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32" />
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${siteUrl}${canonicalPath}" />
    <link rel="preload" href="${assetPrefix}assets/fonts/TTMasters-Regular.ttf" as="font" type="font/ttf" crossorigin />
    <link rel="stylesheet" href="${assetPrefix}styles.css?v=${blogAssetVersion}" />
    <script src="${assetPrefix}script.js?v=${blogAssetVersion}" defer></script>
    <noscript><style>.case-card-reveal { opacity: 1; filter: none; transform: none; }</style></noscript>
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Максим Мирошников" />
    <meta property="og:url" content="${siteUrl}${canonicalPath}" />
    <meta property="og:title" content="${archiveTitle}" />
    <meta property="og:description" content="${archiveDescription}" />
    <meta property="og:image" content="${siteUrl}/assets/og-cover.jpg" />
    <meta name="twitter:card" content="summary_large_image" />
  </head>
  <body class="legal-page article-page">
    <header class="legal-topbar">
      <a class="legal-home-link" href="${assetPrefix}">Максим Мирошников</a>
      <nav class="messenger-links" aria-label="Мессенджеры">
        <a href="https://t.me/miroshnikov_maxim" target="_blank" rel="noopener noreferrer">Telegram</a>
        <a href="https://max.ru/u/f9LHodD0cOIgA7Bv0YjmbdPunU2SNMxoBHXbc-v6QicEIYa6pEGXQlYaqtE" target="_blank" rel="noopener noreferrer">Макс</a>
      </nav>
    </header>
    <main class="legal-shell">
      <div class="legal-document">
        <nav class="article-breadcrumbs" aria-label="Хлебные крошки">
          <a href="${assetPrefix}">Главная</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Блог</span>
        </nav>
        <p class="legal-kicker">Блог о платном трафике</p>
        <h1>Блог</h1>
        <p class="article-lead">Разбираю рекламу простым языком: как устроен Яндекс Директ, за что уходит бюджет и что смотреть в отчетах, чтобы реклама приносила заявки.</p>
        <div class="blog-search" data-blog-search>
          <label class="blog-search__label" for="blog-search-input">Поиск по статьям</label>
          <input class="blog-search__input" id="blog-search-input" type="search" autocomplete="off" placeholder="Начните вводить название статьи" />
          <div class="blog-search__results" data-blog-search-results hidden></div>
        </div>
        <script type="application/json" data-blog-index>${searchIndexJson(allCards)}</script>
        <div class="blog-list" data-blog-archive data-blog-page="${page}">
${cardsHtml}
        </div>${pagination(page, total)}
      </div>
    </main>
  </body>
</html>
`;
}

if (process.argv.includes("--partner-promo-only")) {
  const { found, updated } = updateAllArticleAuthorBlocks({ promoOnly: true });
  console.log(`Partner promo synced on ${found} article page(s), ${updated} changed.`);
  process.exit(0);
}

if (process.argv.includes("--related-only")) {
  refreshRelatedArticleLayouts();
  process.exit(0);
}

const cardsBySlug = new Map();
for (const file of archiveFiles()) {
  for (const card of getCards(read(file))) cardsBySlug.set(cardKey(card), card);
}
const cards = [...cardsBySlug.values()].sort((a, b) => cardDate(b).localeCompare(cardDate(a)));
if (!cards.length) throw new Error("No blog cards found.");

const articles = cards.map((card) => {
  const slug = cardKey(card);
  const articlePath = path.join(blogDir, slug, "index.html");
  if (!fs.existsSync(articlePath)) throw new Error(`Article page is missing: ${slug}`);
  const articleHtml = read(articlePath);
  const article = {
    slug,
    title: plainText(cardTitle(card)),
    description: cardDescription(card, articleHtml),
    date: cardDate(card),
  };
  return classifyArticle(article, articleHtml);
});
if (articles.length < 4) throw new Error("At least four articles are required to build related article cards.");
if (targetArticleSlug && !articles.some((article) => article.slug === targetArticleSlug)) {
  throw new Error(`Target article card is missing: ${targetArticleSlug}`);
}
if (targetArticleSlug) {
  const targetArticlePath = path.join(blogDir, targetArticleSlug, "index.html");
  assertArticleFigureCaptions(read(targetArticlePath), targetArticleSlug);
}

const relatedTopics = {
  version: 1,
  articles: articles.map(({ slug, topic, topicLabel, tags, intent }) => ({ slug, topic, topicLabel, tags, intent })),
};
write(relatedTopicsPath, `${JSON.stringify(relatedTopics, null, 2)}\n`);
articles.forEach((article) => updateRelatedArticles(article, articles));
const authorBlocks = updateAllArticleAuthorBlocks();

const pages = Array.from({ length: Math.ceil(cards.length / pageSize) }, (_, index) => cards.slice(index * pageSize, (index + 1) * pageSize));
const sitemapPath = path.join(root, "sitemap.xml");
const previousSitemap = read(sitemapPath);
const archiveDate = new Date().toLocaleDateString("sv-SE");
const archiveLastmod = new Map();

function archiveCardSignature(html) {
  return JSON.stringify(getCards(html).map((card) => [
    cardKey(card),
    plainText(card),
    card.match(/<img\b[^>]*\bsrc="([^"]+)"/)?.[1]?.replace(/^(?:\.\.\/)+/, "") || "",
    card.match(/<img\b[^>]*\balt="([^"]*)"/)?.[1] || "",
  ]));
}

function writeArchivePage(pageCards, index) {
  const page = index + 1;
  const archivePath = index === 0 ? path.join(blogDir, "index.html") : path.join(blogDir, "page", String(page), "index.html");
  const url = siteUrl + (index === 0 ? "/blog/" : "/blog/page/" + page + "/");
  const html = pageHtml(pageCards, page, pages.length, cards);
  const previousEntry = previousSitemap.match(new RegExp("<url>\\s*<loc>" + escapeRegExp(url) + "<\\/loc>[\\s\\S]*?<\\/url>"))?.[0];
  const previousDate = previousEntry?.match(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/)?.[1];
  const unchanged = fs.existsSync(archivePath) && archiveCardSignature(read(archivePath)) === archiveCardSignature(html);
  archiveLastmod.set(url, unchanged && previousDate ? previousDate : archiveDate);
  write(archivePath, html);
}

pages.forEach(writeArchivePage);

const pageRoot = path.join(blogDir, "page");
if (fs.existsSync(pageRoot)) {
  for (const item of fs.readdirSync(pageRoot, { withFileTypes: true })) {
    const page = Number(item.name);
    if (item.isDirectory() && Number.isInteger(page) && page > pages.length) fs.rmSync(path.join(pageRoot, item.name), { recursive: true, force: true });
  }
}

let sitemap = previousSitemap.replace(/\s*<url>\s*<loc>https:\/\/naklikay\.ru\/blog\/page\/\d+\/<\/loc>[\s\S]*?<\/url>/g, "");
const blogEntryPattern = new RegExp("<url>\\s*<loc>" + escapeRegExp(siteUrl + "/blog/") + "<\\/loc>[\\s\\S]*?<\\/url>");
sitemap = sitemap.replace(blogEntryPattern, (entry) => entry.replace(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/, "<lastmod>" + archiveLastmod.get(siteUrl + "/blog/") + "</lastmod>"));
let targetArticleEntry = "";
let updatedArticleLastmod = 0;
if (targetArticleSlug) {
  const targetArticlePath = path.join(blogDir, targetArticleSlug, "index.html");
  const modifiedDate = articleModifiedDate(read(targetArticlePath), targetArticleSlug);
  const articleUrl = `${siteUrl}/blog/${targetArticleSlug}/`;
  const articleEntryPattern = new RegExp(`<url>\\s*<loc>${escapeRegExp(articleUrl)}<\\/loc>[\\s\\S]*?<\\/url>`);
  const articleEntryMatch = sitemap.match(articleEntryPattern);
  if (articleEntryMatch) {
    const currentEntry = articleEntryMatch[0];
    const nextEntry = /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/.test(currentEntry)
      ? currentEntry.replace(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/, `<lastmod>${modifiedDate}</lastmod>`)
      : currentEntry.replace(`</loc>`, `</loc><lastmod>${modifiedDate}</lastmod>`);
    if (nextEntry !== currentEntry) {
      sitemap = sitemap.replace(articleEntryPattern, nextEntry);
      updatedArticleLastmod = 1;
    }
  } else {
    targetArticleEntry = `  <url><loc>${articleUrl}</loc><lastmod>${modifiedDate}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`;
  }
}
const generatedPages = pages.slice(1).map((pageCards, index) => `  <url>\n    <loc>${siteUrl}/blog/page/${index + 2}/</loc>\n    <lastmod>${archiveLastmod.get(siteUrl + "/blog/page/" + (index + 2) + "/")}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.6</priority>\n  </url>`).join("\n");
const generatedSitemapEntries = [targetArticleEntry, generatedPages].filter(Boolean).join("\n");
if (generatedSitemapEntries) sitemap = sitemap.replace("</urlset>", `${generatedSitemapEntries}\n</urlset>`);
write(sitemapPath, sitemap);
console.log(`Generated ${pages.length} blog archive page(s), related cards for ${cards.length} article(s), author blocks for ${authorBlocks.found} article page(s) with ${authorBlocks.updated} update(s), ${targetArticleEntry ? 1 : 0} missing sitemap URL(s), and ${updatedArticleLastmod} updated article lastmod value(s).`);
