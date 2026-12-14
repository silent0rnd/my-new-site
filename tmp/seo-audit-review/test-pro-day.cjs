const vm=require('vm'), fs=require('fs'), assert=require('node:assert/strict');
const today='2026-12-14', day='2026-12-12';
const cfg={PRO_PENDING_DATE:day,PRO_PENDING_TASK_ID:'end',PRO_PENDING_PATHS:'/last/',PRO_FREE_QUOTA_DATE:today,PRO_FREE_QUOTA_REMAINING:'0',QUERY_COVERAGE_DAYS:'17',METRIKA_DATA_STATUS:'SITE_ONLY',SEO_DECISION_STATUS:'Готово',ANALYTICS_DATA_STATUS:'COMPLETE',DATA_QUALITY_STATUS:'COMPLETE'};
const registry=Array.from({length:403},(_,i)=>({enabled:true,group:i<25?1:2,url:'/p'+i+'/'}));
const data={'Журнал PRO':[['head']], 'PRO-покрытие':[['head']], 'URL-запросы PRO':[['head']], 'Аудит статей':[['head']]};
const ss={getSheetByName(name){
 const rows=data[name]; if(!rows) return null;
 return {getLastRow:()=>rows.length,getMaxRows:()=>1000,getRange:(r,c,n=1,m=1)=>({
 getValue:()=>rows[r-1][c-1],getValues:()=>rows.slice(r-1,r-1+n).map(x=>x.slice(c-1,c-1+m)),
 setValues:values=>values.forEach((v,i)=>{rows[r-1+i]=v;})})};
}};
const c={Utilities:{formatDate:d=>d.toISOString().slice(0,10)},UrlFetchApp:{fetch:()=>({getResponseCode:()=>200,getBlob:()=>({getBytes:()=>[],getDataAsString:()=>''})})}};
vm.createContext(c);
vm.runInContext(fs.readFileSync('.apps-script/yandex-webmaster/Код.js','utf8'),c);
Object.assign(c,{getSetting_:k=>cfg[k]||'',setSettingsBatch_:p=>Object.assign(cfg,p),nowText_:()=>today,moscowDate_:()=>today,readRegistry_:()=>registry,readProCoverage_:()=>new Set(),hostPath_:()=>'',apiGet_:()=>({download_status:'SUCCESS',url:'test'}),readEnhancementIndex_:()=>registry.slice(25,45).map(x=>({...x,publicationDate:day}))});
registry.slice(45,65).forEach(x=>{const row=[];row[3]=x.url;row[13]=50;row[16]=10;data['Аудит статей'].push(row);});
const first=c.planProHistoryBatch_(ss,registry,[day],100);
assert.equal(first.paths.length,60);
assert.equal(first.paths.filter(x=>+x.slice(2,-1)<25).length,20);
assert(registry.slice(25,65).every(x=>first.paths.includes(x.url)));
data['Журнал PRO'].push([today,today,day,'Загружено',60,195,40,'',first.paths.join('\n'),'id:first']);
const second=c.planProHistoryBatch_(ss,registry,[day],40);
assert.equal(new Set(first.paths.concat(second.paths)).size,100);
assert.equal(c.planProHistoryBatch_(ss,registry,[day],0),null);
for(let i=0;i<99;i++) data['PRO-покрытие'].push([day,'/p'+i,today]);
for(let i=0;i<195;i++) data['URL-запросы PRO'].push([day,1,'/','q'+i%182,'Москва',1,0,1,today]);
c.proLog_(ss,'Формируется','');
assert.equal(c.processPendingProExport_(ss,'',''),'EMPTY');
assert.equal(cfg.PRO_STATUS,'WARNING');
assert.equal(cfg.PRO_PENDING_TASK_ID,'');
assert.equal(data['Журнал PRO'].length,3);
assert.match(cfg.PRO_STATUS_MESSAGE,/99.+195.+182.+файлов: 1/);
c.completeRun_('ok');
assert.match(cfg.RUN_STAGE,/17\/28.+Метрика только по сайту.+99/);
cfg.PRO_PENDING_TASK_ID='retry';
for(let n=1;n<=3;n++) assert.equal(c.recordProFailure_(ss,new Error('HTTP 503')),n<3);
assert.equal(cfg.PRO_PENDING_TASK_ID,'');
assert.equal(data['Журнал PRO'].length,4);
console.log('OK: 20+20+20+40, без дублей, нулевая квота, 99 URL и пустой файл, предупреждения, предел повторов');
