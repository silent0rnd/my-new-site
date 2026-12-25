// SEO Webmaster v3.16: органические приоритеты, подтверждение URL и контроль усилений.
const SEO_CFG = {
  API_BASE: 'https://api.webmaster.yandex.net/v4',
  SITEMAP_URL: 'https://naklikay.ru/sitemap.xml',
  TOKEN_PROPERTY: 'YANDEX_WEBMASTER_OAUTH',
  TIMEZONE: 'Europe/Moscow',
  PRO_HISTORY_DAYS: 28,
  PRO_REPORT_DAYS: 28,
  QUERY_HISTORY_DAYS: 28,
  CTR_MIN_IMPRESSIONS: 200,
  CTR_MIN_QUERIES: 3,
  OPPORTUNITY_MIN_IMPRESSIONS: 20,
  OPPORTUNITY_MIN_QUERIES: 3,
  OPPORTUNITY_COOLDOWN_DAYS: 28,
  NEW_ARTICLE_MIN_SIGNAL: 20,
  NEW_ARTICLE_MAX_PER_PAGE: 3,
  PRO_PRIORITY_PATHS: [
    '/blog/reklama-psihologicheskogo-centra/',
    '/blog/yandex-direct-dlya-yuridicheskih-uslug/',
    '/blog/reklama-promyshlennogo-oborudovaniya/'
  ],
  PRO_FREE_DAILY_QUOTA: 100,
  PRO_FOLLOWUP_MINUTES: 30,
  AUTO_START_HOUR: 7,
  AUTO_START_MINUTE: 0,
  SETTINGS_LAYOUT_VERSION: 6,
  URL_ALIASES: {
    '/blog/kakoy-ctr-schitaetsya-horoshim-v-yandex-direct':
      '/blog/kakoy-ctr-schitaetsya-horoshim-v-yandex-direkt'
  },
  SHEETS: {
    PHRASES: 'Фразы',
    SUMMARY: 'SEO-сводка',
    GROUPS: 'Группы',
    QUERIES: 'Запросы',
    PAGES: 'Страницы',
    PAGE_HISTORY: 'История страниц',
    URL_DAILY: 'URL-дни',
    QUERY_DAILY: 'Запрос-дни',
    QUERY_COVERAGE: 'Покрытие запросов',
    OPPORTUNITIES: 'Очередь усилений',
    ARTICLE_AUDIT: 'Аудит статей',
    NEW_ARTICLE_CANDIDATES: 'Кандидаты новых статей',
    PROBLEMS: 'Проблемы',
    WEEKLY_HISTORY: 'Недельная история',
    PRO_RAW: 'URL-запросы PRO',
    PRO_COVERAGE: 'PRO-покрытие',
    PRO_REPORT: 'Запросы по страницам',
    SETTINGS: 'Настройки',
    PRIORITIES: 'SEO-приоритеты',
    RANK_CHECKS: 'SEO-замеры',
    DIRECT_SIGNALS: 'SEO-сигналы Директа',
    CHANGE_EFFECT: 'SEO-эффект'
  },
  HEADERS: {
    PRIORITIES: [
      'Очередь месяца', 'Тип', 'Страница', 'URL', 'Решение', 'Следующее действие', 'Контрольный запрос',
      'Связь запроса с URL', 'Регион замера', 'Устройство замера', 'Позиция замера',
      'Конкурирующие URL', 'Показы запроса 28 дн', 'CTR запроса, %', 'Ориентир CTR, %',
      'Потенциал кликов кластера за 28 дн', 'Баллы приоритета', 'Подтверждённые заявки из Директа',
      'Действия из поиска, справочно', 'Дней истории URL', 'Дней истории запросов', 'Полнота',
      'Период', 'Контроль после'
    ],
    RANK_CHECKS: ['Дата замера', 'Запрос', 'Целевой URL', 'URL в выдаче', 'ID региона', 'Устройство', 'Позиция', 'Глубина проверки','Проект','Режим','Индекс региона'],
    DIRECT_SIGNALS: ['Начало периода', 'Конец периода', 'Поисковый запрос', 'Посадочный URL', 'Подтверждённые заявки', 'Источник'],
    CHANGE_EFFECT: [
      'URL', 'Дата публикации', 'Дата переобхода', 'Фиксированный запрос', 'Регион', 'Устройство',
      'До, начало', 'До, конец', 'После, начало', 'После, конец', 'Статус', 'Замеров до',
      'Замеров после', 'Средняя позиция до', 'Средняя позиция после', 'Замеров в ТОП-10 до',
      'Замеров в ТОП-10 после', 'Замеров в ТОП-5 до', 'Замеров в ТОП-5 после',
      'Клики URL до', 'Клики URL после', 'Изменение кликов URL',
      'Клики запроса PRO до', 'Клики запроса PRO после', 'Изменение кликов запроса PRO',
      'Основание дат','Версия HTML','Версия Яндекса','Показы до','Показы после','CTR до, %','CTR после, %','Фраза до, средняя','Фраза после, средняя',
      'ТОП-5 до','ТОП-5 после','ТОП-10 до','ТОП-10 после','ТОП-20 до','ТОП-20 после','Новые запросы','Потерянные запросы',
      'Целевые действия до','Целевые действия после','Клики URL, %','Остальной блог, %','Разница, п.п.','Полнота сравнения'
    ],
    QUERIES: [
      'Группа', 'Запрос', 'Страница', 'URL',
      'Позиция 7 дн', 'Было', 'Δ позиции',
      'Показы 7 дн', 'Было', 'Δ показов, %',
      'Клики 7 дн', 'Было', 'CTR, %', 'Спрос 7 дн', 'Статус'
    ],
    PAGES: [
      'Группа', 'Тип', 'Страница', 'URL', 'Популярный запрос', 'Запросов',
      'Позиция 7 дн', 'Было', 'Δ позиции',
      'Показы 7 дн', 'Было', 'Δ показов, %',
      'Клики 7 дн', 'Было', 'CTR, %', 'Статус',
      'Показы 28 дн', 'Клики 28 дн', 'CTR 28 дн, %', 'Позиция 28 дн',
      'Показы 90 дн', 'Клики 90 дн', 'CTR 90 дн, %', 'Позиция 90 дн',
      'Дней истории 28', 'Дней истории 90'
    ],
    URL_DAILY: [
      'Дата', 'Группа', 'Тип', 'Страница', 'URL',
      'Показы', 'Клики', 'CTR, %', 'Позиция', 'Источник', 'Обновлено'
    ],
    OPPORTUNITIES: [
      'Приоритет', 'Группа', 'Тип', 'Страница', 'URL',
      'Запросов выше 5 до 20', 'Показы запросов 28 дн', 'Клики 28 дн', 'CTR, %',
      'Взвешенная позиция', 'Спрос 28 дн', 'Примеры запросов',
      'Показы URL 28 дн', 'Дней истории 28', 'Дата усиления',
      'Контроль после', 'Статус решения', 'Рекомендация',
      'Основание', 'Период', 'Полнота данных'
    ],
    QUERY_DAILY: [
      'Дата', 'Запрос', 'URL', 'Показы', 'Клики', 'Позиция', 'Спрос', 'Обновлено'
    ],
    QUERY_COVERAGE: ['Дата', 'Статус', 'Запросов', 'Обновлено'],
    ARTICLE_AUDIT: [
      'Приоритет', 'Группа', 'Страница', 'URL', 'Статус решения',
      'Рекомендация', 'Основание', 'Запросов 28 дн', 'ТОП-5', 'ТОП-10',
      'Позиции выше 5 до 10', 'Позиции выше 10 до 20', 'Позиции ниже 20',
      'Показы 28 дн', 'Клики 28 дн', 'CTR 28 дн, %', 'Взвешенная позиция',
      'Спрос 28 дн', 'Дней URL 28', 'Дней запросов 28', 'Визиты 28 дн',
      'Целевые действия 28 дн', 'Дата усиления', 'Контроль после',
      'Период', 'Полнота данных', 'Риск', 'Примеры запросов'
    ],
    NEW_ARTICLE_CANDIDATES: [
      'Приоритет', 'Исходная страница', 'Исходный URL', 'Опорный запрос',
      'Связанные запросы', 'Запросов', 'Показы 28 дн', 'Клики 28 дн',
      'CTR 28 дн, %', 'Спрос 28 дн', 'Взвешенная позиция', 'Дней запросов 28',
      'Статус', 'Рекомендация', 'Основание', 'Риск'
    ],
    GROUPS: [
      'Группа', 'Страниц в карте', 'Реальных запросов',
      'ТОП-3', 'ТОП-10', 'ТОП-30',
      'Показы 7 дн', 'Показы пред. 7 дн', 'Δ показов, %',
      'Клики 7 дн', 'Клики пред. 7 дн',
      'Средняя позиция', 'Было', 'Δ позиции'
    ],
    PROBLEMS: [
      'Приоритет', 'Категория', 'Объект', 'Проблема',
      'Данные', 'Рекомендация', 'Дата / период', 'Источник'
    ],
    WEEKLY_HISTORY: [
      'Дата отчёта', 'Период', 'Показы', 'Клики', 'CTR, %',
      'Средняя позиция', 'Реальных запросов', 'ТОП-10',
      'Страниц в поиске', 'Исключено', 'FATAL', 'CRITICAL', 'Проблем всего'
    ],
    PAGE_HISTORY: [
      'Дата данных', 'Группа', 'Тип', 'Страница', 'URL',
      'Показы', 'Клики', 'CTR, %', 'Позиция', 'Собрано',
      'Период', 'Показы предыдущего периода', 'Клики предыдущего периода',
      'CTR предыдущего периода', 'Позиция предыдущего периода', 'Источник',
      'Строка журнала', 'Дата усиления', 'Что изменили', 'Результат',
      'Контроль после', 'Окно до, дней', 'Статус наблюдения'
    ],
    PRO_RAW: [
      'Дата', 'Группа', 'URL', 'Запрос', 'Регион',
      'Показы', 'Клики', 'Позиция', 'Загружено'
    ],
    PRO_COVERAGE: ['Дата', 'URL', 'Загружено'],
    PRO_REPORT: [
      'URL', 'Страница', 'Запрос', 'Показы', 'Клики', 'CTR, %',
      'Средняя позиция', 'Дней с показами', 'URL-дней в архиве',
      'Первая дата', 'Последняя дата', 'Группа',
      'Период начало', 'Период конец', 'Покрыто URL-дней',
      'Ожидалось URL-дней', 'Покрытие, %', 'Статус данных'
    ]
  }
};

let SITEMAP_SYNC_CACHE = null;
const SEO_DATE_TEXT_CACHE = new Map();

// Проект SEO 3.16. Оперативные решения отделены от подтверждённого эффекта.
function runOrganicReview() {
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(3000)) throw new Error('Выполняется другой сбор');
  try {
    if(getSetting_('PRO_PENDING_TASK_ID') && getSetting_('PRO_STATUS')==='ERROR'){
      const token=getToken_();
      processPendingProExport_(SpreadsheetApp.getActiveSpreadsheet(),token,resolveAccess_(token));
    }
  } catch(e) { console.warn('PRO: '+e.message); } finally { lock.releaseLock(); }
  runMetrikaRefreshSafe_();
  runSeoDecisionReport();
}
function runMetrikaRefreshSafe_() {
  try { runMetrikaRefresh(); } catch (e) { console.warn('Метрика: ' + e.message); }
}

function reviewDay_(day, delta) {
  return isoDate_(addDays_(parseIsoDate_(day), delta));
}

function reviewSheet_(ss, name, headers, rows) {
  const sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getMaxColumns() < headers.length) sh.insertColumnsAfter(sh.getMaxColumns(), headers.length - sh.getMaxColumns());
  const first = sh.getRange(1,1,1,headers.length);
  if(name==='План статей' && sh.getLastRow() && first.getDisplayValues()[0][1]==='Неделя, место') sh.getRange(1,2).setValue(headers[1]);
  if (sh.getLastRow() && first.getDisplayValues()[0].some((v,i) => v && v !== headers[i])) {
    throw new Error('Проверьте заголовки листа ' + name);
  }
  if (!sh.getLastRow()) {
    first.setValues([headers]).setFontWeight('bold').setWrap(true);
    sh.setFrozenRows(1);
    sh.setColumnWidths(1, headers.length, 165);
    sh.setColumnWidth(1, 295);
  }
  if (rows) {
    const zone=headers.indexOf('Диапазон');
    if(zone>=0 && rows.length) {
      ensureRows_(sh,rows.length+1);
      sh.getRange(2,zone+1,rows.length,1).setNumberFormat('@');
    }
    writeRows_(sh, headers, rows.map(row => row.map(v => typeof v === 'string' ? reviewLabel_(v) : v)));
  }
  return sh;
}

function reviewLabel_(value) {
  const text=value.replace(/[\u2011\u2013\u2014]/g,'-').replace(/[\u2190-\u21ff\u27f0-\u27ff\u2794-\u27be]|-{1,2}>|<-{2}|=[>]|&(?:larr|rarr|harr|[lr]Arr|#x219[02]);/gi,', ').replace(/\x60/g,'"');
  return text.startsWith('=')?"'"+text:text;
}

function readReviewRows_(sh, width) {
  return sh && sh.getLastRow() > 1 ? sh.getRange(2,1,sh.getLastRow()-1,width).getValues() : [];
}

function articleTopic_(text) {
  const q = normalizePhrase_(text);
  if (/отключ|удал|отмен|останов/.test(q)) return 'Отключение';
  if (/ошиб|не работа|не показ|нет заяв|причин|почему/.test(q)) return 'Диагностика';
  if (/стоим|сколько стоит|цена|цену|прайс|бюджет|расход/.test(q)) return 'Стоимость';
  if (/сравн|отлич|выбра|лучше|рейтинг/.test(q)) return 'Выбор';
  if (/заказ|нанять|услуги|под ключ/.test(q)) return 'Заказ';
  if (/пример|образец|шаблон/.test(q)) return 'Примеры';
  if (/настро|созда|запуст|добав|подключ|установ|инструкц/.test(q)) return 'Инструкция';
  if (/что такое|что это|зачем|определени/.test(q)) return 'Определение';
  return 'Основная тема';
}

function reviewTokens_(text) {
  return unique_(queryTokens_(String(text).replace(/[^а-яёa-z0-9]+/gi,' '))
    .filter(w => !/^(?:это|такое|что|при|или|202[0-9]|году|год|сколько)$/.test(w))
    .map(w => w.replace(/^(?:стоимость|стоит|цены|цена)$/,'цен').replace(/(?:ями|ами|ого|ему|ах|ов|ый|ая|ия|ие|ую|ой|ы|и|а|е|у)$/,'')));
}

function reviewSimilarity_(a,b) {
  if (!a.length || !b.length) return 0;
  return a.filter(t => b.includes(t)).length / Math.max(a.length,b.length);
}

function reviewBand_(pos) {
  if (!(pos >= 1)) return 'Нет позиции';
  return ['1-3','4-5','6-10','11-20','21-30','31-50','51-100','100+'][[3,5,10,20,30,50,100,Infinity].findIndex(x => pos <= x)];
}

function reviewAdvice_(band) {
  return ({
    '1-3':'Сохранить ответ и заголовки. Проверить падение CTR и актуальность.',
    '4-5':'Сравнить первый ответ и сниппет с ТОП-3. Менять только при подтверждённом пробеле.',
    '6-10':'Сверить сниппет и полноту ответа с ТОП-5. Дополнить недостающий пример.',
    '11-20':'Сопоставить тип страниц ТОП-10, H2 и внутренние ссылки. Закрыть пропущенную задачу.',
    '21-30':'Проверить соответствие основного ответа задаче и глубину раскрытия.',
    '31-50':'Сверить тип выдачи, структуру и целевой URL. Проверить конкуренцию своих страниц.',
    '51-100':'Разобрать весь кластер, спрос и индексирование. Проверить целесообразность переработки.',
    '100+':'Проверить индекс, спрос, тип выдачи и все конкурирующие URL сайта.',
    'Нет позиции':'Проверить индексирование, возраст, спрос Вордстата и выдачу Яндекса. Не считать пропуск позицией за 100.'
  })[band];
}

function reviewState_(reg, meta) {
  const status = String(meta[5] || '');
  if (!reg.enabled) return 'Отключён в реестре';
  if (/^HTTP 3/.test(status)) return 'Редирект';
  if (/^HTTP [45]|Другой canonical/.test(status)) return status;
  return '';
}

function reviewRegistry_(ss, options) {
  const table = articleDateTable_(ss);
  const sh = table.sheet;
  const labels = ['Дата разбора редактором','Месяц назначения','Место в очереди','Заголовки H2 и H3','Ссылки на статьи','Источник группы и фразы','Закреплённые запросы'];
  if (sh.getMaxColumns() < 33) sh.insertColumnsAfter(sh.getMaxColumns(),33-sh.getMaxColumns());
  const hdr = sh.getRange(1,27,1,labels.length);
  if(hdr.getValues()[0][1]==='Неделя назначения') sh.getRange(1,28).setValue(labels[1]);
  if (hdr.getValues()[0].some((v,i)=>v && v!==labels[i])) throw new Error('Проверьте Фразы AA:AG');
  hdr.setValues([labels]).setFontWeight('bold').setWrap(true);
  const extra = sh.getRange(2,27,sh.getLastRow()-1,labels.length).getValues();
  const today = moscowDate_();
  const month = today.slice(0,7)+'-01';
  const result = {sh, extra, today, month, byPath:new Map(), docs:[], sitemap:null};
  try {
    const response = UrlFetchApp.fetch(SEO_CFG.SITEMAP_URL,{muteHttpExceptions:true});
    const urls = readSitemapUrls_(response.getContentText());
    if (response.getResponseCode() === 200 && urls.length) { result.sitemap = new Set(urls); }
  } catch(e) { console.warn('Sitemap: '+e.message); }
  const groups = {}, phrases = [];
  options.registry.forEach(reg=>{
    const path = canonicalPath_(reg.url);
    const meta = table.rows[reg.row-1], saved = extra[reg.row-2];
    const state = reviewState_(reg,meta);
    if(reviewContent_(reg) && options.controls && options.controls.has(reg.url)) reg.phrase=options.controls.get(reg.url)[0]||reg.phrase;
    const info = {reg,path,meta,saved,state,first:normalizeDateText_(meta[0]),last:normalizeDateText_(saved[0]),prior:normalizeDateText_(saved[1])};
    result.byPath.set(path,info);
    if (!reviewContent_(reg) || state || (result.sitemap && !result.sitemap.has(reg.url))) return;
    if (reg.outline!=null) { saved[3]=reg.outline; saved[4]='HTML | '+(reg.outlinks || ''); }
    const items = Object.values(options.queryWindows[path] || {}).filter(q=>q.impressions>0).sort((a,b)=>b.impressions-a.impressions);
    const title = String(reg.page).split(/:| - |\? /)[0].replace(/ в 202\d году.*$/,'').trim();
    if (!reg.group) {
      reg.group = /продвижен|реклам|привлеч|клиент|заявк|заказ|стоим|бюджет|директолог/i.test(title) ? 2 : 3;
      (groups[reg.group] || (groups[reg.group]=[])).push('B'+reg.row);
      saved[5] = 'Группа по теме, проверить';
    }
    if (!reg.phrase && title && !/[{}]/.test(title)) {
      const match = items.find(q=>reviewSimilarity_(reviewTokens_(title),reviewTokens_(q.query))>=0.65);
      reg.phrase = match ? match.query : title.toLowerCase();
      phrases.push(reg);
      saved[5] = [saved[5],match?'Фраза Вебмастера, проверить':'Гипотеза по заголовку'].filter(Boolean).join('. ');
    }
    if (!saved[6] && items.length) {
      const ordered=items.slice().sort((a,b)=>Number(b.position>0 && b.position<=5)-Number(a.position>0 && a.position<=5)||b.impressions-a.impressions);
      saved[6]=unique_(ordered.slice(0,2).concat(items).map(q=>q.query)).filter(q=>normalizePhrase_(q)!==normalizePhrase_(reg.phrase)).slice(0,5).join(' | ');
    }
    info.linksKnown=reg.outline!=null || (saved[3] && String(saved[4]).startsWith('HTML | '));
    info.sections=String(saved[3]||'').split(' | ').filter(Boolean).map(text=>({text,tokens:reviewTokens_(text),topic:articleTopic_(text)}));
    info.tokens=reviewTokens_(title+' '+reg.phrase);
    result.docs.push(info);
  });
  Object.keys(groups).forEach(g=>sh.getRangeList(groups[g]).setValue(Number(g)));
  // Only fill empty cells. Do not write the rest of the manual registry.
  const ranges = [];
  phrases.forEach(reg=>{
    let block=ranges[ranges.length-1];
    if (!block || block.start+block.rows.length!==reg.row) { block={start:reg.row,rows:[]};ranges.push(block); }
    block.rows.push([reg.phrase.startsWith('=') ? "'"+reg.phrase : reg.phrase]);
  });
  ranges.forEach(b=>sh.getRange(b.start,5,b.rows.length,1).setValues(b.rows));
  return result;
}

function reviewEvidence_(path,key,tracks,pro,start,end) {
  const urls=pro.get(key)||new Map(), others=new Map(), samples=[];
  urls.forEach((v,u)=>{if(u!==path) others.set(u,v.url);});
  (tracks.get(JSON.stringify([path,key]))||[]).forEach(t=>{
    const latest=Array.from(t.samples.values()).filter(s=>s.date>=start && s.date<=end).sort((a,b)=>b.date.localeCompare(a.date))[0];
    if (!latest) return;
    samples.push(Object.assign({region:t.region,device:t.device,mode:t.mode,project:t.project,trend:monthlyTrend_(t,latest)},latest));
    if (latest.actual && latest.actual!==path) others.set(latest.actual,latest.url);
  });
  const sample=samples.length===1?samples[0]:null;
  const miss=samples.some(s=>s.actual!==path || s.conflict);
  const conflict=miss || others.size>0;
  const status=others.size && !miss?'Другой URL по запросу. Сверить повторяемость и интент':miss && samples.length>1?'Расхождение адресов по условиям':samples.length>1?'Раздельные замеры по регионам и устройствам':
    sample ? sample.conflict?'Противоречивые замеры':sample.actual===path?'Подтверждено замером':
    sample.actual?'В замере другой URL':'Не найден в замере'+(sample.depth?' до '+sample.depth:' (глубина неизвестна)'):
    urls.has(path)?'Есть пара в PRO':'Подсказка Вебмастера';
  return {sample, samples, status, conflict, confirmed:!conflict && (samples.length>0 || urls.has(path)), alternatives:Array.from(others.values())};
}

function reviewSlot_(band) {
  return ({'4-5':1,'6-10':1,'11-20':2,'21-30':3,'31-50':3,'51-100':4,'100+':4})[band]||5;
}

function reviewContent_(reg) {
  return reg && ['Статья','Кейс'].includes(reg.type);
}

function reviewLinks_(html,url) {
  const links=new Set();
  for (const tag of String(html).match(/<a\b[^>]*>/gi)||[]) {
    const m=tag.match(/\shref\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i);
    if(!m) continue;
    let href=(m[1]||m[2]||m[3]).trim().split(/[?#]/)[0];
    if(!href || /^(?:(?:https?:)?\/\/)(?!(?:www\.)?naklikay\.ru\/)/i.test(href)) continue;
    href=href.replace(/^(?:https?:)?\/\/(?:www\.)?naklikay\.ru/i,'');
    if(/^[a-z]+:/i.test(href)) continue;
    const parts=href.startsWith('/')?[]:url.replace(/^https?:\/\/[^/]+/,'').split('/').slice(0,-1).filter(Boolean);
    for(const segment of href.split('/')) {
      if(segment==='..') parts.pop();
      else if(segment && segment!=='.') parts.push(segment);
    }
    const p='/'+parts.join('/').replace(/\/index\.html$/i,'');
    if(/^\/(?:blog|cases)\/[a-z0-9-]+$/i.test(p)) links.add(canonicalPath_(p));
  }
  return Array.from(links).join(' | ');
}

function reviewRotate_(cards,month) {
  const chosen=cards.filter(c=>c.available).sort((a,b)=>
    Number(b.commercial||0)-Number(a.commercial||0) || a.group-b.group ||
    b.score-a.score || a.url.localeCompare(b.url));
  chosen.forEach((c,i)=>{ c.row[0]=i+1; c.info.saved[1]=month; c.info.saved[2]=i+1; });
  return chosen;
}

function monthlyDecision_(x) {
  const {info,hold,technical,issues,evidence,signal,extra,pos,lowCtr,t28,end,section,query}=x;
  const reg=info.reg, isCase=reg.type==='Кейс';
  const typeHelp=isCase?'Проверить задачу клиента, условия, подтверждение результата, применимость и способ связи.':
    'Проверить первый ответ, пример и переход к подходящему кейсу.';
  const impressions=Number(signal&&signal.impressions)||0;
  const verified=Boolean(extra && extra.verified && extra.url===reg.url && extra.gap && Number(extra.count)>0 &&
    /^(?:совпадает|подтверждено|да|релевантно)$/i.test(String(extra.verdict).trim()));
  const enough=Boolean(info.first && info.first<=reviewDay_(end,-27) && x.fresh && (t28!=='Нет двух окон'||x.twoWeeks));
  const reason=issues.join('. ');
  if(technical || evidence.conflict || issues.length)
    return ['Проверить причину',reason+'. '+(hold?'Сохранить правку на контроле. ':'')+'Сверить точный URL, индекс и повторяемость сигнала по одинаковым условиям.'];
  if(hold) return ['Наблюдать','Сверить дату публикации, переобход и 28 полных дней после него. Повторно не править.'];
  if(!enough) return ['Наблюдать',(!info.first?'Проверить первую публикацию. ':!x.fresh?'Дождаться свежих данных Вебмастера. ':'Проверить возраст 28 дней и два полных периода по 7 дней. ')+'Последний день архива '+end+'.'];
  if(!(pos>0) || (!verified && !impressions)) return ['Наблюдать','Недостаточно данных по запросу. Сверить спрос и целевой адрес.'];
  if(pos<=3 && !lowCtr && !verified) return ['Оставить без изменений','Сохранить заголовок и сильные ответы по фразе «'+query+'».'];
  if(!verified && impressions<SEO_CFG.OPPORTUNITY_MIN_IMPRESSIONS)
    return ['Наблюдать','Мало показов по фразе «'+query+'». Дождаться подтверждения спроса.'];
  const action=(section?'Раздел «'+section+'». ':'Запрос «'+query+'». ')+(lowCtr?'Сверить сниппет и состав выдачи. ':'')+typeHelp;
  if(verified && evidence.confirmed && t28!=='Нет двух окон') return ['Править',action+' '+extra.gap];
  return ['Проверить причину',action+' Сверить целевой URL и органический ТОП-10 Яндекса до правки.'];
}

function monthlyBrief_(card,query,signal,band,source,t28,extra,start,end) {
  const p=card.plan, c=card.info, isEdit=p[17]==='Править';
  return [card.row[0],card.url,c.reg.type,p[17],query,p[5],start+' - '+end,source,
    p[6],band,signal?signal.impressions:'',signal?signal.clicks:'',t28,p[25],
    isEdit?'Подтверждена связь и сверена выдача':'Нужна проверка',p[18],
    extra&&extra.verified?extra.competitors:'Нет сверенной выдачи',p[19],p[12]||'Сохранить подтверждённые результаты и работающие ответы',
    'Сравнить клики и показы за 28 дней до публикации и 28 дней со следующего дня после переобхода',p[24],p[9]];
}

function monthlyTrend_(track,latest) {
  const prev=Array.from(track.samples.values()).filter(v=>v.date<latest.date && !v.conflict &&
    v.date.slice(0,7)===reviewDay_(latest.date.slice(0,7)+'-01',-1).slice(0,7)).sort((a,b)=>b.date.localeCompare(a.date))[0];
  if(!prev || latest.conflict) return 'Нет сопоставимого прошлого месяца';
  return 'Было '+prev.date+' '+(prev.position||'вне глубины')+' '+(prev.actual||'')+
    (prev.position && latest.position && prev.actual===latest.actual?' Изменение '+(prev.position-latest.position):'');
}

function reviewPlan_(ss,o,priorities,ranks,pro,days) {
  const ctx=o.review, end=o.periods.current.end, today=ctx.today;
  const byPair=new Map();
  ranks.forEach(t=>{
    const k=JSON.stringify([t.target,t.query]);
    if(!byPair.has(k)) byPair.set(k,[]);
    byPair.get(k).push(t);
  });
  const samples=new Map(), cards=[], plans=[], urgent=[], intents=[];
  days.forEach(r=>{
    const path=canonicalPath_(r[4]), d=normalizeDateText_(r[0]);
    if(!samples.has(path)) samples.set(path,new Map());
    if(d && r[5]!=='' && r[6]!=='') samples.get(path).set(d,[Number(r[5]),Number(r[6])]);
  });
  const pageIndex=new Map(o.pageModels.map(p=>[canonicalPath_(p.url),p]));
  priorities.forEach(row=>{
    row[0]='';
    if(!['Статья','Кейс'].includes(row[1])) return;
    const path=canonicalPath_(row[3]), info=ctx.byPath.get(path);
    if(!info) return;
    const {reg,saved,state,meta}=info;
    if(ctx.sitemap && !ctx.sitemap.has(reg.url)) {
      urgent.push([reg.url,state||'Точного URL нет в sitemap','','',meta[3],'Сверить адрес с реестром',today]);
      return;
    }
    const page=pageIndex.get(path)||{};
    const change=findLatestEnhancement_(o.journal,reg.url,today);
    const q=o.queryWindows[path]||{};
    const all=Object.values(q).filter(v=>v.impressions>0).sort((a,b)=>b.impressions-a.impressions);
    const control=(o.controls||new Map()).get(reg.url)||[];
    const pinned=unique_([control[0]||reg.phrase].concat(control).concat(String(saved[6]||'').split(' | ')).filter(Boolean));
    const key=normalizePhrase_(row[6]||reg.phrase);
    const evidence=reviewEvidence_(path,key,byPair,pro,reviewDay_(today,-34),today);
    const signal=q[key];
    const sample=evidence.sample;
    const mismatch=sample && sample.actual===path && signal && signal.impressions && signal.position>0 &&
      ((sample.position<=10 && signal.position>20)||(sample.position>20 && signal.position<=10));
    if(mismatch) {
      evidence.conflict=true;
      evidence.status='Сильное расхождение замера и средней позиции';
    }
    const pos=evidence.conflict?null:sample?sample.position:signal && signal.impressions?signal.position:null;
    const band=reviewBand_(pos);
    const protect=all.filter(v=>v.position>0 && v.position<=5).map(v=>v.query);
    const weak=all.filter(v=>v.position>5);
    const issues=[];
    const history=samples.get(path)||new Map();
    const trend=n=>{
      const a=[0,0],b=[0,0];
      for(let i=0;i<n*2;i++){
        const d=ctx.calendar[i], v=history.get(d);
        if(!v || d<info.first) return 'Нет двух окон';
        const s=i<n?a:b;
        s[0]+=v[0];s[1]+=v[1];
      }
      if(n===7 && b[0]>0 && !a[0]) issues.push('Потеря показов');
      else if(n===7 && ((b[0]>=20 && a[0]<=b[0]*0.6)||(b[1]>=5 && a[1]<=b[1]/2))) issues.push('Резкое падение');
      return 'Показы '+b[0]+' / '+a[0]+', клики '+b[1]+' / '+a[1];
    };
    const t7=trend(7),t28=trend(28);
    if(state) issues.push(state);
    if(ctx.sitemap===null) issues.push('Нет проверки sitemap');
    if(!state && page.inSearch===false) issues.push('Не подтверждено присутствие в поиске');
    if(meta[5] && !['HTML проверен','Нет dateModified'].includes(meta[5]) && !state) issues.push(meta[5]);
    if(evidence.conflict) issues.push(evidence.status+(evidence.alternatives.length?' ('+evidence.alternatives.join(', ')+')':''));
    if(change && change.localPending && change.date<reviewDay_(today,-7)) issues.push('Сверить версию с журналом');
    if(change && change.liveVersion && !change.searchVersion && !change.recrawlDate && change.liveVersion<reviewDay_(today,-28)) issues.push('Проверить версию в Яндексе');
    const hold=change && (change.localPending || hasUnconfirmedSeoPublication_(change,end) || articleUnderObservation_(change,end));
    const technical=state || page.inSearch===false || issues.includes('Нет в sitemap');
    const source=sample || evidence.samples.length || signal || evidence.conflict || evidence.confirmed ? evidence.status : 'Нет наблюдения по фразе';
    const details=evidence.samples.map(s=>[s.date,s.region,s.device,s.actual||'не найден',s.position||'',s.depth?'глубина '+s.depth:'',s.mode,s.project,s.trend].join(' ')).join(' | ');
    row[7]=source;
    if(evidence.conflict) row[15]='';
    if(issues.length) urgent.push([reg.url,issues.join('. '),t7,meta[5],meta[3],hold?'Только проверка, правка на контроле':'Проверить статус и причины до правки',today]);
    const peers=ctx.docs.filter(doc=>doc.path!==path && doc.linksKnown && !String(doc.saved[4]).split(' | ').includes(path))
      .map(doc=>[reviewSimilarity_(doc.tokens,info.tokens||[]),doc.path]).filter(v=>v[0]>=0.35).sort((a,b)=>b[0]-a[0]).slice(0,3).map(v=>v[1]);
    const last=info.last, prior=info.prior;
    const group=reviewSlot_(band);
    const card={row,info,url:reg.url,group,score:Number(row[16])||0,commercial:reg.type==='Кейс'||Number(reg.group)<=2};
    cards.push(card);
    const subject=articleTopic_(row[6]);
    const extra=ctx.external.get(key);
    const next=today.slice(0,7)+'-25';
    const section=reviewSection_(info,row[6]);
    const decision=monthlyDecision_({info,hold,technical,issues,evidence,signal,extra,pos,lowCtr:o.lowCtr&&o.lowCtr.has(path),twoWeeks:t7!=='Нет двух окон',t28,end,section,query:row[6],fresh:end>=reviewDay_(today,-10)});
    row[4]=decision[0];row[5]=decision[1];
    card.available=decision[0]==='Править'||(decision[0]==='Проверить причину' && !issues.length);
    card.brief=[row[6],signal,band,source,t28,extra,o.periods.current.start,end];
    const plan=[reg.url,'',control[0]||reg.phrase,(control.length?control:pinned).slice(1,5).join(' | '),row[6],subject,pos?round2_(pos):'',band,source,details,t7,t28,
      protect.join(' | ').slice(0,40000),weak.slice(0,12).map(v=>v.query+' ('+round2_(v.position)+')').join(' | '),
      signal?signal.demand:'',row[15],issues.join('. '),decision[0],decision[1],peers.join(' | '),
      extra?extra.competitors:'Нет сверенной выдачи',extra?extra.gap:'',last,next,row[23],row[21],control.length?'Запросы Топвизора, столбец I':saved[5],
      meta[0],meta[1],meta[2],meta[3],prior,extra?extra.season:'',reg.type,o.contacts&&o.contacts.has(reg.url)?o.contacts.get(reg.url):'Нет данных об обращениях по этой странице',row[18],o.sourceStatus?o.sourceStatus(path):''];
    plans.push(plan);
    card.plan=plan;
    const queries=new Map(all.filter(v=>!/[{}]/.test(v.query)).map(v=>[normalizePhrase_(v.query),v]));
    ranks.forEach(t=>{if(t.target===path) pinned.push(t.query);});
    pinned.forEach(query=>{if(!/[{}]/.test(query) && !queries.has(normalizePhrase_(query))) queries.set(normalizePhrase_(query),{query});});
    queries.forEach((v,k)=>{
      const ev=reviewEvidence_(path,k,byPair,pro,reviewDay_(today,-34),today);
      const p=ev.conflict?null:ev.sample?ev.sample.position:v.position;
      const zone=reviewBand_(p);
      const topic=articleTopic_(v.query);
      const found=reviewSection_(info,v.query);
      const action=state?'Проверить URL':ev.conflict?'Проверить расхождение':hold?'Наблюдать без повторной правки':
        technical?'Проверить индекс и URL':p>0 && p<=5?'Защитить ответ':!p?'Проверить спрос и индекс':found?'Уточнить раздел': 'Сверить интент и необходимость H2';
      intents.push([reg.url,v.query,topic,p?round2_(p):'',zone,ev.samples.length||ev.conflict||v.impressions?ev.status:'Нет данных',
        blankIfNull_(v.impressions),blankIfNull_(v.clicks),blankIfNull_(v.demand),found,action,reviewAdvice_(zone),ev.alternatives.join(' | '),
        ev.samples.map(s=>[s.date,s.region,s.device,s.actual||'не найден',s.position||'',s.depth||'',s.mode,s.project,s.trend].join(' ')).join(' | ')]);
    });
  });
  const chosen=reviewRotate_(cards,ctx.month);
  chosen.forEach(c=>{c.plan[1]=c.row[0];c.plan[31]=ctx.month;});
  cards.forEach(c=>{
    if(c.plan[23]<=today) c.plan[23]=reviewDay_(today.slice(0,7)+'-01',32).slice(0,7)+'-25';
    if(c.plan[24] && c.plan[24]>c.plan[23]) c.plan[23]=c.plan[24];
  });
  const planned=new Set(plans.map(p=>p[0]));
  if(ctx.sitemap) ctx.sitemap.forEach(url=>{
    if(!/^https:\/\/naklikay\.ru\/(?:blog|cases)\/[a-z0-9-]+\/$/.test(url)||planned.has(url)) return;
    const missing=Array(37).fill('');
    missing[0]=url;missing[17]='Проверить причину';missing[18]='Сверить точный адрес в реестре';missing[33]=inferPageType_(canonicalPath_(url));
    plans.push(missing);urgent.push([url,'Нет точной записи в реестре','','','','Сверить URL',today]);
  });
  reviewSheet_(ss,'Задания SEO',['Место','URL','Тип','Решение','Запрос','Интент','Период','Основание','Позиция','Диапазон','Показы','Клики','Два периода','Полнота','Уверенность','Проверка или правка','ТОП-10','Похожие страницы без ссылки','Сохранить','Ожидаемый результат и контроль','Контроль после','Замеры по условиям'],chosen.map(c=>monthlyBrief_(c,...c.brief)));
  cards.forEach(c=>{
    if(c.info.prior===ctx.month && !c.row[0]) c.info.saved[2]='';
  });
  ctx.sh.getRange(2,28,ctx.extra.length,6).setValues(ctx.extra.map(r=>r.slice(1)));
  const sort=(a,b)=>(a||Infinity)-(b||Infinity);
  priorities.sort((a,b)=>sort(a[0],b[0]));
  plans.sort((a,b)=>sort(a[1],b[1]));
  reviewSheet_(ss,'План статей',['URL','Месяц, место','Основная фраза','Дополнительные фразы','Фокус разбора','Задача читателя','Позиция фокуса','Диапазон','Источник','Условия замеров','7 дней, было / стало','28 дней, было / стало','Защитить ТОП-5','Запросы вне ТОП-5','Спрос Вебмастера','Потенциал кликов','Сигналы','Решение','Что проверить и изменить','Возможные доноры ссылок','Конкуренты','Пробел в ответе','Разбор редактором','Плановая проверка','Контроль правки','Полнота','Происхождение фразы','Первая публикация','Изменено в HTML','Версия замечена','Версия в поиске','Последнее назначение','Сезонность','Тип','Обращения','Действия Метрики, справочно','Состояние источников'],plans);
  reviewSheet_(ss,'Разбор запросов',['URL','Запрос','Интент, гипотеза','Позиция','Диапазон','Источник','Показы запроса','Клики запроса','Спрос','Похожий раздел','Решение','Метод проверки','Другие URL','Замеры по условиям'],intents);
  reviewSheet_(ss,'Срочные проверки',['URL','Сигнал','7 дней, было / стало','Статус HTML','Версия в поиске','Действие','Дата анализа'],urgent);
}

function reviewSection_(info,query) {
  if(!info || !info.sections) return '';
  const tokens=reviewTokens_(query), topic=articleTopic_(query);
  const hits=info.sections.filter(s=>s.topic===topic).map(s=>[reviewSimilarity_(tokens,s.tokens),s.text]).sort((a,b)=>b[0]-a[0]);
  return hits.length && hits[0][0]>=0.48 ? hits[0][1] : '';
}

function reviewOutside_(ss) {
  const sh=reviewSheet_(ss,'Внешний спрос',['Запрос','Частотность','Источник','Дата','Регион','Целевой URL','Конкуренты ТОП-10','Пробел в ответе','Сезонность','Проверка интента','Устройство','ТОП-10 основной фразы']);
  const map=new Map();
  try {
    const ws=SpreadsheetApp.openById('1cd_7zAU0UdCV-M0wN3Rzh_IZ79Xp5FWH9plzR0sKNd0');
    const settings=ws.getSheetByName('Настройки');
    const keys=settings.getRange(1,1,settings.getLastRow(),1).getValues().map(r=>r[0]);
    const read=k=>keys.includes(k)?settings.getRange(keys.indexOf(k)+1,2).getValue():'';
    const region=read('REGION'),date=articleDay_(read('LAST_RUN'),moscowDate_());
    const archive=readReviewRows_(ws.getSheetByName('Использованные темы'),2);
    map.history=new Map(archive.map(r=>[normalizePhrase_(r[0]),r[1]]));
    if(region && date) readReviewRows_(ws.getSheetByName('Кандидаты'),7).forEach(r=>{
      const k=normalizePhrase_(r[2]);
      if(k && Number(r[5])>0) map.set(k,{query:r[2],count:Number(r[5]),region,date,source:r[6]||'Wordstat SEO',url:'',competitors:'',gap:'',season:''});
    });
    sh.getRange(1,1).setNote('Wordstat SEO. Дата последнего сбора '+date+'. Запросов с частотностью '+map.size+'. Исторических решений '+archive.length+'.');
  } catch(e) { sh.getRange(1,1).setNote('Wordstat SEO недоступен. Используются введённые данные. '+e.message); }
  readReviewRows_(sh,12).forEach(([query,count,source,date,region,url,competitors,gap,season,verdict,device,main])=>{
    const key=normalizePhrase_(query);
    if(!key || !source || !region || !articleDay_(date,moscowDate_()) || count==='' || !(Number(count)>=0)) return;
    const links=s=>unique_(String(s).split(/[\s|]+/).filter(v=>/^https?:\/\//.test(v))).slice(0,10);
    const urls=links(competitors), primary=links(main);
    const overlap=urls.filter(u=>primary.includes(u)).length;
    const verified=urls.length===10 && primary.length===10 && device && normalizeDateText_(date)>=reviewDay_(moscowDate_(),-35);
    const record={query,count:Number(count),source,date,region,url,competitors,gap,season,verdict,device,verified,overlap};
    if(!map.has(key) || normalizeDateText_(date)>normalizeDateText_(map.get(key).date)) map.set(key,record);
  });
  return map;
}

function reviewCandidates_(rows,o) {
  const ctx=o.review;
  const seen=new Set(), output=[];
  ctx.external.forEach((v,k)=>{
    if(v.count>0 && !rows.some(r=>normalizePhrase_(r[3])===k)) rows.push(['Средний','Внешний спрос',v.url,v.query,v.query,1,'','','','','',o.queryCoverageDays,'','','','']);
  });
  rows.forEach(row=>{
    const key=normalizePhrase_(row[3]), path=canonicalPath_(row[2]);
    const info=ctx.byPath.get(path);
    if(info && info.state) return;
    const topic=articleTopic_(key), tokens=reviewTokens_(key);
    const signature=topic+'|'+tokens.slice().sort().join(' ');
    if(seen.has(signature)) return;
    seen.add(signature);
    const ext=ctx.external.get(key);
    const hits=ctx.docs.map(d=>[reviewSimilarity_(tokens,d.tokens),d]).sort((a,b)=>b[0]-a[0]);
    const owner=hits.find(x=>x[0]>=0.65 && x[1].path!==path);
    const section=reviewSection_(info,key);
    const alternate=ctx.docs.find(d=>d.path!==path && reviewSection_(d,key));
    const other=alternate || (owner && owner[1]);
    const previous=ctx.external.history && ctx.external.history.get(key);
    const separate=ext && ext.count>0 && ext.verified && ext.overlap<=3 && ext.verdict==='Самостоятельный' && ext.gap && !/Уже есть|Не использовать|Объединено/.test(previous||'');
    row[12]=section?'Уточнить существующий раздел':other?'Проверить соседнюю страницу':
      ext && ext.verified && (ext.overlap>=6 || ext.verdict==='Совпадает')?'Усилить текущую статью':
      separate?'Новая статья после редакционной проверки':'Проверить спрос и интент';
    row[13]=section?'Сверить раздел «'+section+'» с ТОП-10. Не создавать дубль.':
      other?'Сверить назначение '+other.reg.url+' и внутренние ссылки. Один замер не доказывает конфликт.':
      separate?'Проверить самостоятельный ответ: '+ext.gap:
      'Сравнить две выдачи Яндекса в одном регионе. При общей задаче дополнить H2, при отдельной проверить спрос и все URL.';
    row[14]=topic+'. '+(ext?ext.source+', '+ext.region+', '+normalizeDateText_(ext.date)+', частотность '+ext.count+
      (ext.verified?', общих URL '+ext.overlap+'/10':''):'Нет внешней проверки')+'. Покрытие запросов '+o.queryCoverageDays+'/28.';
    row[15]=(previous?'Ранее в Wordstat SEO: '+previous+'. ':'')+'Проверить связанные темы и посадочные страницы до создания. '+(ext?String(ext.competitors):'');
    output.push(row);
  });
  return output;
}

function reviewQueryHistory_(ss,first) {
  const sh=ss.getSheetByName(SEO_CFG.SHEETS.QUERY_DAILY);
  const latest=new Map();
  const size=sh.getLastRow();
  for(let offset=2;offset<=size;offset+=12000) sh.getRange(offset,1,Math.min(12000,size-offset+1),8).getValues().forEach(r=>{
    const d=normalizeDateText_(r[0]), p=canonicalPath_(r[2]);
    if(!d || !r[1] || !r[2] || d<(first.get(p)||'')) return;
    const k=queryDailyKey_(d,r[1],r[2]);
    const old=latest.get(k);
    if(!old || r[7]>=old[7]) latest.set(k,r);
  });
  const result=[];
  latest.forEach(r=>{if(Number(r[3])>0 || Number(r[4])>0 || Number(r[6])>0) result.push(r);});
  return result;
}

function reviewChanges_(journal) {
  return journal.map(c=>{
    if(c.localPending || !c.liveVersion) return c;
    const exact=c.publicationDate && c.recrawlDate && c.recrawlDate>=c.publicationDate;
    if(exact) return c;
    const pub=c.publicationDate||c.liveVersion;
    return Object.assign({},c,{publicationDate:pub,recrawlDate:c.searchVersion>=pub?c.searchVersion:'',
      estimated:true,exactPublication:c.publicationDate});
  });
}

function reviewImpact_(ss, effect, daily, queries, o) {
  const end=o.periods.current.end;
  const days=new Map(), metrics=new Map(), keywords=new Map(), baseline=new Map();
  const full=new Set(readReviewRows_(ss.getSheetByName('Покрытие запросов'),2).filter(r=>r[1]==='Полная загрузка' && !o.analyticsTruncated).map(r=>normalizeDateText_(r[0])));
  daily.forEach(r=>{
    const d=normalizeDateText_(r[0]),path=canonicalPath_(r[4]);
    if(!d || r[5]==='' || r[6]==='') return;
    if(!days.has(path)) days.set(path,new Map());
    days.get(path).set(d,[Number(r[5]),Number(r[6])]);
  });
  queries.forEach(r=>{
    const path=canonicalPath_(r[2]);
    if(!keywords.has(path)) keywords.set(path,[]);
    if(Number(r[3])>0) keywords.get(path).push([normalizeDateText_(r[0]),normalizePhrase_(r[1]),Number(r[3]),toNumberOrNull_(r[5])]);
  });
  readReviewRows_(ss.getSheetByName('История Метрики'),17).forEach(r=>{
    if(r[16]!=='' && r[16]!=null) metrics.set(canonicalPath_(r[5])+'|'+r[1],r[16]);
  });
  const calc=(path,from,to)=>{
    if(!from || !to || to>end) return null;
    const list=dateRange_(from,to), map=days.get(path);
    if(list.length!==28 || !map || !list.every(d=>map.has(d))) return null;
    const imp=list.reduce((s,d)=>s+map.get(d)[0],0), clicks=list.reduce((s,d)=>s+map.get(d)[1],0);
    const q=new Map(), complete=list.every(d=>full.has(d));
    if(complete) (keywords.get(path)||[]).forEach(([d,k,n,p])=>{
      if(d<from || d>to || !(p>=1)) return;
      const v=q.get(k)||[0,0];v[0]+=n;v[1]+=p*n;q.set(k,v);
    });
    const pos=new Map();q.forEach(([n,w],k)=>pos.set(k,w/n));
    return {imp,clicks,ctr:imp?round2_(clicks*100/imp):'',pos,complete,goals:metrics.get(path+'|'+from+' - '+to)};
  };
  effect.forEach(row=>{
    const path=canonicalPath_(row[0]), a=calc(path,row[6],row[7]);
    const b=/ещё одна правка/.test(row[10])?null:calc(path,row[8],row[9]);
    const k=normalizePhrase_(row[3]);
    const field=(v,name)=>v && v[name]!=null?v[name]:'';
    const top=(v,n)=>v && v.complete?Array.from(v.pos.values()).filter(p=>p<=n).length:'';
    const diff=(v,w)=>v && w && v.complete && w.complete?Array.from(v.pos.keys()).filter(q=>!w.pos.has(q)).join(' | ').slice(0,35000):'';
    const fixed=v=>v && v.pos.has(k)?round2_(v.pos.get(k)):'';
    const pivot=row[6]+'|'+row[8];
    if(a && b && !baseline.has(pivot)){
      let x=0,y=0;
      const dates=dateRange_(row[6],row[7]).concat(dateRange_(row[8],row[9]));
      o.review.docs.forEach(doc=>{
        const m=days.get(doc.path);
        if(m && dates.every(d=>m.has(d))) dates.forEach((d,i)=>{if(i<28)x+=m.get(d)[1];else y+=m.get(d)[1];});
      });
      baseline.set(pivot,[x,y]);
    }
    const [x,y]=baseline.get(pivot)||[0,0];
    const blog=a && b && x>a.clicks?round2_(100*((y-b.clicks)/(x-a.clicks)-1)):'';
    const delta=a && b && a.clicks?round2_(100*(b.clicks/a.clicks-1)):'';
    row.push(field(a,'imp'),field(b,'imp'),field(a,'ctr'),field(b,'ctr'),fixed(a),fixed(b),
      top(a,5),top(b,5),top(a,10),top(b,10),top(a,20),top(b,20),diff(b,a),diff(a,b),
      field(a,'goals'),field(b,'goals'),delta,blog,delta!=='' && blog!==''?round2_(delta-blog):'',
      a&&b?(a.complete&&b.complete?'Окна URL и запросов полные. Привязка запросов ориентировочная':'Полные окна URL, запросы неполные'):'Нет двух полных окон URL');
  });
}

function reviewProSet_(ss) {
  const paths=getProPriorityPaths_();
  if(!ss || !ss.getSheetByName) return paths;
  const rows=readReviewRows_(ss.getSheetByName('SEO-приоритеты'),24);
  rows.filter(r=>r[0] || /распределение|Сверить источники/.test(r[4])).forEach(r=>paths.add(canonicalPath_(r[3])));
  rows.filter(r=>/Наблюдение/.test(r[4])).sort((a,b)=>Number(b[12])-Number(a[12])).slice(0,15).forEach(r=>paths.add(canonicalPath_(r[3])));
  return paths;
}

function articleFirstDates_(ss) {
  const sh=ss.getSheetByName('Фразы'), first=new Map();
  if(sh.getLastRow()>1) sh.getRange(2,6,sh.getLastRow()-1,15).getValues().forEach(r=>{
    if(r[0] && r[14]) first.set(canonicalPath_(r[0]),normalizeDateText_(r[14]));
  });
  return first;
}

function onOpen() {
  try {
    ensureSettingsLayout_();
    ensureProHistorySheets_();
    ensureEnhancementJournalV312_();
    hideTechnicalSheets_();
  } catch (ignore) {}

  SpreadsheetApp.getUi()
    .createMenu('SEO аудит')
    .addItem('1. Обновить SEO-данные сейчас', 'runSeoRefresh')
    .addItem('Обновить данные Метрики', 'runMetrikaRefresh')
    .addItem('Отчёт по запросам из PRO', 'rebuildProQueryReport')
    .addItem('Проверить Метрику и пересчитать план', 'runOrganicReview')
    .addItem('Пересчитать приоритеты и эффект', 'runSeoDecisionReport')
    .addItem('Проверить Топвизор без списаний', 'prepareTopvisor')
    .addItem('Настроить облачный ночной запуск Топвизора', 'configureTopvisorNightly')
    .addItem('Обновить список страниц без запросов Топвизора', 'refreshTopvisorCoverage')
    .addItem('Добавить регионы и запросы Топвизора без списаний', 'setupTopvisor')
    .addItem('Подготовить листы версии 3.14', 'prepareV314Sheets')
    .addSeparator()
    .addItem('2. Включить автообновление', 'installAutomation')
    .addItem('3. Отключить автообновление', 'removeAutomation')
    .addToUi();
}

function ensureEnhancementJournalV312_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const name = 'Журнал усилений';
  let sheet = ss.getSheetByName(name);
  const headers = [
    'Что изменили', 'Когда', 'Результат', 'Ссылка', 'Группа', 'Контроль после',
    'Окно до, дней', 'Показы до', 'Клики до', 'CTR до, %', 'Позиция до',
    'Последняя проверка', 'Служебная заметка', 'Дата публикации'
  ];
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  } else if (sheet.getLastColumn() < headers.length || !sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0].includes('Дата публикации')) {
    const publicationIndex = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0].indexOf('Дата публикации');
    if (publicationIndex < 0) sheet.getRange(1, sheet.getLastColumn() + 1).setValue('Дата публикации');
  }
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), headers.length)).setFontWeight('bold');
  const journalHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  if (!journalHeaders.includes('Дата переобхода после правки')) {
    const column = sheet.getLastColumn() + 1;
    if (column > sheet.getMaxColumns()) sheet.insertColumnsAfter(sheet.getMaxColumns(), 1);
    sheet.getRange(1, column).setValue('Дата переобхода после правки').setFontWeight('bold');
  }
  return sheet;
}

function prepareV312Sheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureSettingsLayout_();
  ensureProHistorySheets_();
  ensureEnhancementJournalV312_();
  const pages = ss.getSheetByName(SEO_CFG.SHEETS.PAGES);
  if (!pages) throw new Error('Не найден лист «Страницы».');
  pages.getRange(1, 1, 1, SEO_CFG.HEADERS.PAGES.length).setValues([SEO_CFG.HEADERS.PAGES]);
  pages.setFrozenRows(1);
  pages.getRange(1, 1, 1, SEO_CFG.HEADERS.PAGES.length).setFontWeight('bold');
  rebuildProQueryReport_(ss);
  hideTechnicalSheets_();
  const journal = ensureEnhancementJournalV312_();
  const result = {
    version: '3.12',
    dailySheet: Boolean(ss.getSheetByName(SEO_CFG.SHEETS.URL_DAILY)),
    opportunitySheet: Boolean(ss.getSheetByName(SEO_CFG.SHEETS.OPPORTUNITIES)),
    proReportColumns: SEO_CFG.HEADERS.PRO_REPORT.length,
    pageColumns: SEO_CFG.HEADERS.PAGES.length,
    journalPublicationColumn: journal.getRange(1, 1, 1, journal.getLastColumn()).getDisplayValues()[0].indexOf('Дата публикации') + 1,
    preparedAt: nowText_()
  };
  setSetting_('V312_PREPARE_STATUS', JSON.stringify(result));
  return result;
}

function prepareV313Sheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  prepareV312Sheets();
  ensureQueryHistorySheets_(ss);
  ensureOpportunitySheet_(ss);
  ensureArticleAuditSheet_(ss);
  ensureNewArticleCandidatesSheet_(ss);
  hideTechnicalSheets_();
  const result = {
    version: '3.13',
    articleAuditColumns: SEO_CFG.HEADERS.ARTICLE_AUDIT.length,
    newArticleCandidateColumns: SEO_CFG.HEADERS.NEW_ARTICLE_CANDIDATES.length,
    queryDailyColumns: SEO_CFG.HEADERS.QUERY_DAILY.length,
    queryCoverageColumns: SEO_CFG.HEADERS.QUERY_COVERAGE.length,
    preparedAt: nowText_()
  };
  setSetting_('V313_PREPARE_STATUS', JSON.stringify(result));
  return result;
}

function prepareV314Sheets() {
  const result = prepareV313Sheets();
  ensureSeoDecisionSheets_(SpreadsheetApp.getActiveSpreadsheet());
  setSetting_('V314_PREPARE_STATUS', nowText_());
  return Object.assign({}, result, { version: '3.14' });
}

function saveOAuthToken() {
  const ui = SpreadsheetApp.getUi();
  const response = ui.prompt(
    'OAuth-токен Яндекс Вебмастера',
    'Вставьте OAuth-токен. Он будет сохранён в Script Properties, а не в таблице.',
    ui.ButtonSet.OK_CANCEL
  );

  if (response.getSelectedButton() !== ui.Button.OK) return;

  let token = String(response.getResponseText() || '').trim();
  token = token.replace(/^OAuth\s+/i, '');

  if (!token) {
    ui.alert('Токен пустой.');
    return;
  }

  PropertiesService.getScriptProperties()
    .setProperty(SEO_CFG.TOKEN_PROPERTY, token);

  ui.alert('OAuth-токен сохранён.');
}

function checkConnection() {
  const ui = SpreadsheetApp.getUi();

  try {
    const token = getToken_();
    const access = resolveAccess_(token);
    const hostInfo = apiGet_(token, hostPath_(access));

    ui.alert(
      'Подключение работает.\n\n' +
      'USER_ID: ' + access.userId + '\n' +
      'HOST_ID: ' + access.hostId + '\n' +
      'Сайт: ' + (hostInfo.unicode_host_url || hostInfo.ascii_host_url || access.siteUrl)
    );
  } catch (e) {
    setSetting_('LAST_ERROR', errorText_(e));
    ui.alert('Ошибка подключения:\n' + errorText_(e));
  }
}

// Совместимость со старым пунктом меню/триггером.
function runSeoMonitoring() {
  runWeeklySeoAudit();
}

function runWeeklySeoAudit() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(3000)) {
    throw new Error('Другой запуск SEO-аудита уже выполняется.');
  }

  try {
    ensureRunStarted_('Подключаюсь к Яндекс Вебмастеру', 20);
    setSettingsBatch_({ LAST_ERROR: '', SEO_ARCHIVE_STATUS: 'Загрузка данных' }, false);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    ensurePageHistorySheet_(ss);
    ensureEnhancementJournalV312_();
    ensureQueryHistorySheets_(ss);
    ensureArticleAuditSheet_(ss);
    ensureNewArticleCandidatesSheet_(ss);
    assertSheets_(ss);
    syncRegistryWithSitemap_(ss);

    const token = getToken_();
    const access = resolveAccess_(token);
    const device = getSetting_('DEVICE') || 'ALL';
    const searchLocation = getSetting_('SEARCH_LOCATION') || 'WEB_LOCATION';
    const maxItems = clamp_(Number(getSetting_('MAX_ANALYTICS_ITEMS')) || 10000, 500, 50000);

    markRunStage_('Выполняется', 'Проверяю готовую PRO-выгрузку', 25);

    // Если асинхронная PRO-выгрузка уже готова, забираем её перед анализом.
    try {
      processPendingProExport_(ss, token, access);
    } catch (proErr) {
      setSetting_('LAST_PRO_ERROR', errorText_(proErr));
    }

    markRunStage_('Выполняется', 'Загружаю запросы и URL из Яндекс Вебмастера', 35);

    const registry = readRegistry_(ss);
    const registryByPath = {};
    registry.forEach(item => {
      registryByPath[canonicalPath_(item.url)] = item;
    });

    const queryFetch = fetchAllQueryAnalytics_(
      token, access, 'QUERY', device, searchLocation, maxItems
    );
    const urlFetch = fetchAllQueryAnalytics_(
      token, access, 'URL', device, searchLocation, maxItems
    );
    setSettingsBatch_({
      QUERY_API_COUNT: queryFetch.count,
      QUERY_API_LOADED: queryFetch.items.length,
      URL_API_COUNT: urlFetch.count,
      URL_API_LOADED: urlFetch.items.length,
      ANALYTICS_DATA_STATUS: queryFetch.truncated || urlFetch.truncated ? 'PARTIAL' : 'COMPLETE',
      ANALYTICS_ITEM_LIMIT: maxItems
    }, false);

    const latestDate = findLatestAnalyticsDate_(
      queryFetch.items.concat(urlFetch.items)
    );

    if (!latestDate) {
      throw new Error('Яндекс Вебмастер не вернул статистику мониторинга поисковых запросов за последние 2 недели.');
    }

    const periods = buildPeriods_(latestDate);

    const queryModels = buildAnalyticsModels_(
      queryFetch.items, 'QUERY', periods, registryByPath
    );
    const urlModelsBase = buildAnalyticsModels_(
      urlFetch.items, 'URL', periods, registryByPath
    );

    const visibleQueryModels = queryModels
      .filter(m => m.current.impressions > 0 || m.previous.impressions > 0)
      .sort(compareQueryModels_);

    const queryCountByPath = {};
    visibleQueryModels.forEach(m => {
      if (m.current.impressions <= 0) return;
      const path = canonicalPath_(m.complementary);
      if (!path) return;
      queryCountByPath[path] = (queryCountByPath[path] || 0) + 1;
    });

    markRunStage_('Выполняется', 'Загружаю индексирование, диагностику и ссылки', 50);

    const collectionErrors = [];

    const siteHistory = safeFetch_(
      () => fetchSiteSearchHistory_(token, access, periods),
      { indicators: {} },
      collectionErrors,
      'Общая поисковая статистика'
    );

    const hostSummary = safeFetch_(
      () => apiGet_(token, hostPath_(access) + '/summary'),
      {},
      collectionErrors,
      'Статистика индексирования'
    );

    const diagnostics = safeFetch_(
      () => apiGet_(token, hostPath_(access) + '/diagnostics'),
      { problems: {} },
      collectionErrors,
      'Диагностика'
    );

    const inSearchHistory = safeFetch_(
      () => apiGet_(
        token,
        hostPath_(access) + '/search-urls/in-search/history',
        { date_from: periods.previous.start, date_to: periods.current.end }
      ),
      { history: [] },
      collectionErrors,
      'История страниц в поиске'
    );

    const eventsHistory = safeFetch_(
      () => apiGet_(
        token,
        hostPath_(access) + '/search-urls/events/history',
        { date_from: periods.current.start, date_to: periods.current.end }
      ),
      { indicators: {} },
      collectionErrors,
      'История появления и выпадения страниц'
    );

    const inSearchSamplesResult = safeFetch_(
      () => fetchPagedGet_(
        token,
        hostPath_(access) + '/search-urls/in-search/samples',
        'samples',
        100,
        5000
      ),
      { items: [], count: null, failed: true },
      collectionErrors,
      'Страницы в поиске'
    );

    const eventSamplesResult = safeFetch_(
      () => fetchPagedGet_(
        token,
        hostPath_(access) + '/search-urls/events/samples',
        'samples',
        100,
        2000
      ),
      { items: [], count: null, failed: true },
      collectionErrors,
      'Примеры появления и выпадения страниц'
    );

    const brokenLinksResult = safeFetch_(
      () => fetchPagedGet_(
        token,
        hostPath_(access) + '/links/internal/broken/samples',
        'links',
        100,
        1000
      ),
      { items: [], count: null, failed: true },
      collectionErrors,
      'Неработающие внутренние ссылки'
    );

    markRunStage_('Выполняется', 'Анализирую страницы, запросы и позиции', 65);

    const inSearchSet = new Set();
    (inSearchSamplesResult.items || []).forEach(sample => {
      if (sample && sample.url) {
        inSearchSet.add(canonicalPath_(sample.url));
      }
    });

    if (!inSearchSamplesResult.failed) {
      try {
        recordArticleSearchDates_(ss, inSearchSamplesResult.items || []);
      } catch (error) {
        console.warn('Даты версий в поиске: ' + error.message);
      }
    }
    const pageModels = mergePageModels_(
      registry,
      urlModelsBase,
      visibleQueryModels,
      queryCountByPath,
      inSearchSet,
      !inSearchSamplesResult.failed
    );

    const proOverlaps = buildProOverlaps_(
      ss,
      periods.current.start,
      periods.current.end,
      registryByPath
    );

    markRunStage_('Выполняется', 'Формирую SEO-проблемы и рекомендации', 75);

    const problems = buildProblems_({
      registry: registry,
      registryByPath: registryByPath,
      queryModels: queryModels,
      pageModels: pageModels,
      diagnostics: diagnostics,
      eventSamples: eventSamplesResult.items || [],
      brokenLinks: brokenLinksResult.items || [],
      brokenLinksCount: brokenLinksResult.count,
      inSearchAvailable: !inSearchSamplesResult.failed,
      periods: periods,
      proOverlaps: proOverlaps,
      collectionErrors: collectionErrors,
      analyticsTruncated: queryFetch.truncated || urlFetch.truncated
    });

    const siteCurrent = aggregateSiteHistory_(siteHistory, periods.current);
    const sitePrevious = aggregateSiteHistory_(siteHistory, periods.previous);

    const querySummaryCurrent = summarizeQueries_(queryModels, 'current');
    const querySummaryPrevious = summarizeQueries_(queryModels, 'previous');

    const pageHistoryCurrent = numericOrBlank_(hostSummary.searchable_pages_count);
    const pageHistoryPrevious = findNearestHistoryValue_(
      inSearchHistory.history || [],
      periods.previous.end
    );

    const appeared = sumIndicator_(
      eventsHistory.indicators || {},
      'APPEARED_IN_SEARCH',
      periods.current
    );
    const removed = sumIndicator_(
      eventsHistory.indicators || {},
      'REMOVED_FROM_SEARCH',
      periods.current
    );

    const diagCounts = countPresentDiagnostics_(diagnostics);
    const fatalCount = numberOrFallback_(
      hostSummary.site_problems && hostSummary.site_problems.FATAL,
      diagCounts.FATAL
    );
    const criticalCount = numberOrFallback_(
      hostSummary.site_problems && hostSummary.site_problems.CRITICAL,
      diagCounts.CRITICAL
    );

    markRunStage_('Выполняется', 'Записываю данные в листы отчёта', 88);

    updateTargetPhrases_(ss, registry, queryModels, periods);
    writeQueries_(ss, visibleQueryModels);
    upsertUrlDailyHistory_(ss, urlFetch.items, registry, periods, !urlFetch.truncated);
    upsertQueryDailyHistory_(
      ss, queryFetch.items, periods, !queryFetch.truncated
    );
    const pageWindows = buildPageWindows_(ss, periods.current.end);
    writePages_(ss, pageModels, pageWindows);
    upsertPageHistory_(ss, pageModels, periods);
    writeGroups_(ss, registry, queryModels);
    writeProblems_(ss, problems);
    const summaryValues = {
      periods: periods,
      siteCurrent: siteCurrent,
      sitePrevious: sitePrevious,
      queryCurrent: querySummaryCurrent,
      queryPrevious: querySummaryPrevious,
      searchableCurrent: pageHistoryCurrent,
      searchablePrevious: pageHistoryPrevious,
      appeared: appeared,
      removed: removed,
      excluded: numericOrBlank_(hostSummary.excluded_pages_count),
      sqi: numericOrBlank_(hostSummary.sqi),
      fatal: fatalCount,
      critical: criticalCount,
      broken: brokenLinksResult.count == null
        ? (brokenLinksResult.items || []).length
        : Number(brokenLinksResult.count),
      overlaps: proOverlaps.length,
      problemsTotal: problems.length
    };

    writeSummary_(ss, summaryValues);
    upsertWeeklyHistory_(ss, summaryValues);

    const dataQualityNotes = [];
    if (queryFetch.truncated) dataQualityNotes.push('Запросы: ' + queryFetch.items.length + ' из ' + queryFetch.count);
    if (urlFetch.truncated) dataQualityNotes.push('URL: ' + urlFetch.items.length + ' из ' + urlFetch.count);
    collectionErrors.forEach(err => dataQualityNotes.push(err.label + ': ' + err.message));
    const finishedAt = nowText_();
    setSettingsBatch_({
      LAST_WEEKLY_RUN: finishedAt,
      LAST_ERROR: '',
      LAST_DATA_PERIOD: periods.current.start + ' - ' + periods.current.end,
      SEO_ARCHIVE_STATUS: 'Готово ' + finishedAt,
      SEO_DECISION_STATUS: 'Ожидает пересчёта по завершённому архиву',
      DATA_QUALITY_STATUS: dataQualityNotes.length ? 'PARTIAL' : 'COMPLETE',
      DATA_QUALITY_DETAILS: dataQualityNotes.length ? dataQualityNotes.join(' | ') : 'Все источники загружены без признаков обрезки'
    }, false);

    SpreadsheetApp.flush();
    scheduleSeoDecisionReport_(2);
    markRunStage_('Выполняется', 'Архив и сводка готовы. Пересчёт решений поставлен отдельно', 93);

    return;
  } catch (e) {
    setSettingsBatch_({
      LAST_ERROR: errorText_(e),
      SEO_ARCHIVE_STATUS: 'Ошибка: ' + errorText_(e),
      DATA_QUALITY_STATUS: 'FAILED',
      DATA_QUALITY_DETAILS: errorText_(e)
    }, false);
    markRunError_('Ошибка SEO-отчёта', e);
    throw e;
  } finally {
    lock.releaseLock();
  }
}

function runSeoRefresh() {
  const ui = SpreadsheetApp.getUi();

  startRun_('Запускаю обновление SEO-данных', 5);

  try {
    markRunStage_('Выполняется', 'Проверяю PRO-данные и доступную квоту', 10);
    let proState = 'ERROR';
    try {
      proState = runDailyCollector();
    } catch (proErr) {
      setSetting_('LAST_PRO_ERROR', errorText_(proErr));
      setSetting_('PRO_STATUS', 'ERROR');
      // Отказ PRO API не должен блокировать обычный SEO-отчёт.
    }

    if (proState === 'BUSY') {
      markRunStage_('Выполняется', 'Другой запуск уже выполняется', 5);
      ui.alert(
        'Обновление уже выполняется',
        'Сейчас уже идёт другой запуск SEO-мониторинга. Дождитесь его завершения, данные обновятся автоматически.',
        ui.ButtonSet.OK
      );
      return;
    }

    markRunStage_(
      'Выполняется',
      'PRO-этап завершён. Основной SEO-отчёт поставлен отдельным запуском',
      18
    );
    scheduleSeoRefreshContinuation_(2);

    ui.alert(
      'SEO-обновление запущено',
      'PRO-этап завершён. Основной SEO-отчёт будет обновлён отдельным автоматическим этапом.',
      ui.ButtonSet.OK
    );
  } catch (e) {
    setSetting_('LAST_ERROR', errorText_(e));
    markRunError_('Ошибка обновления SEO-данных', e);
    ui.alert('Ошибка обновления SEO-данных:\n' + errorText_(e));
    throw e;
  }
}

function runSeoRefreshAuto() {
  startRun_('Автоматическое утреннее обновление SEO', 5);

  try {
    markRunStage_('Выполняется', 'Проверяю PRO и запускаю дневной пакет', 10);
    let proState = 'ERROR';
    try {
      proState = runDailyCollector();
    } catch (proErr) {
      setSetting_('LAST_PRO_ERROR', errorText_(proErr));
      setSetting_('PRO_STATUS', 'ERROR');
      // Продолжаем основной ежедневный отчёт, даже если PRO временно недоступен.
    }

    if (proState === 'BUSY') {
      markRunStage_('Выполняется', 'Другой SEO-запуск уже выполняется. Повторю автоматически позже', 10);
      scheduleAutoRetry_();
      return;
    }

    markRunStage_(
      'Выполняется',
      'PRO-этап завершён. Основной SEO-отчёт поставлен отдельным запуском',
      18
    );
    scheduleSeoRefreshContinuation_(2);
  } catch (e) {
    setSetting_('LAST_ERROR', errorText_(e));
    markRunError_('Ошибка автоматического SEO-обновления', e);
    throw e;
  }
}

function scheduleSeoRefreshContinuation_(minutes) {
  deleteTriggersByHandler_('runSeoRefreshContinuation');
  ScriptApp.newTrigger('runSeoRefreshContinuation')
    .timeBased()
    .after((Number(minutes) || 2) * 60 * 1000)
    .create();
}

function runSeoRefreshContinuation() {
  deleteTriggersByHandler_('runSeoRefreshContinuation');

  try {
    runWeeklySeoAudit();


  } catch (e) {
    if (/Другой запуск SEO-аудита уже выполняется/i.test(errorText_(e))) {
      scheduleSeoRefreshContinuation_(5);
      return;
    }

    setSetting_('LAST_ERROR', errorText_(e));
    markRunError_('Ошибка отдельного запуска SEO-отчёта', e);
    throw e;
  }
}

function scheduleAutoRetry_() {
  deleteTriggersByHandler_('runSeoRefreshAutoRetry');
  ScriptApp.newTrigger('runSeoRefreshAutoRetry')
    .timeBased()
    .after(15 * 60 * 1000)
    .create();
}

function runSeoRefreshAutoRetry() {
  deleteTriggersByHandler_('runSeoRefreshAutoRetry');
  runSeoRefreshAuto();
}

function seoRefreshMessage_(state) {
  const proMessage = getSetting_('PRO_STATUS_MESSAGE') || '';

  if (state === 'STARTED') {
    return 'Основные данные Яндекс Вебмастера обновлены.\n\n' +
      'PRO-выгрузка запущена и будет проверяться и загружаться автоматически. ' +
      'Ничего дополнительно нажимать не нужно.';
  }

  if (state === 'IN_PROGRESS') {
    return 'Основные данные Яндекс Вебмастера обновлены.\n\n' +
      'PRO-выгрузка уже формируется. Скрипт сам проверит её позже, загрузит результат ' +
      'и пересчитает отчёт.';
  }

  if (state === 'ERROR') {
    return 'Основной отчёт обновлён, но расширенная история запросов PRO сейчас недоступна. ' +
      'Причина записана в Настройках: ' +
      (getSetting_('LAST_PRO_ERROR') || 'нет подробностей');
  }

  if (state === 'QUOTA') {
    return 'Основные данные Яндекс Вебмастера обновлены.\n\n' +
      'PRO-данные за уже загруженные даты сохранены. Бесплатная PRO-квота на сегодня исчерпана.';
  }

  if (state === 'DISABLED') {
    return 'Основной SEO-отчёт обновлён. PRO-выгрузка отключена в настройках.';
  }

  if (state === 'BUSY') {
    return 'Обновление уже выполняется другим запуском. Дождитесь его завершения.';
  }

  return 'Основные данные Яндекс Вебмастера обновлены.\n\n' +
    (proMessage || 'PRO-данные актуальны, новой выгрузки сейчас не требуется.');
}

function showSeoStatus() {
  const ui = SpreadsheetApp.getUi();

  const proStatus = getSetting_('PRO_STATUS') || 'нет статуса';
  const proMessage = getSetting_('PRO_STATUS_MESSAGE') || 'нет сообщения';
  const lastImported = getSetting_('PRO_LAST_IMPORTED_DATE') || 'нет данных';
  const lastProRun = getSetting_('LAST_PRO_RUN') || 'не запускалось';
  const lastWeeklyRun = getSetting_('LAST_WEEKLY_RUN') || 'не запускалось';
  const lastProError = getSetting_('LAST_PRO_ERROR') || 'нет';
  const lastError = getSetting_('LAST_ERROR') || 'нет';
  const autoEnabled = getSetting_('AUTO_ENABLED') === 'TRUE' ? 'включено' : 'выключено';

  ui.alert(
    'Статус SEO-мониторинга',
    'Автообновление: ' + autoEnabled + '\n' +
      'PRO-статус: ' + proStatus + '\n' +
      'PRO: ' + proMessage + '\n' +
      'Последняя дата PRO: ' + lastImported + '\n' +
      'Последний запуск PRO: ' + lastProRun + '\n' +
      'Последний SEO-отчёт: ' + lastWeeklyRun + '\n' +
      'Ошибка PRO: ' + lastProError + '\n' +
      'Ошибка отчёта: ' + lastError,
    ui.ButtonSet.OK
  );
}

function runDailyCollector(skipRegistrySync) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(3000)) return 'BUSY';

  try {
    ensureRunStarted_('Проверяю PRO-выгрузку', 10);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    ensurePageHistorySheet_(ss);
    ensureEnhancementJournalV312_();
    assertSheets_(ss);
    if (!skipRegistrySync) syncRegistryWithSitemap_(ss);

    if (!settingIsTrue_('PRO_ENABLED', true)) {
      setSetting_('PRO_STATUS', 'DISABLED');
      setSetting_('PRO_STATUS_MESSAGE', 'PRO-выгрузка отключена в дополнительных настройках.');
      setSetting_('LAST_PRO_ERROR', '');
      setSetting_('LAST_PRO_RUN', nowText_());
      markRunStage_('Выполняется', 'PRO отключена. Продолжаю основной SEO-отчёт', 15);
      return 'DISABLED';
    }

    const token = getToken_();
    const access = resolveAccess_(token);

    markRunStage_('Выполняется', 'Проверяю предыдущую PRO-задачу', 12);

    // Сначала забираем готовую ранее созданную выгрузку, если она есть.
    const pendingState = processPendingProExport_(ss, token, access);
    if (pendingState === 'SUCCESS' || pendingState === 'EMPTY') {
      if (normalizeDateText_(getSetting_('PRO_FREE_QUOTA_DATE'))===moscowDate_()) return pendingState;
    }
    if (pendingState === 'IN_PROGRESS') {
      setSetting_('LAST_PRO_RUN', nowText_());
      setSetting_('LAST_PRO_ERROR', '');
      scheduleProFollowUp_();
      markRunStage_('Ожидание PRO', 'PRO-выгрузка ещё формируется в Яндекс Вебмастере', 95);
      return 'IN_PROGRESS';
    }

    const today = moscowDate_();
    const storedQuota = getSetting_('PRO_FREE_QUOTA_REMAINING');
    const remaining = normalizeDateText_(getSetting_('PRO_FREE_QUOTA_DATE')) === today && storedQuota !== ''
      ? Math.max(0, Math.min(SEO_CFG.PRO_FREE_DAILY_QUOTA, Number(storedQuota)))
      : SEO_CFG.PRO_FREE_DAILY_QUOTA;
    if (!Number.isFinite(remaining)) throw new Error('Не удалось определить остаток бесплатной PRO-квоты.');
    if (!remaining) {
      if (['SUCCESS','WARNING','EMPTY','ERROR'].includes(getSetting_('PRO_STATUS')) &&
          normalizeDateText_(getSetting_('LAST_PRO_RUN'))===today) {
        const summary=finishProDay_(ss);
        return summary.PRO_STATUS;
      }
      setSetting_('PRO_STATUS', 'QUOTA');
      setSetting_('PRO_STATUS_MESSAGE', 'Бесплатная квота исчерпана. Продолжение при следующем ежедневном запуске.');
      return 'QUOTA';
    }

    ensureProHistorySheets_();
    const registry = readRegistry_(ss);
    const datesData = apiGet_(token, hostPath_(access) + '/pro/serp/dates');
    const availableDates = unique_((datesData.dates || [])
      .map(normalizeDateText_).filter(Boolean)).sort();
    if (!availableDates.length) {
      throw new Error('Яндекс Вебмастер не вернул доступные даты PRO-выгрузки.');
    }

    const plan = planProHistoryBatch_(ss, registry, availableDates, remaining);
    if (!plan || !plan.paths.length || !plan.dates.length) {
      setSetting_('PRO_STATUS', 'UP_TO_DATE');
      setSetting_('PRO_STATUS_MESSAGE',
        'История запросов за ' + SEO_CFG.PRO_HISTORY_DAYS +
        ' доступных дат по всем URL реестра собрана.');
      setSetting_('LAST_PRO_RUN', nowText_());
      markRunStage_('Выполняется', 'PRO-история за выбранный период собрана', 15);
      return 'UP_TO_DATE';
    }

    if (isProQuotaBlockedToday_()) {
      setSetting_('PRO_STATUS', 'QUOTA');
      setSetting_('PRO_STATUS_MESSAGE',
        'Бесплатная PRO-квота исчерпана. Накопительная история сохранена, продолжение завтра.');
      setSetting_('LAST_PRO_RUN', nowText_());
      markRunStage_('Выполняется', 'PRO-квота исчерпана; продолжаю основной отчёт', 15);
      return 'QUOTA';
    }

    let initData = null;
    let lastLimitError = null;
    let accepted = null;
    // Уменьшаем объём только при ошибке квоты; оплачиваемый тариф не используем.
    const attempts = proBatchAttempts_(plan);
    for (let a = 0; a < attempts.length; a++) {
      const attempt = attempts[a];
      try {
        initData = apiPost_(
          token,
          hostPath_(access) + '/pro/serp/queries/download/',
          {
            dates: attempt.dates,
            paths: attempt.paths,
            region_ids: [],
            use_pro_tariff: 'false'
          }
        );
        accepted = attempt;
        lastLimitError = null;
        break;
      } catch (quotaErr) {
        if (!isProLimitError_(quotaErr)) throw quotaErr;
        lastLimitError = quotaErr;
      }
    }

    if (!initData) {
      markProQuotaBlockedToday_();
      setSetting_('PRO_STATUS', 'QUOTA');
      setSetting_('LAST_PRO_RUN', nowText_());
      setSetting_('LAST_PRO_ERROR', errorText_(lastLimitError));
      setSetting_('PRO_STATUS_MESSAGE',
        'Бесплатная PRO-квота исчерпана. Новый пакет будет запущен завтра.');
      markRunStage_('Выполняется', 'PRO-квота исчерпана; продолжаю основной отчёт', 15);
      return 'QUOTA';
    }

    setSetting_('PRO_QUOTA_BLOCKED_DATE', '');
    if (initData.free_quota_remaining !== undefined) {
      setSetting_('PRO_FREE_QUOTA_REMAINING', String(initData.free_quota_remaining));
      setSetting_('PRO_FREE_QUOTA_DATE', moscowDate_());
    } else {
      setSetting_('PRO_FREE_QUOTA_REMAINING', '0');
      setSetting_('PRO_FREE_QUOTA_DATE', moscowDate_());
    }

    if (!initData.task_id) {
      throw new Error('PRO API не вернул task_id.');
    }

    // Сохраняем точный прямоугольник URL x дата только после принятия задачи API.
    // Ключи старого курсора сохраняются для совместимости, но больше не управляют очередью.
    setSetting_('PRO_PENDING_TASK_ID', String(initData.task_id));
    setSetting_('PRO_PENDING_DATE', accepted.dates.join(','));
    setSetting_('PRO_PENDING_PATHS', accepted.paths.join('\n'));
    setSetting_('PRO_PENDING_NEXT_CURSOR', '');
    setSetting_('PRO_PENDING_BATCH_SIZE', String(accepted.paths.length));
    setSetting_('PRO_PENDING_TOTAL_URLS', String(accepted.paths.length));
    setSetting_('PRO_PENDING_CYCLE_COMPLETED', 'FALSE');
    setSetting_('PRO_DAILY_BATCH_DATE', today);
    proLog_(ss,'Формируется','');
    setSetting_('PRO_STATUS', 'IN_PROGRESS');
    setSetting_('PRO_STATUS_MESSAGE',proDaySummary_(ss).PRO_STATUS_MESSAGE+
      ' Формируется пакет на '+accepted.paths.length+' URL за '+accepted.dates.join(', ')+'.');
    refreshProCoverageStatus_(ss);
    setSetting_('LAST_PRO_RUN', nowText_());
    setSetting_('LAST_PRO_ERROR', '');

    scheduleProFollowUp_();
    markRunStage_('Ожидание PRO', 'PRO-пакет по сайту запущен и формируется в Яндекс Вебмастере', 95);
    return 'STARTED';
  } catch (e) {
    if (recordProFailure_(SpreadsheetApp.getActiveSpreadsheet(),e)) scheduleProFollowUp_();
    setSetting_('LAST_PRO_ERROR', errorText_(e));
    setSetting_('PRO_STATUS', 'ERROR');
    setSetting_('PRO_STATUS_MESSAGE', errorText_(e));
    markRunError_('Ошибка PRO-выгрузки', e);
    throw e;
  } finally {
    lock.releaseLock();
  }
}

// v3.11: непрерывная история по парам URL + дата, без повторного расхода квоты.
function ensureProHistorySheets_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensurePageHistorySheet_(ss);
  let coverage = ss.getSheetByName(SEO_CFG.SHEETS.PRO_COVERAGE);
  if (!coverage) {
    coverage = ss.insertSheet(SEO_CFG.SHEETS.PRO_COVERAGE);
  }
  coverage.getRange(1, 1, 1, 3).setValues([SEO_CFG.HEADERS.PRO_COVERAGE]);
  coverage.setFrozenRows(1);
  if (!coverage.isSheetHidden()) coverage.hideSheet();

  let report = ss.getSheetByName(SEO_CFG.SHEETS.PRO_REPORT);
  if (!report) {
    report = ss.insertSheet(SEO_CFG.SHEETS.PRO_REPORT);
    report.setFrozenRows(1);
    report.setColumnWidth(1, 360);
    report.setColumnWidth(2, 290);
    report.setColumnWidth(3, 370);
    report.setColumnWidths(4, 4, 110);
  }
  report.getRange(1, 1, 1, SEO_CFG.HEADERS.PRO_REPORT.length)
    .setValues([SEO_CFG.HEADERS.PRO_REPORT]);
  report.getRange(1, 1, 1, SEO_CFG.HEADERS.PRO_REPORT.length)
    .setFontWeight('bold');
}

function ensurePageHistorySheet_(ss) {
  let sheet = ss.getSheetByName(SEO_CFG.SHEETS.PAGE_HISTORY);
  if (!sheet) sheet = ss.insertSheet(SEO_CFG.SHEETS.PAGE_HISTORY);

  sheet.getRange(1, 1, 1, SEO_CFG.HEADERS.PAGE_HISTORY.length)
    .setValues([SEO_CFG.HEADERS.PAGE_HISTORY]);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, SEO_CFG.HEADERS.PAGE_HISTORY.length)
    .setFontWeight('bold');
  ensureUrlDailySheet_(ss);
  ensureOpportunitySheet_(ss);
}

function ensureUrlDailySheet_(ss) {
  let sheet = ss.getSheetByName(SEO_CFG.SHEETS.URL_DAILY);
  if (!sheet) sheet = ss.insertSheet(SEO_CFG.SHEETS.URL_DAILY);
  sheet.getRange(1, 1, 1, SEO_CFG.HEADERS.URL_DAILY.length)
    .setValues([SEO_CFG.HEADERS.URL_DAILY]);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, SEO_CFG.HEADERS.URL_DAILY.length).setFontWeight('bold');
}

function dailyStatsByDate_(item) {
  const byDate = {};
  (item && Array.isArray(item.statistics) ? item.statistics : []).forEach(stat => {
    const date = normalizeDateText_(stat.date);
    if (!date) return;
    if (!byDate[date]) byDate[date] = {impressions: null, clicks: null, position: null};
    const value = toNumberOrNull_(stat.value);
    if (stat.field === 'IMPRESSIONS') byDate[date].impressions = value;
    if (stat.field === 'CLICKS') byDate[date].clicks = value;
    if (stat.field === 'POSITION') byDate[date].position = value;
  });
  return byDate;
}

function upsertUrlDailyHistory_(ss, items, registry, periods, completeFetch) {
  ensureUrlDailySheet_(ss);
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.URL_DAILY);
  const headers = SEO_CFG.HEADERS.URL_DAILY;
  const rowsByKey = {};
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, headers.length).getValues().forEach(row => {
      const date = normalizeDateText_(row[0]);
      const path = canonicalPath_(row[4]);
      if (date && path) rowsByKey[date + '|' + path] = row;
    });
  }

  const registryByPath = {};
  (registry || []).forEach(reg => {
    const path = canonicalPath_(reg.url);
    if (path) registryByPath[path] = reg;
  });
  const dates = [];
  for (let d = parseIsoDate_(periods.previous.start); d <= parseIsoDate_(periods.current.end); d = addDays_(d, 1)) {
    dates.push(isoDate_(d));
  }
  const collectedAt = nowText_();
  const firstDates = articleFirstDates_(ss);
  const statsCache = new Map();
  const getStats = item => {
    if (!statsCache.has(item)) statsCache.set(item, dailyStatsByDate_(item));
    return statsCache.get(item);
  };
  const writeRow = (date, rawUrl, stats) => {
    const path = canonicalPath_(rawUrl);
    if (!date || !path || date < (firstDates.get(path)||'')) return;
    const reg = registryByPath[path];
    const imp = stats && stats.impressions != null ? stats.impressions : 0;
    const clicks = stats && stats.clicks != null ? stats.clicks : 0;
    const position = stats && stats.position != null ? stats.position : null;
    rowsByKey[date + '|' + path] = [
      date,
      reg ? reg.group : 'Вне карты',
      reg ? reg.type : 'Вне карты',
      reg ? reg.page : '',
      reg ? reg.url : rawUrl,
      imp,
      clicks,
      imp > 0 ? clicks / imp * 100 : 0,
      blankIfNull_(position),
      'Яндекс Вебмастер: ежедневная аналитика',
      collectedAt
    ];
  };

  if (completeFetch) {
    (registry || []).filter(reg => reg.enabled).forEach(reg => {
      dates.forEach(date => writeRow(date, reg.url, null));
    });
  }
  (items || []).forEach(item => {
    const rawUrl = item && item.text_indicator ? String(item.text_indicator.value || '') : '';
    const stats = getStats(item);
    Object.keys(stats).forEach(date => {
      if (date >= periods.previous.start && date <= periods.current.end) {
        writeRow(date, rawUrl, stats[date]);
      }
    });
  });

  const values = Object.keys(rowsByKey).map(key => rowsByKey[key]).sort((a, b) =>
    String(a[0]).localeCompare(String(b[0])) || String(a[4]).localeCompare(String(b[4]))
  );
  writeRows_(sheet, headers, values);
  if (values.length) {
    sheet.getRange(2, 6, values.length, 3).setNumberFormat('0.00');
    sheet.getRange(2, 9, values.length, 1).setNumberFormat('0.00');
  }
  setSettingsBatch_({
    URL_DAILY_STATUS: (completeFetch ? 'Полная загрузка URL' : 'Частичная загрузка URL') +
      ': ' + dates.length + ' дат в последнем пакете, всего ' + values.length + ' строк',
    URL_DAILY_UPDATED_AT: collectedAt
  }, false);
  return values.length;
}

function newDailyAggregate_() {
  return {impressions: 0, clicks: 0, posWeighted: 0, posWeight: 0, positions: [], dates: new Set()};
}

function addDailyAggregate_(aggregate, date, impressions, clicks, position) {
  const imp = Number(impressions) || 0;
  const clk = Number(clicks) || 0;
  const pos = toNumberOrNull_(position);
  aggregate.impressions += imp;
  aggregate.clicks += clk;
  aggregate.dates.add(date);
  if (pos !== null) {
    aggregate.positions.push(pos);
    if (imp > 0) {
      aggregate.posWeighted += pos * imp;
      aggregate.posWeight += imp;
    }
  }
}

function finalizeDailyAggregate_(aggregate, expectedDays) {
  let position = null;
  if (aggregate.posWeight > 0) {
    position = aggregate.posWeighted / aggregate.posWeight;
  } else if (aggregate.positions.length) {
    position = aggregate.positions.reduce((a, b) => a + b, 0) / aggregate.positions.length;
  }
  return {
    impressions: aggregate.impressions,
    clicks: aggregate.clicks,
    ctr: aggregate.impressions > 0 ? aggregate.clicks / aggregate.impressions * 100 : 0,
    position: position,
    days: aggregate.dates.size,
    expectedDays: expectedDays
  };
}

function emptyDailyWindow_(expectedDays) {
  return {impressions: 0, clicks: 0, ctr: 0, position: null, days: 0, expectedDays: expectedDays};
}

function ensureQueryHistorySheets_(ss) {
  const daily = ss.getSheetByName(SEO_CFG.SHEETS.QUERY_DAILY) ||
    ss.insertSheet(SEO_CFG.SHEETS.QUERY_DAILY);
  daily.getRange(1, 1, 1, SEO_CFG.HEADERS.QUERY_DAILY.length)
    .setValues([SEO_CFG.HEADERS.QUERY_DAILY]);
  daily.setFrozenRows(1);
  daily.getRange(1, 1, 1, SEO_CFG.HEADERS.QUERY_DAILY.length).setFontWeight('bold');

  const coverage = ss.getSheetByName(SEO_CFG.SHEETS.QUERY_COVERAGE) ||
    ss.insertSheet(SEO_CFG.SHEETS.QUERY_COVERAGE);
  coverage.getRange(1, 1, 1, SEO_CFG.HEADERS.QUERY_COVERAGE.length)
    .setValues([SEO_CFG.HEADERS.QUERY_COVERAGE]);
  coverage.setFrozenRows(1);
  coverage.getRange(1, 1, 1, SEO_CFG.HEADERS.QUERY_COVERAGE.length).setFontWeight('bold');
}

function queryDailyKey_(date, query, url) {
  return normalizeDateText_(date) + '|' + normalizePhrase_(query);
}

function queryDailyFingerprint_(row) {
  return [
    normalizeDateText_(row[0]), String(row[1] || ''), canonicalPath_(row[2]),
    Number(row[3]) || 0, Number(row[4]) || 0,
    toNumberOrNull_(row[5]), toNumberOrNull_(row[6])
  ].join('|');
}

function extractQueryDailyRows_(items, periods, collectedAt) {
  const rows = {};
  const queriesByDate = {};
  (items || []).forEach(item => {
    const query = item && item.text_indicator
      ? String(item.text_indicator.value || '').trim()
      : '';
    const url = item && item.popular_complementary_indicator
      ? String(item.popular_complementary_indicator.value || '').trim()
      : '';
    if (!query) return;

    const byDate = {};
    (item && Array.isArray(item.statistics) ? item.statistics : []).forEach(stat => {
      const date = normalizeDateText_(stat.date);
      if (!date || date < periods.previous.start || date > periods.current.end) return;
      if (!byDate[date]) {
        byDate[date] = { impressions: 0, clicks: 0, position: null, demand: null };
      }
      const value = toNumberOrNull_(stat.value);
      if (stat.field === 'IMPRESSIONS') byDate[date].impressions = value == null ? 0 : value;
      if (stat.field === 'CLICKS') byDate[date].clicks = value == null ? 0 : value;
      if (stat.field === 'POSITION') byDate[date].position = value;
      if (stat.field === 'DEMAND') byDate[date].demand = value;
    });

    Object.keys(byDate).forEach(date => {
      const stats = byDate[date];
      const key = queryDailyKey_(date, query, url);
      rows[key] = [
        date, query, url, stats.impressions, stats.clicks,
        blankIfNull_(stats.position), blankIfNull_(stats.demand), collectedAt
      ];
      if (!queriesByDate[date]) queriesByDate[date] = new Set();
      queriesByDate[date].add(normalizePhrase_(query) + '|' + canonicalPath_(url));
    });
  });
  return { rows: rows, queriesByDate: queriesByDate };
}

function updateSheetRows_(sheet, updates, width) {
  updates.sort((a, b) => a.rowNumber - b.rowNumber);
  let start = null;
  let batch = [];
  const flush = () => {
    if (start !== null && batch.length) sheet.getRange(start, 1, batch.length, width).setValues(batch);
    start = null;
    batch = [];
  };
  updates.forEach(update => {
    if (start !== null && update.rowNumber === start + batch.length) {
      batch.push(update.values);
      return;
    }
    flush();
    start = update.rowNumber;
    batch = [update.values];
  });
  flush();
}

function upsertQueryDailyHistory_(ss, items, periods, completeFetch) {
  ensureQueryHistorySheets_(ss);
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.QUERY_DAILY);
  const coverageSheet = ss.getSheetByName(SEO_CFG.SHEETS.QUERY_COVERAGE);
  const collectedAt = nowText_();
  const extracted = extractQueryDailyRows_(items, periods, collectedAt);
  const existing = {};
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, SEO_CFG.HEADERS.QUERY_DAILY.length)
      .getValues().forEach((row, index) => {
        const key = queryDailyKey_(row[0], row[1], row[2]);
        if (!normalizeDateText_(row[0]) || !row[1]) return;
        existing[key] = { rowNumber: index + 2, fingerprint: queryDailyFingerprint_(row) };
      });
  }

  const appendRows = [];
  const updates = [];
  const recentRefreshStart = isoDate_(addDays_(parseIsoDate_(periods.current.end), -1));
  Object.keys(extracted.rows).forEach(key => {
    const values = extracted.rows[key];
    const old = existing[key];
    if (!old) {
      appendRows.push(values);
      return;
    }
    if (normalizeDateText_(values[0]) < recentRefreshStart) return;
    if (old.fingerprint === queryDailyFingerprint_(values)) return;
    updates.push({ rowNumber: old.rowNumber, values: values });
  });

  if (appendRows.length) {
    const start = sheet.getLastRow() + 1;
    ensureRows_(sheet, start + appendRows.length - 1);
    sheet.getRange(start, 1, appendRows.length, SEO_CFG.HEADERS.QUERY_DAILY.length)
      .setValues(appendRows);
  }
  updateSheetRows_(sheet, updates, SEO_CFG.HEADERS.QUERY_DAILY.length);

  const coverageExisting = {};
  const coverageLast = coverageSheet.getLastRow();
  if (coverageLast > 1) {
    coverageSheet.getRange(2, 1, coverageLast - 1, 1).getValues().forEach((row, index) => {
      const date = normalizeDateText_(row[0]);
      if (date) coverageExisting[date] = index + 2;
    });
  }
  const coverageUpdates = [];
  const coverageAppends = [];
  dateRange_(periods.previous.start, periods.current.end).forEach(date => {
    const count = extracted.queriesByDate[date] ? extracted.queriesByDate[date].size : 0;
    const values = [date, completeFetch && count>0 ? 'Полная загрузка' : 'Частичная загрузка', count, collectedAt];
    if (coverageExisting[date]) {
      coverageUpdates.push({ rowNumber: coverageExisting[date], values: values });
    } else {
      coverageAppends.push(values);
    }
  });
  if (coverageAppends.length) {
    const start = coverageSheet.getLastRow() + 1;
    ensureRows_(coverageSheet, start + coverageAppends.length - 1);
    coverageSheet.getRange(start, 1, coverageAppends.length, SEO_CFG.HEADERS.QUERY_COVERAGE.length)
      .setValues(coverageAppends);
  }
  updateSheetRows_(coverageSheet, coverageUpdates, SEO_CFG.HEADERS.QUERY_COVERAGE.length);

  const coverageDays = buildQueryCoverageDays_(ss, periods.current.end);
  setSettingsBatch_({
    QUERY_DAILY_STATUS: (completeFetch ? 'Полная загрузка' : 'Частичная загрузка') +
      '; добавлено строк: ' + appendRows.length + '; обновлено: ' + updates.length,
    QUERY_DAILY_UPDATED_AT: collectedAt,
    QUERY_COVERAGE_DAYS: String(coverageDays)
  }, false);
  return { coverageDays: coverageDays };
}

function buildQueryCoverageDays_(ss, endDate) {
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.QUERY_COVERAGE);
  if (!sheet || sheet.getLastRow() < 2 || !endDate) return 0;
  const start = isoDate_(addDays_(parseIsoDate_(endDate), 1 - SEO_CFG.QUERY_HISTORY_DAYS));
  const dates = new Set();
  sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues().forEach(row => {
    const date = normalizeDateText_(row[0]);
    if (date >= start && date <= endDate && row[1] === 'Полная загрузка') dates.add(date);
  });
  return Math.min(SEO_CFG.QUERY_HISTORY_DAYS, dates.size);
}

function buildQueryWindows_(ss, endDate, sourceRows) {
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.QUERY_DAILY);
  const result = {};
  if (!sheet || sheet.getLastRow() < 2 || !endDate) return result;
  const start = isoDate_(addDays_(parseIsoDate_(endDate), 1 - SEO_CFG.QUERY_HISTORY_DAYS));
  const rows = sourceRows || sheet.getRange(2, 1, sheet.getLastRow() - 1, SEO_CFG.HEADERS.QUERY_DAILY.length)
    .getValues();

  rows.forEach(row => {
    const date = normalizeDateText_(row[0]);
    const query = String(row[1] || '').trim();
    const path = canonicalPath_(row[2]);
    if (!date || !query || !path || date < start || date > endDate) return;
    const normalized = normalizePhrase_(query);
    if (!result[path]) result[path] = {};
    if (!result[path][normalized]) {
      result[path][normalized] = {
        path: path, url: row[2], query: query,
        impressions: 0, clicks: 0, demand: 0,
        posWeighted: 0, posWeight: 0, positions: [],
        dates: new Set(), first: date, last: date
      };
    }
    const out = result[path][normalized];
    const impressions = Number(row[3]) || 0;
    const clicks = Number(row[4]) || 0;
    const position = toNumberOrNull_(row[5]);
    const demand = Number(row[6]) || 0;
    out.impressions += impressions;
    out.clicks += clicks;
    out.demand += demand;
    if (position !== null) {
      out.positions.push(position);
      if (impressions > 0) {
        out.posWeighted += position * impressions;
        out.posWeight += impressions;
      }
    }
    if (impressions > 0) out.dates.add(date);
    if (date < out.first) out.first = date;
    if (date > out.last) out.last = date;
  });

  Object.keys(result).forEach(path => {
    Object.keys(result[path]).forEach(key => {
      const item = result[path][key];
      item.position = item.posWeight > 0
        ? item.posWeighted / item.posWeight
        : (item.positions.length
          ? item.positions.reduce((sum, value) => sum + value, 0) / item.positions.length
          : null);
      item.ctr = item.impressions > 0 ? item.clicks / item.impressions * 100 : 0;
      item.days = item.dates.size;
      delete item.posWeighted;
      delete item.posWeight;
      delete item.positions;
      delete item.dates;
    });
  });
  return result;
}

function buildQueryWindowModels_(queryWindows, registryByPath) {
  const models = [];
  Object.keys(queryWindows || {}).forEach(path => {
    const registry = registryByPath[path] || null;
    Object.keys(queryWindows[path]).forEach(key => {
      const item = queryWindows[path][key];
      if (item.impressions <= 0) return;
      models.push({
        indicator: 'QUERY',
        text: item.query,
        complementary: item.url,
        current: {
          hasData: true,
          impressions: item.impressions,
          clicks: item.clicks,
          ctr: item.ctr,
          position: item.position,
          demand: item.demand
        },
        previous: emptyStats_(),
        deltaPosition: null,
        deltaImpressionsPct: null,
        registry: registry,
        group: registry ? registry.group : 'Вне карты',
        type: registry ? registry.type : 'Вне карты',
        page: registry ? registry.page : '',
        targetUrl: registry ? registry.url : ''
      });
    });
  });
  return models.sort(compareQueryModels_);
}

function buildPageWindows_(ss, endDate, dailyRows) {
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.URL_DAILY);
  if (!sheet || sheet.getLastRow() < 2 || !endDate) return {};
  const start28 = isoDate_(addDays_(parseIsoDate_(endDate), -27));
  const start90 = isoDate_(addDays_(parseIsoDate_(endDate), -89));
  const values = dailyRows || sheet.getRange(2, 1, sheet.getLastRow() - 1, SEO_CFG.HEADERS.URL_DAILY.length).getValues();
  const byPath = {};
  values.forEach(row => {
    const date = normalizeDateText_(row[0]);
    const path = canonicalPath_(row[4]);
    if (!date || !path || date < start90 || date > endDate) return;
    if (!byPath[path]) byPath[path] = {28: newDailyAggregate_(), 90: newDailyAggregate_()};
    addDailyAggregate_(byPath[path][90], date, row[5], row[6], row[8]);
    if (date >= start28) addDailyAggregate_(byPath[path][28], date, row[5], row[6], row[8]);
  });
  const result = {};
  Object.keys(byPath).forEach(path => {
    result[path] = {
      28: finalizeDailyAggregate_(byPath[path][28], 28),
      90: finalizeDailyAggregate_(byPath[path][90], 90)
    };
  });
  return result;
}

function upsertPageHistory_(ss, models, periods) {
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.PAGE_HISTORY);
  if (!sheet) return;

  const headers = SEO_CFG.HEADERS.PAGE_HISTORY;
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  const existing = {};
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    const values = sheet.getRange(2, 1, lastRow - 1, Math.max(headers.length, 10)).getValues();
    values.forEach((row, index) => {
      const date = normalizeDateText_(row[0]);
      const url = canonicalPath_(row[4]);
      if (date && url) existing[date + '|' + url] = index + 2;
    });
  }

  const observationDate = periods.current.end;
  const collectedAt = nowText_();
  const journal = readEnhancementIndex_(ss);
  const rows = (models || []).filter(m => m && m.url).map(m => {
    const change = findLatestEnhancement_(journal, m.url, observationDate);
    const status = !m.current || !m.current.hasData
      ? 'Нет данных'
      : (m.current.impressions > 0 ? 'Есть показы' : 'Есть запись без показов');

    return [
      observationDate,
      m.group,
      m.type,
      m.page || '',
      m.url,
      m.current.impressions,
      m.current.clicks,
      round2_(m.current.ctr),
      blankIfNull_(m.current.position),
      collectedAt,
      periods.current.start + ' - ' + periods.current.end,
      m.previous.impressions,
      m.previous.clicks,
      round2_(m.previous.ctr),
      blankIfNull_(m.previous.position),
      'Яндекс Вебмастер: регулярная аналитика',
      change ? change.row : '',
      change ? change.date : '',
      change ? change.description : '',
      change ? change.result : '',
      change ? change.controlDate : '',
      change ? change.controlWindow : '',
      status
    ];
  });

  const appendRows = [];
  const updateRows = [];

  rows.forEach(row => {
    const key = observationDate + '|' + canonicalPath_(row[4]);
    const targetRow = existing[key];
    if (targetRow) {
      updateRows.push({ rowNumber: targetRow, values: row });
    } else {
      appendRows.push(row);
    }
  });

  if (appendRows.length) {
    const appendStart = sheet.getLastRow() + 1;
    ensureRows_(sheet, appendStart + appendRows.length - 1);
    sheet.getRange(appendStart, 1, appendRows.length, headers.length)
      .setValues(appendRows);
  }

  updateRows.sort((a, b) => a.rowNumber - b.rowNumber);
  let updateStart = null;
  let updateBatch = [];
  updateRows.forEach(item => {
    if (updateStart === null) {
      updateStart = item.rowNumber;
      updateBatch = [item.values];
      return;
    }

    const expectedRow = updateStart + updateBatch.length;
    if (item.rowNumber === expectedRow) {
      updateBatch.push(item.values);
      return;
    }

    sheet.getRange(updateStart, 1, updateBatch.length, headers.length)
      .setValues(updateBatch);
    updateStart = item.rowNumber;
    updateBatch = [item.values];
  });

  if (updateBatch.length) {
    sheet.getRange(updateStart, 1, updateBatch.length, headers.length)
      .setValues(updateBatch);
  }

  if (rows.length) {
    const first = 2;
    const count = sheet.getLastRow() - first + 1;
    sheet.getRange(first, 6, count, 3).setNumberFormat('0.00');
    sheet.getRange(first, 9, count, 1).setNumberFormat('0.00');
    sheet.getRange(first, 12, count, 4).setNumberFormat('0.00');
    sheet.getRange(first, 22, count, 1).setNumberFormat('0');
  }
  refreshPageHistoryStatus_(ss);
}

function refreshPageHistoryStatus_(ss) {
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.PAGE_HISTORY);
  const dates = new Set();
  if (sheet && sheet.getLastRow() > 1) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues().forEach(row => {
      const date = normalizeDateText_(row[0]);
      if (/^\d{4}-\d{2}-\d{2}$/.test(date)) dates.add(date);
    });
  }
  const ordered = Array.from(dates).sort();
  const from = ordered[0] || '';
  const to = ordered[ordered.length - 1] || '';
  setSettingsBatch_({
    PAGE_HISTORY_FROM: from,
    PAGE_HISTORY_TO: to,
    PAGE_HISTORY_STATUS: ordered.length ? ordered.length + ' дат снимков: ' + from + ' - ' + to : 'Нет снимков'
  }, false);
  const summary = ss.getSheetByName(SEO_CFG.SHEETS.SUMMARY);
  if (summary) {
    const windows = buildPageWindows_(ss, to);
    const full28 = Object.keys(windows).filter(path => windows[path][28].days >= 28).length;
    const full90 = Object.keys(windows).filter(path => windows[path][90].days >= 90).length;
    summary.getRange(21, 1, 4, 2).setValues([
      ['Количество дат снимков истории страниц', ordered.length],
      ['Страниц с полной ежедневной историей 28 дней', full28],
      ['Страниц с полной ежедневной историей 90 дней', full90],
      ['Период снимков истории страниц', from ? from + ' - ' + to : 'Нет данных']
    ]);
  }
}

// T:Z belong to the article registry. Journal N:O are reserved for exact event dates.
const ARTICLE_DATE_HEADERS = [
  'Первая публикация (HTML)', 'Последнее изменение (HTML)', 'Версия замечена на сайте',
  'Версия в поиске Яндекса', 'Проверка HTML', 'Статус дат', 'Первая замеченная версия Яндекса после проверки'
];
const CHANGE_DATE_HEADERS = ['Версия на сайте (HTML)', 'Обнаружена на сайте', 'Версия Яндекса после проверки'];

function articleDay_(value, today) {
  const day = normalizeDateText_(value);
  return day && day <= today && isoDate_(parseIsoDate_(day)) === day ? day : '';
}

function articleDateTable_(ss) {
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.PHRASES);
  const range = sheet.getRange(1, 20, sheet.getLastRow(), 7);
  const rows = range.getValues();
  if (!ARTICLE_DATE_HEADERS.every((name, i) => rows[0][i] === name)) throw new Error('Проверьте заголовки Фразы T:Z');
  return {sheet, rows, registry: readRegistry_(ss)};
}

function recordArticleSearchDates_(ss, samples) {
  const today = moscowDate_();
  const versions = new Map();
  samples.forEach(sample => {
    if (!sample || !sample.url) return;
    const day = articleDay_(sample.last_access, today);
    const path = canonicalPath_(sample.url);
    if (day && day > (versions.get(path) || '')) versions.set(path, day);
  });
  if (!versions.size) return;
  const {sheet, rows, registry} = articleDateTable_(ss);
  registry.forEach(reg => {
    if (!reviewContent_(reg) || !reg.enabled) return;
    const row = rows[reg.row - 1];
    const day = versions.get(canonicalPath_(reg.url));
    if (day && day > normalizeDateText_(row[3])) row[3] = day;
  });
  if (rows.length > 1) sheet.getRange(2, 23, rows.length - 1, 1).setValues(rows.slice(1).map(row => [row[3]]));
}

function articleHtmlDates_(html, url, today) {
  if (htmlCanonical_(html) !== url) throw new Error('Другой canonical');
  const read = (field, property) => {
    const json = html.match(new RegExp('"' + field + '"\\s*:\\s*"([^"]+)"'));
    const meta = (html.match(/<meta\b[^>]*>/gi) || []).find(tag => tag.includes('"' + property + '"'));
    const content = meta && meta.match(/\bcontent\s*=\s*["']([^"']+)/i);
    const raw = [json && json[1], content && content[1]].filter(Boolean);
    if (!raw.length) return '';
    const dates = raw.map(v => articleDay_(v, today));
    if (!dates[0] || new Set(dates).size !== 1) throw new Error('Проверить ' + field);
    return dates[0];
  };
  const first = read('datePublished', 'article:published_time');
  const modified = read('dateModified', 'article:modified_time');
  if (!first && /\/cases\//.test(url) && modified) return ['',modified];
  if (!first || (modified && modified < first)) throw new Error('Проверить даты HTML');
  return [first, modified];
}

function syncArticleDates_(ss, journal, sourceRegistry) {
  const {sheet, rows, registry} = articleDateTable_(ss);
  const today = moscowDate_();
  const started = Date.now();
  const articles = registry.filter(r => reviewContent_(r) && /^https:\/\/naklikay\.ru\/(?:blog|cases)\/[a-z0-9-]+\/$/.test(r.url));
  const checked = reg => normalizeDateText_(rows[reg.row - 1][4]);
  const source = new Map((sourceRegistry||[]).map(r=>[r.url,r]));
  const queue = articles.filter(r => r.enabled && (checked(r) !== today || (source.get(r.url)||{}).needOutline))
    .sort((a,b) => checked(a).localeCompare(checked(b)));
  for (let i = 0; i < queue.length && Date.now() - started < 45000; i += 8) {
    const batch = queue.slice(i, i + 8);
    let responses;
    try {
      responses = UrlFetchApp.fetchAll(batch.map(r => ({url:r.url, followRedirects:false, muteHttpExceptions:true})));
    } catch (error) {
      console.warn('Пакет дат HTML: ' + error.message);
      batch.forEach(r => { rows[r.row - 1][4] = today; rows[r.row - 1][5] = 'Ошибка сети'; });
      continue;
    }
    batch.forEach((reg, n) => {
      const row = rows[reg.row - 1];
      row[4] = today;
      try {
        const response = responses[n];
        if (response.getResponseCode() !== 200) throw new Error('HTTP ' + response.getResponseCode());
        const html=response.getContentText('UTF-8');
        const [first, modified] = articleHtmlDates_(html, reg.url, today);
        const doc=source.get(reg.url);
        if(doc){
          doc.outline=(html.match(/<h[23]\b[^>]*>[\s\S]*?<\/h[23]>/gi)||[]).map(cleanHtmlText_).join(' | ').slice(0,30000);
          doc.outlinks=reviewLinks_(html,reg.url);
        }
        if (row[0] && normalizeDateText_(row[0]) !== first) throw new Error('Изменилась первая публикация');
        if (modified < normalizeDateText_(row[1])) throw new Error('Дата изменения стала раньше');
        if (!row[2] || modified !== normalizeDateText_(row[1])) {
          row[2] = today;
          row[6] = '';
        }
        row[0] = first;
        row[1] = modified;
        row[5] = !first ? 'Нет datePublished' : modified ? 'HTML проверен' : 'Нет dateModified';
      } catch (error) {
        row[5] = error.message;
      }
    });
  }
  const log = ss.getSheetByName('Журнал усилений');
  const links = log.getRange(1, 16, log.getLastRow(), 3).getValues();
  if (!CHANGE_DATE_HEADERS.every((h,i) => links[0][i] === h)) throw new Error('Проверьте заголовки журнала P:R');
  articles.forEach(reg => {
    const row = rows[reg.row - 1];
    const seen = normalizeDateText_(row[2]);
    const version = normalizeDateText_(row[3]);
    if (seen && version > seen && !row[6]) row[6] = version;
    if (!reg.enabled || row[5] !== 'HTML проверен' || !seen) return;
    const change = findLatestEnhancement_(journal, reg.url, today);
    const modified = normalizeDateText_(row[1]);
    if (!change || change.url !== reg.url || modified < change.date) return;
    links[change.row - 1] = [modified, seen, row[6]];
    change.liveVersion = modified;
    change.localPending = false;
    change.searchVersion = normalizeDateText_(row[6]);
  });
  if (rows.length > 1) sheet.getRange(2, 20, rows.length - 1, 7).setValues(rows.slice(1));
  if (links.length > 1) log.getRange(2, 16, links.length - 1, 3).setValues(links.slice(1));
}

function readEnhancementIndex_(ss) {
  const sheet = ss.getSheetByName('Журнал усилений');
  if (!sheet || sheet.getLastRow() < 2) return [];

  const lastRow = sheet.getLastRow();
  const lastCol = Math.max(sheet.getLastColumn(), 13);
  const values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  const headers = values[0].map(value => String(value || '').trim());
  const indexOf = name => headers.indexOf(name);
  const required = {
    description: indexOf('Что изменили'),
    date: indexOf('Когда'),
    result: indexOf('Результат'),
    url: indexOf('Ссылка'),
    controlDate: indexOf('Контроль после'),
    controlWindow: indexOf('Окно до, дней')
  };
  const missing = Object.keys(required).filter(key => required[key] < 0);
  if (missing.length) {
    throw new Error('В «Журнале усилений» не найдены обязательные колонки: ' + missing.join(', '));
  }
  const publicationIndex = indexOf('Дата публикации');
  const recrawlIndex = indexOf('Дата переобхода после правки');

  return values.slice(1).map((row, index) => {
    const description = String(row[required.description] || '').trim();
    const result = String(row[required.result] || '').trim();
    const date = normalizeDateText_(row[required.date]);
    const explicitPublication = publicationIndex >= 0
      ? normalizeDateText_(row[publicationIndex])
      : '';
    const pendingText = (description + ' ' + result).toLowerCase();
    const liveVersion = normalizeDateText_(row[indexOf('Версия на сайте (HTML)')]);
    const seen = normalizeDateText_(row[indexOf('Обнаружена на сайте')]);
    const searchVersion = normalizeDateText_(row[indexOf('Версия Яндекса после проверки')]);
    const matched = Boolean(liveVersion && liveVersion >= date && seen >= liveVersion);
    const localPending = !matched && !explicitPublication && (
      /локальн/.test(pendingText) ||
      /ожида.{0,50}(загруз|публикац)|не (загружен|опубликован)|публикац.{0,50}не подтвержд/.test(pendingText)
    );

    return {
      row: index + 2,
      description: description,
      date: date,
      result: result,
      url: String(row[required.url] || '').trim(),
      controlDate: normalizeDateText_(row[required.controlDate]),
      controlWindow: required.controlWindow >= 0 && row[required.controlWindow] != null
        ? row[required.controlWindow]
        : '',
      publicationDate: explicitPublication,
      recrawlDate: recrawlIndex >= 0 ? normalizeDateText_(row[recrawlIndex]) : '',
      liveVersion: matched ? liveVersion : '',
      searchVersion: matched && searchVersion > seen ? searchVersion : '',
      localPending: localPending
    };
  }).filter(item => item.url && item.date);
}

function findLatestEnhancement_(journal, url, observationDate) {
  const path = canonicalPath_(url);
  let latest = null;

  (journal || []).forEach(item => {
    if (canonicalPath_(item.url) !== path || item.date > observationDate) return;
    if (!latest || item.date > latest.date || (item.date === latest.date && item.row > latest.row)) {
      latest = item;
    }
  });

  return latest;
}

function proCoverageKey_(date, path) {
  return normalizeDateText_(date) + '|' + canonicalPath_(path);
}

function readProCoverage_(ss) {
  const known = new Set();
  const epoch = Date.parse(getSetting_('PRO_COVERAGE_VERIFIED_FROM') || '');
  const coverage = ss.getSheetByName(SEO_CFG.SHEETS.PRO_COVERAGE);
  if (coverage && coverage.getLastRow() > 1) {
    const values = coverage.getRange(2, 1, coverage.getLastRow() - 1, 3).getValues();
    values.forEach(row => {
      const date = normalizeDateText_(row[0]);
      const path = canonicalPath_(row[1]);
      const loadedAt = row[2] instanceof Date ? row[2].getTime() : Date.parse(String(row[2] || ''));
      if (date && path && Number.isFinite(loadedAt) && Number.isFinite(epoch) && loadedAt >= epoch) {
        known.add(proCoverageKey_(date, path));
      }
    });
  }
  return known;
}

function getProPriorityPaths_() {
  const configured = String(getSetting_('PRO_PRIORITY_PATHS') || '')
    .split(/[\n,;]+/)
    .map(value => value.trim())
    .filter(Boolean);
  return new Set(SEO_CFG.PRO_PRIORITY_PATHS.concat(configured).map(canonicalPath_).filter(Boolean));
}

function planProHistoryBatch_(ss, registry, availableDates, remaining) {
  const days = Math.max(1, Math.min(90, Number(SEO_CFG.PRO_HISTORY_DAYS) || 28));
  const recentDates = availableDates.slice(-days).sort();
  const known = readProCoverage_(ss);
  const priorityPaths = reviewProSet_(ss);
  const byPath = {};
  (registry || []).filter(item => item.enabled)
    .forEach(item => {
      const path = canonicalPath_(item.url);
      if (path && !byPath[path]) byPath[path] = {
        path: path,
        apiPath: String(item.url).trim().replace(/^https?:\/\/[^/]+/i, '').split(/[?#]/)[0] || '/',
        commercial: ['Главная', 'Кейс', 'Сервис'].includes(item.type) || Number(item.group) === 1,
        priority: priorityPaths.has(path)
      };
    });
  const all = Object.keys(byPath).map(path => {
    const item = byPath[path];
    item.covered = recentDates.filter(date => known.has(proCoverageKey_(date, path))).length;
    return item;
  });
  // Сначала актуальная дата. Уже заказанные сегодня пары повторно не оплачиваем квотой.
  const log = ss && ss.getSheetByName ? readReviewRows_(ss.getSheetByName('Журнал PRO'), 9) : [];
  const today = moscowDate_();
  const attempted = new Set();
  log.filter(r => normalizeDateText_(r[0]) === today).forEach(r => {
    String(r[8] || '').split('\n').filter(Boolean).forEach(p => attempted.add(proCoverageKey_(r[2],p)));
  });
  const latest = new Map();
  known.forEach(key => {
    const path = key.slice(11), d = key.slice(0,10);
    if (d > (latest.get(path) || '')) latest.set(path,d);
  });
  const recent = new Set(), promising = new Set();
  if (ss && ss.getSheetByName) {
    const since = reviewDay_(today,-27);
    readEnhancementIndex_(ss).forEach(r => {
      const d = r.publicationDate || (r.localPending ? '' : r.liveVersion);
      if (d && d >= since && d <= today) recent.add(canonicalPath_(r.url));
    });
    readReviewRows_(ss.getSheetByName('Аудит статей'),17).forEach(r => {
      if (Number(r[16]) >= 4 && Number(r[16]) <= 30 && Number(r[13]) >= SEO_CFG.OPPORTUNITY_MIN_IMPRESSIONS)
        promising.add(canonicalPath_(r[3]));
    });
  }
  const limit = Math.min(60, Math.max(0,Math.floor(remaining)));
  if (!limit) return null;
  const oldest = (a,b) => (latest.get(a.path)||'').localeCompare(latest.get(b.path)||'') ||
    a.covered-b.covered || a.path.localeCompare(b.path);
  for (const date of recentDates.slice().reverse()) {
    const candidates = all.filter(item => {
      const key = proCoverageKey_(date,item.path);
      return !known.has(key) && !attempted.has(key);
    }).sort(oldest);
    if (!candidates.length) continue;
    const selected = new Set();
    function take(items, count) {
      for (const item of items) {
        if (selected.size >= limit || count <= 0) break;
        if (!selected.has(item)) { selected.add(item); count--; }
      }
    }
    // Первые 60 мест - три группы. Остаток квоты - общий обход.
    const firstBatch=!attempted.size;
    if (firstBatch) {
      const n = Math.min(20,Math.ceil(limit/3));
      take(candidates.filter(x=>x.commercial).sort((a,b)=>Number(b.priority)-Number(a.priority)||oldest(a,b)),n);
      take(candidates.filter(x=>recent.has(x.path)),n);
      take(candidates.filter(x=>promising.has(x.path)).sort((a,b)=>Number(b.priority)-Number(a.priority)||oldest(a,b)),n);
    }
    if (firstBatch) take(candidates.filter(x=>!x.commercial),limit);
    take(candidates,limit);
    return {dates:[date],paths:Array.from(selected,x=>x.apiPath)};
  }
  return null;
}

function proBatchAttempts_(plan) {
  const attempts = [];
  const seen = new Set();
  function add(dates, paths) {
    if (!dates.length || !paths.length) return;
    if (dates.length + paths.length > 100 || dates.length * paths.length > SEO_CFG.PRO_FREE_DAILY_QUOTA) return;
    const key = dates.length + ':' + paths.length;
    if (seen.has(key)) return;
    seen.add(key);
    attempts.push({ dates: dates.slice(), paths: paths.slice() });
  }
  for (let p = plan.paths.length; p >= 1; p = p === 1 ? 0 : Math.max(1, Math.floor(p / 2))) {
    add(plan.dates, plan.paths.slice(0, p));
  }
  // При неполной дневной квоте пытаемся взять короткий исторический отрезок.
  [14, 7, 3, 1].forEach(n => {
    if (n >= plan.dates.length) return;
    const ds = plan.dates.slice(0, n);
    const count = Math.min(plan.paths.length, Math.floor(SEO_CFG.PRO_FREE_DAILY_QUOTA / n), 100-n);
    add(ds, plan.paths.slice(0, count));
    add(ds, plan.paths.slice(0, 1));
  });
  return attempts;
}

function appendProCoverage_(ss, dates, paths) {
  if (!dates.length || !paths.length) return;
  ensureProCoverageEpoch_();
  ensureProHistorySheets_();
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.PRO_COVERAGE);
  const existing = readProCoverage_(ss);
  const collectedAt = new Date();
  const rows = [];
  dates.forEach(date => paths.forEach(path => {
    const key = proCoverageKey_(date, path);
    if (existing.has(key)) return;
    existing.add(key);
    rows.push([date, path, collectedAt]);
  }));
  if (!rows.length) return;
  const firstRow = sheet.getLastRow() + 1;
  ensureRows_(sheet, firstRow + rows.length - 1);
  sheet.getRange(firstRow, 1, rows.length, 3).setValues(rows);
  sheet.getRange(firstRow, 3, rows.length, 1).setNumberFormat('dd.MM.yyyy HH:mm:ss');
}

function ensureProCoverageEpoch_() {
  if (!getSetting_('PRO_COVERAGE_VERIFIED_FROM')) {
    setSetting_('PRO_COVERAGE_VERIFIED_FROM', new Date().toISOString());
  }
}

// Суммирует клики/показы по URL и фразе; усредняет позицию с весом по показам.
// Данные относятся только к выгруженным URL-дням, а не к любому 28-дневному
// интервалу целиком, пока история не будет собрана полностью.
function rebuildProQueryReport() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(3000)) throw new Error('Другой SEO-запуск уже выполняется.');
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    rebuildProQueryReport_(ss);
  } finally {
    lock.releaseLock();
  }
}

function rebuildProQueryReport_(ss) {
  ensureProHistorySheets_();
  const raw = ss.getSheetByName(SEO_CFG.SHEETS.PRO_RAW);
  const report = ss.getSheetByName(SEO_CFG.SHEETS.PRO_REPORT);
  const registry = readRegistry_(ss);
  const byPath = {};
  registry.forEach(item => {
    const path = canonicalPath_(item.url);
    if (path && !byPath[path]) byPath[path] = item;
  });
  const count = raw ? raw.getLastRow() - 1 : 0;
  const data = count > 0 ? raw.getRange(2, 1, count, 9).getValues() : [];
  const allDates = data.map(row => normalizeDateText_(row[0])).filter(Boolean).sort();
  const latestDate = allDates.length ? allDates[allDates.length - 1] : '';
  const days = Math.max(1, Number(SEO_CFG.PRO_REPORT_DAYS) || 28);
  const periodStart = latestDate ? isoDate_(addDays_(parseIsoDate_(latestDate), 1 - days)) : '';
  const coveredByPath = {};
  readProCoverage_(ss).forEach(key => {
    const idx = key.indexOf('|');
    if (idx < 0) return;
    const date = key.slice(0, idx);
    const path = key.slice(idx + 1);
    if (!latestDate || date < periodStart || date > latestDate) return;
    coveredByPath[path] = (coveredByPath[path] || 0) + 1;
  });
  const result = {};
  const archiveDatesByPath = {};
  const seenRows = new Set();
  data.forEach(row => {
    const date = normalizeDateText_(row[0]);
    const path = canonicalPath_(row[2]);
    const query = String(row[3] || '').trim();
    if (!date || !path || !latestDate || date < periodStart || date > latestDate) return;
    if (!archiveDatesByPath[path]) archiveDatesByPath[path] = new Set();
    archiveDatesByPath[path].add(date);
    if (!query) return;
    const rowKey = proKey_(date, path, query, row[4]);
    if (seenRows.has(rowKey)) return;
    seenRows.add(rowKey);
    const key = path + '\\u0001' + normalizePhrase_(query);
    if (!result[key]) {
      result[key] = {
        path: path, url: row[2], query: query,
        impressions: 0, clicks: 0, posWeighted: 0, posWeight: 0,
        dates: new Set(), first: date, last: date, group: row[1]
      };
    }
    const out = result[key];
    const imp = Number(row[5]) || 0;
    const clicks = Number(row[6]) || 0;
    const pos = toNumberOrNull_(row[7]);
    out.impressions += imp;
    out.clicks += clicks;
    if (pos !== null && imp > 0) {
      out.posWeighted += pos * imp;
      out.posWeight += imp;
    }
    if (imp > 0) out.dates.add(date);
    if (date < out.first) out.first = date;
    if (date > out.last) out.last = date;
  });

  const values = Object.keys(result).map(k => result[k]).sort((a,b) =>
    b.clicks-a.clicks || b.impressions-a.impressions ||
    a.path.localeCompare(b.path) || a.query.localeCompare(b.query)
  ).map(x => {
    const reg = byPath[x.path];
    const covered = Math.min(days, coveredByPath[x.path] || 0);
    const archiveDays = archiveDatesByPath[x.path] ? archiveDatesByPath[x.path].size : 0;
    const coveragePct = days ? covered / days * 100 : 0;
    return [
      reg ? reg.url : x.url,
      reg ? reg.page : '',
      x.query,
      x.impressions,
      x.clicks,
      x.impressions ? x.clicks / x.impressions * 100 : 0,
      x.posWeight ? x.posWeighted / x.posWeight : '',
      x.dates.size,
      archiveDays,
      x.first, x.last,
      reg ? reg.group : x.group,
      periodStart, latestDate,
      covered, days, coveragePct,
      covered >= days ? 'Полное окно' : 'Частичное окно'
    ];
  });

  writeRows_(report, SEO_CFG.HEADERS.PRO_REPORT, values);
  report.setFrozenRows(1);
  report.getRange(1, 1, 1, SEO_CFG.HEADERS.PRO_REPORT.length).setFontWeight('bold');
  if (values.length) {
    report.getRange(2, 4, values.length, 2).setNumberFormat('0');
    report.getRange(2, 6, values.length, 2).setNumberFormat('0.00');
    report.getRange(2, 17, values.length, 1).setNumberFormat('0.00');
  }
  setSetting_('PRO_QUERY_REPORT_STATUS',
    'Обновлено ' + nowText_() + ': ' + values.length +
    ' пар URL/запрос. Общий период: ' + (periodStart || 'нет данных') +
    ' - ' + (latestDate || 'нет данных') + '. Частичные окна помечены отдельно.');
}

function runProPoll() {
  return pollProAndRefresh_();
}

function runProFollowUp() {
  return pollProAndRefresh_();
}

function pollProAndRefresh_() {
  // Если нет ожидающей задачи, вообще не обращаемся к PRO API.
  if (!getSetting_('PRO_PENDING_TASK_ID')) return 'NONE';

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(3000)) {
    scheduleProFollowUp_();
    return 'BUSY';
  }

  let state = 'NONE';
  let refreshWeekly = false;

  try {
    ensureRunStarted_('Проверяю готовность PRO-выгрузки', 92);
    markRunStage_('Выполняется', 'Проверяю готовность PRO-выгрузки', 92);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    assertSheets_(ss);

    const token = getToken_();
    const access = resolveAccess_(token);
    state = processPendingProExport_(ss, token, access);
    setSetting_('LAST_PRO_RUN', nowText_());

    if (state === 'IN_PROGRESS') {
      setSetting_('LAST_PRO_ERROR', '');
      scheduleProFollowUp_();
      markRunStage_('Ожидание PRO', 'PRO-выгрузка ещё формируется. Следующая проверка автоматическая', 95);
      return state;
    }

    if (state === 'EMPTY' || state === 'SUCCESS') {
      deleteTriggersByHandler_('runProFollowUp');
      const more = normalizeDateText_(getSetting_('PRO_FREE_QUOTA_DATE'))===moscowDate_() &&
        Number(getSetting_('PRO_FREE_QUOTA_REMAINING'))>0;
      if (more) {
        markRunStage_('Ожидание PRO',getSetting_('PRO_STATUS_MESSAGE')+' Остаток квоты в очереди',95);
      } else {
        const end=normalizeDateText_(getSetting_('LAST_DATA_PERIOD').split(' - ').pop());
        const relevant=readReviewRows_(ss.getSheetByName('Журнал PRO'),4).some(r=>
          normalizeDateText_(r[1])===moscowDate_() && /^Загружено|^Нет строк/.test(r[3]) &&
          normalizeDateText_(r[2])<=end);
        refreshWeekly = relevant || !getSetting_('SEO_DECISION_STATUS').startsWith('Готово');
        if (refreshWeekly) markRunStage_('Выполняется','Пересчитываю решения по архиву',97);
        else updateRunSummary_('PRO обработан',false);
      }
    }
    return state;
  } catch (e) {
    setSetting_('LAST_PRO_ERROR', errorText_(e));
    setSetting_('PRO_STATUS', 'ERROR');
    setSetting_('PRO_STATUS_MESSAGE', errorText_(e));
    if (recordProFailure_(SpreadsheetApp.getActiveSpreadsheet(),e)) scheduleProFollowUp_();
    markRunError_('Ошибка проверки PRO', e);
    throw e;
  } finally {
    lock.releaseLock();
    if (refreshWeekly) {
      try {
        if (getSetting_('LAST_DATA_PERIOD')) scheduleSeoDecisionReport_(2);
        else scheduleSeoRefreshContinuation_(2);
      } catch (auditErr) {
        setSetting_('LAST_ERROR', errorText_(auditErr));
        markRunError_('Ошибка запуска SEO-отчёта после PRO', auditErr);
      }
    }
  }
}

function scheduleProFollowUp_() {
  deleteTriggersByHandler_('runProFollowUp');

  ScriptApp.newTrigger('runProFollowUp')
    .timeBased()
    .after(SEO_CFG.PRO_FOLLOWUP_MINUTES * 60 * 1000)
    .create();
}

function runProQuotaContinuation() {
  deleteTriggersByHandler_('runProQuotaContinuation');
  const state = runDailyCollector(true);
  if (state === 'BUSY') scheduleProQuotaContinuation_();
}

function scheduleProQuotaContinuation_() {
  deleteTriggersByHandler_('runProQuotaContinuation');
  ScriptApp.newTrigger('runProQuotaContinuation').timeBased().after(5 * 60 * 1000).create();
}

function deleteTriggersByHandler_(handlerName) {
  ScriptApp.getProjectTriggers().forEach(trigger => {
    if (trigger.getHandlerFunction() === handlerName) {
      ScriptApp.deleteTrigger(trigger);
    }
  });
}

function installAutomation() {
  removeAutomation_(false);

  ScriptApp.newTrigger('runSeoRefreshAuto')
    .timeBased()
    .everyDays(1)
    .atHour(SEO_CFG.AUTO_START_HOUR)
    .nearMinute(SEO_CFG.AUTO_START_MINUTE)
    .inTimezone(SEO_CFG.TIMEZONE)
    .create();

  setSetting_('AUTO_ENABLED', 'TRUE');
  setSetting_(
    'AUTO_SCHEDULE',
    'Ежедневно около ' + pad2_(SEO_CFG.AUTO_START_HOUR) + ':' + pad2_(SEO_CFG.AUTO_START_MINUTE) + ' по Москве'
  );
  SpreadsheetApp.flush();

  SpreadsheetApp.getUi().alert(
    'Автообновление включено',
    'Каждый день около ' + pad2_(SEO_CFG.AUTO_START_HOUR) + ':' + pad2_(SEO_CFG.AUTO_START_MINUTE) +
      ' по Москве запускается полный SEO-сбор Яндекс Вебмастера.\n\n' +
      'Основные данные обновляются сразу. PRO собирает историю запросов за 28 дней, ' +
      'сначала по приоритетным старым статьям, затем по остальным URL. ' +
      'Задача проверяется каждые ' + SEO_CFG.PRO_FOLLOWUP_MINUTES + ' минут до готовности.\n\n' +
      'Старт установлен раньше 09:00 специально, чтобы к началу рабочего дня таблица обычно уже была обновлена.',
    SpreadsheetApp.getUi().ButtonSet.OK
  );
}

function removeAutomation() {
  removeAutomation_(true);
}

function removeAutomation_(showAlert) {
  const handlers = new Set([
    'runDailyCollector',
    'runProPoll',
    'runProFollowUp',
    'runWeeklySeoAudit',
    'runSeoMonitoring',
    'runSeoRefreshAuto',
    'runSeoRefreshAutoRetry',
    'runSeoRefreshContinuation'
  ]);

  ScriptApp.getProjectTriggers().forEach(trigger => {
    if (handlers.has(trigger.getHandlerFunction())) {
      ScriptApp.deleteTrigger(trigger);
    }
  });

  setSetting_('AUTO_ENABLED', 'FALSE');
  SpreadsheetApp.flush();

  if (showAlert) {
    SpreadsheetApp.getUi().alert('Автообновление отключено.');
  }
}

function moscowDate_() {
  return Utilities.formatDate(new Date(), SEO_CFG.TIMEZONE, 'yyyy-MM-dd');
}

function isProLimitError_(error) {
  const text = errorText_(error);
  return /LIMITS_EXCEEDED|PRO feature limits exceeded/i.test(text);
}

function markProQuotaBlockedToday_() {
  setSetting_('PRO_QUOTA_BLOCKED_DATE', moscowDate_());
}

function isProQuotaBlockedToday_() {
  const today = moscowDate_();
  const blockedDate = normalizeDateText_(getSetting_('PRO_QUOTA_BLOCKED_DATE'));

  if (blockedDate === today) return true;

  // Совместимость с v3.4: если сегодня уже была ошибка LIMITS_EXCEEDED,
  // автоматически считаем квоту исчерпанной, даже если новый флаг ещё не записан.
  const lastError = String(getSetting_('LAST_PRO_ERROR') || '');
  const lastRun = String(getSetting_('LAST_PRO_RUN') || '');
  const todayRu = Utilities.formatDate(new Date(), SEO_CFG.TIMEZONE, 'dd.MM.yyyy');

  if (
    /LIMITS_EXCEEDED|PRO feature limits exceeded/i.test(lastError) &&
    lastRun.indexOf(todayRu) === 0
  ) {
    markProQuotaBlockedToday_();
    return true;
  }

  // Старую блокировку просто игнорируем после смены московской даты.
  if (blockedDate && blockedDate !== today) {
    setSetting_('PRO_QUOTA_BLOCKED_DATE', '');
  }

  return false;
}

function proLog_(ss, state, note, count, task) {
  const sh = ss.getSheetByName('Журнал PRO') || ss.insertSheet('Журнал PRO');
  if (!sh.getLastRow()) {
    sh.appendRow(['День запуска','Обновлено','Дата статистики','Результат','URL','Строк в отчёте','Остаток квоты','Причина','Пути','Задача']);
    sh.setFrozenRows(1);
    sh.setColumnWidths(1,10,145);
    sh.setColumnWidth(8,390);
    sh.hideColumns(9,2);
  }
  const id = 'id:' + (task || getSetting_('PRO_PENDING_TASK_ID') || Utilities.getUuid());
  const paths = getSetting_('PRO_PENDING_PATHS');
  const date = getSetting_('PRO_PENDING_DATE');
  const n = sh.getLastRow();
  const i = n > 1 ? sh.getRange(2,10,n-1,1).getValues().findIndex(r=>r[0]===id) : -1;
  const row = i < 0 ? n+1 : i+2;
  const day = i < 0 ? moscowDate_() : normalizeDateText_(sh.getRange(row,1).getValue());
  ensureRows_(sh,row);
  sh.getRange(row,1,1,10).setValues([[day,nowText_(),date,state,
    paths ? paths.split('\n').filter(Boolean).length : '',count == null ? '' : count,
    normalizeDateText_(getSetting_('PRO_FREE_QUOTA_DATE'))===day ? getSetting_('PRO_FREE_QUOTA_REMAINING') : '',
    String(note||'').replace(/^=/,"'=").slice(0,500),paths,id]]);
}

function proDaySummary_(ss) {
  const today = moscowDate_();
  const coverage = readReviewRows_(ss.getSheetByName(SEO_CFG.SHEETS.PRO_COVERAGE),3)
    .filter(r=>normalizeDateText_(r[2])===today);
  const raw = readReviewRows_(ss.getSheetByName(SEO_CFG.SHEETS.PRO_RAW),9)
    .filter(r=>normalizeDateText_(r[8])===today);
  const log = readReviewRows_(ss.getSheetByName('Журнал PRO'),8).filter(r=>normalizeDateText_(r[1])===today);
  const empty = log.filter(r=>r[3]==='Пустой файл').length;
  const failed = log.filter(r=>r[3]==='Ошибка').length;
  const valid = new Set(coverage.map(r=>canonicalPath_(r[1]))).size;
  const queries = new Set(raw.map(r=>String(r[3]).trim())).size;
  const msg = today + '. Проверено URL: '+valid+', строк: '+raw.length+', уникальных запросов: '+queries+
    ', пустых файлов: '+empty+', ошибок: '+failed+'.';
  const status = failed ? (valid ? 'WARNING':'ERROR') : empty ? (valid ? 'WARNING':'EMPTY') : valid ? 'SUCCESS':'NONE';
  return {PRO_STATUS:status, PRO_STATUS_MESSAGE:msg,
    LAST_PRO_ERROR:failed ? 'Ошибка выгрузки. См. Журнал PRO.' : empty ? 'Файл без заголовков. Покрытие по нему не засчитано.' : ''};
}

function finishProDay_(ss) {
  const summary = proDaySummary_(ss);
  setSettingsBatch_(summary,false);
  refreshProCoverageStatus_(ss);
  return summary;
}

// Восстановление сводки после обновления кода. Только чтение архивов, без обращения к Яндексу.
function reconcileProToday() {
  const lock=LockService.getScriptLock();
  if (!lock.tryLock(3000)) throw new Error('Сборщик занят');
  try {
    const ss=SpreadsheetApp.getActiveSpreadsheet();
    if (getSetting_('PRO_PENDING_TASK_ID')) throw new Error('Дождитесь завершения выгрузки');
    const today=moscowDate_();
    if (normalizeDateText_(getSetting_('LAST_PRO_RUN'))!==today) return;
    if (getSetting_('PRO_STATUS')==='EMPTY' && !ss.getSheetByName('Журнал PRO')) {
      const reason=getSetting_('LAST_PRO_ERROR');
      proLog_(ss,'Пустой файл',reason,null,'legacy-'+today);
      const sh=ss.getSheetByName('Журнал PRO');
      const date=reason.match(/\d{4}-\d{2}-\d{2}/);
      const size=getSetting_('PRO_COVERAGE_STATUS').match(/(\d+) URL/);
      sh.getRange(2,2,1,4).setValues([[getSetting_('LAST_PRO_RUN'),date?date[0]:'','Пустой файл',size?Number(size[1]):'']]);
      const rows=readReviewRows_(ss.getSheetByName(SEO_CFG.SHEETS.PRO_COVERAGE),3).filter(r=>normalizeDateText_(r[2])===today);
      const raw=readReviewRows_(ss.getSheetByName(SEO_CFG.SHEETS.PRO_RAW),9).filter(r=>normalizeDateText_(r[8])===today);
      if (rows.length) sh.appendRow([today,rows[0][2],normalizeDateText_(rows[0][0]),'Из архива',rows.length,raw.length,'','По отметкам покрытия за день',rows.map(r=>r[1]).join('\n'),'id:archive-'+today]);
    }
    finishProDay_(ss);
    updateRunSummary_('Сводка PRO обновлена',false);
  } finally {lock.releaseLock();}
}

function recordProFailure_(ss,error) {
  const id=getSetting_('PRO_PENDING_TASK_ID');
  const message=errorText_(error);
  if (!id) {
    if(getSetting_('PRO_STATUS')!=='FAILED') proLog_(ss,'Ошибка',message);
    return false;
  }
  const sh=ss.getSheetByName('Журнал PRO');
  const previous=readReviewRows_(sh,10).find(r=>r[9]==='id:'+id);
  const tries=1+Number((String(previous && previous[7]).match(/^Попытка (\d+)/)||[])[1]||0);
  proLog_(ss,'Ошибка','Попытка '+tries+'. '+message);
  if (tries<3 && (!previous || normalizeDateText_(previous[0])===moscowDate_())) return true;
  clearProTask_();
  return false;
}

function clearProTask_() {
  setSettingsBatch_({PRO_PENDING_TASK_ID:'',PRO_PENDING_DATE:'',PRO_PENDING_PATHS:'',
    PRO_PENDING_NEXT_CURSOR:'',PRO_PENDING_BATCH_SIZE:'',PRO_PENDING_TOTAL_URLS:'',
    PRO_PENDING_CYCLE_COMPLETED:''},false);
}

function processPendingProExport_(ss, token, access) {
  const taskId = getSetting_('PRO_PENDING_TASK_ID');
  const pendingDate = getSetting_('PRO_PENDING_DATE');

  if (!taskId) {
    // Не затираем последний содержательный статус (SUCCESS/UP_TO_DATE/QUOTA).
    if (!getSetting_('PRO_STATUS')) {
      setSetting_('PRO_STATUS', 'NONE');
      setSetting_('PRO_STATUS_MESSAGE', 'Нет ожидающей PRO-выгрузки');
    }
    return 'NONE';
  }

  const status = apiGet_(
    token,
    hostPath_(access) + '/pro/serp/queries/download/' + encodeURIComponent(taskId)
  );

  const state = String(status.download_status || '').toUpperCase();

  if (state === 'IN_PROGRESS') {
    setSetting_('PRO_STATUS', 'IN_PROGRESS');
    setSetting_(
      'PRO_STATUS_MESSAGE',
      'Отчёт формируется в Яндекс Вебмастере. Обычно 20 минут - 2 часа, иногда до 24 часов.'
    );
    return 'IN_PROGRESS';
  }

  if (state === 'FAILED') {
    const message = status.error_message || status.error_code || 'PRO-выгрузка завершилась ошибкой.';
    proLog_(ss,'Ошибка',message);
    clearProTask_();
    setSetting_('PRO_DAILY_BATCH_DATE', '');
    setSetting_(
      'PRO_LAST_REQUESTED_DATE',
      getSetting_('PRO_LAST_IMPORTED_DATE') || ''
    );
    setSetting_('PRO_STATUS', 'FAILED');
    setSetting_('PRO_STATUS_MESSAGE', String(message));
    throw new Error(String(message));
  }

  if (state !== 'SUCCESS' || !status.url) {
    throw new Error('Неизвестный статус PRO-выгрузки: ' + (state || 'пусто'));
  }

  const response = UrlFetchApp.fetch(status.url, {
    method: 'get',
    muteHttpExceptions: true
  });

  const code = response.getResponseCode();
  if (code < 200 || code >= 300) {
    throw new Error('Не удалось скачать PRO-отчёт. HTTP ' + code);
  }

  const registry = readRegistry_(ss);
  const registryByPath = {};
  registry.forEach(item => {
    registryByPath[canonicalPath_(item.url)] = item;
  });

  let rows;
  try { rows = parseProReport_(response.getBlob(), pendingDate, registryByPath); }
  catch (error) {
    if (!/пустой архив PRO|PRO-отчёт пустой и не содержит заголовков/i.test(error.message)) throw error;
    proLog_(ss,'Пустой файл',error.message);
    clearProTask_();
    finishProDay_(ss);
    if (normalizeDateText_(getSetting_('PRO_FREE_QUOTA_DATE'))===moscowDate_() &&
        Number(getSetting_('PRO_FREE_QUOTA_REMAINING'))>0) scheduleProQuotaContinuation_();
    return 'EMPTY';
  }
  ensureProHistorySheets_();
  appendProRows_(ss, rows);
  const completedPaths = String(getSetting_('PRO_PENDING_PATHS') || '')
    .split('\n').map(canonicalPath_).filter(Boolean);
  const completedDates = String(pendingDate || '').split(',')
    .map(normalizeDateText_).filter(Boolean);
  // Отмечаем даже пары URL/дата без показов: отсутствие строк не равно сбою.
  // Старые задачи v3.10 не имеют сохранённых путей и не попадают в покрытие.
  appendProCoverage_(ss, completedDates, completedPaths);
  rebuildProQueryReport_(ss);

  const importedDates = String(pendingDate || '')
    .split(',')
    .map(v => v.trim())
    .filter(Boolean)
    .sort();

  const previousLastImported = normalizeDateText_(
    getSetting_('PRO_LAST_IMPORTED_DATE')
  );
  const latestImportedDate = [previousLastImported].concat(importedDates)
    .filter(Boolean)
    .sort()
    .slice(-1)[0] || '';

  setSetting_('PRO_LAST_IMPORTED_DATE', latestImportedDate);
  rememberProImportedDates_(importedDates);

  proLog_(ss,rows.length ? 'Загружено' : 'Нет строк','Заголовки подтверждены',rows.length);
  clearProTask_();
  finishProDay_(ss);
  if (normalizeDateText_(getSetting_('PRO_FREE_QUOTA_DATE')) === moscowDate_() &&
      Number(getSetting_('PRO_FREE_QUOTA_REMAINING')) > 0) {
    scheduleProQuotaContinuation_();
  }

  return 'SUCCESS';
}

function refreshProCoverageStatus_(ss) {
  const registry = readRegistry_(ss).filter(item => item.enabled);
  const paths = new Set(registry.map(item => canonicalPath_(item.url)).filter(Boolean));
  const covered = new Set();
  const known = readProCoverage_(ss);
  known.forEach(key => {
    const path = key.slice(key.indexOf('|') + 1);
    if (paths.has(path)) covered.add(path);
  });
  const total = paths.size;
  const last = normalizeDateText_(getSetting_('PRO_LAST_IMPORTED_DATE'));
  const byDate=new Map();
  if (last) {
    for(let i=0;i<28;i++) byDate.set(reviewDay_(last,-i),0);
    known.forEach(key=>{
      const d=key.slice(0,10);
      if (byDate.has(d) && paths.has(key.slice(11))) byDate.set(d,byDate.get(d)+1);
    });
  }
  const gaps=Array.from(byDate).filter(pair=>pair[1]<total).map(pair=>pair[0]+' ('+(total-pair[1])+')');
  setSetting_('PRO_COVERAGE_STATUS','За всё подтверждённое время проверено '+covered.size+' из '+total+
    ' URL, без отметок: '+(total-covered.size)+'. Пропуски за 28 дней по датам (сколько URL без данных): '+
    (last ? gaps.join(', ') || 'нет' : 'нет даты'));
}

function refreshSeoMonitoringHealth() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(3000)) throw new Error('Другой запуск мониторинга уже выполняется.');
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    ensureProCoverageEpoch_();
    refreshPageHistoryStatus_(ss);
    refreshProCoverageStatus_(ss);
    rebuildProQueryReport_(ss);
  } finally {
    lock.releaseLock();
  }
}

function getKnownProDates_(ss) {
  const known = new Set();

  // Даты, которые уже успешно запрашивались, включая даты с нулём строк.
  String(getSetting_('PRO_IMPORTED_DATES') || '')
    .split(',')
    .map(v => normalizeDateText_(v))
    .filter(Boolean)
    .forEach(date => known.add(date));

  // Совместимость с предыдущей версией скрипта.
  const lastImported = normalizeDateText_(getSetting_('PRO_LAST_IMPORTED_DATE'));
  if (lastImported) known.add(lastImported);

  // Фактические даты, уже присутствующие на листе PRO.
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.PRO_RAW);
  if (sheet && sheet.getLastRow() >= 2) {
    const values = sheet
      .getRange(2, 1, sheet.getLastRow() - 1, 1)
      .getDisplayValues();

    values.forEach(row => {
      const date = normalizeDateText_(row[0]);
      if (date) known.add(date);
    });
  }

  return known;
}

function rememberProImportedDates_(dates) {
  const known = new Set();

  String(getSetting_('PRO_IMPORTED_DATES') || '')
    .split(',')
    .map(v => normalizeDateText_(v))
    .filter(Boolean)
    .forEach(date => known.add(date));

  (dates || [])
    .map(v => normalizeDateText_(v))
    .filter(Boolean)
    .forEach(date => known.add(date));

  // Храним небольшой запас истории, чтобы даты без строк не запрашивались повторно.
  const stored = Array.from(known).sort().slice(-60);
  setSetting_('PRO_IMPORTED_DATES', stored.join(','));
}

function parseProReport_(blob, forcedDate, registryByPath) {
  let text = '';

  try {
    const bytes = blob.getBytes();
    const isZip = bytes.length >= 2 && bytes[0] === 80 && bytes[1] === 75;
    const isGzip = bytes.length >= 2 && bytes[0] === 31 && bytes[1] === -117;

    if (isZip) {
      const unpacked = Utilities.unzip(blob);
      if (!unpacked.length) throw new Error('Пустой архив PRO-отчёта.');
      text = unpacked[0].getDataAsString('UTF-8');
    } else if (isGzip) {
      text = Utilities.ungzip(blob).getDataAsString('UTF-8');
    } else {
      text = blob.getDataAsString('UTF-8');
    }
  } catch (e) {
    throw new Error('Не удалось распаковать PRO-отчёт: ' + errorText_(e));
  }

  text = String(text || '').replace(/^\uFEFF/, '').trim();
  if (!text) throw new Error('PRO-отчёт пустой и не содержит заголовков. Покрытие не подтверждено.');

  const firstLine = text.split(/\r?\n/, 1)[0];
  const delimiter = detectDelimiter_(firstLine);
  const table = Utilities.parseCsv(text, delimiter);

  const headers = table[0].map(normalizeHeader_);
  const index = headerIndexMap_(headers);

  const idxDate = findHeader_(index, ['date', 'дата']);
  const idxUrl = findHeader_(index, ['url', 'адрес', 'page', 'страница']);
  const idxHost = findHeader_(index, ['host', 'hostname', 'domain', 'хост', 'домен']);
  const idxPath = findHeader_(index, ['path', 'urlpath', 'путь']);
  const idxQuery = findHeader_(index, ['query', 'запрос', 'searchquery']);
  const idxRegionName = findHeader_(index, ['region', 'regionname', 'region_name', 'названиерегиона', 'регион']);
  const idxRegionId = findHeader_(index, ['regionid', 'region_id', 'idрегиона']);
  const idxClicks = findHeader_(index, ['clicks', 'клики']);
  const idxImpressions = findHeader_(index, ['impressions', 'показы', 'shows']);
  const idxPosition = findHeader_(index, ['position', 'позиция', 'ranking']);
  if (String(forcedDate || '').indexOf(',') >= 0 && idxDate < 0) {
    throw new Error('PRO-отчёт с несколькими датами не содержит колонку даты. Импорт остановлен без потери данных.');
  }

  const hasUrl = idxUrl >= 0;
  const hasHostPath = idxHost >= 0 && idxPath >= 0;

  if ((!hasUrl && !hasHostPath) || idxQuery < 0 || idxDate < 0 ||
      idxClicks < 0 || idxImpressions < 0 || idxPosition < 0 ||
      (idxRegionName < 0 && idxRegionId < 0)) {
    throw new Error(
      'В PRO-отчёте не найдены обязательные колонки query и адрес страницы ' +
      '(URL либо связка host + path). Заголовки: ' + table[0].join(' | ')
    );
  }

  const loadedAt = new Date();
  const result = [];

  for (let r = 1; r < table.length; r++) {
    const row = table[r];
    const query = String(row[idxQuery] || '').trim();
    if (!query) throw new Error('PRO-отчёт содержит строку без запроса.');

    let url = hasUrl ? String(row[idxUrl] || '').trim() : '';

    // В актуальной PRO-выгрузке Яндекса отдельной колонки URL может не быть.
    // Тогда адрес страницы собираем из host + path.
    if (!url && hasHostPath) {
      let host = String(row[idxHost] || '').trim();
      let path = String(row[idxPath] || '').trim();

      if (host) {
        if (!/^https?:\/\//i.test(host)) {
          host = 'https://' + host.replace(/^\/+/, '');
        }

        host = host.replace(/\/+$/, '');

        if (!path) path = '/';
        if (!path.startsWith('/')) path = '/' + path;

        url = host + path;
      }
    }

    if (!url) throw new Error('PRO-отчёт содержит строку без URL.');

    let region = '';
    if (idxRegionName >= 0) {
      region = String(row[idxRegionName] || '').trim();
    }
    if (!region && idxRegionId >= 0) {
      region = String(row[idxRegionId] || '').trim();
    }

    const reportDate = idxDate >= 0
      ? normalizeDateText_(row[idxDate])
      : String(forcedDate || '').split(',')[0].trim();

    const requestedDates = String(forcedDate || '').split(',').map(normalizeDateText_);
    const requestedPaths = String(getSetting_('PRO_PENDING_PATHS') || '').split('\n').map(canonicalPath_);
    if (!requestedDates.includes(reportDate) || !requestedPaths.includes(canonicalPath_(url))) {
      throw new Error('PRO-отчёт содержит дату или URL вне запрошенного пакета.');
    }
    if (!region || !Number.isFinite(parseLocaleNumber_(row[idxImpressions])) ||
        !Number.isFinite(parseLocaleNumber_(row[idxClicks]))) {
      throw new Error('PRO-отчёт содержит неполную строку статистики.');
    }

    const reg = registryByPath ? registryByPath[canonicalPath_(url)] : null;

    result.push([
      reportDate,
      reg ? reg.group : '',
      url,
      query,
      region,
      idxImpressions >= 0 ? blankIfNaN_(parseLocaleNumber_(row[idxImpressions])) || 0 : 0,
      idxClicks >= 0 ? blankIfNaN_(parseLocaleNumber_(row[idxClicks])) || 0 : 0,
      idxPosition >= 0 ? blankIfNaN_(parseLocaleNumber_(row[idxPosition])) : '',
      loadedAt
    ]);
  }

  return result;
}

function appendProRows_(ss, rows) {
  if (!rows.length) return;

  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.PRO_RAW);
  const lastRow = sheet.getLastRow();

  const existing = new Set();
  if (lastRow >= 2) {
    // Проверяем весь накопленный архив, включая старые строки.
    // Это исключает повторные подсчёты при повторном импорте задачи.
    const take = lastRow - 1;
    const start = 2;
    const values = sheet.getRange(start, 1, take, 5).getDisplayValues();

    values.forEach(row => {
      existing.add(proKey_(row[0], row[2], row[3], row[4]));
    });
  }

  const clean = [];
  rows.forEach(row => {
    const key = proKey_(row[0], row[2], row[3], row[4]);
    if (existing.has(key)) return;
    existing.add(key);
    clean.push(row);
  });

  if (!clean.length) return;

  ensureRows_(sheet, sheet.getLastRow() + clean.length + 1);

  const startRow = sheet.getLastRow() + 1;
  sheet.getRange(startRow, 1, clean.length, 9).setValues(clean);
  sheet.getRange(startRow, 6, clean.length, 2).setNumberFormat('0');
  sheet.getRange(startRow, 8, clean.length, 1).setNumberFormat('0.00');
  sheet.getRange(startRow, 9, clean.length, 1).setNumberFormat('dd.MM.yyyy HH:mm:ss');
}

function buildProOverlaps_(ss, dateFrom, dateTo, registryByPath) {
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.PRO_RAW);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  const values = sheet.getRange(2, 1, lastRow - 1, 8).getValues();
  const byQuery = {};

  values.forEach(row => {
    const date = normalizeDateText_(row[0]);
    if (!date || date < dateFrom || date > dateTo) return;

    const url = String(row[2] || '').trim();
    const query = String(row[3] || '').trim();
    const impressions = Number(row[5]) || 0;
    const position = toNumberOrNull_(row[7]);

    if (!query || !url || impressions <= 0) return;

    const path = canonicalPath_(url);
    const reg = registryByPath[path];
    if (!reg) return;
    if (reg.type === 'Пагинация' || reg.type === 'Юридическая') return;

    const qKey = normalizePhrase_(query);
    if (!byQuery[qKey]) {
      byQuery[qKey] = {
        query: query,
        urls: {}
      };
    }

    if (!byQuery[qKey].urls[path]) {
      byQuery[qKey].urls[path] = {
        path: path,
        url: reg.url,
        page: reg.page,
        group: reg.group,
        impressions: 0,
        posWeighted: 0,
        posWeight: 0
      };
    }

    const u = byQuery[qKey].urls[path];
    u.impressions += impressions;

    if (position != null) {
      u.posWeighted += position * impressions;
      u.posWeight += impressions;
    }
  });

  const overlaps = [];

  Object.keys(byQuery).forEach(key => {
    const entry = byQuery[key];
    const urls = Object.keys(entry.urls)
      .map(path => entry.urls[path])
      .filter(u => u.impressions > 0);

    if (urls.length < 2) return;

    urls.forEach(u => {
      u.position = u.posWeight > 0
        ? round2_(u.posWeighted / u.posWeight)
        : null;
    });

    urls.sort((a, b) => b.impressions - a.impressions);

    overlaps.push({
      query: entry.query,
      urls: urls,
      totalImpressions: urls.reduce((sum, u) => sum + u.impressions, 0)
    });
  });

  overlaps.sort((a, b) => b.totalImpressions - a.totalImpressions);
  return overlaps;
}

function fetchAllQueryAnalytics_(token, access, indicator, device, searchLocation, maxItems) {
  const endpoint = hostPath_(access) + '/query-analytics/list';
  const limit = 500;
  let offset = 0;
  let count = 0;
  let items = [];

  while (items.length < maxItems) {
    const data = apiPost_(token, endpoint, {
      offset: offset,
      limit: limit,
      device_type_indicator: device,
      search_location: searchLocation,
      text_indicator: indicator
    });

    const part = Array.isArray(data.text_indicator_to_statistics)
      ? data.text_indicator_to_statistics
      : [];

    count = Number(data.count) || part.length;
    items = items.concat(part);

    if (!part.length) break;
    offset += part.length;

    if (offset >= count || part.length < limit) break;
  }

  if (items.length > maxItems) {
    items = items.slice(0, maxItems);
  }

  return {
    items: items,
    count: count,
    truncated: count > items.length
  };
}

function buildAnalyticsModels_(items, indicator, periods, registryByPath) {
  return (items || []).map(item => {
    const text = item && item.text_indicator
      ? String(item.text_indicator.value || '')
      : '';

    const complementary = item && item.popular_complementary_indicator
      ? String(item.popular_complementary_indicator.value || '')
      : '';

    const current = aggregateItemStats_(item, periods.current);
    const previous = aggregateItemStats_(item, periods.previous);
    const deltaPosition = positionDelta_(current.position, previous.position);
    const deltaImpressionsPct = percentDelta_(
      current.impressions,
      previous.impressions
    );

    let registry = null;
    if (indicator === 'QUERY') {
      registry = registryByPath[canonicalPath_(complementary)] || null;
    } else {
      registry = registryByPath[canonicalPath_(text)] || null;
    }

    return {
      indicator: indicator,
      text: text,
      complementary: complementary,
      current: current,
      previous: previous,
      deltaPosition: deltaPosition,
      deltaImpressionsPct: deltaImpressionsPct,
      registry: registry,
      group: registry ? registry.group : 'Вне карты',
      type: registry ? registry.type : 'Вне карты',
      page: registry ? registry.page : '',
      targetUrl: registry ? registry.url : ''
    };
  });
}

function aggregateItemStats_(item, period) {
  const byDate = {};

  (item && Array.isArray(item.statistics) ? item.statistics : []).forEach(stat => {
    const date = normalizeDateText_(stat.date);
    if (!date || date < period.start || date > period.end) return;

    if (!byDate[date]) {
      byDate[date] = {
        impressions: null,
        clicks: null,
        position: null,
        demand: null
      };
    }

    const value = toNumberOrNull_(stat.value);
    const field = String(stat.field || '');

    if (field === 'IMPRESSIONS') byDate[date].impressions = value;
    if (field === 'CLICKS') byDate[date].clicks = value;
    if (field === 'POSITION') byDate[date].position = value;
    if (field === 'DEMAND') byDate[date].demand = value;
  });

  let impressions = 0;
  let clicks = 0;
  let demand = 0;
  let posWeighted = 0;
  let posWeight = 0;
  const positions = [];
  let hasData = false;

  Object.keys(byDate).forEach(date => {
    const d = byDate[date];
    hasData = true;

    const imp = d.impressions == null ? 0 : d.impressions;
    const clk = d.clicks == null ? 0 : d.clicks;
    const dem = d.demand == null ? 0 : d.demand;

    impressions += imp;
    clicks += clk;
    demand += dem;

    if (d.position != null) {
      positions.push(d.position);
      if (imp > 0) {
        posWeighted += d.position * imp;
        posWeight += imp;
      }
    }
  });

  let position = null;
  if (posWeight > 0) {
    position = posWeighted / posWeight;
  } else if (positions.length) {
    position = positions.reduce((a, b) => a + b, 0) / positions.length;
  }

  return {
    hasData: hasData,
    impressions: impressions,
    clicks: clicks,
    ctr: impressions > 0 ? (clicks / impressions) * 100 : 0,
    position: position == null ? null : round2_(position),
    demand: demand
  };
}

function findLatestAnalyticsDate_(items) {
  let latest = '';

  (items || []).forEach(item => {
    (item && Array.isArray(item.statistics) ? item.statistics : []).forEach(stat => {
      const date = normalizeDateText_(stat.date);
      if (date && (!latest || date > latest)) latest = date;
    });
  });

  return latest;
}

function buildPeriods_(latestDate) {
  const end = parseIsoDate_(latestDate);
  const currentStart = addDays_(end, -6);
  const previousEnd = addDays_(end, -7);
  const previousStart = addDays_(end, -13);

  return {
    current: {
      start: isoDate_(currentStart),
      end: isoDate_(end)
    },
    previous: {
      start: isoDate_(previousStart),
      end: isoDate_(previousEnd)
    }
  };
}

function fetchSiteSearchHistory_(token, access, periods) {
  return apiGet_(
    token,
    hostPath_(access) + '/search-queries/all/history',
    {
      query_indicator: [
        'TOTAL_SHOWS',
        'TOTAL_CLICKS',
        'AVG_SHOW_POSITION'
      ],
      device_type_indicator: getSetting_('DEVICE') || 'ALL',
      date_from: periods.previous.start,
      date_to: periods.current.end
    }
  );
}

function aggregateSiteHistory_(data, period) {
  const indicators = data && data.indicators ? data.indicators : {};
  const showsByDate = historyToMap_(indicators.TOTAL_SHOWS || []);
  const clicksByDate = historyToMap_(indicators.TOTAL_CLICKS || []);
  const posByDate = historyToMap_(indicators.AVG_SHOW_POSITION || []);

  let shows = 0;
  let clicks = 0;
  let posWeighted = 0;
  let posWeight = 0;
  const positions = [];

  dateRange_(period.start, period.end).forEach(date => {
    const s = Number(showsByDate[date]) || 0;
    const c = Number(clicksByDate[date]) || 0;
    const p = toNumberOrNull_(posByDate[date]);

    shows += s;
    clicks += c;

    if (p != null) {
      positions.push(p);
      if (s > 0) {
        posWeighted += p * s;
        posWeight += s;
      }
    }
  });

  let position = null;
  if (posWeight > 0) {
    position = posWeighted / posWeight;
  } else if (positions.length) {
    position = positions.reduce((a, b) => a + b, 0) / positions.length;
  }

  return {
    impressions: shows,
    clicks: clicks,
    ctr: shows > 0 ? (clicks / shows) * 100 : 0,
    position: position == null ? null : round2_(position)
  };
}

function summarizeQueries_(models, periodKey) {
  let realQueries = 0;
  let top3 = 0;
  let top10 = 0;
  let top30 = 0;

  (models || []).forEach(m => {
    const s = m[periodKey];
    if (!s || s.impressions <= 0) return;

    realQueries++;

    if (s.position != null && s.position <= 3) top3++;
    if (s.position != null && s.position <= 10) top10++;
    if (s.position != null && s.position <= 30) top30++;
  });

  return {
    realQueries: realQueries,
    top3: top3,
    top10: top10,
    top30: top30
  };
}

function mergePageModels_(
  registry,
  urlModelsBase,
  queryModels,
  queryCountByPath,
  inSearchSet,
  inSearchAvailable
) {
  const map = {};

  (urlModelsBase || []).forEach(m => {
    const path = canonicalPath_(m.text);
    if (!path) return;

    map[path] = {
      group: m.registry ? m.registry.group : 'Вне карты',
      type: m.registry ? m.registry.type : 'Вне карты',
      page: m.registry ? m.registry.page : '',
      url: m.registry ? m.registry.url : m.text,
      popularQuery: m.complementary || '',
      queryCount: queryCountByPath[path] || 0,
      current: m.current,
      previous: m.previous,
      deltaPosition: m.deltaPosition,
      deltaImpressionsPct: m.deltaImpressionsPct,
      inSearch: inSearchAvailable
        ? (inSearchSet.has(path) || m.current.impressions > 0)
        : null,
      registry: m.registry
    };
  });

  (registry || []).forEach(reg => {
    const path = canonicalPath_(reg.url);
    if (!path) return;

    if (!map[path]) {
      map[path] = {
        group: reg.group,
        type: reg.type,
        page: reg.page,
        url: reg.url,
        popularQuery: '',
        queryCount: queryCountByPath[path] || 0,
        current: emptyStats_(),
        previous: emptyStats_(),
        deltaPosition: null,
        deltaImpressionsPct: null,
        inSearch: inSearchAvailable ? inSearchSet.has(path) : null,
        registry: reg
      };
    } else {
      map[path].group = reg.group;
      map[path].type = reg.type;
      map[path].page = reg.page;
      map[path].url = reg.url;
      map[path].registry = reg;
      map[path].queryCount = queryCountByPath[path] || map[path].queryCount || 0;
    }
  });

  const rows = Object.keys(map).map(path => map[path]);

  rows.sort((a, b) => {
    const ga = groupSortValue_(a.group);
    const gb = groupSortValue_(b.group);
    if (ga !== gb) return ga - gb;

    if (b.current.impressions !== a.current.impressions) {
      return b.current.impressions - a.current.impressions;
    }

    return String(a.page || a.url).localeCompare(String(b.page || b.url), 'ru');
  });

  return rows;
}

function updateTargetPhrases_(ss, registry, queryModels, periods) {
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.PHRASES);
  const queryIndex = {};

  queryModels.forEach(m => {
    const key = normalizePhrase_(m.text);
    if (key && !queryIndex[key]) queryIndex[key] = m;
  });

  const matrix = registry.map(reg => {
    const m = queryIndex[normalizePhrase_(reg.phrase)];

    if (!m) {
      return [
        periods.current.end, '', '', '', '', '', '', '', '', '', '', '', 'Нет данных'
      ];
    }

    const c = m.current;
    const p = m.previous;
    const actualUrl = m.complementary || '';
    let urlMatch = '';

    if (c.impressions > 0 && actualUrl) {
      urlMatch = canonicalPath_(actualUrl) === canonicalPath_(reg.url);
    }

    return [
      periods.current.end,
      c.impressions,
      c.clicks,
      round2_(c.ctr),
      blankIfNull_(c.position),
      c.demand,
      actualUrl,
      urlMatch,
      blankIfNull_(p.position),
      blankIfNull_(m.deltaPosition),
      p.impressions,
      blankIfNull_(m.deltaImpressionsPct),
      targetPhraseStatus_(m, reg, urlMatch)
    ];
  });

  if (!matrix.length) return;

  sheet.getRange(2, 7, matrix.length, 13).setValues(matrix);
  sheet.getRange(2, 8, matrix.length, 2).setNumberFormat('0');
  sheet.getRange(2, 10, matrix.length, 3).setNumberFormat('0.00');
  sheet.getRange(2, 15, matrix.length, 2).setNumberFormat('0.00');
  sheet.getRange(2, 17, matrix.length, 1).setNumberFormat('0');
  sheet.getRange(2, 18, matrix.length, 1).setNumberFormat('0.00');
}

function writeQueries_(ss, models) {
  const rows = models.map(m => [
    m.group,
    m.text,
    m.page || '',
    m.complementary || '',
    blankIfNull_(m.current.position),
    blankIfNull_(m.previous.position),
    blankIfNull_(m.deltaPosition),
    m.current.impressions,
    m.previous.impressions,
    blankIfNull_(m.deltaImpressionsPct),
    m.current.clicks,
    m.previous.clicks,
    round2_(m.current.ctr),
    m.current.demand,
    queryStatus_(m)
  ]);

  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.QUERIES);
  writeRows_(sheet, SEO_CFG.HEADERS.QUERIES, rows);

  if (rows.length) {
    sheet.getRange(2, 5, rows.length, 3).setNumberFormat('0.00');
    sheet.getRange(2, 8, rows.length, 2).setNumberFormat('0');
    sheet.getRange(2, 10, rows.length, 1).setNumberFormat('0.00');
    sheet.getRange(2, 11, rows.length, 2).setNumberFormat('0');
    sheet.getRange(2, 13, rows.length, 2).setNumberFormat('0.00');
  }
}

function writePages_(ss, models, windows) {
  const limits = {
    minImpressions: Number(getSetting_('MIN_IMPRESSIONS_ALERT')) || 20,
    dropImpPct: Number(getSetting_('DROP_IMPRESSIONS_PCT')) || 40,
    dropPosition: Number(getSetting_('DROP_POSITION')) || 5
  };
  const rows = models.map(m => {
    const window = windows && windows[canonicalPath_(m.url)] ? windows[canonicalPath_(m.url)] : null;
    const w28 = window ? window[28] : emptyDailyWindow_(28);
    const w90 = window ? window[90] : emptyDailyWindow_(90);
    return [
      m.group,
      m.type,
      m.page || '',
      m.url || '',
      m.popularQuery || '',
      m.queryCount || 0,
      blankIfNull_(m.current.position),
      blankIfNull_(m.previous.position),
      blankIfNull_(m.deltaPosition),
      m.current.impressions,
      m.previous.impressions,
      blankIfNull_(m.deltaImpressionsPct),
      m.current.clicks,
      m.previous.clicks,
      round2_(m.current.ctr),
      pageStatus_(m, limits),
      w28.impressions,
      w28.clicks,
      round2_(w28.ctr),
      blankIfNull_(w28.position),
      w90.impressions,
      w90.clicks,
      round2_(w90.ctr),
      blankIfNull_(w90.position),
      w28.days,
      w90.days
    ];
  });

  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.PAGES);
  writeRows_(sheet, SEO_CFG.HEADERS.PAGES, rows);

  if (rows.length) {
    sheet.getRange(2, 6, rows.length, 1).setNumberFormat('0');
    sheet.getRange(2, 7, rows.length, 3).setNumberFormat('0.00');
    sheet.getRange(2, 10, rows.length, 2).setNumberFormat('0');
    sheet.getRange(2, 12, rows.length, 1).setNumberFormat('0.00');
    sheet.getRange(2, 13, rows.length, 2).setNumberFormat('0');
    sheet.getRange(2, 15, rows.length, 1).setNumberFormat('0.00');
    sheet.getRange(2, 17, rows.length, 2).setNumberFormat('0');
    sheet.getRange(2, 19, rows.length, 2).setNumberFormat('0.00');
    sheet.getRange(2, 21, rows.length, 2).setNumberFormat('0');
    sheet.getRange(2, 23, rows.length, 2).setNumberFormat('0.00');
    sheet.getRange(2, 25, rows.length, 2).setNumberFormat('0');
  }
}

function writeGroups_(ss, registry, queryModels) {
  const definitions = [
    { key: 1, label: '1. Максимально коммерческие' },
    { key: 2, label: '2. Коммерческо-информационные' },
    { key: 3, label: '3. Информационные / сервисы' },
    { key: 'Вне карты', label: 'Вне карты' }
  ];

  const rows = definitions.map(def => {
    const groupQueries = queryModels.filter(m => String(m.group) === String(def.key));
    const current = aggregateModels_(groupQueries, 'current');
    const previous = aggregateModels_(groupQueries, 'previous');

    return [
      def.label,
      def.key === 'Вне карты'
        ? 0
        : registry.filter(r => String(r.group) === String(def.key)).length,
      current.realQueries,
      current.top3,
      current.top10,
      current.top30,
      current.impressions,
      previous.impressions,
      blankIfNull_(percentDelta_(current.impressions, previous.impressions)),
      current.clicks,
      previous.clicks,
      blankIfNull_(current.position),
      blankIfNull_(previous.position),
      blankIfNull_(positionDelta_(current.position, previous.position))
    ];
  });

  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.GROUPS);
  writeRows_(sheet, SEO_CFG.HEADERS.GROUPS, rows);

  sheet.getRange(2, 2, rows.length, 5).setNumberFormat('0');
  sheet.getRange(2, 7, rows.length, 2).setNumberFormat('0');
  sheet.getRange(2, 9, rows.length, 1).setNumberFormat('0.00');
  sheet.getRange(2, 10, rows.length, 2).setNumberFormat('0');
  sheet.getRange(2, 12, rows.length, 3).setNumberFormat('0.00');
}

function aggregateModels_(models, periodKey) {
  let impressions = 0;
  let clicks = 0;
  let realQueries = 0;
  let top3 = 0;
  let top10 = 0;
  let top30 = 0;
  let posWeighted = 0;
  let posWeight = 0;
  const posList = [];

  models.forEach(m => {
    const s = m[periodKey];
    if (!s) return;

    impressions += s.impressions;
    clicks += s.clicks;

    if (s.impressions > 0) {
      realQueries++;
      if (s.position != null && s.position <= 3) top3++;
      if (s.position != null && s.position <= 10) top10++;
      if (s.position != null && s.position <= 30) top30++;
    }

    if (s.position != null) {
      posList.push(s.position);
      if (s.impressions > 0) {
        posWeighted += s.position * s.impressions;
        posWeight += s.impressions;
      }
    }
  });

  let position = null;
  if (posWeight > 0) {
    position = posWeighted / posWeight;
  } else if (posList.length) {
    position = posList.reduce((a, b) => a + b, 0) / posList.length;
  }

  return {
    impressions: impressions,
    clicks: clicks,
    realQueries: realQueries,
    top3: top3,
    top10: top10,
    top30: top30,
    position: position == null ? null : round2_(position)
  };
}

function ensureOpportunitySheet_(ss) {
  let sheet = ss.getSheetByName(SEO_CFG.SHEETS.OPPORTUNITIES);
  if (!sheet) sheet = ss.insertSheet(SEO_CFG.SHEETS.OPPORTUNITIES);
  if (sheet.isSheetHidden()) sheet.showSheet();
  const headers = SEO_CFG.HEADERS.OPPORTUNITIES;
  if (sheet.getFrozenRows() && sheet.getLastRow()) return;
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  sheet.setFrozenRows(1);
}

function opportunityStatusRank_(status) {
  if (status === 'Кандидат на усиление') return 1;
  if (status.indexOf('Предварительный кандидат') === 0) return 2;
  if (status.indexOf('Наблюдение') === 0 || status.indexOf('Не оценивать') === 0) return 3;
  return 4;
}

function buildOpportunityRows_(queryModels, registry, windows, journal, periods, analyticsTruncated, queryCoverageDays, metrikaIndex) {
  const registryByPath = {};
  (registry || []).forEach(reg => {
    const path = canonicalPath_(reg.url);
    if (path) registryByPath[path] = reg;
  });
  const byPath = {};
  (queryModels || []).forEach(model => {
    const position = model.current.position;
    const impressions = Number(model.current.impressions) || 0;
    const path = canonicalPath_(model.complementary);
    if (!path || impressions <= 0 || position == null || position <= 5 || position > 20) return;
    if (!byPath[path]) byPath[path] = [];
    byPath[path].push(model);
  });

  const rows = [];
  const observationDate = moscowDate_();
  Object.keys(byPath).forEach(path => {
    const reg = registryByPath[path];
    if (reg && ['Пагинация', 'Юридическая'].includes(reg.type)) return;
    const models = byPath[path].sort((a, b) => b.current.impressions - a.current.impressions);
    const impressions = models.reduce((sum, model) => sum + model.current.impressions, 0);
    const clicks = models.reduce((sum, model) => sum + model.current.clicks, 0);
    const demand = models.reduce((sum, model) => sum + (Number(model.current.demand) || 0), 0);
    const posWeight = models.reduce((sum, model) => sum + model.current.impressions, 0);
    const weightedPosition = posWeight
      ? models.reduce((sum, model) => sum + model.current.position * model.current.impressions, 0) / posWeight
      : null;
    const url = reg ? reg.url : models[0].complementary;
    const group = reg ? reg.group : models[0].group;
    const type = reg ? reg.type : models[0].type;
    const page = reg ? reg.page : models[0].page;
    const window = windows && windows[path];
    const w28 = window ? window[28] : emptyDailyWindow_(28);
    const change = findLatestEnhancement_(journal || [], url, observationDate);
    const publicationDate = change ? change.publicationDate : '';
    const controlDate = seoControlDate_(change);
    const normalSignal = impressions >= SEO_CFG.OPPORTUNITY_MIN_IMPRESSIONS &&
      models.length >= SEO_CFG.OPPORTUNITY_MIN_QUERIES;
    const singleCommercialSignal = !normalSignal && models.length === 1 && Number(group) === 1 &&
      (demand >= SEO_CFG.OPPORTUNITY_MIN_IMPRESSIONS || impressions >= 50);
    const enoughSignal = normalSignal || singleCommercialSignal;

    let status = 'Кандидат на усиление';
    if (!enoughSignal) {
      status = 'Недостаточно сигнала';
    } else if (change && change.localPending) {
      status = 'Не оценивать: ждёт публикации';
    } else if (hasUnconfirmedSeoPublication_(change, periods.current.end)) {
      status = 'Проверить дату публикации';
    } else if (articleUnderObservation_(change, periods.current.end)) {
      status = 'Наблюдение после усиления';
    } else if (analyticsTruncated) {
      status = 'Предварительный кандидат: неполный API';
    } else if (w28.days < 28 || Number(queryCoverageDays) < 28) {
      status = 'Предварительный кандидат: URL ' + w28.days +
        '/28 дней; запросы ' + (Number(queryCoverageDays) || 0) + '/28 дней';
    }

    let recommendation = 'Не создавать редакционную задачу до накопления достаточного сигнала.';
    if (enoughSignal && change && change.localPending) {
      recommendation = 'Сначала опубликовать уже подготовленные изменения. Не добавлять новую редакционную задачу.';
    } else if (status === 'Проверить дату публикации') {
      recommendation = 'Подтвердить публикацию правки до планирования следующего изменения.';
    } else if (enoughSignal && status === 'Наблюдение после усиления') {
      recommendation = 'Не редактировать повторно до контрольной даты. Оценить результат после полного окна наблюдения.';
    } else if (enoughSignal) {
      recommendation = weightedPosition != null && weightedPosition <= 7
        ? 'Проверить сниппет и CTR по кластеру, затем решить, нужны ли точечные дополнения текста.'
        : 'Проверить покрытие интента и структуру статьи по всему кластеру, а не по одному запросу.';
    }

    const metrika = metrikaIndex && metrikaIndex.byPath ? metrikaIndex.byPath[path] : null;
    const conversions = metrika ? metrika.actions : null;
    const priority = Number(group) === 1 || impressions >= 100
      ? 'Высокий'
      : (Number(group) === 2 || impressions >= 50 ? 'Средний' : 'Низкий');
    const quality = (analyticsTruncated ? 'API частично; ' : 'API полностью; ') +
      'ежедневная история URL ' + w28.days + '/28 дней; запросы ' +
      (Number(queryCoverageDays) || 0) + '/28 дней; Метрика: ' +
      (metrikaIndex ? metrikaIndex.status : 'NOT_RUN');
    const basis = 'Позиции выше 5 до 20 за 28 дней, запросов: ' + models.length +
      '; порог запросов: ' + SEO_CFG.OPPORTUNITY_MIN_QUERIES +
      (singleCommercialSignal ? '; допущен один коммерческий запрос с сильным сигналом' : '') +
      '; показов: ' + impressions +
      '; порог показов: ' + SEO_CFG.OPPORTUNITY_MIN_IMPRESSIONS +
      (conversions !== null ? '; целевых действий: ' + conversions : '') +
      (publicationDate ? '; дней после публикации: ' + ageDays : '');

    rows.push([
      priority, group, type, page || '', url,
      models.length, impressions, clicks,
      impressions > 0 ? clicks / impressions * 100 : 0,
      blankIfNull_(weightedPosition), demand,
      models.slice(0, 5).map(model => model.text).join(' | '),
      w28.impressions, w28.days,
      publicationDate, controlDate,
      status, recommendation, basis,
      periods.current.start + ' - ' + periods.current.end,
      quality
    ]);
  });

  rows.sort((a, b) => {
    const statusDiff = opportunityStatusRank_(a[16]) - opportunityStatusRank_(b[16]);
    if (statusDiff) return statusDiff;
    const groupDiff = groupSortValue_(a[1]) - groupSortValue_(b[1]);
    if (groupDiff) return groupDiff;
    return Number(b[6]) - Number(a[6]);
  });
  return rows;
}

function hasUnconfirmedSeoPublication_(change, end) {
  return Boolean(change && !change.liveVersion && !change.publicationDate && !change.localPending &&
    change.date >= isoDate_(addDays_(parseIsoDate_(end), 1 - SEO_CFG.OPPORTUNITY_COOLDOWN_DAYS)));
}

function articleUnderObservation_(change, end) {
  if (!change || !(change.liveVersion || change.publicationDate)) return false;
  const control = seoControlDate_(change);
  return !control || control > end;
}

function seoControlDate_(change) {
  if (change && change.liveVersion && (!change.publicationDate || !change.recrawlDate || change.recrawlDate < change.publicationDate)) {
    const base = [change.searchVersion, change.liveVersion, change.publicationDate].filter(Boolean).sort().pop();
    const estimate = isoDate_(addDays_(parseIsoDate_(base), SEO_CFG.OPPORTUNITY_COOLDOWN_DAYS));
    return change.controlDate && change.controlDate > estimate ? change.controlDate : estimate;
  }
  if (!change || !change.publicationDate || !change.recrawlDate || change.recrawlDate < change.publicationDate) return '';
  const date = isoDate_(addDays_(parseIsoDate_(change.recrawlDate), SEO_CFG.OPPORTUNITY_COOLDOWN_DAYS));
  return change.controlDate && change.controlDate > date ? change.controlDate : date;
}

function ensureSeoDecisionSheets_(ss) {
  ['PRIORITIES', 'RANK_CHECKS', 'DIRECT_SIGNALS', 'CHANGE_EFFECT'].forEach(key => {
    const sheet = ss.getSheetByName(SEO_CFG.SHEETS[key]) || ss.insertSheet(SEO_CFG.SHEETS[key]);
    const headers = SEO_CFG.HEADERS[key];
    if (sheet.getMaxColumns() < headers.length) sheet.insertColumnsAfter(sheet.getMaxColumns(), headers.length - sheet.getMaxColumns());
    if (sheet.getLastRow()) {
      const current = sheet.getRange(1, 1, 1, headers.length).getDisplayValues()[0];
      if (headers.every((header, index) => current[index] === header)) return;
      if (key==='RANK_CHECKS' && headers.slice(0,7).every((h,i)=>h===current[i]) &&
          current.every((h,i)=>!h || h===headers[i])) {
        sheet.getRange(1,8,1,headers.length-7).setValues([headers.slice(7)]); return;
      }
      if (key === 'RANK_CHECKS' || key === 'DIRECT_SIGNALS') {
        throw new Error('Проверьте заголовки входного листа «' + SEO_CFG.SHEETS[key] + '». Данные сохранены.');
      }
    }
    if (sheet.getMaxColumns() < headers.length) sheet.insertColumnsAfter(sheet.getMaxColumns(), headers.length - sheet.getMaxColumns());
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setWrap(true);
    sheet.setFrozenRows(1);
    if (key === 'RANK_CHECKS') {
      sheet.getRange('A1:G1').setNotes([[
        'Дата фактической проверки выдачи Яндекса',
        'Закрепите один запрос на строку. Для оценки усиления нужен хотя бы один замер до публикации',
        'Проверяемая страница naklikay.ru',
        'Найденный URL. Оставьте пустым, если проверяемая страница вне глубины проверки',
        'Числовой регион Яндекса',
        'MOBILE, DESKTOP, TABLET или MOBILE_AND_TABLET',
        'Органическая позиция найденного URL. Пусто, если URL не найден'
      ]]);
    }
    if (key === 'DIRECT_SIGNALS') {
      sheet.getRange('A1:F1').setNotes([[
        'Начало периода отчёта Директа',
        'Конец периода отчёта Директа',
        'Фактическая поисковая фраза',
        'Посадочная из отчёта по этому запросу',
        'Подтверждённые заявки из CRM или сверенного отчёта. Используйте один непересекающийся итог по запросу и URL',
        'Назовите сверенный отчёт или выгрузку CRM'
      ]]);
    }
  });
}

function scheduleSeoDecisionReport_(minutes) {
  const trigger = ScriptApp.newTrigger('runSeoDecisionReport').timeBased()
    .after((Number(minutes) || 2) * 60 * 1000).create();
  ScriptApp.getProjectTriggers().forEach(existing => {
    if (existing.getHandlerFunction() === 'runSeoDecisionReport' && existing.getUniqueId() !== trigger.getUniqueId()) {
      ScriptApp.deleteTrigger(existing);
    }
  });
}

function runSeoDecisionReport(event) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(3000)) {
    if (event && event.triggerUid) {
      scheduleSeoDecisionReport_(5);
      return;
    }
    throw new Error('Другой SEO-запуск уже выполняется. Дождитесь записи архивов.');
  }
  try {
    deleteTriggersByHandler_('runSeoDecisionReport');
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const weeklyPeriod = String(getSetting_('LAST_DATA_PERIOD') || '');
    const end = normalizeDateText_(weeklyPeriod.split(' - ').pop());
    if (!end) throw new Error('Нет завершённого периода Вебмастера для пересчёта по архиву.');
    const archiveStatus = String(getSetting_('SEO_ARCHIVE_STATUS') || '');
    if (archiveStatus && !archiveStatus.startsWith('Готово')) {
      throw new Error('Последний сбор архива не завершён. Завершите сбор до пересчёта решений.');
    }
    if ((getSetting_('SEARCH_LOCATION') || 'WEB_LOCATION') !== 'WEB_LOCATION') {
      throw new Error('Для органических приоритетов нужен архив WEB_LOCATION.');
    }
    ensureSeoDecisionSheets_(ss);
    setSetting_('SEO_DECISION_STATUS', 'Пересчёт по архиву до ' + end);
    const start = isoDate_(addDays_(parseIsoDate_(end), 1 - SEO_CFG.QUERY_HISTORY_DAYS));
    try { tvSchedule_(); } catch(e) { console.warn('Проверьте расписание Топвизора'); }
    try { refreshTopvisorCoverage(); } catch(e) { console.warn('Не обновлён список страниц для Топвизора'); }
    const registry = readRegistry_(ss);
    const registryByPath = Object.fromEntries(registry.map(item => [canonicalPath_(item.url), item]));
    const journal = readEnhancementIndex_(ss);
    try {
      const registrySheet=ss.getSheetByName('Фразы');
      if(registrySheet.getMaxColumns()<33) registrySheet.insertColumnsAfter(registrySheet.getMaxColumns(),33-registrySheet.getMaxColumns());
      const outlines=registrySheet.getRange(1,30,registrySheet.getLastRow(),2).getValues();
      registry.forEach(r=>{r.needOutline=!String(outlines[r.row-1][1]).startsWith('HTML | ');});
      syncArticleDates_(ss, journal, registry);
    } catch (error) {
      console.warn('Синхронизация дат статей: ' + error.message);
    }
    const first=articleFirstDates_(ss);
    const daily=seoDecisionData_(ss,'URL_DAILY').filter(r=>r[5]!=='' && r[6]!=='' && normalizeDateText_(r[0])>=(first.get(canonicalPath_(r[4]))||''));
    const queryRows=reviewQueryHistory_(ss,first);
    const queryWindows = buildQueryWindows_(ss, end, queryRows);
    const pageModels = seoDecisionData_(ss, 'PAGES').filter(row => row[3]).map(row => ({
      url: row[3], page: row[2], group: row[0], type: row[1],
      inSearch: row[15] === 'Нет в поиске' ? false : null
    }));
    const options = {
      registry: registry,
      registryByPath: registryByPath,
      pageModels: pageModels,
      queryWindows: queryWindows,
      windows: buildPageWindows_(ss, end, daily),
      journal: journal,
      periods: { current: { start: start, end: end } },
      analyticsTruncated: getSetting_('ANALYTICS_DATA_STATUS') !== 'COMPLETE' || getSetting_('DATA_QUALITY_STATUS') !== 'COMPLETE',
      queryCoverageDays: buildQueryCoverageDays_(ss, end),
      metrikaIndex: readMetrikaIndex_(ss)
    };
    try { options.controls=tvControls_(ss); } catch(e) { options.controls=new Map(); }
    options.contacts=monthlyContacts_(ss,start,end);
    options.review=reviewRegistry_(ss,options);
    options.review.external=reviewOutside_(ss);
    options.review.calendar=Array.from({length:56},(_,i)=>reviewDay_(end,-i));
    writeOpportunityQueue_(ss, Object.assign({}, options, {
      queryModels: buildQueryWindowModels_(queryWindows, registryByPath)
    }));
    writeArticleAudit_(ss, options);
    writeNewArticleCandidates_(ss, options);

    const ranks = readSeoRankChecks_(seoDecisionData_(ss,'RANK_CHECKS').filter(r=>normalizeDateText_(r[0])>=(first.get(canonicalPath_(r[2]))||'')));
    const direct = readSeoDirectSignals_(seoDecisionData_(ss, 'DIRECT_SIGNALS'), start, end);
    let proRows=[],coverage=new Set();
    try {
      proRows=seoDecisionData_(ss,'PRO_RAW').filter(r=>normalizeDateText_(r[0])>=(first.get(canonicalPath_(r[2]))||''));
      coverage=readProCoverage_(ss);
    } catch(e) { options.proFailed=true; }
    const proByQuery = readSeoProEvidence_(proRows, start, end);
    options.sourceStatus=monthlySources_(options,proRows,ranks,coverage,ss);
    options.lowCtr=new Set();
    const priorities = buildSeoPriorities_(options, ranks, direct, proByQuery);
    reviewPlan_(ss,options,priorities,ranks,proByQuery,daily);
    const effect = buildSeoChangeEffect_(reviewChanges_(journal), registryByPath, ranks, daily, end,
      readSeoProClicks_(proRows, ranks), coverage);
    reviewImpact_(ss,effect,daily,queryRows,options);
    writeRows_(ss.getSheetByName(SEO_CFG.SHEETS.PRIORITIES), SEO_CFG.HEADERS.PRIORITIES, priorities);
    writeRows_(ss.getSheetByName(SEO_CFG.SHEETS.CHANGE_EFFECT), SEO_CFG.HEADERS.CHANGE_EFFECT, effect);
    const prioritySheet = ss.getSheetByName(SEO_CFG.SHEETS.PRIORITIES);
    if (priorities.length) {
      prioritySheet.getRange(2, 14, priorities.length, 2).setNumberFormat('0.00');
    }
    const settings=ss.getSheetByName(SEO_CFG.SHEETS.SETTINGS);
    const oldCount=settings.getRange('A:A').createTextFinder('SEO_DECISION_WEEKLY_COUNT').matchEntireCell(true).findNext();
    if(oldCount && !getSetting_('SEO_DECISION_MONTHLY_COUNT')) {
      settings.getRange(oldCount.getRow(),1,1,2).setValues([['SEO_DECISION_MONTHLY_COUNT','В месячном разборе']]);
    }
    setSettingsBatch_({
      LAST_ERROR: '',
      SEO_DECISION_STATUS: 'Готово 3.16 ' + nowText_(),
      SEO_DECISION_PERIOD: start + ' - ' + end,
      SEO_DECISION_INPUTS: 'Замеров: ' + ranks.size + ', сигналов Директа: ' + direct.size +
        ', URL в аудите: ' + priorities.length,
      SEO_DECISION_MONTHLY_COUNT: priorities.filter(row => row[0] !== '').length,
      SEO_CONTROL_SUMMARY: seoEffectSummary_(effect)
    }, false);
    if (getSetting_('PRO_PENDING_TASK_ID') && getSetting_('PRO_STATUS') !== 'ERROR') {
      markRunStage_('Ожидание PRO', 'Основной отчёт и приоритеты готовы. PRO формируется отдельно', 95);
    } else {
      completeRun_('Основной отчёт, приоритеты и контроль изменений готовы');
    }
    return { priorities: priorities.length, changes: effect.length };
  } catch (e) {
    setSettingsBatch_({ LAST_ERROR: errorText_(e), SEO_DECISION_STATUS: 'Ошибка: ' + errorText_(e) }, false);
    markRunError_('Ошибка пересчёта решений по архиву', e);
    throw e;
  } finally {
    lock.releaseLock();
  }
}

function seoDecisionData_(ss, key) {
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS[key]);
  const count = sheet ? sheet.getLastRow() - 1 : 0;
  return count > 0 ? sheet.getRange(2, 1, count, SEO_CFG.HEADERS[key].length).getValues() : [];
}

function seoTrackedPath_(url) {
  const value = String(url || '').trim();
  return /^(?:\/[^/]|\/$|https?:\/\/(?:www\.)?naklikay\.ru(?:[/?#]|$))/i.test(value)
    ? canonicalPath_(value) : '';
}

function readSeoRankChecks_(rows) {
  const tracks = new Map();
  rows.forEach(row => {
    const date = normalizeDateText_(row[0]);
    const query = normalizePhrase_(row[1]);
    const target = seoTrackedPath_(row[2]);
    const actual = seoTrackedPath_(row[3]);
    const region = String(row[4] || '').trim();
    const device = String(row[5] || '').trim().toUpperCase();
    const pos = toNumberOrNull_(row[6]);
    if (!date || !query || !target || !/^[1-9]\d*$/.test(region) || !/^(?:DESKTOP|MOBILE|TABLET|MOBILE_AND_TABLET)$/.test(device)) return;
    if ((String(row[3] || '').trim() && !actual) || (actual && (pos === null || pos < 1)) || (!actual && pos !== null)) return;

    const depth=toNumberOrNull_(row[7]);
    if(depth!==null && (!Number.isInteger(depth) || depth<1 || pos>depth)) return;
    const project=String(row[8]||''), mode=String(row[9]||'ручной'),idx=String(row[10]??'');
    const key=JSON.stringify([target,query,region,device,depth,project,mode,idx]);
    if (!tracks.has(key)) tracks.set(key, { target: target, query: query, region: region, device: device, project,mode,idx,depth,samples: new Map() });
    const prev=tracks.get(key).samples.get(date);
    const conflict=Boolean(prev && (prev.conflict || prev.actual!==actual || prev.position!==pos));
    tracks.get(key).samples.set(date, { date, actual, position:pos, url:String(row[3]||''),depth,conflict });
  });
  return tracks;
}

function readSeoDirectSignals_(rows, start, end) {
  const entries = new Map();
  rows.forEach(row => {
    const from = normalizeDateText_(row[0]);
    const to = normalizeDateText_(row[1]);
    const query = normalizePhrase_(row[2]);
    const url = seoTrackedPath_(row[3]);
    const leads = toNumberOrNull_(row[4]);
    if (!from || !to || from < start || to > end || from > to || !query || !url ||
        leads === null || leads < 0 || !Number.isInteger(leads) || !String(row[5] || '').trim()) return;
    const key = JSON.stringify([url, query]);
    const old = entries.get(key);
    if (!old || to > old.to || (to === old.to && from <= old.from)) {
      entries.set(key, { from: from, to: to, leads: leads });
    }
  });
  return entries;
}

function readSeoProEvidence_(rows, start, end) {
  const byQuery = new Map();
  rows.forEach(row => {
    const date = normalizeDateText_(row[0]);
    const path = canonicalPath_(row[2]);
    const query = normalizePhrase_(row[3]);
    if (!date || date < start || date > end || !path || !query || Number(row[5]) <= 0) return;
    if (!byQuery.has(query)) byQuery.set(query, new Map());
    const urls = byQuery.get(query);
    if (!urls.has(path)) urls.set(path, { url: String(row[2]), dates: new Set() });
    urls.get(path).dates.add(date);
  });
  return byQuery;
}

function seoCtrBand_(position) {
  if (position === null || position < 1) return -1;
  if (position <= 3) return 0;
  if (position <= 5) return 1;
  if (position <= 10) return 2;
  if (position <= 20) return 3;
  return 4;
}

function seoCtrBenchmarks_(windows) {
  const bins = Array.from({ length: 5 }, () => ({ impressions: 0, clicks: 0, queries: new Set() }));
  Object.values(windows).forEach(queries => Object.entries(queries).forEach(([key, item]) => {
    const bucket = bins[seoCtrBand_(item.position)];
    if (!bucket || !item.impressions) return;
    bucket.impressions += item.impressions;
    bucket.clicks += item.clicks;
    bucket.queries.add(key);
  }));
  return bins.map(bin => bin.impressions >= SEO_CFG.CTR_MIN_IMPRESSIONS && bin.queries.size >= SEO_CFG.CTR_MIN_QUERIES
    ? bin.clicks / bin.impressions : null);
}

function seoRankEvidence_(path, key, checks, pro, start, end) {
  return reviewEvidence_(path,key,checks,pro,start,end);
}

function buildSeoPriorities_(options, ranks, direct, pro) {
  const checksByPair = new Map();
  ranks.forEach(track => {
    const key = JSON.stringify([track.target, track.query]);
    if (!checksByPair.has(key)) checksByPair.set(key, []);
    checksByPair.get(key).push(track);
  });
  const start = options.periods.current.start;
  const end = options.periods.current.end;
  const today = moscowDate_();
  const benchmarks = seoCtrBenchmarks_(options.queryWindows);
  const out = [];
  const pageIndex = new Map(options.pageModels.map(model => [canonicalPath_(model.url), model]));
  const seen = new Set();
  const registryPaths = new Set(options.registry.map(reg => canonicalPath_(reg.url)));
  const unmapped = options.pageModels.filter(page => seoTrackedPath_(page.url) &&
    !registryPaths.has(canonicalPath_(page.url))).map(page => Object.assign({
      enabled: true, unmapped: true, phrase: ''
    }, page));
  options.registry.concat(unmapped).forEach(reg => {
    const path = canonicalPath_(reg.url);
    if (!path || seen.has(path)) return;
    seen.add(path);
    const window = options.windows[path] ? options.windows[path][28] : emptyDailyWindow_(28);
    const full = !options.analyticsTruncated && window.days >= 28 && options.queryCoverageDays >= 28;
    const conversion = options.metrikaIndex.byPath[path] || null;
    const page = pageIndex.get(path);
    const change = findLatestEnhancement_(options.journal, reg.url, today);
    const metrics = Object.entries(options.queryWindows[path] || {}).filter(([, item]) => item.impressions > 0)
      .map(([key, item]) => {
        const band = seoCtrBand_(item.position);
        const benchmark = band >= 0 ? benchmarks[band > 0 ? band - 1 : 0] : null;
        const ctr = item.clicks / item.impressions;
        const gain = benchmark == null || band < 1 || band > 3 ? null :
          Math.max(0, item.impressions * (benchmark - ctr));
        const paid = direct.get(JSON.stringify([path, key]));
        const weighted = (gain || 0) * (1 + 0.1 * Math.min(5, paid ? paid.leads : 0));
        return { key: key, item: item, ctr: ctr, benchmark: benchmark, gain: gain, paid: paid, weighted: weighted };
      });
    const mainKey = normalizePhrase_(reg.phrase);
    const opportunities = metrics.filter(m => m.item.position > 3 && m.item.position <= 20);
    const control = metrics.find(m => m.key === mainKey);
    const ordered = opportunities.length ? opportunities : metrics;
    ordered.sort((a, b) => b.weighted - a.weighted || Number(b.key === mainKey) - Number(a.key === mainKey) ||
      b.item.impressions - a.item.impressions);
    const focus = metrics.find(m=>checksByPair.has(JSON.stringify([path,m.key])) && seoRankEvidence_(path,m.key,checksByPair,pro,reviewDay_(today,-34),today).conflict);
    const mainEvidence=seoRankEvidence_(path,mainKey,checksByPair,pro,reviewDay_(today,-34),today);
    const anchor = mainEvidence.samples.length && mainEvidence.conflict ? control :
      focus || ordered[0] || control;
    const key = anchor ? anchor.key : mainKey;
    const evidence = seoRankEvidence_(path, key, checksByPair, pro, reviewDay_(today,-34), today);
    const measuredPosition = evidence.sample && !evidence.sample.conflict && evidence.sample.actual === path ? evidence.sample.position : null;
    const position = evidence.conflict ? null : measuredPosition == null ? (anchor ? anchor.item.position : null) : measuredPosition;
    const currentBenchmark = position == null ? null : benchmarks[seoCtrBand_(position)];
    const lowCtr = anchor && anchor.item.impressions >= 20 && currentBenchmark != null &&
      anchor.ctr < currentBenchmark * 0.65 && (!evidence.sample || seoCtrBand_(anchor.item.position) === seoCtrBand_(position));
    const commercial = Number(reg.group) === 1 || ['Главная', 'Кейс', 'Сервис'].includes(reg.type);
    const cooldown = seoControlDate_(change);
    let decision = 'Диагностика видимости';
    let action = 'Проверить спрос, индексацию и соответствие страницы запросу.';
    let order = 4;
    if (!reg.enabled || ['Пагинация', 'Юридическая'].includes(reg.type)) {
      decision = reg.enabled ? 'Служебная страница' : 'Проверить реестр';
      action = reg.enabled ? 'Проверять техническое состояние и назначение URL.' : 'Уточнить причину отключения страницы.';
      order = 9;
    } else if (reg.unmapped) {
      decision = 'Уточнить назначение URL';
      action = 'Добавить в реестр тип страницы и контрольный запрос после проверки её роли в поиске.';
      order = 4;
    } else if (change && change.localPending) {
      decision = 'Ждёт публикации';
      action = 'Зафиксировать подтверждённую дату публикации в журнале.';
      order = 8;
    } else if (hasUnconfirmedSeoPublication_(change, end)) {
      decision = 'Проверить дату публикации';
      action = 'Подтвердить дату последней правки и исключить преждевременное редактирование.';
      order = 7;
    } else if (articleUnderObservation_(change, end)) {
      decision = 'Наблюдение после усиления';
      action = change.liveVersion && !change.publicationDate
        ? 'Версия от ' + change.liveVersion + ' есть на сайте. Контроль ориентировочный. Дата загрузки неизвестна.'
        : 'Зафиксировать переобход и сравнить 28 дней до и после.';
      order = 8;
    } else if (page && page.inSearch === false) {
      decision = 'Проверить индексацию';
      action = 'Проверить статус в Вебмастере, HTTP, canonical и доступность для робота.';
      order = 1;
    } else if (evidence.conflict) {
      decision = 'Проверить распределение запросов';
      action = 'Сверить органическую выдачу по запросу в одном регионе и устройстве и определить целевой URL по интенту.';
      order = 1;
    } else if (position !== null && position <= 5 && !lowCtr) {
      decision = 'Сохранить ТОП-5';
      action = 'Наблюдать позиции и органические клики контрольного запроса.';
      order = 8;
    } else if (position !== null && position <= 10) {
      decision = 'Точечное усиление';
      action = lowCtr
        ? 'Сравнить сниппет с ТОП-10 Яндекса. Проверить Title и Description по запросу.'
        : 'Сравнить ответы ТОП-10 Яндекса по запросу. Дополнить конкретный недостающий раздел.';
      order = 2;
    } else if (position !== null && position <= 20) {
      decision = 'Усиление после сверки интента';
      action = 'Сверить интент и тип страниц ТОП-10 Яндекса. Проверить недостающие блоки и внутренние ссылки.';
      order = 3;
    }
    if (anchor && !evidence.confirmed && order < 5 && order !== 1) {
      action = 'Сначала проверить органическую выдачу и целевой URL по запросу. ' + action;
    }
    const cluster = anchor ? metrics.filter(metric => metric.gain !== null &&
      querySimilarity_(anchor.item.query, metric.item.query) >= 0.5) : [];
    const verifiedCluster = cluster.filter(metric => seoRankEvidence_(path, metric.key, checksByPair, pro, start, today).confirmed);
    const estimate = verifiedCluster.length ? verifiedCluster.reduce((sum, metric) => sum + metric.gain, 0) : null;
    const weighted = cluster.reduce((sum, metric) => sum + metric.weighted, 0);
    const score = Math.round(weighted * (commercial ? 1.35 : 1));
    if(lowCtr && options.lowCtr) options.lowCtr.add(path);
    const fullEstimate = Boolean(full && evidence.confirmed && estimate !== null);
    const quality = 'URL ' + window.days + '/28, запросы ' + options.queryCoverageDays + '/28, Метрика ' +
      options.metrikaIndex.status + (options.analyticsTruncated ? ', сбор частичный' : '') +
      (!full ? ', предварительно' : '') + (verifiedCluster.length < cluster.length ? ', часть запросов кластера без подтверждения URL' : '');
    out.push({ order: order, score: score, impressions: anchor ? anchor.item.impressions : window.impressions,
      eligible: order < 5 && (order === 1 || (anchor && anchor.item.impressions >= 20)),
      row: [
        '', reg.type, reg.page, reg.url, decision, action, anchor ? anchor.item.query : reg.phrase,
        key ? evidence.status : 'Нет контрольного запроса', evidence.sample ? evidence.sample.region : '',
        evidence.sample ? evidence.sample.device : '', blankIfNull_(measuredPosition), evidence.alternatives.join(' | '),
        anchor ? anchor.item.impressions : '', anchor ? anchor.ctr * 100 : '',
        anchor && anchor.benchmark !== null ? anchor.benchmark * 100 : '',
        fullEstimate ? round2_(estimate) : '', score,
        anchor && anchor.paid ? anchor.paid.leads : 'Нет данных',
        conversion && conversion.actions!=null ? conversion.actions : 'Нет данных', window.days, options.queryCoverageDays,
        quality, start + ' - ' + end, cooldown
      ]
    });
  });
  out.sort((a, b) => Number(b.eligible) - Number(a.eligible) ||
    Number(a.order >= 5) - Number(b.order >= 5) || b.score - a.score ||
    a.order - b.order || b.impressions - a.impressions || String(a.row[3]).localeCompare(String(b.row[3])));
  let selected = 0;
  out.forEach(item => {
    if (item.eligible) item.row[0] = ++selected;
  });
  return out.map(item => item.row);
}

function seoEffectWindow_(samples, target, from, to) {
  const dates = samples.filter(sample => !sample.conflict && sample.date >= from && sample.date <= to);
  const matching = dates.filter(sample => sample.actual === target && sample.position !== null);
  return {
    days: dates.length,
    position: matching.length ? round2_(matching.reduce((sum, sample) => sum + sample.position, 0) / matching.length) : '',
    top10: matching.filter(sample => sample.position <= 10).length,
    top5: matching.filter(sample => sample.position <= 5).length
  };
}

function readSeoProClicks_(rows, ranks) {
  const keys = new Set(Array.from(ranks.values()).map(track => JSON.stringify([track.target, track.query])));
  const clicks = new Map();
  const seen = new Set();
  if (!keys.size) return clicks;
  rows.forEach(row => {
    const day = normalizeDateText_(row[0]);
    const path = canonicalPath_(row[2]);
    const query = normalizePhrase_(row[3]);
    const key = JSON.stringify([path, query]);
    if (!day || !keys.has(key)) return;
    const uniqueKey = proKey_(day, path, query, row[4]);
    if (seen.has(uniqueKey)) return;
    seen.add(uniqueKey);
    if (!clicks.has(key)) clicks.set(key, new Map());
    const byDate = clicks.get(key);
    byDate.set(day, (byDate.get(day) || 0) + (Number(row[6]) || 0));
  });
  return clicks;
}

function seoEffectSummary_(rows) {
  const complete = rows.filter(row => row[10] === 'Два полных сопоставимых окна');
  if (!complete.length) return 'Событий с двумя окнами URL: '+new Set(rows.filter(r=>r[19]!=='' && r[20]!=='').map(r=>r[0]+'|'+r[6])).size+'. Парных замеров нет.';
  const counts = [15, 16, 17, 18].map((column, index) =>
    complete.filter(row => row[column] > row[11 + index % 2] / 2).length
  );
  return 'Сопоставимых рядов: ' + complete.length + ', ТОП-10 по большинству замеров: ' + counts[0] +
    ' / ' + counts[1] + ', ТОП-5 по большинству замеров: ' + counts[2] + ' / ' + counts[3] + ' (до / после)';
}

function buildSeoChangeEffect_(journal, registryByPath, ranks, dailyRows, end, proClicks, proCoverage) {
  const tracksByPath = new Map();
  ranks.forEach(track => {
    if (!tracksByPath.has(track.target)) tracksByPath.set(track.target, []);
    tracksByPath.get(track.target).push(track);
  });
  const clicksByPath = new Map();
  dailyRows.forEach(row => {
    const day = normalizeDateText_(row[0]);
    const path = canonicalPath_(row[4]);
    if (!day || !path) return;
    if (!clicksByPath.has(path)) clicksByPath.set(path, new Map());
    clicksByPath.get(path).set(day, Number(row[6]) || 0);
  });
  const output = [];
  const publishedByPath = new Map();
  journal.forEach(change => {
    if (!change.publicationDate || change.publicationDate > moscowDate_()) return;
    const path = canonicalPath_(change.url);
    if (!publishedByPath.has(path)) publishedByPath.set(path, new Map());
    publishedByPath.get(path).set(change.publicationDate, change);
  });
  publishedByPath.forEach((changes, path) => {
    const reg = registryByPath[path];
    if (!reg || !reg.enabled || ['Пагинация', 'Юридическая'].includes(reg.type)) return;
    const dates = Array.from(changes.keys()).sort();
    dates.forEach((date, index) => {
      const change = changes.get(date);
      const pub = parseIsoDate_(change.publicationDate);
      const recrawl = change.recrawlDate && change.recrawlDate >= change.publicationDate && change.recrawlDate <= end
        ? change.recrawlDate : '';
      const beforeStart = isoDate_(addDays_(pub, -28));
      const beforeEnd = isoDate_(addDays_(pub, -1));
      const afterStart = recrawl ? isoDate_(addDays_(parseIsoDate_(recrawl), 1)) : '';
      const afterEnd = recrawl ? isoDate_(addDays_(parseIsoDate_(recrawl), 28)) : '';
      const daily = clicksByPath.get(path) || new Map();
      const comparableClicks = (from, to) => {
        if (!from || to > end) return null;
        const days = dateRange_(from, to);
        return days.every(day => daily.has(day)) ? days.reduce((sum, day) => sum + daily.get(day), 0) : null;
      };
      const beforeClicks = comparableClicks(beforeStart, beforeEnd);
      const overlaps = Boolean(dates[index + 1] && afterEnd && dates[index + 1] <= afterEnd);
      const afterClicks = overlaps ? null : comparableClicks(afterStart, afterEnd);
      const tracks = (tracksByPath.get(path) || []).filter(track =>
        Array.from(track.samples.keys()).some(day => day >= beforeStart && day <= beforeEnd)
      );
      (tracks.length ? tracks : [null]).forEach(track => {
        const samples = track ? Array.from(track.samples.values()) : [];
        const before = seoEffectWindow_(samples, path, beforeStart, beforeEnd);
        const after = afterStart ? seoEffectWindow_(samples.filter(sample => sample.date <= end), path, afterStart, afterEnd) : null;
        const complete = before.days >= 2 && after && after.days === before.days && beforeClicks !== null && afterClicks !== null;
        const status = date>end ? 'Правка позже данных Вебмастера' : !recrawl ? 'Ожидание версии в поиске' : overlaps ? 'После публикации была ещё одна правка' :
          beforeClicks===null || afterClicks===null ? 'Предварительно: неполные окна' :
          change.estimated ? 'Ориентировочное сравнение URL' : complete ? 'Два полных сопоставимых окна' : 'Полные окна URL без парных замеров';
        const byDay = track && proClicks && proClicks.get(JSON.stringify([path, track.query]));
        const coveredProClicks = (from, to) => {
          if (!track || !proCoverage || !from || to > end) return null;
          const days = dateRange_(from, to);
          if (!days.every(day => proCoverage.has(proCoverageKey_(day, path)))) return null;
          return byDay ? days.reduce((sum, day) => sum + (byDay.get(day) || 0), 0) : 0;
        };
        const beforeQueryClicks = coveredProClicks(beforeStart, beforeEnd);
        const afterQueryClicks = overlaps ? null : coveredProClicks(afterStart, afterEnd);
        output.push([
          reg.url, change.estimated ? change.exactPublication || '' : change.publicationDate, change.estimated?'':recrawl, track ? track.query : reg.phrase,
          track ? track.region : '', track ? track.device : '', beforeStart, beforeEnd, afterStart, afterEnd,
          status, before.days, after ? after.days : '', before.position, after ? after.position : '',
          before.days ? before.top10 : '', after && after.days ? after.top10 : '',
          before.days ? before.top5 : '', after && after.days ? after.top5 : '',
          blankIfNull_(beforeClicks), blankIfNull_(afterClicks),
          beforeClicks !== null && afterClicks !== null ? afterClicks - beforeClicks : '',
          blankIfNull_(beforeQueryClicks), blankIfNull_(afterQueryClicks),
          beforeQueryClicks !== null && afterQueryClicks !== null ? afterQueryClicks - beforeQueryClicks : '',
          change.estimated?'Ориентир по HTML и версии Яндекса':'Журнал',change.liveVersion||'',change.searchVersion||''
        ]);
      });
    });
  });
  return output.sort((a, b) => String(b[1]).localeCompare(String(a[1])) || String(a[0]).localeCompare(String(b[0])));
}

function writeOpportunityQueue_(ss, options) {
  ensureOpportunitySheet_(ss);
  const rows = buildOpportunityRows_(
    options.queryModels,
    options.registry,
    options.windows,
    options.journal,
    options.periods,
    options.analyticsTruncated,
    options.queryCoverageDays,
    options.metrikaIndex
  );
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.OPPORTUNITIES);
  writeRows_(sheet, SEO_CFG.HEADERS.OPPORTUNITIES, rows);
  if (rows.length) {
    sheet.getRange(2, 6, rows.length, 3).setNumberFormat('0');
    sheet.getRange(2, 9, rows.length, 2).setNumberFormat('0.00');
    sheet.getRange(2, 11, rows.length, 1).setNumberFormat('0');
    sheet.getRange(2, 13, rows.length, 2).setNumberFormat('0');
  }
  setSetting_('OPPORTUNITY_QUEUE_STATUS',
    'Страниц в очереди: ' + rows.length + '; кандидатов с полным окном: ' +
    rows.filter(row => row[16] === 'Кандидат на усиление').length);
  return rows;
}

function readMetrikaIndex_(ss) {
  const result = {
    status: getSetting_('METRIKA_DATA_STATUS') || 'NOT_RUN',
    byPath: {}
  };
  const sheet = ss.getSheetByName('Метрика');
  if (!sheet || sheet.getLastRow() < 2) return result;
  if (!['COMPLETE','PARTIAL'].includes(result.status)) return result;

  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  const urlIndex = headers.indexOf('URL');
  const visitsIndex = headers.indexOf('Визиты 28 дн');
  const actionsIndex = headers.indexOf('Целевые действия 28 дн');
  const statusIndex = headers.indexOf('Статус Метрики');
  if (urlIndex < 0 || visitsIndex < 0 || actionsIndex < 0) {
    result.status = 'SCHEMA_ERROR';
    return result;
  }

  const width = Math.max(urlIndex, visitsIndex, actionsIndex, statusIndex) + 1;
  sheet.getRange(2, 1, sheet.getLastRow() - 1, width).getValues().forEach(row => {
    const path = canonicalPath_(row[urlIndex]);
    if (!path || row[visitsIndex]==='') return;
    result.byPath[path] = {
      visits: Number(row[visitsIndex]) || 0,
      actions: row[actionsIndex]==='' ? null : Number(row[actionsIndex]),
      status: statusIndex >= 0 ? String(row[statusIndex] || '') : ''
    };
  });
  return result;
}

function ensureArticleAuditSheet_(ss) {
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.ARTICLE_AUDIT) ||
    ss.insertSheet(SEO_CFG.SHEETS.ARTICLE_AUDIT);
  if (sheet.isSheetHidden()) sheet.showSheet();
  const headers = SEO_CFG.HEADERS.ARTICLE_AUDIT;
  if (sheet.getFrozenRows() && sheet.getLastRow()) return;
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  sheet.setFrozenRows(1);
}

function ensureNewArticleCandidatesSheet_(ss) {
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.NEW_ARTICLE_CANDIDATES) ||
    ss.insertSheet(SEO_CFG.SHEETS.NEW_ARTICLE_CANDIDATES);
  if (sheet.isSheetHidden()) sheet.showSheet();
  const headers = SEO_CFG.HEADERS.NEW_ARTICLE_CANDIDATES;
  if (sheet.getFrozenRows() && sheet.getLastRow()) return;
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  sheet.setFrozenRows(1);
}

function classifyArticle_(facts) {
  if (facts.localPending) {
    return {
      status: 'Не оценивать: ждёт публикации',
      recommendation: 'Сначала опубликовать уже подготовленные изменения. Новую правку не назначать.'
    };
  }
  if (facts.publicationUnconfirmed) {
    return {
      status: 'Проверить дату публикации',
      recommendation: 'Подтвердить дату публикации перед повторной правкой.'
    };
  }
  if (facts.recentChange) {
    return {
      status: 'Наблюдение после усиления',
      recommendation: 'Не редактировать повторно до контрольной даты. Оценить полный кластер после завершения окна.'
    };
  }
  if (!facts.enabled) {
    return {
      status: 'Проверить реестр',
      recommendation: 'Проверить, почему статья отключена в реестре. Не исключать её из общего аудита молча.'
    };
  }
  if (facts.inSearch === false) {
    return {
      status: 'Проверить индексацию',
      recommendation: 'Проверить HTTP, robots, canonical, дату публикации и наличие в поиске. Контент не переписывать до технической диагностики.'
    };
  }
  if (!facts.queryCount) {
    return {
      status: facts.impressions > 0 ? 'Проверить привязку запросов' : 'Проверить видимость',
      recommendation: facts.impressions > 0
        ? 'Показы URL есть, но связанные запросы не найдены в архиве. Проверить полноту API и PRO, не удалять страницу.'
        : 'Проверить спрос, индексацию, возраст статьи и интент. Не удалять и не ставить 301 только из-за отсутствия показов.'
    };
  }
  if (facts.impressions >= 20 && facts.clicks === 0 && facts.weightedPosition != null && facts.weightedPosition <= 10) {
    return {
      status: 'Проверить сниппет',
      recommendation: 'Проверить CTR по запросам, видимый сниппет, Title и Description. Основной текст не переписывать без отдельной причины.'
    };
  }
  if (facts.weightedPosition != null && facts.weightedPosition <= 5 && facts.impressions > 0 &&
      facts.top5Impressions / facts.impressions >= 0.7) {
    return {
      status: 'Не трогать',
      recommendation: 'Основной кластер преимущественно находится в ТОП-5. Сохранить статью и продолжить наблюдение.'
    };
  }
  if (facts.band6to10 > 0) {
    return {
      status: 'Точечно усилить',
      recommendation: 'Проверить запросы на позициях выше 5 до 10, покрытие интента, недостающие блоки, сниппет и внутренние ссылки. Сохранить запросы ТОП-5.'
    };
  }
  if (facts.band11to20 > 0) {
    return {
      status: 'Усилить',
      recommendation: 'Проверить запросы на позициях выше 10 до 20, соответствие интенту и выдачу конкурентов. Подготовить точечное или существенное усиление по результатам аудита.'
    };
  }
  if (facts.below20 > 0 || (facts.weightedPosition != null && facts.weightedPosition > 20)) {
    return {
      status: 'Проверить интент и переработать',
      recommendation: 'Проверить наличие спроса, тип выдачи и назначение статьи. Переработку, разграничение или объединение рассматривать только после диагностики.'
    };
  }
  return {
    status: 'Наблюдать',
    recommendation: 'Недостаточно подтверждённого основания для правки. Продолжить накопление данных.'
  };
}

function buildArticleAuditRows_(options) {
  const pageByPath = {};
  (options.pageModels || []).forEach(model => {
    const path = canonicalPath_(model.url);
    if (path) pageByPath[path] = model;
  });
  const rows = [];
  const observationDate = moscowDate_();

  (options.registry || []).forEach(reg => {
    if (!reviewContent_(reg)) return;
    const path = canonicalPath_(reg.url);
    if (!path) return;
    const model = pageByPath[path] || {
      url: reg.url, group: reg.group, type: reg.type, page: reg.page,
      current: emptyStats_(), inSearch: null, registry: reg
    };
    const window = options.windows && options.windows[path];
    const w28 = window ? window[28] : emptyDailyWindow_(28);
    const queries = options.queryWindows && options.queryWindows[path]
      ? Object.keys(options.queryWindows[path]).map(key => options.queryWindows[path][key])
        .filter(item => item.impressions > 0)
      : [];
    queries.sort((a, b) => b.impressions - a.impressions);

    let top5 = 0;
    let top10 = 0;
    let band6to10 = 0;
    let band11to20 = 0;
    let below20 = 0;
    let top5Impressions = 0;
    let posWeighted = 0;
    let posWeight = 0;
    let demand = 0;
    queries.forEach(item => {
      const position = item.position;
      if (position == null) return;
      posWeighted += position * item.impressions;
      posWeight += item.impressions;
      demand += Number(item.demand) || 0;
      if (position <= 5) {
        top5++;
        top5Impressions += item.impressions;
      }
      if (position <= 10) top10++;
      if (position > 5 && position <= 10) band6to10++;
      if (position > 10 && position <= 20) band11to20++;
      if (position > 20) below20++;
    });
    const weightedPosition = posWeight > 0 ? posWeighted / posWeight : null;
    const change = findLatestEnhancement_(options.journal || [], reg.url, observationDate);
    const publicationDate = change ? change.publicationDate : '';
    const controlDate = seoControlDate_(change);
    const metrika = options.metrikaIndex && options.metrikaIndex.byPath
      ? options.metrikaIndex.byPath[path]
      : null;
    const decision = classifyArticle_({
      enabled: reg.enabled,
      localPending: Boolean(change && change.localPending),
      publicationUnconfirmed: hasUnconfirmedSeoPublication_(change, options.periods.current.end),
      recentChange: articleUnderObservation_(change, options.periods.current.end),
      inSearch: model.inSearch,
      impressions: w28.impressions,
      clicks: w28.clicks,
      queryCount: queries.length,
      weightedPosition: weightedPosition,
      top5Impressions: top5Impressions,
      band6to10: band6to10,
      band11to20: band11to20,
      below20: below20
    });

    const incomplete = options.analyticsTruncated || w28.days < 28 || Number(options.queryCoverageDays) < 28;
    if (incomplete && decision.status.indexOf('Не оценивать') !== 0 && !['Наблюдение после усиления', 'Проверить дату публикации'].includes(decision.status)) {
      decision.status = 'Предварительно: ' + decision.status;
    }
    const priority = /^(?:Предварительно: )?(?:Не трогать|Наблюдать|Наблюдение)/.test(decision.status)
      ? 'Низкий'
      : (Number(reg.group) === 1 || w28.impressions >= 100 || band6to10 > 0
        ? 'Высокий'
        : (Number(reg.group) === 2 || w28.impressions >= 50 ? 'Средний' : 'Низкий'));
    const topQueries = queries.filter(item => item.position != null && item.position <= 5)
      .slice(0, 5).map(item => item.query);
    const quality = (options.analyticsTruncated ? 'API частично; ' : 'API полностью; ') +
      'URL ' + w28.days + '/28 дней; запросы ' + (Number(options.queryCoverageDays) || 0) +
      '/28 дней; Метрика: ' + (options.metrikaIndex ? options.metrikaIndex.status : 'NOT_RUN');
    const basis = 'Запросов: ' + queries.length + '; ТОП-5: ' + top5 +
      '; позиции 6-10: ' + band6to10 + '; позиции 11-20: ' + band11to20 +
      '; ниже 20: ' + below20 + '; показы URL: ' + w28.impressions +
      '; клики URL: ' + w28.clicks +
      (metrika ? '; визиты: ' + metrika.visits + '; целевые действия: ' + metrika.actions : '');
    const risk = topQueries.length
      ? 'Сохранить запросы ТОП-5: ' + topQueries.join(' | ')
      : (incomplete
        ? 'Не удалять, не объединять и не переписывать до полного окна и диагностики.'
        : 'Не удалять и не объединять без подтверждённой избыточности и отдельного согласования.');

    rows.push([
      priority, reg.group, reg.page || model.page || '', reg.url,
      decision.status, decision.recommendation, basis,
      queries.length, top5, top10, band6to10, band11to20, below20,
      w28.impressions, w28.clicks, w28.impressions ? w28.clicks / w28.impressions * 100 : 0,
      blankIfNull_(weightedPosition), demand, w28.days, Number(options.queryCoverageDays) || 0,
      metrika ? metrika.visits : '', metrika ? metrika.actions : '',
      publicationDate, controlDate,
      options.periods.current.start + ' - ' + options.periods.current.end,
      quality, risk,
      queries.slice(0, 8).map(item => item.query + ' [' + blankIfNull_(item.position) + ']').join(' | ')
    ]);
  });

  const priorityRank = { 'Высокий': 1, 'Средний': 2, 'Низкий': 3 };
  rows.sort((a, b) => {
    const priorityDiff = (priorityRank[a[0]] || 9) - (priorityRank[b[0]] || 9);
    if (priorityDiff) return priorityDiff;
    const groupDiff = groupSortValue_(a[1]) - groupSortValue_(b[1]);
    if (groupDiff) return groupDiff;
    return Number(b[13]) - Number(a[13]);
  });
  return rows;
}

function writeArticleAudit_(ss, options) {
  ensureArticleAuditSheet_(ss);
  const rows = buildArticleAuditRows_(options);
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.ARTICLE_AUDIT);
  writeRows_(sheet, SEO_CFG.HEADERS.ARTICLE_AUDIT, rows);
  if (rows.length) {
    sheet.getRange(2, 8, rows.length, 7).setNumberFormat('0');
    sheet.getRange(2, 16, rows.length, 2).setNumberFormat('0.00');
    sheet.getRange(2, 18, rows.length, 4).setNumberFormat('0');
  }
  setSetting_('ARTICLE_AUDIT_STATUS',
    'Статей и кейсов в аудите ' + rows.length + '. Полные окна запросов ' +
    (Number(options.queryCoverageDays) >= 28 ? 'да' : 'нет, ' + (Number(options.queryCoverageDays) || 0) + '/28 дней') +
    '; автоматических удалений и редиректов нет.');
  return rows;
}

function queryTokens_(query) {
  const stopwords = {
    'и': true, 'в': true, 'на': true, 'для': true, 'как': true, 'что': true,
    'при': true, 'по': true, 'из': true, 'у': true, 'о': true, 'с': true,
    'the': true, 'a': true, 'of': true
  };
  return normalizePhrase_(query).split(/\s+/)
    .filter(token => token.length > 2 && !stopwords[token]);
}

function querySimilarity_(a, b) {
  const normalizedA = normalizePhrase_(a);
  const normalizedB = normalizePhrase_(b);
  if (!normalizedA || !normalizedB) return 0;
  if (normalizedA === normalizedB) return 1;
  if (articleTopic_(a)!==articleTopic_(b)) return 0;
  if (normalizedA.indexOf(normalizedB) >= 0 || normalizedB.indexOf(normalizedA) >= 0) return 0.9;
  const tokensA = queryTokens_(normalizedA);
  const tokensB = queryTokens_(normalizedB);
  if (!tokensA.length || !tokensB.length) return 0;
  const setB = new Set(tokensB);
  const intersection = unique_(tokensA.filter(token => setB.has(token))).length;
  return intersection / Math.max(unique_(tokensA).length, unique_(tokensB).length);
}

function buildNewArticleCandidateRows_(options) {
  const registryByPath = {};
  const phraseOwners = {};
  (options.registry || []).forEach(reg => {
    const path = canonicalPath_(reg.url);
    if (path) registryByPath[path] = reg;
    const phrase = normalizePhrase_(reg.phrase);
    if (phrase && path) phraseOwners[phrase] = path;
  });
  const rows = [];

  Object.keys(options.queryWindows || {}).forEach(path => {
    const reg = registryByPath[path];
    if (!reg || !reg.enabled || !reviewContent_(reg)) return;
    const candidates = Object.keys(options.queryWindows[path])
      .map(key => options.queryWindows[path][key])
      .filter(item => {
        if (item.impressions <= 0 || item.position == null || item.position <= 5) return false;
        const minSignal = item.position > 10
          ? SEO_CFG.NEW_ARTICLE_MIN_SIGNAL
          : SEO_CFG.NEW_ARTICLE_MIN_SIGNAL * 2.5;
        if (item.impressions < minSignal && item.demand < minSignal) return false;
        if (phraseOwners[normalizePhrase_(item.query)]) return false;
        return true;
      })
      .sort((a, b) => (b.demand - a.demand) || (b.impressions - a.impressions));
    if (!candidates.length) return;

    const clusters = [];
    candidates.forEach(item => {
      let target = null;
      for (let i = 0; i < clusters.length; i++) {
        if (querySimilarity_(clusters[i][0].query, item.query) >= 0.5) {
          target = clusters[i];
          break;
        }
      }
      if (target) target.push(item);
      else clusters.push([item]);
    });

    const metrika = options.metrikaIndex && options.metrikaIndex.byPath
      ? options.metrikaIndex.byPath[path]
      : null;
    clusters.sort((a, b) => {
      const demandA = a.reduce((sum, item) => sum + item.demand, 0);
      const demandB = b.reduce((sum, item) => sum + item.demand, 0);
      const impressionsA = a.reduce((sum, item) => sum + item.impressions, 0);
      const impressionsB = b.reduce((sum, item) => sum + item.impressions, 0);
      return demandB - demandA || impressionsB - impressionsA;
    });

    clusters.forEach(cluster => {
      const impressions = cluster.reduce((sum, item) => sum + item.impressions, 0);
      const clicks = cluster.reduce((sum, item) => sum + item.clicks, 0);
      const demand = cluster.reduce((sum, item) => sum + item.demand, 0);
      const posWeight = cluster.reduce((sum, item) => sum + item.impressions, 0);
      const position = posWeight
        ? cluster.reduce((sum, item) => sum + item.position * item.impressions, 0) / posWeight
        : null;
      const pageWindow = options.windows && options.windows[path] && options.windows[path][28];
      const fullWindow = !options.analyticsTruncated && Number(options.queryCoverageDays) >= 28 &&
        pageWindow && pageWindow.days >= 28;
      const priority = Number(reg.group) === 1 ||
        demand >= 100 || impressions >= 100
        ? 'Высокий'
        : (Number(reg.group) === 2 || demand >= 50 || impressions >= 50 ? 'Средний' : 'Низкий');
      rows.push([
        priority, reg.page, reg.url, cluster[0].query,
        cluster.slice(0, 8).map(item => item.query).join(' | '),
        cluster.length, impressions, clicks, impressions ? clicks / impressions * 100 : 0,
        demand, blankIfNull_(position), Number(options.queryCoverageDays) || 0,
        fullWindow ? 'Требуется проверка выдачи' : 'Предварительный кандидат: неполное окно',
        'Сравнить интент и органическую выдачу Яндекса по опорному запросу и текущей статье. ' +
          'Создавать отдельную статью только при самостоятельном спросе и подтверждённом различии поисковой задачи. ' +
          'Если выдача совпадает, усилить существующий URL.',
        'Исходная статья уже получает показы по этой группе, но взвешенная позиция ниже 5. ' +
          'Запросов: ' + cluster.length + '; показы: ' + impressions + '; спрос: ' + demand + '.',
        'Разных ключевых слов недостаточно для нового URL. Проверить пересечение, отличие структуры и полезного содержания. ' +
          'Не создавать перефразированную копию.'
      ]);
    });
  });

  const priorityRank = { 'Высокий': 1, 'Средний': 2, 'Низкий': 3 };
  rows.sort((a, b) => {
    const diff = (priorityRank[a[0]] || 9) - (priorityRank[b[0]] || 9);
    if (diff) return diff;
    return Number(b[9]) - Number(a[9]) || Number(b[6]) - Number(a[6]);
  });
  return rows;
}

function writeNewArticleCandidates_(ss, options) {
  ensureNewArticleCandidatesSheet_(ss);
  const rows = reviewCandidates_(buildNewArticleCandidateRows_(options),options);
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.NEW_ARTICLE_CANDIDATES);
  writeRows_(sheet, SEO_CFG.HEADERS.NEW_ARTICLE_CANDIDATES, rows);
  if (rows.length) {
    sheet.getRange(2, 6, rows.length, 3).setNumberFormat('0');
    sheet.getRange(2, 9, rows.length, 3).setNumberFormat('0.00');
    sheet.getRange(2, 12, rows.length, 1).setNumberFormat('0');
  }
  setSetting_('NEW_ARTICLE_CANDIDATES_STATUS',
    'Кандидатов: ' + rows.length + '; это темы для проверки выдачи, а не автоматические задания на создание статей.');
  return rows;
}

function buildProblems_(ctx) {
  const issues = [];

  // Ошибки самого сборщика/API.
  (ctx.collectionErrors || []).forEach(err => {
    issues.push([
      'Сервис',
      'Сбор данных',
      err.label,
      'Не удалось получить часть данных Яндекс Вебмастера',
      err.message,
      'Проверить OAuth-доступ и повторить недельный отчёт. Остальные разделы отчёта могли обновиться нормально.',
      ctx.periods.current.end,
      'Скрипт'
    ]);
  });

  if (ctx.analyticsTruncated) {
    issues.push([
      'Проверить',
      'Данные',
      'Мониторинг поисковых запросов',
      'Список запросов или URL был обрезан лимитом MAX_ANALYTICS_ITEMS',
      'В настройках установлен ограничитель количества строк.',
      'Увеличить MAX_ANALYTICS_ITEMS, если листы и время выполнения позволяют.',
      ctx.periods.current.end,
      'Скрипт'
    ]);
  }

  // Официальная диагностика Вебмастера.
  const diagnostics = ctx.diagnostics && ctx.diagnostics.problems
    ? ctx.diagnostics.problems
    : {};

  Object.keys(diagnostics).forEach(code => {
    const p = diagnostics[code];
    if (!p || String(p.state) !== 'PRESENT') return;

    issues.push([
      severityToPriority_(p.severity),
      'Диагностика',
      code,
      diagnosticText_(code),
      'Статус: PRESENT; уровень: ' + String(p.severity || ''),
      diagnosticRecommendation_(code),
      normalizeDateText_(p.last_state_update),
      'Яндекс Вебмастер: диагностика'
    ]);
  });

  // Неработающие внутренние ссылки.
  (ctx.brokenLinks || []).forEach(link => {
    issues.push([
      'Важно',
      'Внутренние ссылки',
      String(link.destination_url || ''),
      'Яндекс считает внутреннюю ссылку неработающей',
      'Источник: ' + String(link.source_url || '') +
        '; обнаружена: ' + String(link.discovery_date || ''),
      'Проверить целевой URL. Исправить ссылку, восстановить страницу или настроить корректный редирект.',
      String(link.discovery_date || ''),
      'Яндекс Вебмастер: внутренние ссылки'
    ]);
  });

  // Страницы, выпавшие из поиска за текущий период.
  (ctx.eventSamples || []).forEach(sample => {
    if (!sample || String(sample.event) !== 'REMOVED_FROM_SEARCH') return;

    const date = normalizeDateText_(sample.event_date);
    if (!date || date < ctx.periods.current.start || date > ctx.periods.current.end) return;

    const path = canonicalPath_(sample.url);
    const reg = ctx.registryByPath[path];
    const reason = String(sample.excluded_url_status || '');

    issues.push([
      reg && Number(reg.group) === 1 ? 'Важно' : 'Проверить',
      'Индексирование',
      reg ? reg.url : String(sample.url || ''),
      'Страница выпала из поиска',
      'Причина Яндекса: ' + (reason || 'не указана') +
        (sample.bad_http_status ? '; HTTP ' + sample.bad_http_status : '') +
        (sample.target_url ? '; другой URL: ' + sample.target_url : ''),
      excludedStatusRecommendation_(reason),
      date,
      'Яндекс Вебмастер: события поиска'
    ]);
  });

  // Страницы карты, которые сейчас не находятся в поиске.
  if (ctx.inSearchAvailable) {
    ctx.pageModels.forEach(m => {
      if (!m.registry || !m.registry.enabled) return;
      if (m.type === 'Пагинация' || m.type === 'Юридическая') return;
      if (m.inSearch !== false) return;

      issues.push([
        Number(m.group) === 1 ? 'Важно' : 'Наблюдение',
        'Индексирование',
        m.url,
        'Целевая страница не найдена среди страниц в поиске',
        'Группа: ' + m.group + '; тип: ' + m.type +
          '; показы за 7 дней: ' + m.current.impressions,
        'Проверить дату публикации. Если прошло больше 7-14 дней, проверить robots/canonical/HTTP и отправить страницу на переобход.',
        ctx.periods.current.end,
        'Яндекс Вебмастер: страницы в поиске'
      ]);
    });
  }

  const minImpressions = Number(getSetting_('MIN_IMPRESSIONS_ALERT')) || 20;
  const dropImpPct = Number(getSetting_('DROP_IMPRESSIONS_PCT')) || 40;
  const dropPosition = Number(getSetting_('DROP_POSITION')) || 5;

  // Существенные падения по страницам.
  ctx.pageModels.forEach(m => {
    if (!m.registry) return;
    if (m.type === 'Пагинация' || m.type === 'Юридическая') return;

    if (
      m.previous.impressions >= minImpressions &&
      m.deltaImpressionsPct != null &&
      m.deltaImpressionsPct <= -dropImpPct
    ) {
      issues.push([
        Number(m.group) === 1 ? 'Важно' : 'Проверить',
        'Динамика страницы',
        m.url,
        'Сильно снизились показы страницы',
        'before: ' + m.previous.impressions + '; after: ' + m.current.impressions +
          ' (' + round2_(m.deltaImpressionsPct) + '%)',
        'Проверить запросы страницы, изменения контента, сниппета и конкуренцию. Не переписывать страницу только по одному недельному колебанию.',
        ctx.periods.current.start + ' - ' + ctx.periods.current.end,
        'Яндекс Вебмастер: мониторинг запросов'
      ]);
    }

    if (
      m.current.position != null &&
      m.previous.position != null &&
      (m.current.impressions + m.previous.impressions) >= minImpressions &&
      m.deltaPosition != null &&
      m.deltaPosition <= -dropPosition
    ) {
      issues.push([
        Number(m.group) === 1 ? 'Важно' : 'Проверить',
        'Динамика страницы',
        m.url,
        'Средняя позиция страницы ухудшилась',
        'before: ' + round2_(m.previous.position) + '; after: ' + round2_(m.current.position) +
          ' (' + round2_(m.deltaPosition) + ' п.)',
        'Посмотреть запросы страницы и изменения в выдаче. Реагировать, если падение сохраняется несколько недель или затрагивает важные коммерческие запросы.',
        ctx.periods.current.start + ' - ' + ctx.periods.current.end,
        'Яндекс Вебмастер: мониторинг запросов'
      ]);
    }
  });

  // Основная фраза страницы показывает другой URL. Только если есть реальные показы.
  const queryIndex = {};
  ctx.queryModels.forEach(m => {
    const key = normalizePhrase_(m.text);
    if (key && !queryIndex[key]) queryIndex[key] = m;
  });

  ctx.registry.forEach(reg => {
    if (!reg.enabled || !reg.phrase) return;

    const m = queryIndex[normalizePhrase_(reg.phrase)];
    if (!m || m.current.impressions <= 0 || !m.complementary) return;

    if (canonicalPath_(m.complementary) === canonicalPath_(reg.url)) return;

    issues.push([
      Number(reg.group) === 1 ? 'Важно' : 'Проверить',
      'Целевой запрос',
      reg.phrase,
      'По основной фразе Яндекс показывает другую страницу',
      'Целевая: ' + reg.url +
        '; фактическая: ' + m.complementary +
        '; показы: ' + m.current.impressions +
        '; позиция: ' + valueText_(m.current.position),
      'Проверить соответствие интентов двух страниц и внутреннюю перелинковку. Это сигнал о возможном пересечении, а не основание автоматически удалять страницу.',
      ctx.periods.current.start + ' - ' + ctx.periods.current.end,
      'Яндекс Вебмастер + карта целевых фраз'
    ]);
  });

  // Проверенное по детальной PRO-выгрузке пересечение нескольких URL по одному запросу.
  (ctx.proOverlaps || []).forEach(overlap => {
    const details = overlap.urls.map(u => {
      return u.url +
        ' | показы ' + u.impressions +
        (u.position != null ? ' | позиция ' + u.position : '');
    }).join(' ; ');

    issues.push([
      'Проверить',
      'Пересечение URL',
      overlap.query,
      'По одному поисковому запросу показываются несколько содержательных URL сайта',
      details,
      'Сравнить интенты и динамику URL. Если страницы решают одну задачу, развести контент или объединить. Если интенты разные, ничего не менять автоматически.',
      ctx.periods.current.start + ' - ' + ctx.periods.current.end,
      'Яндекс Вебмастер: расширенная URL-запрос выгрузка'
    ]);
  });

  const rank = {
    'Критично': 1,
    'Важно': 2,
    'Проверить': 3,
    'Сервис': 4,
    'Наблюдение': 5,
    'Рекомендация': 6
  };

  issues.sort((a, b) => {
    const ra = rank[a[0]] || 99;
    const rb = rank[b[0]] || 99;
    if (ra !== rb) return ra - rb;
    return String(a[1]).localeCompare(String(b[1]), 'ru');
  });

  return issues;
}

function writeProblems_(ss, problems) {
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.PROBLEMS);
  writeRows_(sheet, SEO_CFG.HEADERS.PROBLEMS, problems);

  if (problems.length) {
    sheet.getRange(2, 1, problems.length, 8).setWrap(true);
  }
}

function writeSummary_(ss, values) {
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.SUMMARY);

  const c = values.siteCurrent;
  const p = values.sitePrevious;
  const qc = values.queryCurrent;
  const qp = values.queryPrevious;

  const rows = [
    [
      values.periods.current.start + ' - ' + values.periods.current.end,
      values.periods.previous.start + ' - ' + values.periods.previous.end,
      ''
    ],
    [c.impressions, p.impressions, percentDelta_(c.impressions, p.impressions)],
    [c.clicks, p.clicks, percentDelta_(c.clicks, p.clicks)],
    [round2_(c.ctr), round2_(p.ctr), round2_(c.ctr - p.ctr)],
    [blankIfNull_(c.position), blankIfNull_(p.position), blankIfNull_(positionDelta_(c.position, p.position))],
    [qc.realQueries, qp.realQueries, qc.realQueries - qp.realQueries],
    [qc.top3, qp.top3, qc.top3 - qp.top3],
    [qc.top10, qp.top10, qc.top10 - qp.top10],
    [qc.top30, qp.top30, qc.top30 - qp.top30],
    [blankIfNull_(values.searchableCurrent), blankIfNull_(values.searchablePrevious), numericDelta_(values.searchableCurrent, values.searchablePrevious)],
    [values.appeared, '', ''],
    [values.removed, '', ''],
    [blankIfNull_(values.excluded), '', ''],
    [blankIfNull_(values.sqi), '', ''],
    [values.fatal, '', ''],
    [values.critical, '', ''],
    [values.broken, '', ''],
    [values.overlaps, '', ''],
    [values.problemsTotal, '', '']
  ];

  sheet.getRange(2, 2, rows.length, 3).setValues(rows);

  sheet.getRange('B3:C4').setNumberFormat('0');
  sheet.getRange('D3:D4').setNumberFormat('0.00');
  sheet.getRange('B5:D6').setNumberFormat('0.00');
  sheet.getRange('B7:D20').setNumberFormat('0');
}

function upsertWeeklyHistory_(ss, values) {
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.WEEKLY_HISTORY);
  const reportDate = values.periods.current.end;

  const row = [
    reportDate,
    values.periods.current.start + ' - ' + values.periods.current.end,
    values.siteCurrent.impressions,
    values.siteCurrent.clicks,
    round2_(values.siteCurrent.ctr),
    blankIfNull_(values.siteCurrent.position),
    values.queryCurrent.realQueries,
    values.queryCurrent.top10,
    blankIfNull_(values.searchableCurrent),
    blankIfNull_(values.excluded),
    values.fatal,
    values.critical,
    values.problemsTotal
  ];

  let targetRow = sheet.getLastRow() + 1;

  if (sheet.getLastRow() >= 2) {
    const dates = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getDisplayValues();
    for (let i = 0; i < dates.length; i++) {
      if (normalizeDateText_(dates[i][0]) === reportDate) {
        targetRow = i + 2;
        break;
      }
    }
  }

  ensureRows_(sheet, targetRow);
  sheet.getRange(targetRow, 1, 1, row.length).setValues([row]);
  sheet.getRange(targetRow, 3, 1, 2).setNumberFormat('0');
  sheet.getRange(targetRow, 5, 1, 2).setNumberFormat('0.00');
  sheet.getRange(targetRow, 7, 1, 7).setNumberFormat('0');
}

function readRegistry_(ss) {
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.PHRASES);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  const rows = sheet.getRange(2, 1, lastRow - 1, 6).getValues();
  const result = [];

  rows.forEach((row, index) => {
    const phrase = String(row[4] || '').trim();
    const url = String(row[5] || '').trim();
    if (!url) return;

    result.push({
      row: index + 2,
      enabled: row[0] === true || String(row[0]).toUpperCase() === 'TRUE',
      group: row[1],
      type: String(row[2] || ''),
      page: String(row[3] || ''),
      phrase: phrase,
      url: url
    });
  });

  return result;
}

function syncRegistryWithSitemap_(ss) {
  if (SITEMAP_SYNC_CACHE) return SITEMAP_SYNC_CACHE;

  const result = {
    sourceUrls: 0,
    checkedUrls: 0,
    addedUrls: 0,
    skippedUrls: 0,
    duplicateUrls: 0,
    error: ''
  };

  try {
    const sheet = ss.getSheetByName(SEO_CFG.SHEETS.PHRASES);
    if (!sheet) throw new Error('Не найден лист «Фразы».');

    const response = UrlFetchApp.fetch(SEO_CFG.SITEMAP_URL, {
      muteHttpExceptions: true,
      followRedirects: true
    });
    const responseCode = response.getResponseCode();
    if (responseCode < 200 || responseCode >= 300) {
      throw new Error('Sitemap вернул HTTP ' + responseCode + '.');
    }

    const sitemapUrls = readSitemapUrls_(response.getContentText());
    result.sourceUrls = sitemapUrls.length;

    const registry = readRegistry_(ss);
    const knownPaths = new Set();
    registry.forEach(item => {
      const path = canonicalPath_(item.url);
      if (path) knownPaths.add(path);
    });

    const candidates = [];
    const seenPaths = new Set();

    sitemapUrls.forEach(url => {
      const path = canonicalPath_(url);
      if (!path || knownPaths.has(path)) return;
      if (seenPaths.has(path)) {
        result.duplicateUrls++;
        return;
      }
      seenPaths.add(path);
      candidates.push(url);
    });

    const rows = [];
    const notes = [];

    candidates.forEach(url => {
      result.checkedUrls++;
      const page = fetchIndexableSitemapPage_(url);
      if (!page.indexable) {
        result.skippedUrls++;
        return;
      }

      const reasons = [
        'Требует проверки: группа и контрольная фраза не назначены автоматически.'
      ];
      if (!page.page) reasons.push('Название страницы не определено из H1 или Title.');
      if (!page.type) reasons.push('Тип страницы не определён правилом URL.');

      rows.push([
        true,
        '',
        page.type,
        page.page,
        '',
        url
      ]);
      notes.push([reasons.join(' ')]);
      knownPaths.add(canonicalPath_(url));
      result.addedUrls++;
    });

    if (rows.length) {
      const startRow = sheet.getLastRow() + 1;
      ensureRows_(sheet, startRow + rows.length - 1);

      if (startRow > 2) {
        sheet
          .getRange(startRow - 1, 1, 1, Math.max(6, sheet.getLastColumn()))
          .copyTo(
            sheet.getRange(startRow, 1, rows.length, Math.max(6, sheet.getLastColumn())),
            SpreadsheetApp.CopyPasteType.PASTE_FORMAT,
            false
          );
      }

      sheet.getRange(startRow, 1, rows.length, 6).setValues(rows);
      sheet.getRange(startRow, 2, notes.length, 1).setNotes(notes);
    }

    writeSitemapSyncState_(result);
  } catch (e) {
    result.error = errorText_(e);
    writeSitemapSyncState_(result);
    console.log('Sitemap sync skipped: ' + result.error);
  }

  SITEMAP_SYNC_CACHE = result;
  return result;
}

function readSitemapUrls_(xmlText) {
  const document = XmlService.parse(String(xmlText || ''));
  const root = document.getRootElement();
  const namespace = root.getNamespace();
  const nodes = root.getName() === 'urlset'
    ? root.getChildren('url', namespace)
    : [];
  const urls = [];
  const seen = new Set();

  nodes.forEach(node => {
    const loc = node.getChild('loc', namespace);
    const url = normalizeSitemapUrl_(loc ? loc.getText() : '');
    if (!url || seen.has(canonicalPath_(url))) return;
    seen.add(canonicalPath_(url));
    urls.push(url);
  });

  return urls;
}

function normalizeSitemapUrl_(value) {
  const url = String(value || '').trim();
  if (!/^https:\/\/(?:www\.)?naklikay\.ru(?:\/|$)/i.test(url)) return '';
  if (/[?#]/.test(url)) return '';

  const rawPath = url.replace(/^https:\/\/(?:www\.)?naklikay\.ru/i, '');
  const path = rawPath.replace(/\/+/g, '/').replace(/\/+$/, '') || '/';
  return 'https://naklikay.ru' + (path === '/' ? '/' : path + '/');
}

function fetchIndexableSitemapPage_(url) {
  try {
    const response = UrlFetchApp.fetch(url, {
      muteHttpExceptions: true,
      followRedirects: true
    });
    const code = response.getResponseCode();
    if (code < 200 || code >= 300) {
      return { indexable: false, reason: 'HTTP ' + code };
    }

    const html = response.getContentText() || '';
    const headers = response.getHeaders() || {};
    const headerRobots = String(
      headers['X-Robots-Tag'] || headers['x-robots-tag'] || ''
    ).toLowerCase();
    if (/\bnoindex\b/.test(headerRobots)) {
      return { indexable: false, reason: 'X-Robots-Tag noindex' };
    }

    const metaRobots = htmlMetaContent_(html, 'robots').toLowerCase();
    if (/\bnoindex\b/.test(metaRobots)) {
      return { indexable: false, reason: 'meta robots noindex' };
    }

    const canonical = htmlCanonical_(html);
    if (canonical && canonicalPath_(canonical) !== canonicalPath_(url)) {
      return { indexable: false, reason: 'canonical указывает на другой URL' };
    }

    return {
      indexable: true,
      type: inferPageType_(canonicalPath_(url)),
      page: htmlHeading_(html) || htmlTitle_(html)
    };
  } catch (e) {
    return { indexable: false, reason: errorText_(e) };
  }
}

function inferPageType_(path) {
  if (path === '/') return 'Главная';
  if (/^\/blog\/page\/\d+$/.test(path)) return 'Пагинация';
  if (path === '/blog') return 'Хаб';
  if (/^\/blog\//.test(path)) return 'Статья';
  if (path === '/cases') return 'Хаб';
  if (/^\/cases\//.test(path)) return 'Кейс';
  if (/^\/tools\//.test(path) || path === '/tools') return 'Сервис';
  if (/\/(?:cookie-policy|personal-data-consent)$/.test(path)) return 'Юридическая';
  return '';
}

function htmlMetaContent_(html, name) {
  const tags = String(html || '').match(/<meta\b[^>]*>/gi) || [];
  for (let i = 0; i < tags.length; i++) {
    const tag = tags[i];
    const nameMatch = tag.match(/\bname\s*=\s*["']([^"']+)["']/i);
    if (nameMatch && nameMatch[1].toLowerCase() === name.toLowerCase()) {
      const contentMatch = tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i);
      return contentMatch ? decodeHtmlEntities_(contentMatch[1]) : '';
    }
  }
  return '';
}

function htmlCanonical_(html) {
  const tags = String(html || '').match(/<link\b[^>]*>/gi) || [];
  for (let i = 0; i < tags.length; i++) {
    const tag = tags[i];
    const relMatch = tag.match(/\brel\s*=\s*["']([^"']+)["']/i);
    if (!relMatch || !/(^|\s)canonical(\s|$)/i.test(relMatch[1])) continue;
    const hrefMatch = tag.match(/\bhref\s*=\s*["']([^"']+)["']/i);
    return hrefMatch ? decodeHtmlEntities_(hrefMatch[1]).trim() : '';
  }
  return '';
}

function htmlHeading_(html) {
  const match = String(html || '').match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  return match ? cleanHtmlText_(match[1]) : '';
}

function htmlTitle_(html) {
  const match = String(html || '').match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  return match ? cleanHtmlText_(match[1]) : '';
}

function cleanHtmlText_(value) {
  return decodeHtmlEntities_(String(value || '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function decodeHtmlEntities_(value) {
  return String(value || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

function writeSitemapSyncState_(result) {
  try {
    PropertiesService.getScriptProperties().setProperties({
      SITEMAP_SYNC_LAST: nowText_(),
      SITEMAP_SYNC_SOURCE_URLS: String(result.sourceUrls || 0),
      SITEMAP_SYNC_ADDED_URLS: String(result.addedUrls || 0),
      SITEMAP_SYNC_SKIPPED_URLS: String(result.skippedUrls || 0),
      SITEMAP_SYNC_ERROR: String(result.error || '')
    });
  } catch (ignore) {}
}

function queryStatus_(m) {
  const c = m.current;
  const p = m.previous;

  if (c.impressions > 0 && p.impressions <= 0) return 'Новый';
  if (c.impressions <= 0 && p.impressions > 0) return 'Потерян';

  if (m.deltaPosition != null && m.deltaPosition >= 3) return 'Рост';
  if (m.deltaPosition != null && m.deltaPosition <= -3) return 'Падение';

  if (c.position != null && c.position <= 3) return 'ТОП-3';
  if (c.position != null && c.position <= 10) return 'ТОП-10';

  return 'Стабильно';
}

function pageStatus_(m, limits) {
  const minImpressions = limits.minImpressions;
  const dropImpPct = limits.dropImpPct;
  const dropPosition = limits.dropPosition;

  if (m.inSearch === false && m.type !== 'Пагинация' && m.type !== 'Юридическая') {
    return 'Нет в поиске';
  }

  if (m.current.impressions > 0 && m.previous.impressions <= 0) {
    return 'Новая видимость';
  }

  if (m.current.impressions <= 0 && m.previous.impressions > 0) {
    return 'Потеря видимости';
  }

  if (
    m.previous.impressions >= minImpressions &&
    m.deltaImpressionsPct != null &&
    m.deltaImpressionsPct <= -dropImpPct
  ) {
    return 'Падение';
  }

  if (
    m.deltaPosition != null &&
    m.deltaPosition <= -dropPosition &&
    (m.current.impressions + m.previous.impressions) >= minImpressions
  ) {
    return 'Падение';
  }

  if (
    (m.deltaImpressionsPct != null && m.deltaImpressionsPct >= dropImpPct) ||
    (m.deltaPosition != null && m.deltaPosition >= dropPosition)
  ) {
    return 'Рост';
  }

  if (m.current.position != null && m.current.position <= 10) return 'ТОП-10';
  if (m.current.impressions > 0) return 'Есть видимость';
  if (m.inSearch === true) return 'В поиске, без показов';

  return 'Нет данных';
}

function targetPhraseStatus_(m, reg, urlMatch) {
  const c = m.current;
  const p = m.previous;

  if (!c.hasData && !p.hasData) return 'Нет данных';
  if (c.impressions <= 0 && c.demand <= 0) return 'Нет спроса';
  if (c.impressions <= 0 && p.impressions > 0) return 'Потерян';
  if (c.impressions <= 0) return 'Нет позиции';

  if (urlMatch === false) return 'Другой URL';

  if (m.deltaPosition != null && m.deltaPosition >= 3) return 'Рост';
  if (m.deltaPosition != null && m.deltaPosition <= -3) return 'Падение';

  if (c.position != null && c.position <= 3) return 'ТОП-3';
  if (c.position != null && c.position <= 10) return 'ТОП-10';
  if (c.position != null && c.position <= 30) return 'ТОП-30';

  return 'Есть позиция';
}

function compareQueryModels_(a, b) {
  if (b.current.impressions !== a.current.impressions) {
    return b.current.impressions - a.current.impressions;
  }

  if (b.previous.impressions !== a.previous.impressions) {
    return b.previous.impressions - a.previous.impressions;
  }

  return String(a.text).localeCompare(String(b.text), 'ru');
}

function writeRows_(sheet, headers, rows) {
  if (!sheet) throw new Error('Не найден лист для записи.');
  const previousSize = sheet.getLastRow();
  const values = [headers].concat(rows);
  ensureRows_(sheet, values.length);
  sheet.getRange(1, 1, values.length, headers.length).setValues(values);
  if (previousSize > values.length) {
    sheet.getRange(values.length + 1, 1, previousSize - values.length, headers.length).clearContent();
  }
}

function fetchPagedGet_(token, path, listKey, limit, maxItems) {
  let offset = 0;
  let count = 0;
  let items = [];

  while (items.length < maxItems) {
    const data = apiGet_(token, path, {
      offset: offset,
      limit: limit
    });

    const part = Array.isArray(data[listKey]) ? data[listKey] : [];
    count = Number(data.count) || part.length;
    items = items.concat(part);

    if (!part.length) break;
    offset += part.length;

    if (offset >= count || part.length < limit) break;
  }

  if (items.length > maxItems) {
    items = items.slice(0, maxItems);
  }

  return {
    items: items,
    count: count,
    truncated: count > items.length,
    failed: false
  };
}

function safeFetch_(fn, fallback, errors, label) {
  try {
    return fn();
  } catch (e) {
    errors.push({
      label: label,
      message: errorText_(e)
    });

    if (fallback && typeof fallback === 'object') {
      fallback.failed = true;
    }

    return fallback;
  }
}

function resolveAccess_(token) {
  const domain = getSetting_('DOMAIN') || 'naklikay.ru';

  let userId = String(getSetting_('USER_ID') || '').trim();
  let hostId = String(getSetting_('HOST_ID') || '').trim();
  let siteUrl = '';

  if (userId && hostId) {
    return {
      userId: userId,
      hostId: hostId,
      siteUrl: 'https://' + domain + '/'
    };
  }

  userId = String(getUserId_(token));
  const host = getHostForDomain_(token, userId, domain);
  hostId = String(host.host_id);

  siteUrl = host.unicode_host_url || host.ascii_host_url || ('https://' + domain + '/');

  setSetting_('USER_ID', userId);
  setSetting_('HOST_ID', hostId);

  return {
    userId: userId,
    hostId: hostId,
    siteUrl: siteUrl
  };
}

function getUserId_(token) {
  const data = apiGet_(token, '/user');
  if (!data || !data.user_id) {
    throw new Error('API не вернул user_id.');
  }
  return data.user_id;
}

function getHostForDomain_(token, userId, domain) {
  const data = apiGet_(token, '/user/' + encodeURIComponent(userId) + '/hosts');

  const normalizedDomain = extractDomain_(domain);
  const matches = [];

  (data.hosts || []).forEach(host => {
    const candidates = [host];
    if (host.main_mirror) candidates.push(host.main_mirror);

    candidates.forEach(candidate => {
      const urls = [
        candidate.ascii_host_url,
        candidate.unicode_host_url
      ].filter(Boolean);

      if (urls.some(url => extractDomain_(url) === normalizedDomain)) {
        matches.push(candidate);
      }
    });
  });

  if (!matches.length) {
    throw new Error(
      'Сайт ' + domain + ' не найден среди сайтов текущего пользователя Яндекс Вебмастера.'
    );
  }

  return matches.find(host => host.verified === true) || matches[0];
}

function apiGet_(token, path, params) {
  const url = buildUrl_(SEO_CFG.API_BASE + path, params || {});
  return apiRequestUrl_(token, url, 'get');
}

function apiPost_(token, path, payload) {
  const url = SEO_CFG.API_BASE + path;
  return apiRequestUrl_(token, url, 'post', payload);
}

function apiRequestUrl_(token, url, method, payload) {
  const options = {
    method: method || 'get',
    headers: {
      Authorization: 'OAuth ' + token,
      Accept: 'application/json'
    },
    muteHttpExceptions: true
  };

  if (payload !== undefined) {
    options.contentType = 'application/json; charset=UTF-8';
    options.payload = JSON.stringify(payload);
  }

  const response = UrlFetchApp.fetch(url, options);
  const code = response.getResponseCode();
  const text = response.getContentText();

  if (code < 200 || code >= 300) {
    throw new Error(parseApiError_(code, text));
  }

  return text ? JSON.parse(text) : {};
}

function buildUrl_(base, params) {
  const pairs = [];

  Object.keys(params || {}).forEach(key => {
    const value = params[key];
    if (value === undefined || value === null || value === '') return;

    if (Array.isArray(value)) {
      value.forEach(v => {
        pairs.push(
          encodeURIComponent(key) + '=' + encodeURIComponent(String(v))
        );
      });
    } else {
      pairs.push(
        encodeURIComponent(key) + '=' + encodeURIComponent(String(value))
      );
    }
  });

  return pairs.length ? base + '?' + pairs.join('&') : base;
}

function hostPath_(access) {
  return '/user/' + encodeURIComponent(access.userId) +
    '/hosts/' + access.hostId;
}

function getToken_() {
  const token = PropertiesService.getScriptProperties()
    .getProperty(SEO_CFG.TOKEN_PROPERTY);

  if (!token) {
    throw new Error(
      'OAuth-токен не найден. Добавьте Script Property YANDEX_WEBMASTER_OAUTH.'
    );
  }

  return token;
}

function hideTechnicalSheets_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  [
    SEO_CFG.SHEETS.PRO_RAW,
    SEO_CFG.SHEETS.PRO_COVERAGE,
    SEO_CFG.SHEETS.URL_DAILY,
    SEO_CFG.SHEETS.QUERY_DAILY,
    SEO_CFG.SHEETS.QUERY_COVERAGE
  ].forEach(name => {
    const sheet = ss.getSheetByName(name);
    if (sheet && !sheet.isSheetHidden()) sheet.hideSheet();
  });
}

function settingsUsesDashboard_(sheet) {
  if (!sheet) return false;
  return String(sheet.getRange(1, 1).getDisplayValue()).trim() === 'Ключ' &&
    String(sheet.getRange(1, 2).getDisplayValue()).trim() === 'Показатель' &&
    String(sheet.getRange(1, 3).getDisplayValue()).trim() === 'Значение';
}

function settingsVisibleDefinitions_() {
  return [
    ['RUN_STATUS', 'Статус выполнения', 'Текущее состояние системы'],
    ['RUN_STAGE', 'Текущий этап', 'Обновляется по мере выполнения скрипта'],
    ['RUN_PROGRESS', 'Прогресс', 'Ориентировочный прогресс текущего запуска'],
    ['RUN_STARTED_AT', 'Запуск начат', 'Время начала текущего запуска'],
    ['RUN_UPDATED_AT', 'Этап обновлён', 'Когда последний раз сменился этап'],
    ['LAST_REFRESH_RUN', 'Последнее полное обновление', 'Последнее успешное завершение всей цепочки'],
    ['LAST_WEEKLY_RUN', 'Последний SEO-отчёт', 'Последний пересчёт основного отчёта'],
    ['LAST_PRO_RUN', 'Последняя проверка PRO', 'Последнее обращение к PRO-выгрузке'],
    ['PRO_STATUS', 'Статус PRO', 'Состояние расширенной выгрузки Яндекс Вебмастера'],
    ['PRO_STATUS_MESSAGE', 'Что происходит с PRO', 'Подробное состояние PRO-выгрузки'],
    ['PRO_COVERAGE_STATUS', 'Охват PRO по сайту', 'Какая часть SEO-реестра уже пройдена в текущем цикле'],
    ['PRO_LAST_IMPORTED_DATE', 'Последняя дата PRO', 'Последняя успешно загруженная дата'],
    ['PRO_FREE_QUOTA_REMAINING', 'Остаток PRO-квоты', 'Сколько бесплатных URL-дней осталось'],
    ['PRO_FREE_QUOTA_DATE', 'Квота актуальна на дату', 'Дата, к которой относится остаток квоты'],
    ['PRO_QUERY_REPORT_STATUS', 'История запросов по страницам', 'Сводная выгрузка: URL, запрос, показы, клики, CTR'],
    ['DATA_QUALITY_STATUS', 'Полнота последнего SEO-сбора', 'COMPLETE, PARTIAL или FAILED'],
    ['DATA_QUALITY_DETAILS', 'Детали полноты данных', 'Обрезанные списки и ошибки источников'],
    ['LAST_DATA_PERIOD', 'Период последних SEO-данных', 'Единый период текущего основного отчёта'],
    ['URL_DAILY_STATUS', 'Ежедневный архив URL', 'Полнота последней записи ежедневных данных'],
    ['URL_DAILY_UPDATED_AT', 'Обновление ежедневного архива', 'Время последней записи'],
    ['QUERY_DAILY_STATUS', 'Ежедневный архив запросов', 'Добавленные и обновлённые строки истории запросов'],
    ['QUERY_DAILY_UPDATED_AT', 'Обновление архива запросов', 'Время последней записи'],
    ['QUERY_COVERAGE_DAYS', 'Полнота запросов за 28 дней', 'Число полностью загруженных дат в окне'],
    ['ARTICLE_AUDIT_STATUS', 'Полный аудит статей', 'Все статьи и ограничения окна данных'],
    ['NEW_ARTICLE_CANDIDATES_STATUS', 'Кандидаты новых статей', 'Группы запросов для проверки выдачи, не автоматические задания'],
    ['QUERY_API_COUNT', 'Запросов доступно в API', 'Общее число строк до ограничения'],
    ['QUERY_API_LOADED', 'Запросов загружено', 'Фактически загружено в отчёт'],
    ['URL_API_COUNT', 'URL доступно в API', 'Общее число строк до ограничения'],
    ['URL_API_LOADED', 'URL загружено', 'Фактически загружено в отчёт'],
    ['ANALYTICS_DATA_STATUS', 'Полнота аналитики запросов и URL', 'COMPLETE или PARTIAL'],
    ['ANALYTICS_ITEM_LIMIT', 'Применённый лимит аналитики', 'Лимит последнего запуска'],
    ['OPPORTUNITY_QUEUE_STATUS', 'Очередь усилений', 'Число страниц и кандидатов с полным окном'],
    ['AUTO_ENABLED', 'Автообновление', 'TRUE = включено, FALSE = выключено'],
    ['AUTO_SCHEDULE', 'Расписание', 'Когда автоматически запускается ежедневный SEO-сбор'],
    ['LAST_ERROR', 'Ошибка SEO', 'Последняя ошибка основного отчёта'],
    ['LAST_PRO_ERROR', 'Ошибка PRO', 'Последняя ошибка PRO-части']
  ];
}

function settingsAdvancedDefinitions_() {
  return [
    ['SETTINGS_LAYOUT_VERSION', 'Версия структуры настроек', 'Служебное поле'],
    ['PRO_ENABLED', 'PRO-выгрузка включена', 'Обычно TRUE'],
    ['DOMAIN', 'Домен', 'Домен сайта без протокола'],
    ['DEVICE', 'Устройство', 'ALL / DESKTOP / MOBILE_AND_TABLET'],
    ['SEARCH_LOCATION', 'Тип поиска', 'Обычно WEB_LOCATION'],
    ['MAX_ANALYTICS_ITEMS', 'Лимит строк аналитики', 'Максимум строк из API'],
    ['PRO_PRIORITY_PATHS', 'Приоритетные URL для PRO', 'Каждый путь с новой строки. Рекомендуется 30-50 URL'],
    ['MIN_IMPRESSIONS_ALERT', 'Минимум показов для тревоги', 'Порог для сигналов динамики'],
    ['DROP_IMPRESSIONS_PCT', 'Порог падения показов, %', 'Порог для проблем'],
    ['DROP_POSITION', 'Порог падения позиции', 'В позициях'],
    ['USER_ID', 'Yandex Webmaster USER_ID', 'Служебное поле'],
    ['HOST_ID', 'Yandex Webmaster HOST_ID', 'Служебное поле'],
    ['PRO_PENDING_TASK_ID', 'Текущая PRO-задача', 'Служебное поле'],
    ['PRO_PENDING_DATE', 'Даты текущей PRO-задачи', 'Служебное поле'],
    ['PRO_PENDING_PATHS', 'URL текущей PRO-задачи', 'Служебное поле'],
    ['PRO_LAST_REQUESTED_DATE', 'Последняя запрошенная дата PRO', 'Служебное поле'],
    ['PRO_IMPORTED_DATES', 'Уже обработанные даты PRO', 'Служебное поле'],
    ['PRO_ROTATION_CURSOR', 'PRO: курсор обхода URL', 'Служебное поле'],
    ['PRO_ROTATION_CYCLE', 'PRO: номер цикла обхода', 'Служебное поле'],
    ['PRO_DAILY_BATCH_DATE', 'PRO: пакет уже запускался сегодня', 'Служебное поле'],
    ['PRO_PENDING_NEXT_CURSOR', 'PRO: следующий курсор', 'Служебное поле'],
    ['PRO_PENDING_BATCH_SIZE', 'PRO: размер текущего пакета', 'Служебное поле'],
    ['PRO_PENDING_TOTAL_URLS', 'PRO: всего URL в цикле', 'Служебное поле'],
    ['PRO_PENDING_CYCLE_COMPLETED', 'PRO: завершение цикла', 'Служебное поле'],
    ['PRO_QUOTA_BLOCKED_DATE', 'Дата блокировки PRO-квоты', 'Служебное поле']
  ];
}

function settingDefaultValue_(key) {
  const defaults = {
    RUN_STATUS: 'Готово к запуску',
    RUN_STAGE: 'Ожидание запуска',
    RUN_PROGRESS: '0%',
    AUTO_ENABLED: 'FALSE',
    AUTO_SCHEDULE: 'Ежедневно около 07:00 по Москве',
    SETTINGS_LAYOUT_VERSION: String(SEO_CFG.SETTINGS_LAYOUT_VERSION),
    PRO_ENABLED: 'TRUE',
    DOMAIN: 'naklikay.ru',
    DEVICE: 'ALL',
    SEARCH_LOCATION: 'WEB_LOCATION',
    MAX_ANALYTICS_ITEMS: '10000',
    PRO_ROTATION_CURSOR: '0',
    PRO_ROTATION_CYCLE: '1',
    MIN_IMPRESSIONS_ALERT: '20',
    DROP_IMPRESSIONS_PCT: '40',
    DROP_POSITION: '5'
  };
  return defaults.hasOwnProperty(key) ? defaults[key] : '';
}

function ensureSettingsLayout_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.SETTINGS);
  if (!sheet) return;

  if (settingsUsesDashboard_(sheet)) {
    const currentVersion = Number(getSetting_('SETTINGS_LAYOUT_VERSION')) || 0;
    if (currentVersion >= SEO_CFG.SETTINGS_LAYOUT_VERSION) return;
  }

  const existing = {};
  const lastRow = sheet.getLastRow();
  const wasDashboard = settingsUsesDashboard_(sheet);

  if (lastRow >= 2) {
    const width = wasDashboard ? Math.min(4, sheet.getMaxColumns()) : Math.min(3, sheet.getMaxColumns());
    const oldRows = sheet.getRange(2, 1, lastRow - 1, width).getDisplayValues();
    oldRows.forEach(row => {
      const key = String(row[0] || '').trim();
      if (!key) return;
      existing[key] = wasDashboard
        ? {
            value: String(row[2] || '').trim(),
            note: String(row[3] || '').trim()
          }
        : {
            value: String(row[1] || '').trim(),
            note: String(row[2] || '').trim()
          };
    });
  }

  const visibleDefs = settingsVisibleDefinitions_();
  const advancedDefs = settingsAdvancedDefinitions_();
  const known = new Set(visibleDefs.concat(advancedDefs).map(row => row[0]));

  const rows = [['Ключ', 'Показатель', 'Значение', 'Комментарий']];

  visibleDefs.forEach(def => {
    const old = existing[def[0]] || {};
    rows.push([
      def[0],
      def[1],
      old.value !== undefined && old.value !== '' ? old.value : settingDefaultValue_(def[0]),
      def[2]
    ]);
  });

  rows.push(['', 'Дополнительные настройки', 'Нажмите + слева, чтобы раскрыть', '']);
  const advancedStartRow = rows.length + 1;

  advancedDefs.forEach(def => {
    const old = existing[def[0]] || {};
    const value = def[0] === 'SETTINGS_LAYOUT_VERSION'
      ? String(SEO_CFG.SETTINGS_LAYOUT_VERSION)
      : (old.value !== undefined && old.value !== '' ? old.value : settingDefaultValue_(def[0]));
    rows.push([
      def[0],
      def[1],
      value,
      def[2]
    ]);
  });

  Object.keys(existing)
    .filter(key => !known.has(key))
    .sort()
    .forEach(key => {
      rows.push([key, 'Служебное: ' + key, existing[key].value || '', existing[key].note || 'Старое/служебное поле']);
    });

  ensureRows_(sheet, rows.length + 2);
  sheet.clear();
  sheet.showRows(1, sheet.getMaxRows());
  sheet.showColumns(1, Math.min(4, sheet.getMaxColumns()));
  sheet.getRange(1, 1, rows.length, 4).setValues(rows);

  sheet.setFrozenRows(1);
  sheet.setColumnWidth(1, 170);
  sheet.setColumnWidth(2, 250);
  sheet.setColumnWidth(3, 430);
  sheet.setColumnWidth(4, 320);
  sheet.hideColumns(1);

  sheet.getRange(1, 1, 1, 4).setFontWeight('bold');
  sheet.getRange(2, 2, visibleDefs.length, 1).setFontWeight('bold');
  const advancedHeaderRow = visibleDefs.length + 2;
  sheet.getRange(advancedHeaderRow, 2, 1, 3).setFontWeight('bold');
  sheet.getRange(1, 1, rows.length, 4).setVerticalAlignment('middle');
  sheet.getRange(1, 2, rows.length, 3).setWrap(true);

  const advancedCount = rows.length - advancedStartRow + 1;
  if (advancedCount > 0) {
    const advancedRange = sheet.getRange(advancedStartRow, 1, advancedCount, 4);
    advancedRange.shiftRowGroupDepth(1);
    const group = sheet.getRowGroup(advancedStartRow, 1);
    if (group) group.collapse();
  }
}

function setSettingsBatch_(pairs, flushNow) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.SETTINGS);
  if (!sheet) return;

  const isDashboard = settingsUsesDashboard_(sheet);
  const valueCol = isDashboard ? 3 : 2;
  const lastRow = Math.max(sheet.getLastRow(), 1);
  const keys = lastRow >= 2
    ? sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues().map(row => String(row[0] || '').trim())
    : [];

  Object.keys(pairs || {}).forEach(key => {
    const value = pairs[key];
    const index = keys.indexOf(key);
    if (index >= 0) {
      sheet.getRange(index + 2, valueCol).setValue(value);
    } else if (isDashboard) {
      sheet.appendRow([key, 'Служебное: ' + key, value, 'Служебное поле']);
      keys.push(key);
    } else {
      sheet.appendRow([key, value, '']);
      keys.push(key);
    }
  });

  if (flushNow) SpreadsheetApp.flush();
}

function startRun_(stage, progress) {
  const now = nowText_();
  setSettingsBatch_({
    RUN_STATUS: 'Выполняется',
    RUN_STAGE: stage || 'Запуск',
    RUN_PROGRESS: String(progress || 0) + '%',
    RUN_STARTED_AT: now,
    RUN_UPDATED_AT: now
  }, true);
}

function ensureRunStarted_(stage, progress) {
  const status = getSetting_('RUN_STATUS');
  if (status !== 'Выполняется' && status !== 'Ожидание PRO') {
    startRun_(stage, progress);
    return;
  }
  markRunStage_('Выполняется', stage, progress);
}

function markRunStage_(status, stage, progress) {
  setSettingsBatch_({
    RUN_STATUS: status || 'Выполняется',
    RUN_STAGE: stage || '',
    RUN_PROGRESS: String(progress == null ? '' : progress) + (progress == null ? '' : '%'),
    RUN_UPDATED_AT: nowText_()
  }, true);
}

function completeRun_(stage) {
  updateRunSummary_(stage,true);
}

function updateRunSummary_(stage,completed) {
  const now=nowText_();
  const reasons=[];
  const days=Number(getSetting_('QUERY_COVERAGE_DAYS'))||0;
  if (days<28) reasons.push('История запросов '+days+'/28');
  if (getSetting_('DATA_QUALITY_STATUS')!=='COMPLETE' || getSetting_('ANALYTICS_DATA_STATUS')!=='COMPLETE')
    reasons.push('Основные данные неполные');
  const metrika=getSetting_('METRIKA_DATA_STATUS');
  if (metrika!=='COMPLETE' || getSetting_('LAST_METRIKA_ERROR'))
    reasons.push(metrika==='SITE_ONLY'?'Метрика только по сайту':'Метрика '+(metrika||'нет данных'));
  const pro=getSetting_('PRO_STATUS');
  if (!completed && !getSetting_('SEO_DECISION_STATUS').startsWith('Готово'))
    reasons.push('Пересчёт решений не подтверждён');
  if (['WARNING','EMPTY','ERROR','FAILED'].includes(pro) || getSetting_('LAST_PRO_ERROR'))
    reasons.push('PRO '+(getSetting_('PRO_STATUS_MESSAGE')||pro));
  if (getSetting_('LAST_ERROR')) reasons.push('Ошибка основного отчёта. См. поле ошибки SEO');
  const result={RUN_STATUS:getSetting_('LAST_ERROR')?'Ошибка':reasons.length?'С предупреждениями':'Готово',
    RUN_STAGE:reasons.length?reasons.join('. '):stage||'Обновление завершено',
    RUN_PROGRESS:'100%',RUN_UPDATED_AT:now};
  if (completed) result.LAST_REFRESH_RUN=now;
  setSettingsBatch_(result,true);
}

function markRunError_(stage, error) {
  setSettingsBatch_({
    RUN_STATUS: 'Ошибка',
    RUN_STAGE: (stage || 'Ошибка') + ': ' + errorText_(error),
    RUN_UPDATED_AT: nowText_()
  }, true);
}

function getSetting_(key) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SEO_CFG.SHEETS.SETTINGS);
  if (!sheet || sheet.getLastRow() < 2) return '';

  const isDashboard = settingsUsesDashboard_(sheet);
  const width = isDashboard ? 3 : 2;
  const valueIndex = isDashboard ? 2 : 1;
  const values = sheet.getRange(2, 1, sheet.getLastRow() - 1, width).getDisplayValues();

  for (let i = 0; i < values.length; i++) {
    if (String(values[i][0]).trim() === key) {
      return String(values[i][valueIndex] || '').trim();
    }
  }

  return '';
}

function setSetting_(key, value) {
  setSettingsBatch_({ [key]: value }, false);
}

function settingIsTrue_(key, defaultValue) {
  const raw = getSetting_(key);
  if (!raw) return Boolean(defaultValue);
  return ['TRUE', '1', 'YES', 'ДА'].includes(String(raw).trim().toUpperCase());
}

function assertSheets_(ss) {
  const required = [
    SEO_CFG.SHEETS.PHRASES,
    SEO_CFG.SHEETS.SUMMARY,
    SEO_CFG.SHEETS.GROUPS,
    SEO_CFG.SHEETS.QUERIES,
    SEO_CFG.SHEETS.PAGES,
    SEO_CFG.SHEETS.PAGE_HISTORY,
    SEO_CFG.SHEETS.PROBLEMS,
    SEO_CFG.SHEETS.WEEKLY_HISTORY,
    SEO_CFG.SHEETS.PRO_RAW,
    SEO_CFG.SHEETS.SETTINGS
  ];

  const missing = required.filter(name => !ss.getSheetByName(name));
  if (missing.length) {
    throw new Error('Не найдены листы: ' + missing.join(', '));
  }
}

function historyToMap_(records) {
  const map = {};
  (records || []).forEach(row => {
    const date = normalizeDateText_(row.date);
    if (date) map[date] = row.value;
  });
  return map;
}

function findNearestHistoryValue_(history, targetDate) {
  if (!Array.isArray(history) || !history.length) return null;

  let best = null;
  let bestDiff = Infinity;
  const target = parseIsoDate_(targetDate).getTime();

  history.forEach(row => {
    const date = normalizeDateText_(row.date);
    if (!date) return;

    const diff = Math.abs(parseIsoDate_(date).getTime() - target);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = toNumberOrNull_(row.value);
    }
  });

  return best;
}

function sumIndicator_(indicators, key, period) {
  const rows = indicators && Array.isArray(indicators[key])
    ? indicators[key]
    : [];

  return rows.reduce((sum, row) => {
    const date = normalizeDateText_(row.date);
    if (!date || date < period.start || date > period.end) return sum;
    return sum + (Number(row.value) || 0);
  }, 0);
}

function countPresentDiagnostics_(diagnostics) {
  const counts = {
    FATAL: 0,
    CRITICAL: 0,
    POSSIBLE_PROBLEM: 0,
    RECOMMENDATION: 0
  };

  const problems = diagnostics && diagnostics.problems
    ? diagnostics.problems
    : {};

  Object.keys(problems).forEach(code => {
    const p = problems[code];
    if (!p || String(p.state) !== 'PRESENT') return;

    const sev = String(p.severity || '');
    if (counts.hasOwnProperty(sev)) counts[sev]++;
  });

  return counts;
}

function severityToPriority_(severity) {
  const value = String(severity || '');
  if (value === 'FATAL') return 'Критично';
  if (value === 'CRITICAL') return 'Важно';
  if (value === 'POSSIBLE_PROBLEM') return 'Проверить';
  return 'Рекомендация';
}

function diagnosticText_(code) {
  const map = {
    DISALLOWED_IN_ROBOTS: 'Сайт закрыт от индексирования в robots.txt',
    DNS_ERROR: 'Ошибка DNS при обходе сайта',
    MAIN_PAGE_ERROR: 'Главная страница возвращает ошибку',
    THREATS: 'Яндекс обнаружил угрозы или проблемы безопасности',
    SLOW_AVG_RESPONSE_TIME: 'Сервер отвечает слишком медленно',
    SSL_CERTIFICATE_ERROR: 'Проблема с SSL-сертификатом',
    DOCUMENTS_MISSING_DESCRIPTION: 'У многих страниц отсутствует Description',
    DOCUMENTS_MISSING_TITLE: 'У многих страниц отсутствует Title',
    ERROR_IN_ROBOTS_TXT: 'В robots.txt обнаружены ошибки',
    ERRORS_IN_SITEMAPS: 'В Sitemap обнаружены ошибки',
    MAIN_MIRROR_IS_NOT_HTTPS: 'Главное зеркало не использует HTTPS',
    MAIN_PAGE_REDIRECTS: 'Главная страница перенаправляет на другой сайт',
    NO_ROBOTS_TXT: 'robots.txt не найден',
    NO_SITEMAPS: 'Sitemap не найден',
    NO_SITEMAP_MODIFICATIONS: 'Sitemap давно не обновлялся',
    SOFT_404: 'Некорректно настроены ответы для несуществующих страниц',
    TOO_MANY_PAGE_DUPLICATES: 'Яндекс видит слишком много дублей страниц',
    NOT_MOBILE_FRIENDLY: 'Сайт не оптимизирован для мобильных устройств',
    NO_METRIKA_COUNTER: 'Проблема со счётчиком Яндекс Метрики',
    NO_REGIONS: 'Для сайта не задан регион'
  };

  return map[code] || ('Проблема Яндекс Вебмастера: ' + code);
}

function diagnosticRecommendation_(code) {
  if (code === 'ERROR_IN_ROBOTS_TXT' || code === 'DISALLOWED_IN_ROBOTS') {
    return 'Проверить robots.txt и правила Allow/Disallow для целевых страниц.';
  }

  if (code === 'ERRORS_IN_SITEMAPS' || code === 'NO_SITEMAPS') {
    return 'Проверить Sitemap в Вебмастере, доступность файла и список URL.';
  }

  if (code === 'SSL_CERTIFICATE_ERROR') {
    return 'Проверить сертификат, цепочку сертификатов и HTTPS на основном зеркале.';
  }

  if (code === 'TOO_MANY_PAGE_DUPLICATES') {
    return 'Проверить canonical, параметры URL, дубли и внутренние ссылки.';
  }

  if (code === 'MAIN_PAGE_ERROR' || code === 'DNS_ERROR') {
    return 'Проверить доступность сайта для робота Яндекса и ответы сервера.';
  }

  return 'Открыть соответствующую диагностику в Яндекс Вебмастере и устранить причину, если проблема актуальна.';
}

function excludedStatusRecommendation_(status) {
  const map = {
    NOTHING_FOUND: 'Проверить доступность страницы. Если она должна индексироваться, отправить на переобход.',
    HOST_ERROR: 'Проверить сервер, DNS и доступность сайта для робота Яндекса.',
    REDIRECT_NOTSEARCHABLE: 'Проверить, должен ли индексироваться исходный URL или только цель редиректа.',
    HTTP_ERROR: 'Проверить HTTP-код страницы и устранить ошибку.',
    NOT_CANONICAL: 'Проверить canonical. Если он указан неверно, исправить.',
    NOT_MAIN_MIRROR: 'Проверить главное зеркало и внутренние ссылки.',
    PARSER_ERROR: 'Проверить HTML страницы и ответ сервера.',
    ROBOTS_HOST_ERROR: 'Проверить robots.txt и доступность страницы для индексации.'
  };

  return map[status] ||
    'Проверить причину исключения в Яндекс Вебмастере и состояние страницы. Не восстанавливать URL автоматически без проверки.';
}

function detectDelimiter_(line) {
  const candidates = ['\t', ';', ','];
  let best = ',';
  let bestCount = -1;

  candidates.forEach(delimiter => {
    const count = String(line || '').split(delimiter).length - 1;
    if (count > bestCount) {
      bestCount = count;
      best = delimiter;
    }
  });

  return best;
}

function normalizeHeader_(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[\s_\-./]+/g, '');
}

function headerIndexMap_(headers) {
  const map = {};
  headers.forEach((h, i) => {
    map[h] = i;
  });
  return map;
}

function findHeader_(index, variants) {
  for (let i = 0; i < variants.length; i++) {
    const key = normalizeHeader_(variants[i]);
    if (index.hasOwnProperty(key)) return index[key];
  }
  return -1;
}

function parseLocaleNumber_(value) {
  const text = String(value == null ? '' : value)
    .trim()
    .replace(/\s+/g, '')
    .replace(',', '.');

  if (!text) return NaN;

  const num = Number(text);
  return Number.isFinite(num) ? num : NaN;
}

function canonicalPath_(url) {
  let value = String(url || '').trim();
  if (!value) return '';

  try {
    if (/^https?:\/\//i.test(value)) {
      value = value.replace(/^https?:\/\/[^/]+/i, '');
    }
  } catch (ignore) {}

  value = value.split('#')[0].split('?')[0];
  if (!value.startsWith('/')) value = '/' + value;

  value = value.replace(/\/+/g, '/');
  value = value.replace(/\/+$/, '');

  const path = value || '/';
  return (SEO_CFG.URL_ALIASES && SEO_CFG.URL_ALIASES[path]) || path;
}

function extractDomain_(value) {
  let text = String(value || '').trim().toLowerCase();
  text = text.replace(/^https?:\/\//, '');
  text = text.split('/')[0];
  text = text.split(':')[0];
  text = text.replace(/^www\./, '');
  return text;
}

function normalizePhrase_(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function normalizeDateText_(value) {
  if (value instanceof Date && !isNaN(value.getTime())) {
    const timestamp = value.getTime();
    if (!SEO_DATE_TEXT_CACHE.has(timestamp)) {
      SEO_DATE_TEXT_CACHE.set(timestamp, Utilities.formatDate(value, SEO_CFG.TIMEZONE, 'yyyy-MM-dd'));
    }
    return SEO_DATE_TEXT_CACHE.get(timestamp);
  }

  const text = String(value || '').trim();
  if (!text) return '';

  const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return iso[1] + '-' + iso[2] + '-' + iso[3];

  const ru = text.match(/^(\d{2})\.(\d{2})\.(\d{4})/);
  if (ru) return ru[3] + '-' + ru[2] + '-' + ru[1];

  return '';
}

function parseIsoDate_(value) {
  const parts = String(value).split('-').map(Number);
  return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
}

function isoDate_(date) {
  return Utilities.formatDate(date, 'UTC', 'yyyy-MM-dd');
}

function addDays_(date, days) {
  const copy = new Date(date.getTime());
  copy.setUTCDate(copy.getUTCDate() + Number(days));
  return copy;
}

function dateRange_(from, to) {
  const result = [];
  let d = parseIsoDate_(from);
  const end = parseIsoDate_(to);

  while (d.getTime() <= end.getTime()) {
    result.push(isoDate_(d));
    d = addDays_(d, 1);
  }

  return result;
}

function positionDelta_(current, previous) {
  if (current == null || previous == null) return null;
  return round2_(previous - current);
}

function percentDelta_(current, previous) {
  const c = Number(current) || 0;
  const p = Number(previous) || 0;
  if (p <= 0) return null;
  return round2_(((c - p) / p) * 100);
}

function numericDelta_(current, previous) {
  if (current == null || previous == null || current === '' || previous === '') {
    return '';
  }
  return Number(current) - Number(previous);
}

function toNumberOrNull_(value) {
  if (value === null || value === undefined || String(value).trim() === '') {
    return null;
  }

  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function numericOrBlank_(value) {
  if (value === null || value === undefined || String(value).trim() === '') {
    return '';
  }

  const num = Number(value);
  return Number.isFinite(num) ? num : '';
}

function numberOrFallback_(value, fallback) {
  const num = Number(value);
  return Number.isFinite(num) ? num : Number(fallback || 0);
}

function blankIfNull_(value) {
  if (value === null || value === undefined || String(value).trim() === '') {
    return '';
  }

  return Number.isFinite(Number(value)) ? Number(value) : '';
}

function blankIfNaN_(value) {
  return Number.isFinite(Number(value)) ? Number(value) : '';
}

function valueText_(value) {
  return value == null || !Number.isFinite(Number(value))
    ? 'нет'
    : String(round2_(Number(value)));
}

function emptyStats_() {
  return {
    hasData: false,
    impressions: 0,
    clicks: 0,
    ctr: 0,
    position: null,
    demand: 0
  };
}

function proKey_(date, url, query, region) {
  return [
    normalizeDateText_(date),
    canonicalPath_(url),
    normalizePhrase_(query),
    String(region || '').trim().toLowerCase()
  ].join('\u0001');
}

function groupSortValue_(group) {
  const n = Number(group);
  if (Number.isFinite(n)) return n;
  return 99;
}

function ensureRows_(sheet, neededRows) {
  const current = sheet.getMaxRows();
  if (neededRows <= current) return;
  sheet.insertRowsAfter(current, neededRows - current);
}

function unique_(values) {
  return Array.from(new Set(values));
}

function round2_(value) {
  return Math.round(Number(value) * 100) / 100;
}

function clamp_(value, min, max) {
  return Math.max(min, Math.min(max, Number(value)));
}

function pad2_(value) {
  return String(value).padStart(2, '0');
}

function nowText_() {
  return Utilities.formatDate(new Date(), SEO_CFG.TIMEZONE, 'dd.MM.yyyy HH:mm:ss');
}

function getWeekDayEnum_(value) {
  const key = String(value || 'MONDAY').trim().toUpperCase();
  const map = {
    MONDAY: ScriptApp.WeekDay.MONDAY,
    TUESDAY: ScriptApp.WeekDay.TUESDAY,
    WEDNESDAY: ScriptApp.WeekDay.WEDNESDAY,
    THURSDAY: ScriptApp.WeekDay.THURSDAY,
    FRIDAY: ScriptApp.WeekDay.FRIDAY,
    SATURDAY: ScriptApp.WeekDay.SATURDAY,
    SUNDAY: ScriptApp.WeekDay.SUNDAY
  };
  return map[key] || ScriptApp.WeekDay.MONDAY;
}

function errorText_(e) {
  return String(e && e.message ? e.message : e);
}

function parseApiError_(code, text) {
  try {
    const data = JSON.parse(text || '{}');
    return 'HTTP ' + code + ': ' +
      (data.error_message || data.message || data.error_code || data.code || text);
  } catch (e) {
    return 'HTTP ' + code + ': ' + String(text || 'Неизвестная ошибка');
  }
}

function testYandexApi() {
  const token = getToken_();
  const access = resolveAccess_(token);

  apiGet_(token, hostPath_(access));
  console.log('Базовое подключение к Яндексу работает');

  const result = apiPost_(
    token,
    hostPath_(access) + '/query-analytics/list',
    {
      offset: 0,
      limit: 1,
      device_type_indicator: getSetting_('DEVICE') || 'ALL',
      search_location: getSetting_('SEARCH_LOCATION') || 'WEB_LOCATION',
      text_indicator: 'QUERY'
    }
  );

  console.log('SEO-аналитика работает. Запросов: ' + result.count);
}

function testYandexPRO() {
  const token = PropertiesService.getScriptProperties()
    .getProperty('YANDEX_WEBMASTER_OAUTH');

  if (!token) {
    Logger.log('Ошибка: OAuth-токен не найден');
    return;
  }

  const url = 'https://api.webmaster.yandex.net/v4/user/118463186/hosts/https:naklikay.ru:443/pro/serp/dates';

  try {
    const response = UrlFetchApp.fetch(url, {
      method: 'get',
      headers: {
        Authorization: 'OAuth ' + token,
        Accept: 'application/json'
      },
      muteHttpExceptions: true
    });

    Logger.log('HTTP: ' + response.getResponseCode());
    Logger.log('Ответ: ' + response.getContentText());

  } catch (e) {
    Logger.log('Ошибка соединения: ' + e.message);
  }
}
