const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const js=['Код','topvisor','metrica','bing'].map(name=>fs.readFileSync('.apps-script/yandex-webmaster/'+name+'.js','utf8')).join('\n');
function setupTest(){
  const project={status_positions:0,searchers:[{key:0,regions:[{key:225,device:0,index:0,depth:1,lang:'ru'}]}]};
  const input={keywords:[{name:'статья'}],sets:{39:new Map([['ростов',[]]]),225:new Map([['статья',[]],['кейс',[]]])}};
  const calls=[],tab={getRange:()=>({setValue(){}})};
  tvProject_=()=>project;
  tvInputs_=()=>input;
  tvApi_=(cfg,method,b)=>{
    calls.push(method);
    if(method==='add/positions_2/searchers_regions'){
      const r=project.searchers[0].regions;
      r.push({key:b.region_key,device:b.region_device,index:r.length,depth:1,lang:'ru'});
      return {result:true};
    }
    assert.equal(method,'add/keywords_2/keywords/import');
    assert.equal(b.move_duplicate,0);
    const words=b.keywords.split('\n').slice(1);
    assert.equal(words.length,1);
    assert.ok(!words.includes('статья'));
    input.keywords.push({name:words[0]});
    return {result:{countAdded:1}};
  };
  for(let i=0;i<2;i++)tvProvision_({},tab,{id:5},project);
  assert.equal(calls.length,5);
  assert.equal(tvRegions_(project,225)[1].depth,50);
  project.searchers[0].regions.push({key:225,device:0,index:712278,depth:3,lang:'ru'});
  assert.deepEqual(tvRegions_(project,225).map(r=>r.depth),[100,50]);
  assert.throws(()=>tvProvision_({},tab,{id:5},{status_positions:1}));
  console.log('OK: setup, repeat without duplicates, no paid requests');
}
vm.runInNewContext(js+'\n'+setupTest.toString()+'\nsetupTest()', {assert,console});
function run(){
  const m='2026-12',at=tvAt_(m,25,'00:00'),ack='a|2026-12-24T23:01:00+03:00';
  const state={m,stamp:'2026-12-24 22:45:00',nonce:'a',sent:[],hash:'H',cost:40000};
  const guard=(over={},receipt=ack,time=at+60000,cost=40000,hash='H',money=40000)=>tvGuard_(Object.assign({},state,over),receipt,time,cost,hash,money);
  assert.equal(guard(),0);assert.equal(guard({},ack,at),60000);
  for(const args of [[{},''],[{sent:[{}]}],[{stopped:true}],[{},ack,at+18000000],[{},ack,at,41000],[{},ack,at,39000],[{},ack,at,40000,'Z'],[{},ack,at,40000,'H',39999],[{cost:40001},ack,at,40001]]) assert.throws(()=>guard(...args));
  const cfg={id:123,user:123,minimum:0},pack={body:{groups_ids:[52]},keys:new Map([['статья',['https://naklikay.ru/blog/test/']]])};
  const p={searchers:[{key:0,regions:[0,2].map((device,i)=>({key:225,lang:'ru',device,depth:1,index:i}))}]};
  pack.regions=tvRegions_(p,225);
  assert.throws(()=>tvRegions_(p,39));
  assert.deepEqual([...tvMatch_(pack.keys,[{name:'статья',group_id:52}])],[52]);
  assert.throws(()=>tvMatch_(pack.keys,[{name:'статья',group_id:52},{name:'другая',group_id:52}]));
  const w={group_id:52,name:'статья',positionsData:{'2026-12-25:123:0':{position:'--'},'2026-12-25:123:1':{position:3,relevant_url:'/blog/test/'}}};
  const r=tvRecords_([w],pack,cfg,'2026-12-25');
  assert.equal(r.length,2);assert.equal(r[0][6],'');assert.equal(r[1][6],3);
  assert.equal(tvMerge_(r,r).length,0);assert.equal(tvMerge_([],r.concat(r)).length,2);
  assert.equal(tvRecords_([w],pack,cfg,'2026-12-24').length,0);
  const old=r[1].slice();old[0]='2026-11-25';old[6]=6;
  const dif=old.slice();dif[7]=200;
  const track=readSeoRankChecks_([r[1],old,dif]);assert.equal(track.size,2);
  const t=Array.from(track.values())[0];assert.match(monthlyTrend_(t,t.samples.get('2026-12-25')),/Изменение 3/);
  const day='2026-12-13',today='2026-12-18';
  moscowDate_=()=>today;
  const url='https://naklikay.ru/blog/test/';
  assert.equal(reviewLinks_('<a href="../../cases/abc/#x"><a href="https://naklikay.ru/blog/b/?a"><a href="https://example.net/blog/c/">',url),'/cases/abc | /blog/b');
  assert.equal(articleHtmlDates_('<link rel="canonical" href="'+url+'"><script>{"datePublished":"2026-09-01","dateModified":"2026-10-01"}</script>',url,today)[0],'2026-09-01');
  const registry=[],queryWindows={},byPath=new Map(),external=new Map(),daily=[],samples=[];
  for(let i=0;i<20;i++) {
    const path=(i<10?'/blog/':'/cases/')+'test-'+i,url='https://naklikay.ru'+path+'/',phrase='продвижение бизнеса '+i;
    const reg={url,phrase,enabled:true,type:inferPageType_(path),page:phrase,group:2,row:i+2};
    registry.push(reg);
    byPath.set(path,{reg,path,first:'2026-08-01',meta:['2026-08-01','','','','','HTML проверен'],saved:[],last:'',prior:'',tokens:[],sections:[]});
    queryWindows[path]={[phrase]:{query:phrase,position:8,impressions:220+i,clicks:10}};
    external.set(phrase,{verified:true,url,gap:'Добавить расчёт по теме',verdict:'да',count:22,competitors:'ТОП-10'});
    for(let n=0;n<56;n++)daily.push([reviewDay_(day,-n),'','','',url,100,2]);
    for(const device of ['DESKTOP','MOBILE'])samples.push(['2026-12-10',phrase,url,url,225,device,8,100]);
  }
  const opts={registry,periods:{current:{start:'2026-11-16',end:day}},queryWindows,pageModels:[],windows:{},journal:[],queryCoverageDays:28,metrikaIndex:{byPath:{}},
    review:{byPath,month:'2026-12-01',docs:[...byPath.values()],sitemap:new Set(registry.map(r=>r.url)),external,today,calendar:Array.from({length:56},(_,i)=>reviewDay_(day,-i)),extra:[],sh:{getRange:()=>({setValues(){}})}}};
  const output={};
  reviewSheet_=(ss,name,headers,rows)=>{rows.forEach(row=>assert.equal(row.length,headers.length,name));output[name]=rows;};
  const ranks=readSeoRankChecks_(samples);
  const calc=()=>buildSeoPriorities_(opts,ranks,new Map(),new Map());
  const priorities=calc();
  assert.equal(priorities.filter(row=>row[0]).length,20);
  opts.metrikaIndex.byPath['/blog/test-0']={actions:77};
  assert.equal(priorities.find(x=>x[3]===url.replace('test/','test-0/'))[16],calc().find(x=>x[3]===url.replace('test/','test-0/'))[16]);
  reviewPlan_({},opts,priorities,ranks,new Map(),daily);
  const jobs=output['Задания SEO'];
  assert.equal(jobs.length,20);assert.equal(jobs.filter(r=>r[2]==='Кейс').length,10);
  assert(jobs.every(r=>r[3]==='Править'));
  external.clear();reviewPlan_({},opts,calc(),ranks,new Map(),daily.slice(56));
  assert.equal(output['Задания SEO'].length,19);
  assert.equal(output['План статей'].length,20);
  tvPrice_=()=>15002;tvBalance_=()=>10000;assert.equal(tvQuote_(cfg,{packs:[pack,pack]}).need,201);
  tvBalance_=()=>45000;assert.equal(tvQuote_(cfg,{packs:[pack,pack]}).need,0);
  const saved=[];let calls=0;
  tvApi_=()=>{calls++;throw Error('timeout');};
  const params={sent:[],hash:'H',prices:[15002],cost:15002,m};
  Date.now=()=>at+61000;
  assert.throws(()=>tvSendNext_(params,{}, {getRange:()=>({setValue(){}})},cfg,{packs:[pack],hash:'H'},()=>saved.push(JSON.stringify(params))),/timeout/);
  assert.equal(calls,1);assert.equal(JSON.parse(saved[0]).sent.length,1);
  assert.throws(()=>tvGuard_(params,ack,Date.now(),15002,'H',45000));
  console.log('OK: 10 articles + 10 cases, PRO gap, controls, regions, history, timing, budget, interrupted request');
}
vm.runInNewContext(js+'\n'+run.toString()+'\nrun()', {assert,console,SpreadsheetApp:{flush(){}},Utilities:{formatDate:d=>d.toISOString().slice(0,10)}});
function monthlyCycle(nightOnly){
  let time=tvAt_('2026-12',24,'22:45'),sends=0,partial=false;
  Date.now=()=>time;
  const line=Array(13).fill(''),state={},events=[],archive=[];
  const props={getProperty:k=>state[k],setProperty:(k,v)=>{state[k]=v;}};
  const sh={getRange(cell){
    const index=cell.charCodeAt(0)-65;
    return {getDisplayValue:()=>line[index],getValues:()=>[line.slice(index)],setValue:v=>{line[index]=v;},setValues:rows=>line.splice(index,rows[0].length,...rows[0])};
  }};
  tvSchedule_=()=>{};tvTrigger_=(name,ms)=>events.push([name,ms]);
  tvTime_=()=>new Date(time+10800000).toISOString().slice(0,19).replace('T',' ');
  moscowDate_=()=>tvTime_().slice(0,10);
  tvLock_=fn=>fn(ss,sh,props);
  tvConfig_=()=>({id:9,user:4,minimum:0,unit:'RUB'});
  const ss={getSheetByName:()=>({getLastRow:()=>archive.length+1,getRange:()=>({setNumberFormat(){},setValues:a=>archive.push(...a)})})};
  ensureSeoDecisionSheets_=()=>{};ensureRows_=()=>{};seoDecisionData_=()=>archive;
  scheduleSeoDecisionReport_=()=>events.push(['report']);
  const urls=['https://naklikay.ru/blog/rostov/','https://naklikay.ru/cases/test/'];
  const words=['директолог ростов-на-дону','реклама кейс'];
  const list=words.map((name,i)=>({id:i+1,name,group_id:i+1}));
  const project={id:9,url:'naklikay.ru',user_id:4,on:0,status_positions:'0',positions_time:'2026-11-25 01:00:00',
    searchers:[{key:0,regions:[39,225].flatMap((key,i)=>[0,2].map((device,k)=>({key,index:i*2+k,depth:1,lang:'ru',device,alt:''})))}]};
  tvRows_=()=>urls.map((url,i)=>[url,i?'Кейс':'Статья',i?225:39,words[i],words[i]+' пример',words[i]+' стоимость','','']);
  readSitemapUrls_=()=>urls; tvHash_=v=>JSON.stringify(v);
  for(const item of list.slice())for(const suffix of [' пример',' стоимость'])list.push({...item,id:list.length+1,name:item.name+suffix});
  tvApi_=(cfg,method,b)=>{
    if(method==='get/projects_2/projects')return {result:[project]};
    if(method==='get/bank_2/info')return {result:{balance_all:540}};
    if(method==='get/keywords_2/keywords')return {result:list};
    if(method==='get/positions_2/checker/price')return {result:{pricesByUsers:{4:{projectsIds:[9],price:nightOnly && time<tvAt_('2026-12',25,'00:00')?0:0.54}}}};
    if(method==='edit/positions_2/checker/go'){
      assert.equal(b.do_snapshots,0); assert.equal(b.groups_ids.length,1);
      assert.equal(b.groups_ids[0],sends+1);assert.equal(JSON.parse(state['TV_2026-12']).sent.length,sends+1);
      sends++;project.positions_time='2026-12-25 00:04:00';return {result:{projectsIds:[9]}};
    }
    if(method==='get/positions_2/history'){
      const id=b.filters[0].values[0];
      const keywords=list.filter(w=>w.group_id===id).map(w=>({...w,positionsData:{}}));
      for(const w of keywords)for(const idx of b.regions_indexes){
        if(!partial||idx%2===0)w.positionsData['2026-12-25:9:'+idx]={position:7,relevant_url:urls[id-1]};
      }
      return {result:{keywords}};
    }
    throw Error('Unexpected API method');
  };
  if(nightOnly){
    const pkg=tvPackage_(ss,tvConfig_(),project);
    const preview=()=>tvQuote_(tvConfig_(),pkg,props,true);
    assert.throws(preview,/Нулевая цена/);
    const prior=(hash,days,prices)=>props.setProperty('TV_VERIFIED_PRICE',JSON.stringify({hash,at:time-days*86400000,prices}));
    prior('changed',1,[54,54]);assert.throws(preview);
    prior(pkg.hash,36,[54,54]);assert.throws(preview);
    prior(pkg.hash,1,[0,54]);assert.throws(preview);
    prior(pkg.hash,31,[54,54]);assert.throws(()=>tvQuote_(tvConfig_(),pkg,props,false));
    assert.throws(()=>tvPrice_(tvConfig_(),pkg.packs[0].body));
  }
  tvPrepareMonthly();assert.equal(sends,0);assert.equal(line[2],1.08);assert.equal(line[6],12);
  assert.equal(line[12].includes('Ориентир'),nightOnly);
  time=tvAt_('2026-12',25,'00:00');
  tvStartMonthly();assert.equal(sends,0);
  line[9]=line[8]+'|2026-12-24T23:01:00+03:00';
  tvStartMonthly();assert.equal(sends,0);time+=62000;tvStartMonthly();tvStartMonthly();assert.equal(sends,1);
  partial=true;tvCollectMonthly();assert.equal(archive.length,3);assert.equal(sends,1);
  partial=false;tvCollectMonthly();assert.equal(sends,2);assert.equal(archive.length,6);
  tvCollectMonthly();tvCollectMonthly();tvStartMonthly();
  assert.equal(archive.length,12);assert.equal(sends,2);assert.equal(line[11],'2026-12-25');
  assert.equal(events.at(-1)[0],'report');
  console.log('OK: simulated full monthly cycle, delay, partial delivery, two regions and repeat collection');
}
for(const nightOnly of [false,true]) vm.runInNewContext(js+'\n'+monthlyCycle.toString()+'\nmonthlyCycle(nightOnly)', {nightOnly,assert,console,SpreadsheetApp:{flush(){}},Utilities:{getUuid:()=>'test'},UrlFetchApp:{fetch:()=>({getResponseCode:()=>200,getContentText:()=>''})}});
