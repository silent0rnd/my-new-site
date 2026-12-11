const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const source = fs.readFileSync('.apps-script/yandex-webmaster/Код.js', 'utf8');
const context = vm.createContext({
  console,
  Utilities: { formatDate: date => date.toISOString().slice(0, 10) }
});
vm.runInContext(source, context);

function emptyWindow(days, impressions, clicks) {
  return { days, impressions, clicks };
}

const topDecision = context.classifyArticle_({
  enabled: true,
  localPending: false,
  recentChange: false,
  inSearch: true,
  impressions: 100,
  clicks: 12,
  queryCount: 2,
  weightedPosition: 3.4,
  top5Impressions: 90,
  band6to10: 0,
  band11to20: 0,
  below20: 0
});
assert.strictEqual(topDecision.status, 'Не трогать');

const opportunityDecision = context.classifyArticle_({
  enabled: true,
  localPending: false,
  recentChange: false,
  inSearch: true,
  impressions: 100,
  clicks: 4,
  queryCount: 2,
  weightedPosition: 9,
  top5Impressions: 0,
  band6to10: 2,
  band11to20: 0,
  below20: 0
});
assert.strictEqual(opportunityDecision.status, 'Точечно усилить');

const emptyDecision = context.classifyArticle_({
  enabled: true,
  localPending: false,
  recentChange: false,
  inSearch: true,
  impressions: 0,
  clicks: 0,
  queryCount: 0,
  weightedPosition: null,
  top5Impressions: 0,
  band6to10: 0,
  band11to20: 0,
  below20: 0
});
assert.strictEqual(emptyDecision.status, 'Проверить видимость');
assert.ok(!/301/.test(emptyDecision.recommendation) || /Не удалять/.test(emptyDecision.recommendation));

const registry = [
  { enabled: true, group: 3, type: 'Статья', page: 'Успешная', phrase: 'успешный запрос', url: 'https://naklikay.ru/blog/top/' },
  { enabled: true, group: 1, type: 'Статья', page: 'Слабая', phrase: 'основная тема', url: 'https://naklikay.ru/blog/weak/' }
];
const pageModels = registry.map(reg => ({
  url: reg.url,
  group: reg.group,
  type: reg.type,
  page: reg.page,
  current: context.emptyStats_(),
  inSearch: true,
  registry: reg
}));
const auditRows = context.buildArticleAuditRows_({
  registry,
  pageModels,
  queryWindows: {
    '/blog/top': {
      'успешный запрос': { query: 'успешный запрос', url: registry[0].url, impressions: 100, clicks: 12, demand: 50, position: 3 }
    },
    '/blog/weak': {
      'запрос один': { query: 'запрос один', url: registry[1].url, impressions: 60, clicks: 3, demand: 30, position: 8 },
      'запрос два': { query: 'запрос два', url: registry[1].url, impressions: 40, clicks: 1, demand: 20, position: 15 }
    }
  },
  windows: {
    '/blog/top': { 28: emptyWindow(28, 100, 12) },
    '/blog/weak': { 28: emptyWindow(28, 100, 4) }
  },
  journal: [],
  periods: { current: { start: '2026-11-13', end: '2026-12-10' } },
  analyticsTruncated: false,
  queryCoverageDays: 28,
  metrikaIndex: { status: 'COMPLETE', byPath: { '/blog/weak': { visits: 20, actions: 2 } } }
});
assert.strictEqual(auditRows.length, 2);
assert.strictEqual(vm.runInContext('SEO_CFG.HEADERS.ARTICLE_AUDIT.length', context), 28);
assert.ok(auditRows.every(row => row.length === 28));
const topRow = auditRows.find(row => row[3] === registry[0].url);
const weakRow = auditRows.find(row => row[3] === registry[1].url);
assert.strictEqual(topRow[4], 'Не трогать');
assert.strictEqual(weakRow[4], 'Точечно усилить');
assert.strictEqual(weakRow[0], 'Высокий');
assert.strictEqual(weakRow[21], 2);

const candidateRows = context.buildNewArticleCandidateRows_({
  registry: [registry[1]],
  queryWindows: {
    '/blog/weak': {
      'продвижение маркетингового агентства': { query: 'продвижение маркетингового агентства', url: registry[1].url, impressions: 30, clicks: 1, demand: 40, position: 15 },
      'реклама маркетингового агентства': { query: 'реклама маркетингового агентства', url: registry[1].url, impressions: 25, clicks: 1, demand: 30, position: 18 },
      'основная тема': { query: 'основная тема', url: registry[1].url, impressions: 80, clicks: 0, demand: 80, position: 20 },
      'уже топовый запрос': { query: 'уже топовый запрос', url: registry[1].url, impressions: 80, clicks: 10, demand: 80, position: 5 }
    }
  },
  periods: { current: { start: '2026-11-13', end: '2026-12-10' } },
  queryCoverageDays: 28,
  metrikaIndex: { status: 'COMPLETE', byPath: {} }
});
assert.strictEqual(candidateRows.length, 1);
assert.strictEqual(candidateRows[0][5], 2);
assert.strictEqual(candidateRows[0][12], 'Требуется проверка выдачи');
assert.ok(/Создавать отдельную статью только/.test(candidateRows[0][13]));
assert.ok(candidateRows.every(row => row.length === 16));

const extracted = context.extractQueryDailyRows_([
  {
    text_indicator: { value: 'тестовый запрос' },
    popular_complementary_indicator: { value: registry[1].url },
    statistics: [
      { date: '2026-12-09', field: 'IMPRESSIONS', value: 10 },
      { date: '2026-12-09', field: 'CLICKS', value: 1 },
      { date: '2026-12-09', field: 'POSITION', value: 12 },
      { date: '2026-12-10', field: 'IMPRESSIONS', value: 20 },
      { date: '2026-12-10', field: 'CLICKS', value: 2 },
      { date: '2026-12-10', field: 'POSITION', value: 14 }
    ]
  }
], {
  previous: { start: '2026-11-27', end: '2026-12-03' },
  current: { start: '2026-12-04', end: '2026-12-10' }
}, '2026-12-10 12:00:00');
assert.strictEqual(Object.keys(extracted.rows).length, 2);

const historyRows = [
  ['2026-12-08', 'запрос', registry[1].url, 20, 2, 10, 30, ''],
  ['2026-12-09', 'запрос', registry[1].url, 10, 1, 20, 20, ''],
  ['2026-10-01', 'запрос', registry[1].url, 999, 99, 1, 999, '']
];
const mockSheet = {
  getLastRow: () => historyRows.length + 1,
  getRange: () => ({ getValues: () => historyRows })
};
const queryWindows = context.buildQueryWindows_({ getSheetByName: () => mockSheet }, '2026-12-10');
const aggregated = queryWindows['/blog/weak']['запрос'];
assert.strictEqual(aggregated.impressions, 30);
assert.strictEqual(aggregated.clicks, 3);
assert.strictEqual(Number(aggregated.position.toFixed(2)), 13.33);
assert.strictEqual(aggregated.days, 2);

const opportunityBase = {
  registry: [registry[1]],
  windows: { '/blog/weak': { 28: emptyWindow(28, 60, 2) } },
  journal: [],
  periods: { current: { start: '2026-11-13', end: '2026-12-10' } }
};
const commercialRows = context.buildOpportunityRows_([
  {
    current: { position: 12, impressions: 60, clicks: 2, demand: 30 },
    complementary: registry[1].url,
    text: 'коммерческий запрос',
    group: 1,
    type: 'Статья',
    page: 'Слабая'
  }
], opportunityBase.registry, opportunityBase.windows, opportunityBase.journal,
opportunityBase.periods, false, 28, { status: 'COMPLETE', byPath: {} });
assert.strictEqual(commercialRows.length, 1);
assert.strictEqual(commercialRows[0][16], 'Кандидат на усиление');
assert.ok(/один коммерческий запрос/.test(commercialRows[0][18]));

const topOnlyRows = context.buildOpportunityRows_([
  {
    current: { position: 5, impressions: 60, clicks: 2, demand: 30 },
    complementary: registry[1].url,
    text: 'запрос в топе',
    group: 1,
    type: 'Статья',
    page: 'Слабая'
  }
], opportunityBase.registry, opportunityBase.windows, opportunityBase.journal,
opportunityBase.periods, false, 28, { status: 'COMPLETE', byPath: {} });
assert.strictEqual(topOnlyRows.length, 0);

const strongMidPosition = context.buildNewArticleCandidateRows_({
  registry: [registry[1]],
  queryWindows: {
    '/blog/weak': {
      'сильный запрос': { query: 'сильный запрос', url: registry[1].url, impressions: 50, clicks: 1, demand: 0, position: 8 }
    }
  },
  periods: { current: { start: '2026-11-13', end: '2026-12-10' } },
  queryCoverageDays: 28,
  metrikaIndex: { status: 'COMPLETE', byPath: {} }
});
assert.strictEqual(strongMidPosition.length, 1);

console.log('V3.13 tests passed: 28 assertions');
