'use strict';
// Только вымышленные строки для проверки интерфейса. Этот файл не является источником для импорта.
const $ = q => document.querySelector(q);
const demo = Boolean($('#demo'));
const topics = [
  ['Инфобизнес', 'онлайн-школа, курсы, обучение', ['Фотография','Лозоплетение','Психология','Кулинария'], 590],
  ['Банкротство физлиц','БФЛ, банкротство физических лиц, списание долгов, юристы', ['Банкротство физических лиц','Списание долгов'], 1540],
  ['Агентства недвижимости','риелтор, риэлтор, квартиры', ['Новостройки','Вторичное жильё'], 2840],
  ['Стоматология','медицина, клиника', ['Имплантация','Протезирование','Брекеты'], 1890],
  ['Строительство домов','ИЖС, частные дома', ['Каркасные дома','Дома из газобетона'], 3160],
  ['Продвижение каналов в MAX','макс, мессенджеры', ['Канал в MAX'], 118],
  ['Продвижение каналов в Telegram','телеграм, телеграмм, тг, мессенджеры', ['Канал в Telegram'], 164],
  ['Наружная реклама','производство, b2b', ['Световые вывески','Объёмные буквы'], 2120],
  ['Клининг','уборка помещений', ['Уборка офиса','Уборка квартиры'], 1220]
];
const platforms = ['Яндекс Директ','VK Реклама','Авито Реклама','Telegram Ads','Дзен'];
const locations = [
  ['Вся Россия','Федеральная кампания',''], ['Москва','Москва','Москва'],
  ['Миллионники','Санкт-Петербург','Санкт-Петербург'], ['Миллионники','Казань','Татарстан'],
  ['Остальные города','Тула','Тульская область'], ['Остальные города','Рязань','Рязанская область']
];
const place = r => locations[r.geo][1];
const rub = n => n == null ? 'Нет данных' : Math.round(n).toLocaleString('ru-RU').replace(/^(\d)\s(\d{3})$/, '$1$2') + ' ₽';
const pct = n => Number(n.toFixed(1)).toLocaleString('ru-RU') + '%';
const money = n => rub(n).replaceAll(' ','&nbsp;');
const date = value => value.split('-').reverse().join('.');
const months = ['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'];
const period = Array.from({length:18}, (_,j) => {
  const m = (j+6)%12, year = j<6 ? 2025 : 2026;
  const month = year + '-' + String(m+1).padStart(2,'0');
  return {label:months[m]+' '+year, start:month+'-01', end:month+'-'+(j===17?30:new Date(year,m+1,0).getDate())};
});
const from = period[0].start, to = period[17].end;
const rows = [];
function sample(topic,mode,count) {
  const [, ,tags,base] = topics[topic];
  for(let i=0;i<count;i++) {
    const j = 17-Math.floor(i*18/count);
    const p = mode ? [0,1,3,4][i%4] : [0,1,2][i%3];
    const geo = (Math.floor(i/3)+2*i+topic)%6;
    const tag = tags[(i+Math.floor(i/5))%tags.length];
    const price = Math.round((mode && !topic ? 128 : base)*(0.58+((i*37+13*topic)%91)/100+j/75+p/13));
    const spend = [68500,178000,527000,94000,241000][(i+j+topic)%5];
    const n = i===27 ? 0 : Math.max(2,Math.round(spend/price));
    const qualified = !mode && i%5!==3 ? Math.floor(n*(0.35+(i%6)/18)) : null;
    const paid = !mode && i%4!==2 ? Math.floor(n*(0.05+(i%7)/85)) : null;
    const revenue = paid && i%3===0 ? paid*Math.round(price*28) : null;
    rows.push({topic, mode, p, geo, tag, j, spend, n, qualified, paid, revenue,
      tax:i===23||i===41?'НДС не указан':'с НДС', own:i===1&&topic===0,
      segment:topic===7||tag==='Уборка офиса'?'B2B':'B2C',
      add:Math.min(Date.parse(to),Date.parse(period[j].end)+(i%7)*86400000),
      id:rows.length+1, kind:mode && i%13===7?'Запуск бота':mode?'Подписка':'Заявка'});
  }
}
[108,90,44,33,19,32,28,5,2].forEach((n,t)=>sample(t,Number(t===5||t===6),n));
sample(0,1,54);
rows.sort((a,b)=>b.add-a.add||b.id-a.id);
const topicLabel = n => topics[n][0];
const meta = [rows.length,topics.length,platforms.length,'30.12.2026'];
const units = ['Кампании','Ниши','Площадки','Дата обновления'];
const initial = () => ({topic:demo?0:null, q:'', mode:demo?0:-1, platform:'', area:'', city:'', budget:'', segment:'', start:from, end:to});
let selectedMode=-1, f=initial(), sortKey='count', ascending=false, limit=4, compared=[], chart='trend', activeMonth=17;
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const normalize = s => s.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]+/g,' ').trim();
const matches = (s,q) => normalize(q).split(' ').every(w=>normalize(s).includes(w));
const budgets = ['До 100 000 ₽','100 000 - менее 500 000 ₽','От 500 000 ₽'];
const modes = ['Заявки','Подписчики'];
const mainLabel = () => f.mode ? 'Цена подписчика' : 'Цена заявки';
function slice(state) {
  return rows.filter(r => (!demo||r.topic<2) && (state.topic==null||r.topic===state.topic) &&
    (state.mode<0||r.mode===state.mode) && (!state.platform||state.platform===platforms[r.p]) &&
    (!state.area||locations[r.geo][0]===state.area) &&
    (!state.city||matches(locations[r.geo].slice(1).join(' '),state.city)) &&
    (!state.segment||state.segment===r.segment) &&
    (!state.budget||state.budget===budgets[r.spend<100000?0:r.spend<500000?1:2]) &&
    period[r.j].start>=state.start && period[r.j].end<=state.end &&
    matches([topicLabel(r.topic),topics[r.topic][1],r.tag].join(' '),state.q));
}
function stats(data,field='n') {
  const v=data.filter(r=>r.tax==='с НДС' && (field==='bot'?r.n:r[field])>0 && (field==='bot'?r.kind==='Запуск бота':r.kind!=='Запуск бота'))
    .map(r=>r.spend/(field==='bot'?r.n:r[field])).sort((a,b)=>a-b);
  const n=v.length;
  return {n,lo:v[0],hi:v[n-1],values:v,median:n>=3?(v[Math.floor(n/2)]+v[Math.ceil(n/2)-1])/2:null};
}
// Проверка макета на короткой выборке, с пропуском, нулём и выбросом.
const probe=[1,1,1,1,0,null].map((n,i)=>({spend:[1000,1300,2500,9000,500,700][i],n,tax:'с НДС'}));
console.assert(stats(probe).median===1900 && stats(probe).n===4 && stats(probe.slice(0,2)).median===null);
const summary = data => ({count:data.length, subs:stats(data.filter(r=>r.mode)), n:stats(data.filter(r=>!r.mode)), qualified:stats(data,'qualified'), paid:stats(data,'paid')});
const range = s => s.n>=3?money(s.lo)+' - '+money(s.hi):'';
const small = n => n<3?'Мало данных':n<6?'Малая выборка':'';
function value(s) {
  if(!s.n) return '<span class="muted">Нет данных</span>';
  return `${s.n<3?'См. кейсы':money(s.median)}<small>${s.n} набл. ${small(s.n)}</small>`;
}
const button = (action,text,attr='',cls='plain') => `<button type="button" class="${cls}" data-act="${action}" ${attr}>${text}</button>`;
const option = (title,items,current) => `<option value="">${title}</option>`+items.map(x=>`<option ${x===current?'selected':''}>${x}</option>`).join('');
const searchIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>';
const tuneIcon = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 7h6m4 0h10M2 17h12m4 0h4"/><circle cx="10" cy="7" r="2.4"/><circle cx="16" cy="17" r="2.4"/></svg>';
function controls() {
  $('#explore').innerHTML=`<div class="toolbar">
    ${demo?'':`<label class="find">${searchIcon}<input id="query" class="utm-input" type="search" aria-label="Поиск по нишам и тегам" placeholder="Ниша или тег, например БФЛ" value="${esc(f.q)}"></label>`}
    <div class="seg" aria-label="Направление трафика">${!demo&&f.topic==null?button('mode','Все','data-i="-1" aria-pressed="'+(f.mode===-1)+'"'):''}${modes.map((s,i)=>button('mode',s,`data-i="${i}" aria-pressed="${i===f.mode}"`)).join('')}</div>
    <select class="utm-input" aria-label="Рекламная площадка" id="platform">${option('Все площадки',platforms,f.platform)}</select>
    ${button('filters',tuneIcon+'Фильтры','','control')}
    ${demo?'':button('compare','Сравнение ('+compared.length+')','','control')}
  </div><div id="chips"></div><div id="result"></div>`;
  $('#platform').onchange=e=>{f.platform=e.target.value;refresh()};
  if(!demo) $('#query').oninput=e=>{f.q=e.target.value;if(f.topic!=null){f.topic=null;f.mode=-1;draw();$('#query').focus()}else refresh()};
}
function chips() {
  const labels=[f.area,f.city,f.budget,f.segment,f.start!==from||f.end!==to?date(f.start)+' - '+date(f.end):''].filter(Boolean);
  $('#chips').innerHTML=(labels.length||f.q||f.platform)?`<div class="chips">${labels.map(s=>`<span>${esc(s)}</span>`).join('')}${button('clear','Сбросить фильтры','','textlink')}</div>`:'';
}
function overview(subset) {
  const list=topics.map((t,i)=>({i,topic:t[0],...summary(subset.filter(r=>r.topic===i))})).filter(x=>x.count);
  const key=x=>['n','qualified','paid','subs'].includes(sortKey)?x[sortKey].median:x[sortKey];
  list.sort((a,b)=>{
    const x=key(a),y=key(b);
    if(x==null||y==null) return (x==null)-(y==null);
    return (ascending?1:-1)*(typeof x==='string'?x.localeCompare(y,'ru'):x-y);
  });
  const headers=[['topic','Ниша'],...(f.mode===1?[]:[['n','Цена заявки'],['qualified','Квал. заявка'],['paid','Цена продажи']]),...(f.mode===0?[]:[['subs','Подписчик']]),['count','Кампании']];
  return `<div class="section-title"><h2>${f.q?'Результаты поиска':'Сводка по нишам'}</h2><span role="status">Ниш ${list.length} · Кампаний ${subset.length}</span></div>
    <p class="note">Медианы с НДС. Под ценой указано число наблюдений. Нажмите на нишу, чтобы увидеть диапазон и кампании.</p>
    <label class="mobile-sort">Сортировка <select id="sortBy" class="utm-input">${headers.map(([k,t])=>`<option value="${k}" ${k===sortKey?'selected':''}>${t}</option>`).join('')}</select>${button('sort',ascending?'По возрастанию':'По убыванию',`data-key="${sortKey}"`,'textlink')}</label>
    <table class="grid-table"><thead><tr>${headers.map(([k,t])=>`<th scope="col" ${k===sortKey?`aria-sort="${ascending?'ascending':'descending'}"`:''}>${button('sort',t+(k===sortKey?`<i class="sort ${ascending?'up':''}"></i>`:''),`data-key="${k}"`)}</th>`).join('')}</tr></thead>
    <tbody>${list.map(x=>`<tr data-row="${x.i}"><th scope="row">${button('topic',x.topic,`data-i="${x.i}"`)}</th>
      ${f.mode===1?'':'<td data-label="Цена заявки">'+value(x.n)+'</td>'}
      ${f.mode===1?'':`<td data-label="Квал. заявка">${value(x.qualified)}</td><td data-label="Цена продажи">${value(x.paid)}</td>`}
      ${f.mode===0?'':'<td data-label="Подписчик">'+value(x.subs)+'</td>'}<td data-label="Кампании">${x.count}</td></tr>`).join('')}</tbody></table>`;
}
function series(data) {
  return period.map((m,i)=>stats(data.filter(r=>r.j===i)));
}
function trend(points,mini=false) {
  const values=points.map(p=>p.median).filter(n=>n!=null);
  if(values.length<2) return '<p class="empty">Для графика нужно хотя бы два месяца с тремя наблюдениями в каждом.</p>';
  const max=Math.max(...values),min=Math.min(...values), start=18-points.length;
  const w=mini?404:690,h=mini?174:204,gap=mini?32:42;
  const xy=points.map(({median:v},i)=>v==null?null:[gap+i*(w-2*gap)/(points.length-1),h-36-(h-68)*(v-min)/(max-min||1)]);
  const selected=xy[activeMonth-start]?activeMonth-start:xy.findLastIndex(Boolean);
  let lines='',dots='',axis='';
  xy.forEach((v,i)=>{
    const x=gap+i*(w-2*gap)/(points.length-1);
    const label=months[(i+start+6)%12];
    if(mini||i%3===0||i===points.length-1) axis+=`<text x="${x}" y="${h-6}" text-anchor="middle" fill="#666660" font-size="15">${label}</text>`;
    if(!v)return;
    const [cx,cy]=v;
    if(xy[i-1])lines+=`<line x1="${xy[i-1][0]}" y1="${xy[i-1][1]}" x2="${cx}" y2="${cy}" stroke="#e95912" stroke-width="3.5"/>`;
    dots+=`<circle cx="${cx}" cy="${cy}" r="${selected===i?6:4.5}" stroke="#e95912" fill="${selected===i?'#e95912':'white'}" stroke-width="2.5"/>`;
    if(mini) dots+=`<text x="${cx}" y="${cy-15}" text-anchor="middle" fill="#282824" font-size="15">${Math.round(points[i].median)}</text>`;
    else dots+=`<circle data-act="month" data-i="${i+start}" cx="${cx}" cy="${cy}" r="15" fill="transparent"><title>${period[i+start].label} · ${rub(points[i].median)}</title></circle>`;
  });
  const a=points[selected];
  return `<svg class="trend" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(points.map((p,i)=>period[i+start].label+' '+rub(p.median)).join(', '))}">
    ${[32,h/2,h-36].map(y=>`<path d="M${gap} ${y}H${w-gap}" stroke="#dddcd5" stroke-dasharray="4 5"/>`).join('')}
    ${lines+axis+dots}</svg>${mini?'':`<div class="month"><select id="month" aria-label="Месяц графика">${points.map((s,i)=>s.median==null?'':`<option value="${i+start}" ${i===selected?'selected':''}>${period[i+start].label}</option>`).join('')}</select><strong>${money(a.median)}</strong> · ${a.n} набл.</div>`}`;
}
function chartView(data) {
  const s=stats(data);
  if(chart==='trend')return trend(series(data));
  if(chart==='distribution'&&s.n<16)return '<p class="empty">Распределение появится при 16 сопоставимых ценах. Сейчас '+s.n+'.</p>';
  let bars=[];
  if(chart==='platform'){
    bars=platforms.map((title,i)=>{
      const part=stats(data.filter(r=>r.p===i));
      return [title+' · '+part.n+' набл.',part.median];
    }).filter(([,n])=>n!=null);
    if(bars.length<2)return '<p class="empty">Для сравнения нужны две площадки минимум с тремя ценами на каждой. Снимите часть фильтров.</p>';
  } else {
    const low=Math.floor(s.lo), step=Math.max(1,Math.ceil((Math.round(s.hi)-low+1)/5));
    for(let i=0;i<5;i++){
      const left=low+step*i;
      bars.push([rub(left)+' - '+rub(left+step-1),s.values.filter(x=>Math.round(x)>=left&&Math.round(x)<left+step).length]);
    }
  }
  const max=Math.max(...bars.map(b=>b[1]));
  return `<div class="bars">${bars.map(([label,n])=>`<div><span>${label}</span><div class="bar"><i style="width:${n*100/max}%"></i></div><b>${chart==='platform'?money(n):n+' набл.'}</b></div>`).join('')}</div>`;
}
function graphs(data) {
  const geo=[...new Set(locations.map(g=>g[0]))].map(g=>[g,stats(data.filter(r=>locations[r.geo][0]===g))]).filter(([,s])=>s.n);
  return `<section class="graphs"><div class="paper">
    <div class="switch">${[['trend','По месяцам'],['platform','Площадки'],['distribution','Распределение']].map(([id,t])=>button('chart',t,`data-key="${id}" aria-pressed="${id===chart}"`)).join('')}</div>
    <p class="note">${mainLabel()} · с НДС${chart==='trend'?' · июль 2025 - декабрь 2026':''}</p>
    <div id="chart">${chartView(data)}</div>
  </div><div class="paper geo"><h3>География</h3><p class="note">${mainLabel()} · медиана с НДС</p>
  ${geo.map(([name,s])=>`<div class="pair"><span>${name}</span><span>${value(s)}</span></div>`).join('')||'<p>Нет разбивки</p>'}</div></section>`;
}
function metric(title,s) {
  return `<div class="metric"><span>${title}</span><strong>${s.median!=null?money(s.median):s.n?'См. кейсы':'Нет данных'}</strong>
    <span>${range(s)}</span><small>${s.n} набл. ${small(s.n)}</small></div>`;
}
const pair = ([k,v])=>`<div class="pair"><span>${k}</span><span>${v}</span></div>`;
function card(r) {
  const q=r.qualified,p=r.paid;
  const facts=[['Период',date(period[r.j].start)+' - '+date(period[r.j].end)],['Расход · '+r.tax,money(r.spend)],[r.kind==='Запуск бота'?'Запуски бота':r.mode?'Подписки':'Заявки',r.n]];
  if(q!=null)facts.push(['Квалифицированные заявки',q],['Стоимость квалифицированной заявки',q?money(r.spend/q):'Нет результата']);
  if(q!=null&&r.n)facts.push(['Доля квалифицированных заявок',pct(q/r.n*100)]);
  if(p!=null)facts.push(['Продажи',p],['Стоимость продажи',p?money(r.spend/p):'Нет результата']);
  if(p!=null&&r.n)facts.push(['Конверсия в продажу',pct(p/r.n*100)]);
  if(r.revenue)facts.push(['Выручка',money(r.revenue)],['Средний чек',money(r.revenue/p)],['ДРР',pct(r.spend/r.revenue*100)],['ROAS',pct(r.revenue/r.spend*100)]);
  return `<details class="case"><summary><span class="case-copy"><strong>${r.tag} · ${place(r)}</strong>
    <small>${platforms[r.p]} · ${period[r.j].label} · ${r.segment} ${r.own?'· <em>Мой кейс · пример</em>':''}</small></span>
    <span>${r.n?money(r.spend/r.n):'Нет результата'}<small>${r.kind} · ${r.tax}</small></span><span class="more">Подробнее</span></summary>
    <div class="facts">${facts.map(pair).join('')}</div>
    <p class="note">Учебная запись № ${r.id}. ${r.kind==='Запуск бота'?'Запуски бота не входят в цену подписчика. ':''}${r.tax!=='с НДС'?'Суммы без уточнения НДС исключены из сводки. ':''}${r.mode?'В примере трафик направлен в мессенджер.':'В примере обращения собирали через форму на сайте.'}</p>
  </details>`;
}
function detail(data) {
  const s=summary(data);if(f.mode)s.n=s.subs;
  return `<div class="section-title"><h2>${topicLabel(f.topic)}</h2>${demo?'':button('add','Добавить к сравнению','','utm-button')}</div>
    <p class="note" role="status">Кампаний ${data.length} · Медианы и диапазоны цен с НДС · Условные данные</p>
    <div class="metrics">${metric(mainLabel(),s.n)}${f.mode?(data.some(r=>r.kind==='Запуск бота')?metric('Цена запуска бота',stats(data,'bot')):''):metric('Квалифицированная заявка',s.qualified)+metric('Цена продажи',s.paid)}</div>
    ${s.n.n>=3?graphs(data):'<p>Меньше трёх сопоставимых цен. Ниже показаны отдельные результаты.</p>'}
    <div class="section-title"><h3>Кампании · ${data.length}</h3><span>Сначала новые записи</span></div>
    <div id="cases">${data.slice(0,limit).map(card).join('')}</div>
    ${data.length>limit?button('more','Показать ещё','','utm-button expand'):''}`;
}
function refresh(reset=true) {
  if(reset){limit=4;activeMonth=17}
  if(demo) {
    $('#topics').innerHTML=topics.slice(0,2).map(([name],i)=>button('topic',name,`data-i="${i}" aria-pressed="${f.topic===i}"`)).join('')+
    `<select id="locked" aria-label="Ещё ниши"><option value="">Другие ниши</option>${topics.slice(2).map(([name])=>`<option>${name}</option>`).join('')}</select>`;
    $('#locked').onchange=e=>{if(e.target.value)access(e.target.value);e.target.value=''};
  }
  chips();
  const data=slice(f);
  $('#result').innerHTML=(!demo&&f.topic!=null?button('back','Все ниши','','textlink back'):'')+(!data.length?
    `<div class="empty" role="status"><h3>Нет кампаний по этим условиям</h3><p>Попробуйте другой период, площадку или направление трафика.</p>${button('reset','Сбросить все условия','','utm-button')}</div>`:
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
  show('Доступ через MAX',`<p>${niche?esc(niche)+' входит в полную базу. ':''}Подпишитесь на мой канал и нажмите «Открыть базу» в закреплённом посте.</p><p class="note">Сейчас это демонстрация. Сервис «Откуда подписки» ещё не подключён. Переход ниже открывает макет без подписки.</p><a class="primary" href="statistika.html">Открыть макет базы</a>`);
}
function filters() {
  const fields=[
    ['area','География','Все территории',[...new Set(locations.map(x=>x[0]))]],
    ['budget','Бюджет за месяц','Любой бюджет',budgets],
    ['segment','Сегмент','Все сегменты',['B2B','B2C']]
  ];
  show('Фильтры',`<form id="filters">
    ${fields.map(([id,label,all,items])=>`<label>${label}<select name="${id}" class="utm-input">${option(all,items,f[id])}</select></label>`).join('')}
    <label>Город или регион<input name="city" class="utm-input" value="${esc(f.city)}" placeholder="Например, Казань"></label>
    <label>Начало периода<input name="start" type="date" class="utm-input" value="${f.start}" min="${from}" max="${to}" required></label>
    <label>Конец периода<input name="end" type="date" class="utm-input" value="${f.end}" min="${from}" max="${to}" required></label>
    <p class="note">В выборку входят кампании, целиком попавшие в период. «Вся Россия» означает федеральное размещение. Москва выделена из миллионников.</p>
    <div class="actions"><button type="submit" class="primary">Применить</button>${button('clear','Сбросить','','textlink')}</div></form>`);
  const el=$('#filters');
  el.oninput=()=>el.elements.end.setCustomValidity('');
  el.onsubmit=e=>{
    e.preventDefault();
    const values=Object.fromEntries(new FormData(el));
    if(values.start>values.end){el.elements.end.setCustomValidity('Укажите дату не раньше начала периода');el.reportValidity();return}
    Object.assign(f,values);modal.close();refresh();
  };
}
function comparison(message='') {
  show('Сравнение сегментов',`<p>${message||'Откройте нишу, задайте фильтры и нажмите «Добавить к сравнению». Доступно до четырёх сегментов.'}</p>
   <div class="compare">${compared.map((s,i)=>{
     const data=slice(s),v=summary(data);
     return `<article><h3>${topicLabel(s.topic)}</h3>
       <p>${[modes[s.mode],s.platform||'Все площадки',s.area,s.city,s.budget,s.segment,s.q].filter(Boolean).map(esc).join(' · ')}</p>
       <small>${date(s.start)} - ${date(s.end)} · ${v.count} камп.</small>
       ${metric(s.mode?'Цена подписчика':'Цена заявки',s.mode?v.subs:v.n)}
       ${s.mode?'':metric('Квал. заявка',v.qualified)+metric('Цена продажи',v.paid)}
       ${button('remove','Убрать',`data-i="${i}"`,'textlink')}</article>`;
   }).join('')}</div>
   <div class="actions">${button('close','Продолжить выбор','','primary')}${compared.length?button('empty','Очистить сравнение','','textlink'):''}</div>`,true);
}
function redrawChart() {
  $('#chart').innerHTML=chartView(slice(f));
  document.querySelectorAll('[data-act="chart"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===chart)));
}
function order(key) {
  ascending=sortKey===key?!ascending:key!=='count';
  sortKey=key;refresh();
}
function spotlight(t) {
  const part=rows.filter(r=>r.topic===t&&!r.mode);
  $('#showcase').innerHTML=`<div class="switch">${['Инфобизнес','Банкротство физлиц'].map((name,i)=>button('example',name,`data-i="${i}" aria-pressed="${t===i}"`)).join('')}</div>
    <div class="big">${money(stats(part).median)}</div>
    <p class="note">Цена заявки с НДС · медиана за 18 месяцев</p>
    ${trend(series(part).slice(-6),true)}`;
}
document.addEventListener('change',e=>{
  if(e.target.id==='month'){activeMonth=Number(e.target.value);redrawChart();$('#month').focus()}
  if(e.target.id==='sortBy')order(e.target.value);
});
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act],[data-row]');
  if(!el)return;
  const i=Number(el.dataset.i??el.dataset.row);
  switch(el.dataset.act||'topic'){
    case 'example':spotlight(i);f={...initial(),topic:i};draw();break;
    case 'access':access();break;
    case 'share':
      show('Поделиться результатами',`<p>Укажите нишу, площадку, регион, точные даты, бюджет и НДС. Добавьте число заявок, продаж или подписчиков. Уберите из отчёта имена и контакты клиентов.</p><div class="actions"><a href="https://max.ru/u/f9LHodD0cOIgA7Bv0YjmbdPunU2SNMxoBHXbc-v6QicEIYa6pEGXQlYaqtE" target="_blank" rel="noopener noreferrer" class="utm-button">Написать в MAX</a><a href="https://t.me/miroshnikov_maxim" target="_blank" rel="noopener noreferrer" class="utm-button">Telegram</a></div>`);break;
    case 'close':modal.close();break;
    case 'filters':filters();break;
    case 'clear':if(modal.open)modal.close();f={...initial(),topic:f.topic,mode:f.mode};draw();break;
    case 'reset':sortKey='count';f=initial();draw();break;
    case 'sort':order(el.dataset.key);break;
    case 'mode':f.mode=i;sortKey='count';ascending=false;draw();break;
    case 'back':f.topic=null;f.mode=selectedMode;draw();break;
    case 'topic':if(!demo){selectedMode=f.mode;if(f.mode===-1)f.mode=slice(f).some(r=>r.topic===i&&!r.mode)?0:1}f.topic=i;chart='trend';draw();if(!demo)$('#explore').scrollIntoView({block:'start'});break;
    case 'chart':chart=el.dataset.key;redrawChart();break;
    case 'month':activeMonth=i;redrawChart();break;
    case 'more':{
      const data=slice(f);
      $('#cases').insertAdjacentHTML('beforeend',data.slice(limit,limit+4).map(card).join(''));
      limit+=4;if(limit>=data.length)el.remove();break;
    }
    case 'add':{
      if(compared.some(x=>JSON.stringify(x)===JSON.stringify(f))){comparison('Этот сегмент уже добавлен.');break}
      if(compared.length>=4){comparison('Можно сравнить до четырёх сегментов. Уберите один из списка.');break}
      compared.push({...f});controls();chips();comparison('Сегмент добавлен. Измените площадку, регион или нишу, чтобы выбрать следующий.');break;
    }
    case 'compare':comparison();break;
    case 'remove':compared.splice(i,1);controls();chips();comparison();break;
    case 'empty':compared=[];controls();chips();modal.close();break;
  }
});
if(demo){
  spotlight(0);
  $('#numbers').innerHTML=meta.map((x,i)=>`<div><strong>${x}</strong>${units[i]}</div>`).join('');
}else{
  $('#totals').textContent=`${meta[0]} кампаний · ${meta[1]} ниш · ${meta[2]} площадок · Последние 18 месяцев · Обновлено ${meta[3]}`;
}
draw();
