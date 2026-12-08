const fs = require('fs');
const path = require('path');
const slug = 'prodvizhenie-atele';
const dir = path.join('blog', slug);
const title = 'Продвижение ателье и ремонта одежды: реклама, бюджет и заявки';
const h1 = 'Как продвигать ателье и ремонт одежды: каналы, бюджет и стоимость заявки';
const desc = 'Как привлечь клиентов в ателье: Яндекс Директ, карты и другие каналы. Разбираем кейсы, бюджет и стоимость качественного обращения.';
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/(\d{1,3}) (\d{3})(?=\D|$)/g, '$1&nbsp;$2');
const figure = (n, name, alt, cap) => `<figure class="article-figure"><img src="${slug}-0${n}-${name}.png" alt="${alt}" width="1448" height="1086"${n===1?' fetchpriority="high"':' loading="lazy" decoding="async"'} /><figcaption>${cap}</figcaption></figure>`;
let lines = fs.readFileSync(path.join(dir,'drafts/statya.md'),'utf8').split(/\r?\n/);
const lead = lines[2];
let html = ''; let list = false;
function close(){if(list){html+='</ul>\n';list=false;}}
for(let i=4;i<lines.length;i++){
 let l=lines[i].trim(); if(!l){close();continue;}
 if(l==='Коротко:'){html+='<aside class="content-key-point"><p><strong>Коротко</strong></p>';continue;}
 if(l.startsWith('- ')){if(!list){html+='<ul>';list=true;}html+='<li>'+esc(l.slice(2))+'</li>';continue;}
 close();
 if(l.startsWith('## ')){
  if(i>4 && html.includes('<aside class="content-key-point">') && !html.includes('</aside>')) html+='</aside>\n'+figure(1,'uslugi','Ремонт одежды и индивидуальный пошив в ателье','Для ремонта и пошива подготовьте отдельные предложения и условия приёмки.');
  const heading=l.slice(3); html+='<h2>'+esc(heading)+'</h2>\n';
  if(heading==='Как считать качественный лид и стоимость клиента') html+=figure(3,'stoimost-lida','Пример расчёта стоимости качественного обращения','При рекламном расходе 30 000 рублей и 36 подходящих обращениях качественный лид стоит около 833 рублей.');
  if(heading==='Как принимать обращения и оценивать работу') html+=figure(4,'priem-zakaza','Осмотр куртки перед согласованием ремонта','Уточните задачу и согласуйте стоимость после осмотра вещи.');
  if(heading==='С каких услуг начать продвижение ателье') html+=figure(2,'ekonomika','Сравнение расходов на рекламу и дохода от ремонта','Сравните затраты на привлечение с доходом от заказа после переменных расходов.');
  continue;
 }
 if(l.startsWith('### ')){html+='<h3>'+esc(l.slice(4))+'</h3>\n';continue;}
 html+='<p>'+esc(l)+'</p>\n';
}
close();
html=html.replace('Данные о заказе, который произошёл вне сайта,','Подробнее о том, как учитывать звонки, читайте в статье <a href="../kolltreking-dlya-yandeks-direkt/" target="_blank" rel="noopener">о коллтрекинге для Яндекс Директа</a>. Данные о заказе, который произошёл вне сайта,');
html=html.replace('Платное продвижение карточки оценивайте отдельно.','Платное продвижение карточки оценивайте отдельно. Практические детали описаны в статье <a href="../prodvizhenie-himchistki/" target="_blank" rel="noopener">о продвижении химчистки</a>, которая тоже работает с локальными клиентами.');
let page=fs.readFileSync('.agents/skills/blog/templates/new-article.html','utf8');
const data={SEO_TITLE:title,DESCRIPTION:desc,SLUG:slug,ASSET_VERSION:'20261126-related-binder',OG_IMAGE:`${slug}/${slug}-01-uslugi-1080.webp`,IMAGE_WIDTH:'1080',IMAGE_HEIGHT:'810',H1:h1,DATE_ISO:'2026-12-08',DATE_RU:'8 декабря 2026',LEAD:esc(lead),ARTICLE_BODY:html};
for(const [k,v] of Object.entries(data)) page=page.replaceAll('{{'+k+'}}',v);
page=page.replace('<meta name="twitter:card"',`<meta property="article:published_time" content="2026-12-08" /><meta property="article:modified_time" content="2026-12-08" /><meta property="og:url" content="https://naklikay.ru/blog/${slug}/" /><meta name="twitter:title" content="${title}" /><meta name="twitter:description" content="${desc}" /><meta name="twitter:image" content="https://naklikay.ru/blog/${slug}/${slug}-01-uslugi-1080.webp" /><meta name="twitter:card"`);
fs.writeFileSync(path.join(dir,'index.html'),page);
let card=fs.readFileSync('.agents/skills/blog/templates/new-article-card.html','utf8');
let cd={SLUG:slug,CARD_WEBP:`${slug}/${slug}-01-uslugi-1080.webp`,CARD_IMAGE:`${slug}/${slug}-01-uslugi.png`,CARD_ALT:'Ремонт одежды и индивидуальный пошив в ателье',IMAGE_WIDTH:'1448',IMAGE_HEIGHT:'1086',DATE_ISO:'2026-12-08',DATE_RU:'8 декабря 2026',H1:h1,DESCRIPTION:desc};
for(const [k,v] of Object.entries(cd)) card=card.replaceAll('{{'+k+'}}',v);
card=card.replace('<span aria-hidden="true">→</span>','');
let archive=fs.readFileSync('blog/index.html','utf8');
let pos=archive.indexOf('<div class="case-card-reveal">');if(pos<0) throw Error('Card insertion point missing');
archive=archive.slice(0,pos)+card+'\n'+archive.slice(pos);fs.writeFileSync('blog/index.html',archive);
