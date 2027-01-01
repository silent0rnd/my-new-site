'use strict';
const $ = q => document.querySelector(q);
const demo = Boolean($('#demo'));
const topics = baza.niches.map(name=>[name]);
const platforms = [...new Set(baza.rows.map(r=>r.platform))];
function territory(geo) {
  if(geo==='Москва'||geo==='Вся Россия')return geo;
  if(['Санкт-Петербург','Краснодар','Красноярск','Ростов-на-Дону','Екатеринбург','Казань','Челябинск','Уфа','Самара','Пермь','Волгоград','Омск'].includes(geo))return 'Миллионники';
  if(['Ижевск','Тверь','Пенза','Саратов','Чебоксары','Тюмень и Курган','Ноябрьск','Астрахань','Дмитров, Московская область','Жуковка, Московская область','Владимир','Сыктывкар'].includes(geo))return 'Остальные города';
  return 'Регионы и смешанная география';
}
const locations = [...new Set(baza.rows.map(r=>r.geo))].map(geo=>[territory(geo),geo]);
const place = r => locations[r.geo][1];
const rub = n => n == null ? 'Нет данных' : Math.round(n).toLocaleString('ru-RU').replace(/^(\d)\s(\d{3})$/, '$1$2') + ' ₽';
const pct = n => Number(n.toFixed(1)).toLocaleString('ru-RU') + '%';
const money = n => rub(n).replaceAll(' ','&nbsp;');
const cardMoney = n => Number.isInteger(n) ? money(n) : n.toLocaleString('ru-RU',{useGrouping:n>=10000,minimumFractionDigits:2,maximumFractionDigits:2})+' ₽';
const date = value => value.split('-').reverse().join('.');
const months = ['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'];
const from=baza.start, to=baza.end;
const period=Array.from({length:18},(_,j)=>{
  const d=new Date(Date.UTC(+to.slice(0,4),+to.slice(5,7)-18+j,1));
  const month=d.toISOString().slice(0,7);
  return {label:months[d.getUTCMonth()]+' '+d.getUTCFullYear(),start:month+'-01'};
});
function comparableObservation(o) {
  const gross=o.gross??(o.tax==='unknown'||o.tax==='included'?o.spend:null);
  let monthly=o.monthly;
  if(monthly==null&&gross!=null&&!o.approximate&&o.start.endsWith('-01')){
    const end=new Date(o.end+'T00:00:00Z');
    const last=new Date(Date.UTC(end.getUTCFullYear(),end.getUTCMonth()+1,0));
    if(end.getUTCDate()===last.getUTCDate()){
      const start=new Date(o.start+'T00:00:00Z');
      monthly=gross/((end.getUTCFullYear()-start.getUTCFullYear())*12+end.getUTCMonth()-start.getUTCMonth()+1);
    }
  }
  return {...o,gross,monthly};
}
const rows=baza.rows.flatMap((r,campaign)=>r.observations.map(o=>{
  const m=o.metrics;
  const subs=m.subscriptions!=null||m.botStarts!=null||m.publishedSubscriptionCost!=null;
  const leads=!subs||m.leads!=null||m.publishedCpl!=null||m.messages!=null;
  return {...comparableObservation(o), campaign, group:r.group, topic:baza.niches.indexOf(r.niche), p:platforms.indexOf(r.platform),
    geo:locations.findIndex(g=>g[1]===r.geo), segment:r.segment, tag:r.title, tags:r.tags||[],
    publishedAt:r.publishedAt, own:r.own, original:r.original, originalUnavailable:r.originalUnavailable, context:r.notes, mode:subs&&!leads?1:0, subs, leads,
    j:!o.approximate&&o.start.slice(0,7)===o.end.slice(0,7)?period.findIndex(p=>o.start.startsWith(p.start.slice(0,7))):-1};
})).sort((a,b)=>(b.publishedAt||'').localeCompare(a.publishedAt||'')||b.end.localeCompare(a.end));
const topicLabel = n => topics[n][0];
const meta = [baza.companies,topics.length,baza.platforms,date(baza.updated)];
const units = ['Компании','Ниши','Площадки','Дата обновления'];
const caseCount = n => n+' '+(n%100>=11&&n%100<=14?'кейсов':n%10===1?'кейс':n%10>=2&&n%10<=4?'кейса':'кейсов');
const initial = () => ({topic:demo?0:null, q:'', mode:-1, platform:'', area:'', city:'', budget:'', segment:'', start:from, end:to});
let f=initial(), sorting='count-desc', limit=4, compared=[];
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const normalize = s => s.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]+/g,' ').trim();
const matches = (s,q) => normalize(q).split(' ').every(w=>normalize(s).includes(w));
const budgets = ['До 100 000 ₽','100 000 - менее 500 000 ₽','От 500 000 ₽'];
const modes = ['Заявки','Подписчики'];
function slice(state) {
  return rows.filter(r => (state.topic==null||r.topic===state.topic) &&
    (state.mode<0||(state.mode===1?r.subs:r.leads)) && (!state.platform||state.platform===platforms[r.p]) &&
    (!state.area||locations[r.geo][0]===state.area) &&
    (!state.city||matches(place(r),state.city)) && (!state.segment||state.segment===r.segment) &&
    (!state.budget||(r.monthly!=null&&state.budget===budgets[r.monthly<100000?0:r.monthly<500000?1:2])) &&
    r.start>=state.start && r.end<=state.end &&
    matches([topicLabel(r.topic),r.tag,...r.tags,r.notes].join(' '),state.q))
    .map(r=>state.mode<0?r:{...r,mode:state.mode,leads:state.mode===0,subs:state.mode===1});
}
function groupRows(data,key='group'){
  const groups=new Map();
  for(const r of data){
    if(!groups.has(r[key]))groups.set(r[key],[]);
    groups.get(r[key]).push(r);
  }
  return [...groups.values()];
}
const priceKey={leads:'publishedCpl',qualified:'publishedCpql',subscriptions:'publishedSubscriptionCost',botStarts:'publishedBotStartCost',goalConversions:'publishedGoalCost',calls:'publishedCallCost'};
function price(part,field,grossOnly=true){
  let spend=0, count=0, parts=0, published=[];
  for(const r of part){
    if(grossOnly&&r.tax==='excluded'&&r.gross==null)continue;
    const cost=r.gross??r.spend, n=r.metrics[field], direct=r.metrics[priceKey[field]];
    if(cost!=null&&n!=null){spend+=cost;count+=n;parts++}
    else if(direct!=null)published.push(direct);
  }
  if(published.length)return !parts&&published.length===1?published[0]:null;
  return count?spend/count:null;
}
function stats(data,field='leads') {
  const v=groupRows(data,'campaign').map(part=>price(part,field)).filter(x=>x!=null).sort((a,b)=>a-b);
  const n=v.length;
  return {n,lo:v[0],hi:v[n-1],values:v,median:n>=3?(v[Math.floor(n/2)]+v[Math.ceil(n/2)-1])/2:null};
}
const summary = data => ({count:groupRows(data).length, subs:stats(data.filter(r=>r.subs),'subscriptions'),
  n:stats(data.filter(r=>r.leads)), qualified:stats(data,'qualified'), paid:stats(data,'sales')});
const range = s => s.n>=3?money(s.lo)+' - '+money(s.hi):'';
const priceCount = n => n+' '+(n%100>=11&&n%100<=14?'цен':n%10===1?'цена':n%10>=2&&n%10<=4?'цены':'цен');
function value(s) {
  if(!s.n) return '';
  return `${s.n<3?s.values.map(money).join(' / '):money(s.median)}<small>${s.n<3?priceCount(s.n)+' · отдельные результаты':'Медиана · '+priceCount(s.n)+(s.n<6?' · малая выборка':'')}</small>${s.n>=3?'<small>'+range(s)+'</small>':''}`;
}
const button = (action,text,attr='',cls='plain') => `<button type="button" class="${cls}" data-act="${action}" ${attr}>${text}</button>`;
const option = (title,items,current) => `<option value="">${title}</option>`+items.map(x=>`<option ${x===current?'selected':''}>${x}</option>`).join('');
const searchIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>';
function controls() {
  const field=(key,label,all,items)=>`<label class="field-${key}">${label}<select name="${key}" id="${key}" class="utm-input">${option(all,items,f[key])}</select></label>`;
  const dates=['start','end'].map((key,i)=>`<label class="date-field">${i?'Период до':'Период с'}<input name="${key}" type="date" class="utm-input" value="${f[key]}" min="${from}" max="${to}"></label>`).join('');
  $('#explore').innerHTML=`<form id="filters" aria-label="Поиск и фильтры">
    ${demo?'<div id="topics"></div>':`<label class="find">${searchIcon}<input id="query" name="q" type="search" aria-label="Поиск по нишам и тегам" placeholder="Введите нишу или тег" value="${esc(f.q)}" autocomplete="off"></label><p class="search-examples">Например, БФЛ, металлопрокат, курсы, консалтинг.</p>`}
    <div class="filter-grid">
      ${demo?'':`<label class="field-topic">Ниша<select id="topic" name="topic" class="utm-input"><option value="">Все ниши</option>${topics.map(([name],i)=>`<option value="${i}" ${f.topic===i?'selected':''}>${name}</option>`).join('')}</select></label>`}
      ${field('platform','Рекламная площадка','Все площадки',platforms)}
      <label class="field-mode">Результат<select id="mode" name="mode" class="utm-input">${['Все результаты',...modes].map((name,i)=>`<option value="${i-1}" ${i-1===f.mode?'selected':''}>${name}</option>`).join('')}</select></label>
      ${field('budget','Бюджет в месяц','Любой бюджет',budgets)}
      ${field('area','География','Все территории',[...new Set(locations.map(x=>x[0]))])}
      <label class="field-city">Город или регион<input name="city" type="search" class="utm-input" value="${esc(f.city)}" placeholder="Например, Казань"></label>
      ${field('segment','Сегмент','Все сегменты',['B2B','B2C'])}
      ${dates}
    </div>
    <div class="filter-bottom">
      <span id="matches" role="status"></span>${button('reset','Сбросить фильтры','','textlink')}
      ${demo?'':button('compare','Сравнение ('+compared.length+')','','utm-button')}
    </div>
  </form><div id="result"></div>`;
  const form=$('#filters');
  form.onsubmit=e=>e.preventDefault();
  form.oninput=event=>{
    const {name,value}=event.target;
    if(!name)return;
    if(name==='topic') {
      f.topic=value===''?null:Number(value);
    } else if(name==='mode') f.mode=Number(value);
    else f[name]=value;
    refresh();
  };
}
const measures = [
  ['n','Цена заявки','leads'],['qualified','Квалифицированная заявка','qualified'],
  ['paid','Цена продажи','sales'],['subs','Цена подписчика','subscriptions']
];
function overview(subset) {
  const list=topics.map(([topic],i)=>({i,topic,...summary(subset.filter(r=>r.topic===i))})).filter(x=>x.count);
  const fields=measures.filter(([key])=>f.mode===1?key==='subs':f.mode===0?key!=='subs':true);
  const choices=[];
  if(new Set(list.map(x=>x.count)).size>1)choices.push(['count-desc','Сначала больше кейсов'],['count-asc','Сначала меньше кейсов']);
  for(const [key,title] of fields){
    if(new Set(list.map(x=>x[key].median).filter(x=>x!=null).map(rub)).size<2)continue;
    choices.push([key+'-asc',title+' · сначала ниже'],[key+'-desc',title+' · сначала выше']);
  }
  if(!choices.some(([key])=>key===sorting))sorting=choices[0]?.[0]||'count-desc';
  const [sortKey,direction]=sorting.split('-');
  const key=x=>sortKey==='count'?x.count:x[sortKey].median;
  list.sort((a,b)=>{
    const x=key(a),y=key(b);
    if(x==null||y==null)return (x==null)-(y==null);
    return direction==='asc'?x-y:y-x;
  });
  const sort=choices.length?`<label class="order">Порядок карточек<select id="sortBy" class="utm-input">${choices.map(([k,t])=>`<option value="${k}" ${k===sorting?'selected':''}>${t}</option>`).join('')}</select></label>`:'';
  return `<div class="section-title"><h2>${f.q?'Результаты поиска':'Сводка по нишам'}</h2>${sort}</div>
    <p class="note">Откройте нишу, чтобы увидеть статистику и кейсы. Цены с НДС, медиана от трёх сопоставимых цен.</p>
    <div class="niche-grid">${list.map(x=>`<article class="niche-card paper">
      <h3>${button('topic',esc(x.topic),`data-i="${x.i}"`,'niche-link')}</h3>
      <p class="note">${caseCount(x.count)}</p>
      ${fields.filter(([k])=>x[k].n).map(([k,t])=>`<div class="niche-price"><span>${t}</span><div>${value(x[k])}</div></div>`).join('')}
      ${button('topic','Открыть нишу',`data-i="${x.i}"`,'textlink niche-open')}
    </article>`).join('')}</div>`;
}
function series(data,field='leads') {
  return period.map((m,i)=>stats(data.filter(r=>r.j===i),field));
}
function monthlyTable(points,caseLevel) {
  const items=points.map((point,i)=>({...point,label:period[i].label})).filter(point=>point.price!=null);
  return `<table class="monthly-table"><thead><tr><th scope="col">Месяц</th><th scope="col">Цена</th>${caseLevel?'':'<th scope="col">Цен в расчёте</th>'}</tr></thead>
    <tbody>${items.map(point=>`<tr><th scope="row">${point.label}</th><td>${money(point.price)}</td>${caseLevel?'':`<td>${point.n}</td>`}</tr>`).join('')}</tbody></table>`;
}
function trend(points) {
  const start=points.findIndex(p=>p.price!=null), end=points.findLastIndex(p=>p.price!=null);
  const visible=points.slice(start,end+1);
  const max=Math.max(1,...visible.map(p=>p.price??0));
  const w=720,h=246,left=88,right=40,top=18,bottom=206;
  const x=i=>left+i*(w-left-right)/(visible.length-1);
  const y=p=>bottom-(bottom-top)*p/max;
  const step=Math.ceil(visible.length/8);
  let lines='',dots='',axis='';
  visible.forEach((point,i)=>{
    const label=period[start+i].label;
    if(i===0||i===visible.length-1||(i%step===0&&i!==visible.length-2))axis+=`<text x="${x(i)}" y="229" text-anchor="middle" fill="#62625c" font-size="13">${label}</text>`;
    if(point.price==null)return;
    const cy=y(point.price);
    if(i&&visible[i-1].price!=null)lines+=`<line x1="${x(i-1)}" y1="${y(visible[i-1].price)}" x2="${x(i)}" y2="${cy}" stroke="#e95912" stroke-width="3"/>`;
    dots+=`<circle cx="${x(i)}" cy="${cy}" r="5" stroke="#e95912" fill="white" stroke-width="2"><title>${label} · ${rub(point.price)}</title></circle>`;
  });
  return `<svg class="trend" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(visible.map((p,i)=>p.price==null?'':period[start+i].label+' '+rub(p.price)).filter(Boolean).join(', '))}">
    ${[0,.25,.5,.75,1].map(fraction=>`<path d="M${left} ${y(max*fraction)}H${w-right}" stroke="#dddcd5" stroke-dasharray="4 5"/><text x="${left-9}" y="${y(max*fraction)+4}" text-anchor="end" fill="#62625c" font-size="13">${rub(max*fraction)}</text>`).join('')}
    ${lines+axis+dots}</svg>`;
}
function dynamics(data,caseLevel=false) {
  const fields=[...measures,['bot','Цена запуска бота','botStarts']];
  if(caseLevel)for(const [field,label] of Object.entries(costNames)){
    if(!fields.some(([, ,key])=>key===field))fields.push([field,'Стоимость · '+label,field]);
  }
  return fields.map(([,label,field])=>{
    const points=caseLevel?period.map((m,i)=>({price:price(data.filter(r=>r.j===i),field)})):
      series(data,field).map(s=>({price:s.median,n:s.n}));
    const count=points.filter(p=>p.price!=null).length;
    if(count<2)return '';
    const table=monthlyTable(points,caseLevel), graph=count>=4&&!demo;
    return `<div class="paper monthly-block"><h3>${caseLevel?'Динамика по месяцам':'Медиана по месяцам'}</h3>
      <p class="note">${label} · с НДС</p>
      ${graph?trend(points)+'<details class="month-values"><summary>Цены по месяцам</summary>'+table+'</details>':table}</div>`;
  }).join('');
}
function breakdown(data,geo=false) {
  const groups=geo?[...new Set(locations.map(g=>g[0]))].map(name=>[name,data.filter(r=>locations[r.geo][0]===name)]):
    platforms.map((name,i)=>[name,data.filter(r=>r.p===i)]);
  const entries=groups.map(([name,part])=>({name,part,...summary(part)})).filter(item=>item.count);
  const fields=[...measures,['bot','Цена запуска бота','botStarts']];
  for(const item of entries)item.bot=stats(item.part,'botStarts');
  const comparable=entries.filter(item=>fields.some(([k])=>item[k].n));
  if(!comparable.length||(!geo&&(entries.length<2||!fields.some(([k])=>comparable.filter(item=>item[k].n).length>=2))))return '';
  return `<div class="paper breakdown"><h3>${geo?'География':'Сравнение площадок'}</h3><p class="note">Цены с НДС</p>
    ${comparable.map(item=>`<section class="breakdown-row"><h4>${esc(item.name)} <small>${caseCount(item.count)}</small></h4>
      <div>${fields.filter(([k])=>item[k].n).map(([k,label])=>`<div class="pair"><span>${label}</span><span>${value(item[k])}</span></div>`).join('')}</div></section>`).join('')}</div>`;
}
function demoGraphs(data) {
  const field=data[0].mode?'subscriptions':'leads', label=field==='leads'?'Цена заявки':'Цена подписчика';
  const monthly=series(data,field).map((s,i)=>[period[i].label,s]).filter(([,s])=>s.median!=null);
  const geo=[...new Set(locations.map(g=>g[0]))].map(g=>[g,stats(data.filter(r=>locations[r.geo][0]===g),field)]).filter(([,s])=>s.n);
  if(!monthly.length&&!geo.length)return '';
  return `<section class="graphs demo-breakdown">${monthly.length?`<div class="paper"><h3>Медиана по месяцам</h3>
    <p class="note">${label} с НДС · месяцы с тремя и более сопоставимыми ценами</p>
    ${monthly.map(([name,s])=>`<div class="pair"><span>${name}</span><span>${value(s)}</span></div>`).join('')}</div>`:''}
    ${geo.length?`<div class="paper geo"><h3>География</h3><p class="note">${label} с НДС · медиана от трёх цен</p>
    ${geo.map(([name,s])=>`<div class="pair"><span>${name}</span><span>${value(s)}</span></div>`).join('')}</div>`:''}</section>`;
}
function metric(title,s) {
  return `<div class="metric"><span>${title}</span><strong>${s.median!=null?money(s.median):s.values.map(money).join(' / ')}</strong>
    ${s.n>=3?'<span>'+range(s)+'</span>':''}<small>${priceCount(s.n)}${s.n>=3&&s.n<6?' · малая выборка':''}</small></div>`;
}
const pair = ([k,v])=>`<div class="pair"><span>${k}</span><span>${v}</span></div>`;
const taxLabel=r=>r.gross!=null||r.tax!=='excluded'?'с НДС':'без НДС';
const number=n=>n<10000?String(n):n.toLocaleString('ru-RU');
const kinds={leads:'Заявки',qualified:'Квалифицированные заявки',subscriptions:'Подписки',botStarts:'Запуски бота',
  sales:'Оплаты',contracts:'Договоры',messages:'Сообщения',formLeads:'Заявки через формы',calls:'Звонки',
  appointments:'Записи',visits:'Визиты',bookings:'Брони',deals:'Сделки',goalConversions:'Конверсии по целям',contactEvents:'События обращения',
  registrations:'Регистрации',consultations:'Консультации',meetings:'Встречи',newCustomers:'Новые клиенты',
  newLeads:'Новые лиды в CRM',prepayments:'Предоплаты',phoneClicks:'Клики по номеру',orderGoalEvents:'Оформления заказа'};
const costNames={leads:'Заявка',qualified:'Квалифицированная заявка',subscriptions:'Подписка',botStarts:'Запуск бота',
  sales:'Продажа',contracts:'Договор',messages:'Сообщение',goalConversions:'Конверсия по цели',visits:'Визит',
  calls:'Звонок',contactEvents:'Контакт'};
function displayPeriod(start,end,approximate){
  if(!approximate)return date(start)+' - '+date(end);
  const label=d=>months[Number(d.slice(5,7))-1]+' '+d.slice(0,4);
  return [...new Set([label(start),label(end)])].join(' - ')+' (ориентировочно)';
}
function facts(r){
  const m=r.metrics, spent=r.gross??r.spend;
  const items=[['Период',displayPeriod(r.start,r.end,r.approximate)]];
  if(spent!=null)items.push(['Расход · '+taxLabel(r),cardMoney(spent)]);
  if(r.gross!=null&&r.tax==='excluded')items.push(['Исходный расход без НДС',money(r.spend)]);
  for(const [key,label] of Object.entries(kinds)){
    if(m[key]!=null)items.push([label,number(m[key])]);
    if(!costNames[key])continue;
    const cost=price([r],key,false);
    if(cost!=null)items.push([costNames[key]+' · '+taxLabel(r),cardMoney(cost)]);
  }
  if(m.qualifiedRate!=null||m.qualified!=null&&m.leads)items.push(['Доля квалифицированных',pct(m.qualifiedRate??m.qualified/m.leads*100)]);
  if(m.sales!=null&&m.leads)items.push(['Конверсия в продажу',pct(m.sales/m.leads*100)]);
  if(m.revenue!=null){
    items.push(['Выручка',money(m.revenue)]);
    if(m.sales)items.push(['Средний чек',money(m.revenue/m.sales)]);
    if(spent&&m.revenue)items.push(['ДРР · '+taxLabel(r),pct(spent/m.revenue*100)]);
    if(spent)items.push(['ROAS · '+taxLabel(r),pct(m.revenue/spent*100)]);
  }else if(m.publishedDrr!=null)items.push(['ДРР по данным автора',pct(m.publishedDrr)]);
  return (r.notes?'<p class="note">'+esc(r.notes)+'</p>':'')+'<div class="facts">'+items.map(pair).join('')+'</div>';
}
function headline(part){
  const r=part[0];
  const channelCount=new Set(part.map(o=>o.campaign)).size;
  if(channelCount>1)return channelCount+'<small>Срезы по площадкам</small>';
  const fields=r.mode?['subscriptions','botStarts']:Object.keys(costNames);
  for(const field of fields){
    if(part.length>1&&part.some(o=>price([o],field,false)!=null&&price([o],field)==null))continue;
    const gross=price(part,field);
    const cost=gross??(part.length===1?price(part,field,false):null);
    if(cost!=null)return cardMoney(cost)+'<small>'+costNames[field]+' · '+(gross==null?taxLabel(r):'с НДС')+'</small>';
  }
  if(part.length>1)return part.length+'<small>Срезов в кейсе</small>';
  const key=Object.keys(kinds).find(k=>r.metrics[k]!=null);
  return key?number(r.metrics[key])+'<small>'+kinds[key]+'</small>':'См. детали';
}
function card(part) {
  const r=part[0],channels=[...new Set(part.map(o=>platforms[o.p]))].join(', ');
  const originals=[...new Set(part.map(o=>o.original))];
  const dates=part.flatMap(o=>[o.start,o.end]).sort();
  const when=r.publishedAt?'<time datetime="'+r.publishedAt+'">'+date(r.publishedAt)+'</time>':'';
  const details=groupRows(part,'campaign').map(items=>{
    const a=items[0];
    return '<h4>'+esc(platforms[a.p])+'</h4>'+(a.context?'<p class="note">'+esc(a.context)+'</p>':'')+
      (demo?'':dynamics(items,true))+(demo?items.slice(0,1):items).map(facts).join('');
  }).join('');
  return `<details class="case"><summary><span class="case-copy"><strong>${esc(r.tag)} · ${esc(place(r))}</strong>
    <small>${esc(channels)} · ${displayPeriod(dates[0],dates.at(-1),part.some(o=>o.approximate))}${r.segment?' · '+r.segment:''} ${r.own?'<em>Мой кейс</em>':''}</small>
    ${when?'<small>Дата публикации '+when+'</small>':''}</span>
    <span>${headline(part)}<small>${part.length>1?'По выбранным срезам':''}</small></span><span class="more">Подробнее</span></summary>
    ${details}
    ${originals.map((url,i)=>{
      const unavailable=part.some(o=>o.original===url&&o.originalUnavailable);
      return `<p>${unavailable?'<small>Первоисточник недоступен</small>':''}<a class="textlink" href="${esc(url)}" target="_blank" rel="noopener noreferrer nofollow">${unavailable?'Читать доступную публикацию':'Читать оригинал кейса'}${originals.length>1?' '+(i+1):''}</a></p>`;
    }).join('')}
  </details>`;
}
function metrics(data,compact=false) {
  const s=summary(data);
  const fields=[['Цена заявки',s.n],[compact?'Квал. заявка':'Квалифицированная заявка',s.qualified],
    ['Цена продажи',s.paid],['Цена подписчика',s.subs],['Цена запуска бота',stats(data,'botStarts')]];
  return fields.filter(([,v])=>v.n).map(([label,v])=>metric(v.n>=3?label+' · медиана':label+' · отдельные цены',v)).join('');
}
function chartData(data) {
  const leads=data.filter(r=>!r.mode);
  return leads.length?leads:data;
}
function detail(data) {
  const seriesData=chartData(data);
  const cases=groupRows(data);
  const numbers=metrics(data);
  const sections=demo?'':breakdown(data)+breakdown(data,true)+dynamics(data);
  return `<div class="section-title"><h2>${topicLabel(f.topic)}</h2>${demo?'':button('add','Добавить к сравнению','','utm-button')}</div>
    ${numbers?`<p class="note">Сводка с НДС. Один проект на одной площадке даёт одну цену за выбранный период. Медиана описывает только эту выборку кейсов.</p><div class="metrics">${numbers}</div>`:''}
    ${demo?(stats(seriesData,seriesData[0].mode?'subscriptions':'leads').n>=3?demoGraphs(seriesData):''):(sections?`<section class="niche-breakdowns">${sections}</section>`:'')}
    <div class="section-title"><h3>Кейсы в выборке (${cases.length})</h3><span>По дате публикации кейса - сначала новые</span></div>
    <div id="cases">${cases.slice(0,limit).map(card).join('')}</div>
    ${demo?'<p class="note">В демоверсии показываю до четырёх кейсов и один срез на площадку. В полной базе доступны все периоды и подробности.</p>':cases.length>limit?button('more','Показать ещё','','utm-button expand'):''}`;
}
function refresh() {
  limit=4;
  if(demo) {
    $('#topics').innerHTML=topics.slice(0,2).map(([name],i)=>button('topic',name,`data-i="${i}" aria-pressed="${f.topic===i}"`)).join('')+
    `<select id="locked" aria-label="Ещё ниши"><option value="">Другие ниши</option>${topics.slice(2).map(([name])=>`<option>${name}</option>`).join('')}</select>`;
    $('#locked').onchange=e=>{if(e.target.value)access(e.target.value);e.target.value=''};
  }
  const msg=!f.start||!f.end?'Укажите обе даты периода.':f.start>f.end?'Начало периода должно быть раньше окончания.':f.start<from||f.end>to?'Доступный период с '+date(from)+' по '+date(to)+'.':'';
  if(msg){
    $('#matches').textContent=msg;
    $('#result').innerHTML='';
    return;
  }
  const data=slice(f);
  $('#matches').textContent=`В выборке ${caseCount(groupRows(data).length)}${f.topic==null?' · Ниш '+new Set(data.map(r=>r.topic)).size:''}`;
  $('#result').innerHTML=(!demo&&f.topic!=null?button('back','Все ниши','','textlink back'):'')+(!data.length?
    `<div class="empty" role="status"><h3>По этим условиям пока нет кейсов</h3>
      <p>Измените фильтры или пришлите мне свой кейс. После проверки я смогу добавить его в базу.</p>
      <div class="actions">${button('reset','Сбросить фильтры','','textlink')}${button('share','Добавить свой кейс','','utm-button')}</div></div>`:
    f.topic==null?overview(data):detail(data));
}
function draw() {controls();refresh()}
const modal=$('#modal');
function show(title,html,wide=false) {
  modal.classList.toggle('wide',wide);
  $('#modal-heading').textContent=title;
  $('#panel').innerHTML=html;
  if(!modal.open)modal.showModal();
}
function access(niche) {
  show('Доступ через MAX',`<p>${niche?esc(niche)+' входит в полную базу. ':''}Подпишитесь на мой канал и нажмите «Открыть базу» в закреплённом посте.</p><p class="note">Сервис «Откуда подписки» ещё не подключён. Переход ниже открывает базу без подписки.</p><a class="primary" href="/baza/statistika/">Открыть базу</a>`);
}
function updateComparison() {
  $('[data-act="compare"]').textContent='Сравнение ('+compared.length+')';
}
function comparison(message='') {
  show('Сравнение сегментов',`<p>${message||'Откройте нишу, задайте фильтры и нажмите «Добавить к сравнению». Доступно до четырёх сегментов.'}</p>
   <div class="compare">${compared.map((s,i)=>{
     const data=slice(s);
     return `<article><h3>${topicLabel(s.topic)}</h3>
       <p>${[modes[s.mode]||'Все результаты',s.platform||'Все площадки',s.area,s.city,s.budget,s.segment,s.q].filter(Boolean).map(esc).join(' · ')}</p>
       <small>${date(s.start)} - ${date(s.end)} · ${caseCount(groupRows(data).length)} в выборке</small>
       ${metrics(data,true)}
       ${button('remove','Убрать',`data-i="${i}"`,'textlink')}</article>`;
   }).join('')}</div>
   <div class="actions">${button('close','Продолжить выбор','','primary')}${compared.length?button('empty','Очистить сравнение','','textlink'):''}</div>`,true);
}
function spotlight(t) {
  const all=rows.filter(r=>r.topic===t);
  const part=all.filter(r=>r.leads), stat=stats(part);
  const example=part.find(r=>price([r],'leads')!=null);
  $('#showcase').innerHTML=`<div class="switch">${['Инфобизнес','Банкротство физлиц'].map((name,i)=>button('example',name,`data-i="${i}" aria-pressed="${t===i}"`)).join('')}</div>
    <p class="price-label">${stat.median!=null?'Медианная стоимость заявки с НДС':example?'Стоимость заявки с НДС в одном кейсе':'Стоимость заявки с НДС'}</p>
    <div class="big">${money(stat.median??(example&&price([example],'leads')))}</div>
    ${stat.median!=null?`<p class="note">За последние 18 месяцев, по ${stat.n} сопоставимым ценам в демо.</p>
      <div class="preview-stats"><div class="pair"><span>Диапазон цен с НДС</span><strong>${range(stat)}</strong></div>
      <div class="pair"><span>Всего кейсов в демо</span><strong>${groupRows(all).length}</strong></div></div>`:
      example?`<p class="note">${esc(example.tag)} · ${esc(platforms[example.p])}</p>
      <p>${date(example.start)} - ${date(example.end)}${example.metrics.leads==null?'':' · Заявки - '+number(example.metrics.leads)}</p>`:'<p>Пока нет подтверждённых цен с НДС.</p>'}`;
}
document.addEventListener('change',e=>{
  if(e.target.id==='sortBy'){sorting=e.target.value;refresh();$('#sortBy')?.focus({preventScroll:true})}
});
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act],[data-row]');
  if(!el)return;
  const i=Number(el.dataset.i??el.dataset.row);
  switch(el.dataset.act||'topic'){
    case 'example':spotlight(i);f={...initial(),topic:i};draw();break;
    case 'access':access();break;
    case 'share':
      show('Добавить свой кейс',`<p>Напишите мне в личные сообщения. Укажите нишу, площадку, регион, даты кампании, бюджет и НДС. Добавьте число заявок, продаж или подписчиков. Уберите из отчёта имена и контакты клиентов.</p>${$('.personal').outerHTML}`);break;
    case 'close':modal.close();break;
    case 'reset':sorting='count-desc';f=initial();draw();break;
    case 'back':f.topic=null;draw();break;
    case 'topic':f.topic=i;draw();if(!demo)$('#result').scrollIntoView({block:'start'});break;
    case 'more':{
      const data=groupRows(slice(f));
      $('#cases').insertAdjacentHTML('beforeend',data.slice(limit,limit+4).map(card).join(''));
      limit+=4;if(limit>=data.length)el.remove();break;
    }
    case 'add':{
      if(compared.some(x=>JSON.stringify(x)===JSON.stringify(f))){comparison('Этот сегмент уже добавлен.');break}
      if(compared.length>=4){comparison('Можно сравнить до четырёх сегментов. Уберите один из списка.');break}
      compared.push({...f});updateComparison();comparison('Сегмент добавлен. Измените площадку, регион или нишу, чтобы выбрать следующий.');break;
    }
    case 'compare':comparison();break;
    case 'remove':compared.splice(i,1);updateComparison();comparison();break;
    case 'empty':compared=[];updateComparison();modal.close();break;
  }
});
if(demo){
  spotlight(0);
  $('#numbers').innerHTML=meta.map((x,i)=>`<div><strong>${x}</strong>${units[i]}</div>`).join('');
}else{
  $('#totals').textContent=`${caseCount(groupRows(rows).length)} · ${meta[0]} компаний · Ниш ${meta[1]} · Площадок ${meta[2]} · Последние 18 месяцев · Обновлено ${meta[3]}`;
}
draw();
