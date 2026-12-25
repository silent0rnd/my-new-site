// Naklikay.ru. Данные авторизации передаются только API Топвизора.
const TV_LIMIT_KOP = 130000;
const TV_HEADERS = ['Месяц','Состояние','Стоимость, ₽','Баланс, ₽','Пополнить, ₽','Запросов','Ожидается замеров','Расчёт МСК','Код расчёта','Режим запуска','Получено','Последний полный замер','Состав'];
const TV_PHRASES = ['URL','Тип','Регион Яндекса','Основная фраза','Фраза 2','Фраза 3','Фраза 4','Фраза 5','Происхождение и ограничения'];

function monthlySources_(o,rows,ranks,coverage,ss) {
  const end=o.periods.current.end,start=o.periods.current.start;
  const last=function(a){return a.filter(Boolean).sort().pop()||'нет даты';};
  const proDates=Array.from(coverage,k=>k.split('|')[0]);
  const rankDates=[];
  ranks.forEach(t=>t.samples.forEach(s=>rankDates.push(s.date)));
  const tv=ss.getSheetByName('Топвизор');
  const msg=tv?tv.getRange('B2').getDisplayValue():'нет подключения';
  const base='Вебмастер до '+end+', запросы '+o.queryCoverageDays+'/28. Метрика '+(getSetting_('LAST_METRIKA_RUN')||'нет даты')+' '+o.metrikaIndex.status+
    ', действия справочно. Топвизор '+msg+', замеры '+last(rankDates)+'. PRO '+(o.proFailed?'ошибка':getSetting_('PRO_STATUS')||'нет статуса')+
    ', последнее покрытие '+last(proDates)+', последняя строка '+last(rows.map(r=>normalizeDateText_(r[0])));
  const days=dateRange_(start,end);
  return function(path){return base+', по адресу '+days.filter(d=>coverage.has(proCoverageKey_(d,path))).length+'/28';};
}

function tvAssert_(ok,msg) {
  if(!ok) { const e=new Error(msg); e.tvSafe=true; throw e; }
}
function tvConfig_() {
  const p=PropertiesService.getScriptProperties();
  const user=Number(p.getProperty('TOPVISOR_USER_ID')),id=Number(p.getProperty('TOPVISOR_PROJECT_ID'));
  const key=p.getProperty('TOPVISOR_API_KEY');
  tvAssert_(Number.isSafeInteger(user)&&user>0&&Number.isSafeInteger(id)&&id>0&&key,'Нет ID пользователя, ID проекта или нового ключа');
  return {user,id,key,unit:p.getProperty('TOPVISOR_CURRENCY'),minimum:Number(p.getProperty('TOPVISOR_MIN_RUB')||0)};
}
function tvApi_(cfg,method,body) {
  const r=UrlFetchApp.fetch('https://api.topvisor.com/v2/json/'+method,{
    method:'post',contentType:'application/json',headers:{'User-Id':String(cfg.user),Authorization:'bearer '+cfg.key},
    payload:JSON.stringify(body),muteHttpExceptions:true,followRedirects:false
  });
  tvAssert_(r.getResponseCode()===200,'Топвизор HTTP '+r.getResponseCode()+' '+method);
  const a=JSON.parse(r.getContentText());
  tvAssert_(a.result!=null && (!a.errors||!Object.keys(a.errors).length),'Ошибка API '+method+' '+Object.values(a.errors||{}).map(e=>Number(e.code)||0).join(','));
  return a;
}
function tvList_(cfg,method,params) {
  const items=[];
  let offset=0;
  for(let n=0;n<100;n++) {
    const data=tvApi_(cfg,method,Object.assign({},params,{limit:500,offset}));
    const arr=method==='get/positions_2/history'?data.result.keywords:data.result;
    tvAssert_(Array.isArray(arr),'Неизвестный формат списка '+method);
    items.push(...arr);
    if(data.nextOffset==null || data.nextOffset===false || Number(data.nextOffset)===0) {
      tvAssert_(data.total==null || Number(data.total)===items.length,'Неполный список '+method);
      return items;
    }
    tvAssert_(Number(data.nextOffset)>offset,'Остановлена повторная страница API');
    offset=Number(data.nextOffset);
  }
  tvAssert_(false,'Слишком много страниц API');
}
function tvProject_(cfg) {
  const r=tvApi_(cfg,'get/projects_2/projects',{filters:tvFilters_(cfg),show_searchers_and_regions:1,
    fields:['id','user_id','url','on','status_positions','positions_time','do_snapshots','with_snippets','filter','auto_correct','subdomains']}).result;
  const p=r[0];
  tvAssert_(r.length===1 && +p.id===cfg.id && +p.user_id===cfg.user && /^(?:https?:\/\/)?(?:www\.)?naklikay\.ru\/?$/i.test(p.url),'Не совпадает владелец, ID или домен проекта');
  tvAssert_(String(p.on)==='0','Проект в архиве или включено второе расписание');
  return p;
}
function tvFilters_(cfg) {return [{name:'id',operator:'EQUALS',values:[cfg.id]}];}
function tvKey_(v) {
  return String(v||'').trim().toLowerCase().replace(/ё/g,'е').replace(/[,?!.«»"]/g,'').replace(/\s+/g,' ');
}
function tvRows_(ss) {
  const sh=ss.getSheetByName('Запросы Топвизора');
  tvAssert_(sh && TV_PHRASES.every(function(h,i){return h===this[i];},sh.getRange(1,1,1,9).getDisplayValues()[0]),'Проверьте лист запросов Топвизора');
  return readReviewRows_(sh,9).filter(r=>r.some(Boolean));
}
function tvControls_(ss) {
  return new Map(tvRows_(ss).map(r=>[r[0],r.slice(3,8).filter(Boolean)]));
}
function tvTargets_(rows,urls) {
  const remaining=new Set(urls.filter(u=>/^https:\/\/naklikay\.ru\/(?:blog|cases)\/[a-z0-9-]+\/$/.test(u)));
  tvAssert_(remaining.size>0,'Пустая карта сайта');
  const total=remaining.size, pending=[];
  const sets={};
  let expected=0;
  for(const row of rows) {
    const [url,type,region]=row, list=row.slice(3,8).filter(Boolean).map(tvKey_);
    tvAssert_(remaining.delete(url)&&type===inferPageType_(canonicalPath_(url)),'Повтор или расхождение адресов с картой сайта');
    if(list.length<3) {
      pending.push([url,'Подобрать 3-5 контрольных запросов']);
      continue;
    }
    tvAssert_(list.length>=3 && list.length<=5 && new Set(list).size===list.length && row[3],'Нужны 3-5 разных запросов на URL');
    const geo=type==='Статья' && /ростов(?:е)?[ -]на[ -]дону/i.test(row[3])?39:225;
    tvAssert_(Number(region)===geo,'Проверьте географию запроса');
    if(!sets[geo]) sets[geo]=new Map();
    for(const key of list) {
      tvAssert_(/^[а-яa-z0-9]/i.test(key) && !/[{}<>\r\n|;=]/.test(key) && key.length<=200,'Технический запрос исключён');
      if(!sets[geo].has(key)) sets[geo].set(key,[]);
      sets[geo].get(key).push(url);
    }
    expected+=2*list.length;
  }
  for(const url of remaining) pending.push([url,'Подобрать 3-5 контрольных запросов']);
  pending.sort((a,b)=>a[0].localeCompare(b[0]));
  return {sets,pending,total,covered:total-pending.length,expected};
}
function tvCoverage_(ss) {
  const resp=UrlFetchApp.fetch(SEO_CFG.SITEMAP_URL,{muteHttpExceptions:true});
  tvAssert_(resp.getResponseCode()===200,'Карта сайта недоступна');
  return tvTargets_(tvRows_(ss),readSitemapUrls_(resp.getContentText()));
}
function tvWriteCoverage_(sh,coverage) {
  const headers=['URL к подбору запросов','Задание'];
  if(sh.getMaxColumns()<16) sh.insertColumnsAfter(sh.getMaxColumns(),16-sh.getMaxColumns());
  const last=Math.max(2,sh.getLastRow());
  const old=sh.getRange(1,15,last,2).getValues();
  tvAssert_(old[0].every((v,i)=>!v||v===headers[i]) &&
    (old[0].every((v,i)=>v===headers[i]) || old.every(r=>r.every(v=>!v))),
    'Колонки O:P заняты, проверьте лист Топвизор');
  const rows=[headers,...coverage.pending];
  if(rows.length<last) rows.push(...Array.from({length:last-rows.length},()=>['','']));
  ensureRows_(sh,rows.length);
  sh.getRange(1,15,rows.length,2).setValues(rows);
  sh.getRange('O1:P1').setFontWeight('bold');
}
function tvCoverageText_(coverage) {
  return 'Страниц с запросами '+coverage.covered+' из '+coverage.total+
    '. Ожидают подбора '+coverage.pending.length+'. Список в O:P.';
}
function refreshTopvisorCoverage() {
  const lock=LockService.getDocumentLock();
  lock.waitLock(30000);
  try {
    const ss=SpreadsheetApp.getActiveSpreadsheet(),sh=ss.getSheetByName('Топвизор');
    tvAssert_(sh,'Нет листа Топвизор');
    const coverage=tvCoverage_(ss);
    tvWriteCoverage_(sh,coverage);
    console.log(tvCoverageText_(coverage));
    SpreadsheetApp.flush();
  } finally {lock.releaseLock();}
}
function tvRegions_(project,geo) {
  const found=[];
  for(const s of Object.values(project.searchers||{})) {
    if(String(s.key??s.searcher_key)!=='0') continue;
    for(const r of Object.values(s.regions||{})) {
      if(Number(r.key??r.region_key)!==Number(geo) || ![0,2].includes(Number(r.device))) continue;
      const depth=Number(r.depth),index=Number(r.index);
      tvAssert_(r.index!=null && Number.isInteger(index)&&index>=0 && [1,2,3].includes(depth) && r.device!=null &&
        ['ru','rus'].includes(String(r.lang).toLowerCase()) && ['','serp','html'].includes(r.alt??''),'Не подтверждены условия региона Яндекса');
      found.push({index,geo:Number(geo),device:+r.device===2?'MOBILE':'DESKTOP',depth:+r.device===2?50:depth*100,
        mode:['Яндекс',r.alt||'XML',r.lang,project.filter,project.auto_correct,project.subdomains].join('/')});
    }
  }
  const pair=['DESKTOP','MOBILE'].map(device=>{
    const options=found.filter(r=>r.device===device).sort((a,b)=>a.depth-b.depth||a.index-b.index);
    tvAssert_(options.length,'Нет '+(device==='DESKTOP'?'ПК':'смартфона')+' Яндекса для региона '+geo);
    tvAssert_(options.length===1||options[0].depth<options[1].depth,'Несколько одинаковых глубин для региона '+geo);
    return options[0];
  });
  tvAssert_(pair[0].index!==pair[1].index,'Повтор индекса региона '+geo);
  return pair.sort((a,b)=>a.index-b.index);
}
function tvSelection_(keys,keywords) {
  const groups=new Map();
  for(const w of keywords) {
    const g=Number(w.group_id);
    if(!groups.has(g)) groups.set(g,[]);
    groups.get(g).push(tvKey_(w.name));
  }
  const picked=[],seen=new Set();
  for(const [id,words] of Array.from(groups).sort((a,b)=>a[0]-b[0])) {
    if(!Number.isSafeInteger(id) || id<=0 || words.some(w=>!keys.has(w)||seen.has(w)) || new Set(words).size!==words.length) continue;
    picked.push(id);words.forEach(w=>seen.add(w));
  }
  return {picked,missing:Array.from(keys.keys()).filter(k=>!seen.has(k))};
}
function tvMatch_(keys,keywords) {
  const {picked,missing}=tvSelection_(keys,keywords);
  tvAssert_(!missing.length && picked.length,'Не сверены группы. Не хватает фраз '+missing.length);
  return picked;
}
function tvAmount_(v,charge) {
  tvAssert_((typeof v==='number'||typeof v==='string' && /^-?\d+(\.\d+)?$/.test(v)) && Number.isFinite(+v),'Нет суммы API');
  return charge?Math.ceil(Number(v)*100-1e-7):Math.floor(Number(v)*100+1e-7);
}
function tvPrice_(cfg,body) {
  const prices=tvApi_(cfg,'get/positions_2/checker/price',body).result.pricesByUsers;
  const entry=prices && prices[cfg.user];
  tvAssert_(entry && Object.keys(prices).length===1 && entry.projectsIds.length===1 && +entry.projectsIds[0]===cfg.id,'Не подтверждена цена проекта');
  const cost=tvAmount_(entry.price,true);
  tvAssert_(cost>0,'Нулевая цена API. Повторить расчёт с 00:00 до 04:59 МСК');
  return cost;
}
function tvBalance_(cfg) {
  const bank=tvApi_(cfg,'get/bank_2/info',{fields:['balance_all']}).result;
  const item=Array.isArray(bank)?bank[0]:bank;
  tvAssert_((item.currency||cfg.unit)==='RUB','Подтвердите рублёвый счёт в TOPVISOR_CURRENCY значением RUB');
  return tvAmount_(item.balance_all,false);
}
function tvHash_(value) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify(value),Utilities.Charset.UTF_8));
}
function tvInputs_(ss,cfg) {
  const coverage=tvCoverage_(ss);
  const sh=ss.getSheetByName('Топвизор');
  tvWriteCoverage_(sh,coverage);
  tvAssert_(coverage.covered>0,'Нет страниц с подготовленными запросами. Список в O:P');
  const keywords=tvList_(cfg,'get/keywords_2/keywords',{project_id:cfg.id,fields:['id','name','group_id']});
  return {...coverage,keywords};
}
function tvPackage_(ss,cfg,project) {
  const coverage=tvInputs_(ss,cfg);
  const {sets,keywords}=coverage;
  const issues=[];
  for(const geo of Object.keys(sets)){
    const missing=new Set(tvSelection_(sets[geo],keywords).missing);
    if(!missing.size) continue;
    const mixed=keywords.filter(w=>missing.has(tvKey_(w.name)));
    const gs=new Set(mixed.map(w=>+w.group_id));
    issues.push(geo+' - нужно '+sets[geo].size+', вне чистых групп '+mixed.length+', групп '+gs.size+', отсутствует '+(missing.size-new Set(mixed.map(w=>tvKey_(w.name))).size));
  }
  if(issues.length){
    ss.getSheetByName('Топвизор').getRange('M2').setValue('В проекте '+keywords.length+'. '+issues.join('. '));
    tvAssert_(false,'Проверьте состав групп в M2');
  }
  const packs=[];
  let count=0;
  for(const geo of Object.keys(sets)) {
    const keys=sets[geo],regions=tvRegions_(project,geo);
    const groups=tvMatch_(keys,keywords);
    const body={filters:tvFilters_(cfg),groups_ids:groups,regions_indexes:regions.map(r=>r.index),do_snapshots:0};
    const words=keywords.filter(w=>groups.includes(+w.group_id)).map(w=>[w.id,w.group_id,w.name]).sort();
    const hash=tvHash_([cfg.user,cfg.id,body,regions,words,Array.from(keys).sort(),project.with_snippets]);
    packs.push({geo,regions,body,keys,hash});
    count+=keys.size;
  }
  return {packs,count,expected:coverage.expected,coverage,hash:tvHash_(packs.map(p=>p.hash))};
}
function tvScope_(pkg) {
  return pkg.packs.map(a=>a.geo+' - '+a.keys.size+' фраз, ПК и смартфон').join('. ')+'. '+tvCoverageText_(pkg.coverage);
}

function tvQuote_(cfg,pkg,props) {
  const prices=pkg.packs.map(p=>tvPrice_(cfg,p.body));
  if(props) props.setProperty('TV_VERIFIED_PRICE',JSON.stringify({hash:pkg.hash,prices,at:Date.now()}));
  const cost=prices.reduce((s,n)=>s+n,0),balance=tvBalance_(cfg);
  const need=balance>=cost?0:Math.ceil(Math.max((cost-balance)/100,cfg.minimum));
  tvAssert_(Number.isFinite(need),'Неверный минимум платежа');
  return {prices,cost,balance,need};
}
function tvSheet_(ss) {
  const previous=ss.getSheetByName('Топвизор');
  if(previous) {
    const old=previous.getRange('I1:J1').getDisplayValues()[0];
    if(old[0]==='Код уведомления' && old[1]==='Подтверждение Codex')
      previous.getRange('I1:J1').setValues([TV_HEADERS.slice(8,10)]);
  }
  const sh=reviewSheet_(ss,'Топвизор',TV_HEADERS);
  sh.getRange('A2').setNumberFormat('@');
  sh.getRange('H2:J2').setNumberFormat('@');
  return sh;
}
function tvTime_(d) {return Utilities.formatDate(d,SEO_CFG.TIMEZONE,'yyyy-MM-dd HH:mm:ss');}
function tvAt_(month,day,time) {return new Date(month+'-'+day+'T'+time+':00+03:00').getTime();}
function tvRunAt_(day,time) {return Date.parse(day+'T'+time+':00+03:00');}
function tvRunDay_(state) {return state.day||state.m+'-25';}
function tvTrigger_(handler,ms) {
  const t=ScriptApp.newTrigger(handler).timeBased().at(new Date(ms)).create();
  for(const old of ScriptApp.getProjectTriggers()) {
    if(old.getHandlerFunction()===handler && old.getUniqueId()!==t.getUniqueId()) ScriptApp.deleteTrigger(old);
  }
}
function tvSchedule_() {
  const now=Date.now(),month=moscowDate_().slice(0,7);
  const m=now<tvAt_(month,25,'00:00')?month:reviewDay_(month+'-01',32).slice(0,7);
  const next=m+'-25 00:00';
  const props=PropertiesService.getScriptProperties();
  if(props.getProperty('TV_NEXT')!==next || !ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='tvPrepareMonthly')) {
    tvTrigger_('tvPrepareMonthly',tvAt_(m,25,'00:00'));
    props.setProperty('TV_NEXT',next);
  }
  const tab=SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Топвизор');
  if(tab) tab.getRange('A4:B4').setValues([['Расчёт МСК',next]]);
}
function configureTopvisorNightly() {
  const lock=LockService.getDocumentLock();
  lock.waitLock(30000);
  try {
    tvSheet_(SpreadsheetApp.getActiveSpreadsheet());
    tvSchedule_();
    console.log('Облачное расписание обновлено. Проверка позиций не запускается.');
    SpreadsheetApp.flush();
  } finally {lock.releaseLock();}
}
function configureTopvisorRecovery() {
  const lock=LockService.getDocumentLock();
  lock.waitLock(30000);
  try {
    const ss=SpreadsheetApp.getActiveSpreadsheet(),sh=tvSheet_(ss),props=PropertiesService.getScriptProperties();
    const today=moscowDate_(),m=today.slice(0,7);
    tvAssert_(today===m+'-25' && Date.now()>=tvRunAt_(today,'05:00'),'Разовый повтор доступен после завершения ночного окна 25 числа');
    const state=JSON.parse(props.getProperty('TV_'+m)||'null');
    tvAssert_(!state || (!state.complete && Array.isArray(state.sent) && !state.sent.length),'За месяц уже был запущен замер. Повтор запрещён');
    const p=tvProject_(tvConfig_());
    tvAssert_(String(p.status_positions)==='0' && String(p.positions_time||'').slice(0,10)!==today,'Проект занят или в этот день уже проверялся');
    const day=reviewDay_(today,1);
    tvTrigger_('tvPrepareRecovery',tvRunAt_(day,'00:00'));
    props.setProperty('TV_RECOVERY_DAY',day);
    sh.getRange('B5').setNumberFormat('@');
    sh.getRange('A5:B5').setValues([['Разовый расчёт МСК',day+' 00:00']]);
    console.log('Разовый облачный расчёт назначен на '+day+' 00:00 МСК. Проверка позиций сейчас не запускается.');
    SpreadsheetApp.flush();
  } finally {lock.releaseLock();}
}
function cancelTopvisorRecovery() {
  const lock=LockService.getDocumentLock();
  lock.waitLock(30000);
  try {
    const ss=SpreadsheetApp.getActiveSpreadsheet(),sh=tvSheet_(ss),props=PropertiesService.getScriptProperties();
    const day=props.getProperty('TV_RECOVERY_DAY');
    if(day) {
      tvAssert_(Date.now()<tvRunAt_(day,'00:00'),'Окно разовой проверки уже началось. Сначала сверить состояние и расходы');
      props.deleteProperty('TV_RECOVERY_DAY');
    }
    for(const trigger of ScriptApp.getProjectTriggers()) {
      if(trigger.getHandlerFunction()==='tvPrepareRecovery') ScriptApp.deleteTrigger(trigger);
    }
    if(day) sh.getRange('A5:B5').setValues([['Разовый расчёт МСК','Отменён: '+day+' 00:00']]);
    console.log('Разовый запуск отменён. Регулярный триггер сохранён.');
    SpreadsheetApp.flush();
  } finally {lock.releaseLock();}
}
function tvLock_(work) {
  const lock=LockService.getDocumentLock();
  lock.waitLock(30000);
  try {
    const ss=SpreadsheetApp.getActiveSpreadsheet(),sh=tvSheet_(ss);
    try {work(ss,sh,PropertiesService.getScriptProperties());}
    catch(e) {sh.getRange('B2').setValue('Стоп. '+(e.tvSafe?e.message:'Сбой связи или формата API. Сверить состояние проекта и списания')); }
    SpreadsheetApp.flush();
  } finally {lock.releaseLock();}
}
function monthlyContacts_(ss,start,end) {
  const sh=reviewSheet_(ss,'Обращения SEO',['Дата','Код нового обращения без личных данных','Канал','Источник подтверждён','Подтверждённая страница входа']);
  const seen=new Set(),counts=new Map();
  for(const [day,id,channel,source,url] of readReviewRows_(sh,5)) {
    const d=normalizeDateText_(day);
    if(!d||d<start||d>end||!id||seen.has(String(id))||!channel) continue;
    seen.add(String(id));
    if(source==='Поиск Яндекса' && url) counts.set(url,(counts.get(url)||0)+1);
  }
  sh.getRange('G1:G2').setValues([['Новых обращений по сайту за период'],[seen.size||'Нет данных']]);
  sh.getRange('H1:H2').setValues([['Период'],[start+' - '+end]]);
  return counts;
}
function tvDescribe_(p,keywords) {
  const engines=Object.values(p.searchers||{}).map(s=>{
    const key=s.key??s.searcher_key;
    return 'ПС '+Number(key)+' '+Object.values(s.regions||{}).map(r=>
      [r.key??r.region_key,r.device,r.index,r.depth].map(Number).join('/')+' '+String(r.lang||'').replace(/[^a-z]/ig,'').slice(0,5)).join(', ');
  });
  return 'Фраз в проекте '+keywords.length+'. Регион/устройство/индекс/глубина. '+engines.join('. ').slice(0,400);
}
function tvProvision_(ss,sh,cfg,p) {
  tvAssert_(String(p.status_positions)==='0','Уже идёт проверка');
  const {sets,keywords}=tvInputs_(ss,cfg);
  sh.getRange('M2').setValue(tvDescribe_(p,keywords));
  const engines=Object.values(p.searchers||{});
  tvAssert_(p.searchers && engines.every(s=>(s.key??s.searcher_key)!=null),'Неизвестный формат поисковых систем');
  if(!engines.some(s=>String(s.key??s.searcher_key)==='0')){
    tvApi_(cfg,'add/positions_2/searchers',{project_id:cfg.id,searcher_key:0});
    p=tvProject_(cfg);
  }
  const ya=Object.values(p.searchers).filter(s=>String(s.key??s.searcher_key)==='0');
  tvAssert_(ya.length===1,'Не удалось определить Яндекс');
  const regions=Object.values(ya[0].regions||{});
  tvAssert_(regions.every(r=>(r.key??r.region_key)!=null&&r.device!=null),'Неизвестный формат регионов');
  for(const geo of Object.keys(sets)) for(const device of [0,2]) {
    if(regions.some(r=>Number(r.key??r.region_key)===+geo&&Number(r.device)===device)) continue;
    tvApi_(cfg,'add/positions_2/searchers_regions',{project_id:cfg.id,searcher_key:0,region_key:+geo,
      region_lang:'ru',region_device:device,region_depth:1});
  }
  p=tvProject_(cfg);
  sh.getRange('M2').setValue(tvDescribe_(p,keywords));
  for(const geo of Object.keys(sets)) tvRegions_(p,geo);
  const existing=new Set(keywords.map(w=>tvKey_(w.name)));
  for(const geo of Object.keys(sets)) {
    const missing=Array.from(sets[geo].keys()).filter(k=>!existing.has(k));
    if(!missing.length) continue;
    const name='Naklikay SEO '+(+geo===39?'Ростов-на-Дону':'Россия');
    const result=tvApi_(cfg,'add/keywords_2/keywords/import',{project_id:cfg.id,group_name:name,
      keywords:['name'].concat(missing).join('\n'),move_duplicate:0,remove_special_chars:0}).result;
    tvAssert_(+result.countAdded===missing.length,'Проверить импорт '+geo+'. Добавлено '+Number(result.countAdded)+' из '+missing.length);
  }
  return p;
}
function setupTopvisor() {tvCheck_(true);}
function prepareTopvisor() {tvCheck_(false);}
function tvNextPriceTime_() {
  const now=Date.now(),day=moscowDate_();
  const start=Date.parse(day+'T00:15:00+03:00');
  if(now<start) return start;
  return Date.parse(reviewDay_(day,1)+'T00:15:00+03:00');
}
function tvSetupStatus_(sh,msg) {
  if(sh.getMaxColumns()<19) sh.insertColumnsAfter(sh.getMaxColumns(),19-sh.getMaxColumns());
  sh.getRange('R1:S2').setValues([['Подготовка следующей проверки','Дата МСК'],[msg,tvTime_(new Date())]]);
}
function tvRefreshPrice() {
  const lock=LockService.getDocumentLock();
  lock.waitLock(30000);
  let sh;
  try {
    const ss=SpreadsheetApp.getActiveSpreadsheet();
    sh=ss.getSheetByName('Топвизор');
    const cfg=tvConfig_(),pkg=tvPackage_(ss,cfg,tvProject_(cfg));
    const q=tvQuote_(cfg,pkg,PropertiesService.getScriptProperties());
    tvSetupStatus_(sh,'Цена подтверждена '+q.cost/100+' ₽. '+tvCoverageText_(pkg.coverage));
  } catch(e) {
    const msg=e.tvSafe?e.message:'Сбой расчёта цены Топвизора';
    if(sh) tvSetupStatus_(sh,msg);
    console.warn(msg);
  } finally {lock.releaseLock();}
}
function tvPrepareNextPrice_(sh,props,cfg,pkg) {
  try {
    const q=tvQuote_(cfg,pkg,props);
    tvSetupStatus_(sh,'Цена подтверждена '+q.cost/100+' ₽. '+tvCoverageText_(pkg.coverage));
    return q;
  } catch(e) {
    if(!e.tvSafe || !e.message.startsWith('Нулевая цена API')) throw e;
    const at=tvNextPriceTime_();
    tvTrigger_('tvRefreshPrice',at);
    tvSetupStatus_(sh,'Бесплатный расчёт назначен на '+tvTime_(new Date(at))+'. '+tvCoverageText_(pkg.coverage));
    return null;
  }
}
function tvCheck_(setup) {
  tvLock_(function(ss,sh,props){
    tvSchedule_();
    const m=moscowDate_().slice(0,7);
    const state=JSON.parse(props.getProperty('TV_'+m)||'null');
    if(state && setup && state.complete) {
      const previous=sh.getRange('M2').getValue();
      try {
        const cfg=tvConfig_(),p=tvProvision_(ss,sh,cfg,tvProject_(cfg));
        tvPrepareNextPrice_(sh,props,cfg,tvPackage_(ss,cfg,p));
      } catch(e) {
        tvSetupStatus_(sh,e.tvSafe?e.message:'Сбой подготовки следующей проверки');
      } finally {sh.getRange('M2').setValue(previous);}
      return;
    }
    tvAssert_(!state,'Месяц уже на контроле');
    sh.getRange('A2:B2').setValues([[m,'Сверка без запуска']]);
    sh.getRange('C2:H2').clearContent();
    const cfg=tvConfig_(),project=tvProject_(cfg);
    const p=setup?tvProvision_(ss,sh,cfg,project):project;
    const pkg=tvPackage_(ss,cfg,p);
    sh.getRange('M2').setValue(tvScope_(pkg));
    sh.getRange('F2:G2').setValues([[pkg.count,pkg.expected]]);
    const q=setup?tvPrepareNextPrice_(sh,props,cfg,pkg):tvQuote_(cfg,pkg,props);
    if(!q) {
      sh.getRange('B2').setValue('Состав проверен. Ночной расчёт цены назначен');
      return;
    }
    sh.getRange('B2:H2').setValues([['Тест без запуска',q.cost/100,q.balance/100,q.need,pkg.count,pkg.expected,tvTime_(new Date())]]);
  });
}
function tvRetryMonthly() {tvPrepareMonthly();}
function tvPrepareMonthly() {
  tvPrepareForDay_(moscowDate_().slice(0,7)+'-25',false);
}
function tvPrepareRecovery() {
  const day=PropertiesService.getScriptProperties().getProperty('TV_RECOVERY_DAY');
  if(day===moscowDate_()) tvPrepareForDay_(day,true);
}
function tvPrepareForDay_(day,recovery) {
  tvLock_(function(ss,sh,props){
    if(!recovery) tvSchedule_();
    const now=Date.now(),m=day.slice(0,7),key='TV_'+m;
    if(moscowDate_()!==day || now<tvRunAt_(day,'00:00')) return;
    if(recovery) tvAssert_(day===props.getProperty('TV_RECOVERY_DAY') && day===m+'-26','Разовый запуск не согласован');
    tvAssert_(now<tvRunAt_(day,'03:55'),'Вне времени подготовки');
    const previous=JSON.parse(props.getProperty(key)||'null');
    if(previous && (!recovery || tvRunDay_(previous)===day)) return;
    tvAssert_(!previous || (!previous.complete && Array.isArray(previous.sent) && !previous.sent.length),'За месяц уже был запущен замер. Повтор запрещён');
    const retry=()=>{
      const at=Date.now()+10*60000;
      if(at<tvRunAt_(day,'03:55')) tvTrigger_(recovery?'tvPrepareRecovery':'tvRetryMonthly',at);
    };
    sh.getRange('A2:K2').setValues([[m,'Расчёт','','','','','','','','','']]);
    const cfg=tvConfig_(),p=tvProject_(cfg);
    tvAssert_(String(p.status_positions)==='0','Уже идёт проверка');
    const last=String(p.positions_time||'').slice(0,10);
    tvAssert_(last!==day && (!recovery || last!==m+'-25'),'Проект уже проверялся в запланированное окно');
    const pkg=tvPackage_(ss,cfg,p);
    const scope=tvScope_(pkg);
    sh.getRange('M2').setValue(scope);
    sh.getRange('F2:G2').setValues([[pkg.count,pkg.expected]]);
    let q;
    try {q=tvQuote_(cfg,pkg,props);}
    catch(e) {
      if(e.tvSafe && e.message.startsWith('Нулевая цена API')) retry();
      throw e;
    }
    const nonce=Utilities.getUuid(),stamp=tvTime_(new Date());
    const state={m,day,hash:pkg.hash,prices:q.prices,cost:q.cost,nonce,stamp,sent:[],previous:p.positions_time||'',id:cfg.id,
      quote:[q.cost/100,q.balance/100,q.need,pkg.count,pkg.expected]};
    const status=q.cost>TV_LIMIT_KOP?'Стоп. Цена выше '+TV_LIMIT_KOP/100+' ₽':q.balance<q.cost?'Стоп. Недостаточно денег':'Цена подтверждена. Ожидает запуска';
    sh.getRange('B2:K2').setValues([[status,q.cost/100,q.balance/100,q.need,pkg.count,pkg.expected,stamp,nonce,recovery?'Облако, разовый повтор':'Облако','']]);
    if(q.cost>TV_LIMIT_KOP) return;
    if(q.balance<q.cost) {retry();return;}
    props.setProperty(key,JSON.stringify(state));
    tvTrigger_('tvStartMonthly',Date.now()+60000);
  });
}
function tvGuard_(s,now,cost,hash,balance) {
  tvAssert_(s && s.nonce && !s.sent.length && !s.stopped,'Повторный запуск запрещён');
  const day=tvRunDay_(s);
  tvAssert_(day===s.m+'-25'||day===s.m+'-26','Неизвестная дата замера');
  const at=Date.parse(String(s.stamp||'').replace(' ','T')+'+03:00');
  tvAssert_(at>=tvRunAt_(day,'00:00') && at<=now && now<tvRunAt_(day,'05:00'),'Вне окна проверки или расчёт устарел');
  tvAssert_(s.cost===cost && cost>0 && cost<=TV_LIMIT_KOP && hash===s.hash,'Изменился состав или стоимость, либо превышено '+TV_LIMIT_KOP/100+' ₽');
  tvAssert_(balance>=cost,'Недостаточно денег');
}
function tvStartMonthly() {
  tvLock_(function(ss,sh,props){
    const m=moscowDate_().slice(0,7),key='TV_'+m,s=JSON.parse(props.getProperty(key)||'null');
    if(!s || s.stopped || s.sent.length) return;
    const save=()=>props.setProperty(key,JSON.stringify(s));
    try {
      const row=sh.getRange('A2:J2').getValues()[0];
      tvAssert_(row[0]===m && row[8]===s.nonce && row[7]===s.stamp && Array.isArray(s.quote) && s.quote.length===5 &&
        s.quote.every((v,i)=>row[i+2]===v),'Расчёт изменился');
      tvGuard_(s,Date.now(),s.cost,s.hash,s.cost);
      const cfg=tvConfig_(),p=tvProject_(cfg);
      tvAssert_(String(p.status_positions)==='0' && (p.positions_time||'')===s.previous,'Проект уже проверялся или занят');
      const pkg=tvPackage_(ss,cfg,p),q=tvQuote_(cfg,pkg,props);
      tvGuard_(s,Date.now(),q.cost,pkg.hash,q.balance);
      tvAssert_(q.prices.every((v,i)=>v===s.prices[i]),'Изменилась цена группы');
      sh.getRange('M2').setValue(tvScope_(pkg));
      s.expected=pkg.expected;s.started=tvTime_(new Date());s.day=tvRunDay_(s);
      save();
      tvSendNext_(s,ss,sh,cfg,pkg,save);
    } catch(e) {
      s.stopped=true;save();
      if(s.sent.length) tvTrigger_('tvCollectMonthly',Date.now()+300000);
      throw e;
    }
  });
}
function tvSendNext_(s,ss,sh,cfg,pkg,save) {
  const i=s.sent.length,pack=pkg.packs[i];
  const remain=s.prices.slice(i).reduce((a,b)=>a+b,0);
  tvAssert_(pack && s.hash===pkg.hash && remain>0 && s.cost<=TV_LIMIT_KOP && s.prices.reduce((a,b)=>a+b,0)===s.cost,'Не совпадает состав проверки');
  tvAssert_(tvBalance_(cfg)>=remain && tvPrice_(cfg,pack.body)===s.prices[i],'Изменились цена или доступный баланс');
  const day=tvRunDay_(s);
  tvAssert_(Date.now()>=tvRunAt_(day,'00:00') && Date.now()<tvRunAt_(day,'05:00'),'Окно запуска закрыто');
  s.sent.push({hash:pack.hash,cost:s.prices[i],at:tvTime_(new Date()),ok:false});
  save();
  sh.getRange('B2').setValue('Проверить отправку пакета '+(i+1)+'. Повтор запрещён');
  SpreadsheetApp.flush();
  const result=tvApi_(cfg,'edit/positions_2/checker/go',pack.body).result;
  tvAssert_(result.projectsIds && result.projectsIds.length===1 && +result.projectsIds[0]===cfg.id,'Нет подтверждения запуска. Проверить списания');
  s.sent[i].ok=true;save();
  sh.getRange('B2').setValue('Запущено пакетов '+s.sent.length+' из '+s.prices.length);
  tvTrigger_('tvCollectMonthly',Date.now()+180000);
}
function tvRecords_(words,pack,cfg,date) {
  const out=[];
  for(const word of words) {
    const key=tvKey_(word.name);
    if(!pack.keys.has(key) || !pack.body.groups_ids.includes(+word.group_id)) continue;
    for(const r of pack.regions) {
      const v=(word.positionsData||{})[[date,cfg.id,r.index].join(':')];
      if(!v || v.position==null) continue;
      const miss=/^(?:--|\u2011\u2011)$/.test(v.position),pos=Number(v.position);
      let url=String(v.relevant_url||'').trim();
      if(miss) url='';
      else {
        if(!Number.isInteger(pos)||pos<1||pos>r.depth||!url) continue;
        if(/^\/[^/]/.test(url)) url='https://naklikay.ru'+url;
        if(/^naklikay\.ru\//i.test(url)) url='https://'+url;
        if(!seoTrackedPath_(url)) continue;
      }
      for(const target of pack.keys.get(key)) out.push([date,key,target,url,r.geo,r.device,miss?'':pos,r.depth,cfg.id,r.mode,r.index]);
    }
  }
  return out;
}
function tvRecordKey_(r) {
  return JSON.stringify([normalizeDateText_(r[0]),tvKey_(r[1]),r[2],String(r[4]),r[5],String(r[7]),String(r[8]),r[9],String(r[10])]);
}
function tvMerge_(existing,rows) {
  const seen=new Map(existing.map(r=>[tvRecordKey_(r),r])),fresh=[];
  for(const r of rows) {
    const k=tvRecordKey_(r),old=seen.get(k);
    if(old) {
      tvAssert_(old[3]===r[3] && String(old[6])===String(r[6]),'Расхождение повторной выгрузки');
    } else {seen.set(k,r);fresh.push(r);}
  }
  return fresh;
}
function tvCollectMonthly() {
  tvLock_(function(ss,sh,props){
    const m=String(sh.getRange('A2').getDisplayValue()),key='TV_'+m,s=JSON.parse(props.getProperty(key)||'null');
    if(!s||s.complete||!s.sent.length) return;
    const save=()=>props.setProperty(key,JSON.stringify(s));
    const day=tvRunDay_(s);
    const retry=()=>{if(Date.now()<tvRunAt_(reviewDay_(day,3),'23:00')) tvTrigger_('tvCollectMonthly',Date.now()+((Date.now()<tvRunAt_(day,'05:00'))?300000:3600000));};
    try {
      const cfg=tvConfig_(),p=tvProject_(cfg);
      if(String(p.status_positions)!=='0') {sh.getRange('B2').setValue('Проверка продолжается');retry();return;}
      tvAssert_(String(p.positions_time||'').slice(0,10)===s.day,'Не подтверждена дата замера');
      const pkg=tvPackage_(ss,cfg,p);
      tvAssert_(pkg.hash===s.hash,'Состав замера изменился');
      sh.getRange('M2').setValue(tvScope_(pkg));
      const rows=[];
      let expected=0;
      for(const pack of pkg.packs.slice(0,s.sent.length)) {
        const words=tvList_(cfg,'get/positions_2/history',{project_id:cfg.id,regions_indexes:pack.body.regions_indexes,
          filters:[{name:'group_id',operator:'IN',values:pack.body.groups_ids}],dates:[s.day],type_range:100,
          fields:['id','name','group_id'],positions_fields:['position','relevant_url']});
        rows.push(...tvRecords_(words,pack,cfg,s.day));
        pack.keys.forEach(urls=>{expected+=urls.length*2;});
      }
      const count=new Set(rows.map(tvRecordKey_)).size;
      ensureSeoDecisionSheets_(ss);
      const sheet=ss.getSheetByName('SEO-замеры'),fresh=tvMerge_(seoDecisionData_(ss,'RANK_CHECKS'),rows);
      if(fresh.length) {
        const n=sheet.getLastRow()+1;
        ensureRows_(sheet,n+fresh.length-1);
        sheet.getRange(n,1,fresh.length,3).setNumberFormat('@');
        sheet.getRange(n,1,fresh.length,11).setValues(fresh);
        SpreadsheetApp.flush();
      }
      sh.getRange('K2').setValue(count);
      if(count!==expected) { sh.getRange('B2').setValue('Неполный замер. Получено '+count+' из '+s.expected);retry();return; }
      if(s.sent.length<pkg.packs.length) {
        tvAssert_(!s.stopped && s.sent.every(entry=>entry.ok),'Не подтверждён запуск. Проверить списания');
        try {tvSendNext_(s,ss,sh,cfg,pkg,save);} catch(e) {s.stopped=true;save();retry();throw e;}
        return;
      }
      tvAssert_(count===s.expected,'Неполное покрытие');
      s.complete=true;save();
      sh.getRange('B2').setValue('Получены все замеры');
      sh.getRange('L2').setValue(s.day);
      scheduleSeoDecisionReport_(2);
    } catch(e) {if(!s.stopped) retry();throw e;}
  });
}
