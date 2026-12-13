import fs from 'node:fs'
import {Workbook,SpreadsheetFile} from '@oai/artifact-tool'
const read=n=>fs.readFileSync(n,'utf8').trim(),json=n=>JSON.parse(read(n+'.json')),ws=json('ws'),art=json('articles'),wm=json('wm'),g=json('group'),{serps,base}=json('serps')
const ns=read('niches.txt').split(/\r?\n/).map(s=>[s.split(' ')[0].split(',').map(Number),s.slice(s.indexOf(' ')+1)])
const names=i=>ns.filter(x=>x[0].includes(i)).map(x=>x[1]).join(', ')||'Общая тема'
const clean=s=>typeof s=='string'?s.replace(/[\u2011\u2013\u2014]/g,'-').replace(/\s+/g,' ').replace(/[\u2190-\u21ff]|->|<-|\x60/g,' '):s
const url=i=>art[i][0],search=q=>serps[q.replaceAll('!','')]||[],key=u=>u.split('?')[0].replace(/\/$/,'')
const overlap=i=>{let a=search(ws[i][1]),b=serps[base[i]];if(!b||!a.length)return '';return a.filter(x=>b.some(y=>key(y[1])===key(x[1]))).length+' из '+a.length+' и '+b.length}
const rank=x=>x>100?'Высокий':x>50?'Выше среднего':x>20?'Средний':x>10?'Низкий':'До 11'
const choices={},fresh=[],edit=[],lookup={}
for(let l of read('dec.txt').split(/\r?\n/)){
 let [ix,d,t,h,why]=l.split('|'),ids=ix.split(',').map(Number),i=ids[0],[id,q,b,e]=ws[i]
 for(let j of ids){choices[j]=d;lookup[j]=q}
 const refs=ids.slice(1).map(j=>ws[j][1]).join(', '),hits=wm.filter(x=>x[0]===id&&/клиент|лид[ыоа ]|маркетинг|заявк|заказ|раскрут|привлеч/i.test(x[1])&&x[1].length<75).sort((a,b)=>b[3]-a[3])[0]
 let tail=[base[i],overlap(i),url(id),refs||'',hits?.[1]||'Нет близкой фразы',hits?.[3]??null,hits?.[2]??null]
 if(t)fresh.push([names(id),q,e,b,rank(e),t,h,why,...tail])
 else edit.push([names(id),d,q,e,b,why,...tail])
}
fresh.sort((a,b)=>b[2]-a[2]);edit.sort((a,b)=>['Проверить Title/H1','Доработать','Не трогать','Требуется проверка'].indexOf(a[1])-['Проверить Title/H1','Доработать','Не трогать','Требуется проверка'].indexOf(b[1])||b[3]-a[3])
const tags=s=>Object.entries({'Продвижение':/продви/,'Реклама':/реклам/,'Маркетинг':/маркетинг/,'Лиды':/лид[аыуо ]|лидогенерац/,'Заявки':/заяв/,'Аудитория':/аудитори/,'Привлечение':/привле/,'Клиенты':/клиент|заказчик|госте|пациент|покупател/,'Раскрутка':/раскрут/,'Директ':/директ/}).filter(([k,r])=>r.test(s.toLowerCase())).map(x=>x[0]).join(', ')
const articles=art.map(([u,t,h],i)=>{let r=wm.find(x=>x[0]===i);return [names(i),t,h,tags(t),tags(h),u,r?.[1]||'',r?.[3]??null,r?.[2]??null]})
let sem=[],links=[]
const add=(r,u)=>{if(u)links.push([5,'C'+(6+sem.length),u]);sem.push(r)}
const word=q=>'https://wordstat.yandex.ru/?regions=225&pageType=top-queries&query='+encodeURIComponent(q)
for(let [i,[id,q,b,e]] of ws.entries()){
 let m=wm.find(x=>x[1]===q.replaceAll('!','')&&x[0]===id)
 add([names(id),q,b,e,rank(e),choices[i]||'Ниже порога',lookup[i]||'',base[i]||'',overlap(i),m?.[3]??null,m?.[2]??null,m?.[4]??null,url(id),'Вордстат', '"'+q+'"'],word(q))
 links.push([5,'P'+(sem.length+5),word('"'+q+'"')])
}
const gid=g.indexes.split('\n').map(l=>l.split(' ').map(Number))
ns.forEach(([ids,n],j)=>{let nums=gid.map((v,k)=>v.includes(j)?k+1:null).filter(Boolean);if(!nums.length)throw Error(n);add([n,'Группы '+nums.join(', '),null,null,'','Групповая проверка',ids.map(id=>art[id][2]).join(' / '),'','',null,null,null,url(ids[0]),'Ниша',nums.some(k=>g.last[k-1]>10)?'Есть отсечение по числу строк':'Только отбор по группе'])})
g.groups.split('\n').forEach((l,i)=>add(['Группа '+(i+1),l.replaceAll('|',', '),null,null,'','Все 25 масок','Строк в отчёте - '+g.count[i],'Последняя частота - '+g.last[i],'',null,null,null,'','Группа',g.last[i]>10?'Нужна детализация':''],word('('+g.masks+') ('+l+')')))
g.masks.split('|').forEach((m,i)=>add([i<10?'Исходная':'Дополнительная',m,null,null,'','В составе групп','','','',null,null,null,'','Маска','']))
wm.forEach(([id,q,p,v,c,d])=>add([names(id),q,null,null,'','Наблюдение','','','',v,p,c,url(id),'Вебмастер','']))
for(let [q,hits] of Object.entries(serps))hits.forEach(([t,u],k)=>add(['Результат '+(k+1),q,null,null,'','Москва',t,'','',null,null,null,u,'Яндекс Поиск',''], 'https://yandex.ru/search/?lr=213&text='+encodeURIComponent(q)))
let summary=[
['Страницы блога',art.length,'Локальные Title и H1 на 13.12.2026. Содержание статей не оценивалось.'],
['Страницы с нишами',articles.filter(x=>x[0]!='Общая тема').length,'Одна страница может охватывать несколько направлений.'],
['Направления',ns.length,'30 групп с 10 исходными и 15 дополнительными масками. Часть названий проверена по синонимам.'],
['Отдельные замеры',ws.length,'Россия, все устройства, 10.11.2026 - 09.12.2026. Использована общая цифра над таблицей Вордстата для каждого режима.'],
['Выше 10 в кавычках',ws.filter(x=>x[3]>10).length,'Словоформы и операторные варианты пересекаются. Частоты не суммируются.'],
['Новые статьи',fresh.length,'Темы с отдельной задачей читателя. Первой указана самая частотная формулировка из основных запросов статей.'],
...['Доработать','Проверить Title/H1','Не трогать','Требуется проверка'].map((d,i)=>[d,edit.filter(x=>x[1]===d).length,['Расширить существующий материал после проверки его разделов.','Проверить предложенный заголовок с учётом уже полученных показов.','Текущие заголовки уже отвечают на запрос.','Чаще всего в выдаче продают заявки или показывают открытые заказы. Публикация статьи пока не рекомендована.'][i]]),
['Запросы к Поиску',Object.keys(serps).length,'Москва, 13.12.2026. Сравнение первых органических URL без меток. В отдельных выборках доступно 7-9 результатов.'],
['Фразы Вебмастера',wm.length,'02.12.2026 - 08.12.2026. Выборка нишевых фраз с показами из мониторинга. Регион не указан. Примеры по URL могут отличаться от основного запроса.'],
['Ограничение групп',g.last.filter(x=>x>10).length,'В этих группах последняя строка выше порога. Групповой подбор не даёт отдельного замера каждой комбинации. Пропуск не означает нулевой спрос.'],
['Приоритет','По частоте','В кавычках за 30 дней. 11-20 низкий, 21-50 средний, 51-100 выше среднего, от 101 высокий. Сезонность за год не измерялась.'],
['Источники','Яндекс','Вордстат и Поиск доступны по ссылкам на листе «Семантика». Фильтр «Источник» разделяет замеры, группы, запросы сайта и выдачу.'],
['Мониторинг','Запросы','Данные по URL и фразе. Локальные заголовки могли измениться после отчётного периода.']
]
links.push([1,'C20','https://ya.ru/'],[1,'C21','https://docs.google.com/spreadsheets/d/1ki2ik3KrdEvWwU21ogK02Fc5nBQECap09rgbyN_w-Fo/edit'])
const w=Workbook.create(),tail=['Базовый запрос','Общие URL','Связанная страница','Близкие фразы','Пример по URL за 7 дней','Показы','Позиция'],tw=[36,17,52,43,43,13,14]
let specs=[
['Сводка','Спрос на темы блога Naklikay',['Показатель','Значение','Как читать данные'],[31,18,89],summary],
['Новые статьи','Темы с самостоятельным поисковым намерением',['Направление','Основной запрос','В кавычках','Общая','Приоритет','Title','H1','Что раскрыть',...tail],[26,39,16,13,19,49,49,63,...tw],fresh],
['Доработка статей','Действия по существующим страницам',['Направление','Решение','Основной запрос','В кавычках','Общая','Рекомендация',...tail],[26,25,39,16,13,65,...tw],edit],
['Существующие статьи','Заголовки и темы по локальной карте сайта',['Направление','Title','H1','Темы Title','Темы H1','URL','Пример запроса','Показы','Позиция'],[29,58,58,34,34,55,43,13,14],articles],
['Семантика','Вордстат, Вебмастер и результаты поиска',['Направление','Запрос или группа','Общая','В кавычках','Приоритет','Решение','Основная фраза или заголовок','Базовый запрос','Общие URL','Показы','Позиция','Клики','URL','Источник','В кавычках или примечание'],[29,53,13,16,19,25,54,38,18,13,14,12,56,22,47],sem]]
let meta=[]
for(let [z,[name,title,head,widths,rows]] of specs.entries()){
 const sh=w.worksheets.add(name),n=head.length,h=rows.length,last=String.fromCharCode(65+n),r=a=>sh.getRange(a),block=sh.getRangeByIndexes(4,1,h+1,n)
 sh.showGridLines=false
 r('A1:A5').format.columnWidth=2.83203125
 r('A5').values=[['x']];r('A5').format.font={size:10,name:'Helvetica Neue',color:'#A7BBC8'}
 r('B2').values=[[title]];r('B3').values=[[name]]
 r('B2:'+last+'2').format={font:{name:'Helvetica Neue',size:14,bold:true,color:'#233B50'},borders:{bottom:{style:'thin',color:'#95B7C7'}},rowHeight:24}
 r('B3').format.font={name:'Helvetica Neue',size:10,color:'#336B87'}
 let cells=[head,...rows].map(a=>a.map(clean));block.values=cells
 block.format={font:{name:'Helvetica Neue',size:10,color:'#233B50'},verticalAlignment:'center',wrapText:true}
 widths.forEach((v,j)=>sh.getCell(4,j+1).format.columnWidth=v)
 r('B5:'+last+'5').format={fill:'#233B50',font:{name:'Helvetica Neue',size:10,color:'#FFFFFF',bold:true},horizontalAlignment:'center',verticalAlignment:'center',rowHeight:31,wrapText:true}
 for(let [i,row] of cells.slice(1).entries()){
 let lines=Math.max(...row.map((v,j)=>typeof v=='string'?Math.ceil(v.length/(widths[j]*.82)):1))
 let rr=sh.getRangeByIndexes(i+5,1,1,n);rr.format.rowHeight=Math.max(z?28:40,lines*15+4)
 if(i%2===0)rr.format.fill='#EDF5F8'
 row.forEach((v,j)=>{if(typeof v=='string'&&v.startsWith('https://')&&v.length<2050)links.push([z+1,String.fromCharCode(66+j)+(i+6),v])})
 }
 for(let c of [['C'],['D','E'],['E','F'],['H','I'],['D','E','K','L','M']][z])r(c+6+':'+c+(5+h)).format.horizontalAlignment='right'
 if(z)sh.freezePanes.freezeRows(5)
 meta.push([name,last,h+5])
}
for(let [j,col,tab,col2] of [[6,'C',4,'D'],[8,'C',5,'O'],[9,'C',5,'D'],[10,'C',5,'E'],[11,'C',2,'C']]){
 let s=w.worksheets.getItem('Сводка'),nm=meta[tab-1][0],rng="'"+nm+"'!"+col2+"6:"+col2+meta[tab-1][2]
 s.getRange(col+j).formulas=[[j===8?'=COUNTIF('+rng+',"Ниша")':j===10?'=COUNTIF('+rng+',">10")':j===9?'=COUNT('+rng+')':'=COUNTA('+rng+')']]
}
for(let i=12;i<=15;i++)w.worksheets.getItem('Сводка').getRange('C'+i).formulas=[["=COUNTIF('Доработка статей'!C6:C"+meta[2][2]+",B"+i+")"]]
w.recalculate()
console.log(meta,summary.map(x=>x[1]),w.worksheets.getItemAt(0).getRange('C6:C15').values.flat())
console.log((await w.inspect({kind:'match',searchTerm:'#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!',options:{useRegex:true,maxResults:3}})).ndjson.slice(0,200))
for(let [i,[name]] of meta.entries()){let p=await w.render({sheetName:name,range:i?'A1:F8':'A1:D11',scale:.65,format:'png'});fs.writeFileSync(i+'.png',new Uint8Array(await p.arrayBuffer()))}
fs.writeFileSync('meta.json',JSON.stringify({meta,links}))
await (await SpreadsheetFile.exportXlsx(w)).save('../outputs/01a26e3d/naklikay.xlsx')

