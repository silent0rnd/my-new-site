const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const path = require('path');

const root = path.resolve(__dirname, '../../.apps-script/yandex-webmaster/delivery-v3.12');
const context = vm.createContext({
  console,
  Utilities: {
    formatDate(date, timeZone, pattern) {
      const d = date instanceof Date ? date : new Date(date);
      if (pattern === 'yyyy-MM-dd') return d.toISOString().slice(0, 10);
      return d.toISOString();
    }
  }
});

function load(name) {
  vm.runInContext(fs.readFileSync(path.join(root, name), 'utf8'), context, {filename: name});
}

load('Code.js');
load('metrica.js');
const SEO_CFG = vm.runInContext('SEO_CFG', context);
const SEO_METRIKA_CFG = vm.runInContext('SEO_METRIKA_CFG', context);
const SEO_METRIKA_HEADERS = vm.runInContext('SEO_METRIKA_HEADERS', context);
const SEO_METRIKA_HISTORY_HEADERS = vm.runInContext('SEO_METRIKA_HISTORY_HEADERS', context);

const results = [];
function test(name, fn) {
  fn();
  results.push(name);
}

function range(values) {
  return {getValues: () => values};
}

test('Журнал читается по именам заголовков', () => {
  const headers = ['Что изменили', 'Когда', 'Результат', 'Ссылка', 'Группа', 'Контроль после', 'Окно до, дней', 'Показы до', 'Клики до', 'CTR до, %', 'Позиция до', 'Последняя проверка', 'Служебная заметка', 'Дата публикации'];
  const rows = [
    headers,
    ['Усиление', '01.12.2026', 'Опубликовано', 'https://naklikay.ru/blog/a/', '1', '29.12.2026', '28', '', '', '', '', '', '', '02.12.2026'],
    ['Правка', '03.12.2026', 'Изменено локально, ожидает загрузки', 'https://naklikay.ru/blog/b/', '1', '', '28', '', '', '', '', '', '', '']
  ];
  const sheet = {
    getLastRow: () => rows.length,
    getLastColumn: () => headers.length,
    getRange: () => range(rows)
  };
  const journal = context.readEnhancementIndex_({getSheetByName: () => sheet});
  assert.strictEqual(journal.length, 2);
  assert.strictEqual(journal[0].url, 'https://naklikay.ru/blog/a/');
  assert.strictEqual(journal[0].controlDate, '2026-12-29');
  assert.strictEqual(journal[0].controlWindow, '28');
  assert.strictEqual(journal[0].publicationDate, '2026-12-02');
  assert.strictEqual(journal[1].localPending, true);
  assert.strictEqual(journal[1].publicationDate, '');
});

test('Повторные показатели за день не суммируются дважды', () => {
  const stats = context.dailyStatsByDate_({statistics: [
    {date: '2026-12-09', field: 'IMPRESSIONS', value: 10},
    {date: '2026-12-09', field: 'IMPRESSIONS', value: 12},
    {date: '2026-12-09', field: 'CLICKS', value: 2},
    {date: '2026-12-09', field: 'POSITION', value: 8}
  ]});
  assert.strictEqual(stats['2026-12-09'].impressions, 12);
  assert.strictEqual(stats['2026-12-09'].clicks, 2);
});

test('Позиция взвешивается по показам', () => {
  const aggregate = context.newDailyAggregate_();
  context.addDailyAggregate_(aggregate, '2026-12-09', 10, 1, 5);
  context.addDailyAggregate_(aggregate, '2026-12-10', 15, 2, 15);
  const out = context.finalizeDailyAggregate_(aggregate, 28);
  assert.strictEqual(out.position, 11);
  assert.strictEqual(out.impressions, 25);
  assert.strictEqual(out.days, 2);
});

test('Окна 7, 28 и 90 дней не смешиваются', () => {
  const daily = [];
  for (let i = 89; i >= 0; i--) {
    const date = context.isoDate_(context.addDays_(context.parseIsoDate_('2026-12-10'), -i));
    const imp = i < 7 ? 3 : (i < 28 ? 2 : 1);
    daily.push([date, '1', 'Статья', 'A', 'https://naklikay.ru/blog/a/', imp, 0, 0, 10, '', '']);
  }
  const sheet = {
    getLastRow: () => daily.length + 1,
    getRange: () => range(daily)
  };
  const windows = context.buildPageWindows_({getSheetByName: () => sheet}, '2026-12-10');
  const w = windows['/blog/a'];
  assert.strictEqual(w[28].impressions, 63);
  assert.strictEqual(w[90].impressions, 125);
  assert.strictEqual(w[28].days, 28);
  assert.strictEqual(w[90].days, 90);
  assert(w[28].impressions <= w[90].impressions);
});

function opportunityModels(path) {
  return [0, 1, 2].map(i => ({
    text: 'запрос ' + i,
    complementary: 'https://naklikay.ru' + path,
    group: '1',
    type: 'Статья',
    page: path,
    current: {position: 5 + i, impressions: 10, clicks: 1, demand: 20}
  }));
}

test('Очередь учитывает полноту, срок наблюдения и публикацию', () => {
  const paths = ['/blog/full/', '/blog/partial/', '/blog/recent/', '/blog/pending/'];
  const models = paths.flatMap(opportunityModels);
  const registry = paths.map(p => ({url: 'https://naklikay.ru' + p, group: '1', type: 'Статья', page: p}));
  const windows = {};
  paths.forEach(p => {
    windows[context.canonicalPath_(p)] = {28: {impressions: 100, clicks: 5, ctr: 5, position: 8, days: p.includes('partial') ? 14 : 28, expectedDays: 28}};
  });
  const journal = [
    {row: 2, url: 'https://naklikay.ru/blog/recent/', date: '2026-12-01', publicationDate: '2026-12-01', controlDate: '2026-12-29', localPending: false},
    {row: 3, url: 'https://naklikay.ru/blog/pending/', date: '2026-12-01', publicationDate: '', controlDate: '', localPending: true}
  ];
  const rows = context.buildOpportunityRows_(models, registry, windows, journal, {current: {start: '2026-11-13', end: '2026-12-10'}}, false);
  const byPath = {};
  rows.forEach(row => { byPath[context.canonicalPath_(row[4])] = row; });
  assert.strictEqual(byPath['/blog/full'][16], 'Кандидат на усиление');
  assert.strictEqual(byPath['/blog/partial'][16], 'Предварительный кандидат: 14/28 дней');
  assert.strictEqual(byPath['/blog/recent'][16], 'Наблюдение после усиления');
  assert.strictEqual(byPath['/blog/pending'][16], 'Не оценивать: ждёт публикации');
  rows.forEach(row => assert.strictEqual(row.length, 21));
});

test('PRO использует единый период и ограниченное покрытие', () => {
  const rawRows = [
    ['2026-10-01', '1', 'https://naklikay.ru/blog/a/', 'старый', '', 100, 1, 4, ''],
    ['2026-12-09', '1', 'https://naklikay.ru/blog/a/', 'запрос а', '', 10, 1, 5, ''],
    ['2026-12-10', '1', 'https://naklikay.ru/blog/a/', 'запрос а', '', 20, 2, 7, ''],
    ['2026-12-10', '1', 'https://naklikay.ru/blog/a/', 'запрос а', '', 20, 2, 7, ''],
    ['2026-12-10', '1', 'https://naklikay.ru/blog/b/', 'запрос б', '', 5, 0, 9, '']
  ];
  let output = [];
  context.ensureProHistorySheets_ = () => {};
  context.readRegistry_ = () => [
    {url: 'https://naklikay.ru/blog/a/', page: 'A', group: '1'},
    {url: 'https://naklikay.ru/blog/b/', page: 'B', group: '1'}
  ];
  const coverage = new Set();
  for (let i = 0; i < 28; i++) {
    coverage.add(context.isoDate_(context.addDays_(context.parseIsoDate_('2026-12-10'), -i)) + '|/blog/a');
  }
  for (let i = 0; i < 10; i++) {
    coverage.add(context.isoDate_(context.addDays_(context.parseIsoDate_('2026-12-10'), -i)) + '|/blog/b');
  }
  context.readProCoverage_ = () => coverage;
  context.writeRows_ = (sheet, headers, values) => { output = values; };
  context.setSetting_ = () => {};
  const raw = {
    getLastRow: () => rawRows.length + 1,
    getRange: () => range(rawRows)
  };
  const report = {
    setFrozenRows: () => {},
    getRange: () => ({setFontWeight: () => {}, setNumberFormat: () => {}})
  };
  context.rebuildProQueryReport_({getSheetByName: name => name === SEO_CFG.SHEETS.PRO_RAW ? raw : report});
  assert.strictEqual(output.length, 2);
  output.forEach(row => {
    assert.strictEqual(row.length, 18);
    assert.strictEqual(row[12], '2026-11-13');
    assert.strictEqual(row[13], '2026-12-10');
    assert(row[8] >= row[7]);
    assert(row[14] >= 0 && row[14] <= 28);
    assert(row[16] >= 0 && row[16] <= 100);
  });
  const a = output.find(row => row[0].includes('/a/'));
  assert.strictEqual(a[3], 30);
  assert.strictEqual(a[4], 3);
  assert.strictEqual(a[17], 'Полное окно');
  const b = output.find(row => row[0].includes('/b/'));
  assert.strictEqual(b[17], 'Частичное окно');
});

test('Метрика правильно сопоставляет десять метрик', () => {
  const values = {
    'ym:s:visits': 100,
    'ym:s:users': 80,
    'ym:s:pageviews': 200,
    'ym:s:bounceRate': 20,
    'ym:s:pageDepth': 2,
    'ym:s:avgVisitDurationSeconds': 120,
    'ym:s:favoriteGoalsReaches': 5,
    'ym:s:favoriteGoalsUserConversionRate': 4,
    ['ym:s:goal' + SEO_METRIKA_CFG.MESSENGER_GOAL_ID + 'reaches']: 7,
    ['ym:s:goal' + SEO_METRIKA_CFG.FORM_GOAL_ID + 'reaches']: 10
  };
  context.metrikaApiGet_ = (token, apiPath, params) => {
    const metrics = params.metrics.split(',');
    return {
      data: [{dimensions: [{name: '/blog/a/'}], metrics: metrics.map(name => values[name])}],
      total_rows: 1,
      sampled: false,
      sample_share: 1,
      data_lag: 0
    };
  };
  const report = context.metrikaFetchLandingReport_('token', 1, '2026-11-13', '2026-12-10');
  const m = report.byPath['/blog/a/'];
  assert.strictEqual(m.visits, 100);
  assert.strictEqual(m.messengerGoalReaches, 7);
  assert.strictEqual(m.formGoalReaches, 10);
});

test('Строки Метрики и истории имеют согласованные индексы', () => {
  let reportRows;
  let historyRows = [];
  const settings = [];
  context.LockService = {getScriptLock: () => ({tryLock: () => true, releaseLock: () => {}})};
  context.PropertiesService = {getScriptProperties: () => ({getProperty: key => key === SEO_METRIKA_CFG.COUNTER_PROPERTY ? '1' : 'token', setProperty: () => {}})};
  context.metrikaEnsureStructure_ = () => {};
  context.metrikaGetSetting_ = key => key === 'METRIKA_ENABLED' ? 'TRUE' : (key === 'METRIKA_MIN_VISITS' ? '10' : '');
  context.metrikaBuildPeriods_ = () => ({
    current: {from: '2026-11-13', to: '2026-12-10'},
    previous: {from: '2026-10-16', to: '2026-11-12'},
    long90: {from: '2026-09-12', to: '2026-12-10'}
  });
  context.metrikaResolveCounter_ = () => ({counterId: 1, organicVisits: 20, totalVisits: 100, diagnostic: 'ok'});
  const metric = (visits, messenger, form) => ({visits, users: visits, pageviews: visits * 2, pageDepth: 2, avgDuration: 100, bounceRate: 20, favoriteGoalsReaches: 1, favoriteGoalsUserConversionRate: 2, messengerGoalReaches: messenger, formGoalReaches: form});
  context.metrikaFetchLandingReport_ = (token, counter, from) => ({
    byPath: {'/blog/a/': from === '2026-11-13' ? metric(20, 2, 3) : (from === '2026-10-16' ? metric(10, 1, 1) : metric(50, 4, 6))},
    sampled: false
  });
  context.metrikaRefreshGoals_ = () => ({favoriteCount: 2});
  context.metrikaReadRegistry_ = () => [{group: '1', type: 'Статья', page: 'A', url: 'https://naklikay.ru/blog/a/'}];
  context.metrikaWriteReport_ = (ss, rows) => { reportRows = rows; };
  context.metrikaSetSettings_ = pairs => settings.push(...pairs);
  const historySheet = {
    rows: [],
    getLastRow() { return Math.max(1, this.rows.length); },
    getRange(row, col, numRows, numCols) {
      const self = this;
      return {
        setValues(values) {
          if (row === 1) return;
          self.rows = values;
        },
        getValues() { return self.rows; },
        setNumberFormat() { return this; }
      };
    },
    setFrozenRows() {},
    getMaxRows: () => 1000
  };
  context.SpreadsheetApp = {getActiveSpreadsheet: () => ({getSheetByName: name => name === SEO_METRIKA_CFG.SHEET_HISTORY ? historySheet : null})};
  context.runMetrikaRefresh();
  assert.strictEqual(reportRows.length, 1);
  assert.strictEqual(reportRows[0].length, 34);
  assert.strictEqual(reportRows[0][28], 3);
  assert.strictEqual(reportRows[0][29], 1);
  assert.strictEqual(reportRows[0][30], 6);
  assert.strictEqual(reportRows[0][31], 5);
  assert.strictEqual(reportRows[0][32], 2);
  assert.strictEqual(reportRows[0][33], 10);
  assert.strictEqual(historySheet.rows[0].length, 17);
  assert.strictEqual(historySheet.rows[0][15], 3);
  assert.strictEqual(historySheet.rows[0][16], 5);
  assert.strictEqual(SEO_METRIKA_HEADERS.length, 34);
  assert.strictEqual(SEO_METRIKA_HISTORY_HEADERS.length, 17);
});

console.log(JSON.stringify({passed: results.length, tests: results}, null, 2));
