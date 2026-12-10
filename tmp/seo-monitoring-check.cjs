const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const ctx = {console, Utilities: {parseCsv: (text, delimiter) => text.split(/\r?\n/).map(line => line.split(delimiter))}};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('.apps-script/yandex-webmaster/Код.js', 'utf8'), ctx);
vm.runInContext(`
getSetting_ = key => key === 'PRO_PENDING_PATHS' ? '/blog/test/' : '';
moscowDate_ = () => '2026-12-10';
readProCoverage_ = () => new Set();
`, ctx);
const blob = text => ({getBytes: () => [], getDataAsString: () => text});
const header = 'date;url;query;region;clicks;shows;position';
assert.throws(() => ctx.parseProReport_(blob(''), '2026-12-08', {}), /пустой/);
assert.throws(() => ctx.parseProReport_(blob('<html>error</html>'), '2026-12-08', {}), /колонки/);
assert.strictEqual(ctx.parseProReport_(blob(header), '2026-12-08', {}).length, 0);
assert.throws(() => ctx.parseProReport_(blob(header + '\n2026-12-07;/blog/test/;x;Москва;1;2;3'), '2026-12-08', {}), /вне запрошенного/);
assert.strictEqual(ctx.parseProReport_(blob(header + '\n2026-12-08;/blog/test/;x;Москва;1;2;3'), '2026-12-08', {}).length, 1);
const registry = Array.from({length: 120}, (_, i) => ({enabled:true, type: i < 10 ? 'Сервис' : 'Статья', url:'https://naklikay.ru/page-' + i + '/'}));
const p = ctx.planProHistoryBatch_({}, registry, ['2026-12-07', '2026-12-08'], 16);
assert.strictEqual(p.paths.length, 16);
assert.strictEqual(p.dates[0], '2026-12-08');
assert(p.paths.every(x => x.endsWith('/')));
assert(p.paths.filter(x => Number(x.match(/\d+/)[0]) < 10).length <= 6);
assert.strictEqual(ctx.proBatchAttempts_(p)[0].paths.length, 16);
console.log('PRO: некорректный и пустой отчёт отклонён, заголовок без строк принят, границы пакета и квота проверены.');
const coverageCtx = {};
vm.createContext(coverageCtx);
vm.runInContext(fs.readFileSync('.apps-script/yandex-webmaster/Код.js', 'utf8'), coverageCtx);
vm.runInContext(`getSetting_ = () => '2026-12-10T07:00:00Z';`, coverageCtx);
const coverageSheet = {getLastRow: () => 3, getRange: () => ({getValues: () => [
  ['2026-12-08', '/old/', '2026-12-09T08:00:00Z'],
  ['2026-12-08', '/new/', '2026-12-10T08:00:00Z']
]})};
const coverage = coverageCtx.readProCoverage_({getSheetByName: () => coverageSheet});
assert(!coverage.has('2026-12-08|/old'));
assert(coverage.has('2026-12-08|/new'));
console.log('PRO: старые непроверенные отметки не считаются подтверждённым покрытием.');
const metrika = {console};
vm.createContext(metrika);
vm.runInContext(fs.readFileSync('.apps-script/yandex-webmaster/metrica.js', 'utf8'), metrika);
vm.runInContext(`
let callCount = 0;
metrikaApiGet_ = function(token, path, params) {
  callCount++;
  const m = params.metrics.split(',');
  return {data: [{dimensions: [{name:'/a/'}], metrics:m.map((_, i) => callCount > 1 && i === 0 ? 1 : (callCount - 1) * 3 + i + (callCount > 1 ? 0 : 1))}], total_rows:1};
};
`, metrika);
const report = metrika.metrikaFetchLandingReport_('token', 1, '2026-11-01', '2026-11-28');
assert.strictEqual(report.byPath['/a/'].visits, 1);
assert.strictEqual(report.byPath['/a/'].favoriteGoalsUserConversionRate, 8);
assert.strictEqual(report.byPath['/a/'].messengerGoalReaches, 9);
assert.strictEqual(report.sampled, false);
console.log('Метрика: раздельные показатели объединяются по URL без суммирования конверсий.');
