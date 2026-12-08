const fs = require('fs');
const path = require('path');
const slug = 'prodvizhenie-arendy-bani-sauny';
const dir = path.join('blog', slug);
const source = fs.readFileSync(path.join(dir, 'drafts', 'article.md'), 'utf8');
const title = 'Продвижение бани и сауны: реклама, бюджеты и цена клиента';
const h1 = 'Как продвигать аренду бани и сауны: каналы, бюджет и прогноз';
const description = 'Как привлечь гостей в баню и сауну: Яндекс Директ, карты и другие каналы, стоимость качественного обращения, расчёт бюджета и бронирований.';
const imgs = [
  ['01-budni', 'Свободные будние часы и предложение для гостей', 'Предложение для будних часов помогает проверить спрос на свободное время.'],
  ['02-vybor', 'Поиск сауны рядом, фотографии и доступное время', 'Гость сравнивает расположение, фотографии и условия бронирования.'],
  ['03-obrashcheniya', 'Проверка обращения на аренду и доступность зала', 'Отделяйте обращения на аренду от нерелевантных запросов и проверяйте доступность.'],
  ['04-ekonomika', 'Расчёт стоимости подходящего обращения и оплаченного визита', 'Учебный расчёт стоимости подходящего обращения и оплаченного посещения.']
];
function fig(i) { const [n,alt,caption] = imgs[i]; const name = `${slug}-${n}`; return `<figure class="article-figure"><img src="${name}.png" alt="${alt}" width="1448" height="1086" loading="lazy" decoding="async"><figcaption>${caption}</figcaption></figure>`; }
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function fmt(s){return esc(s).replace(/(\d{1,3}) (\d{3})(?=\D|$)/g,'$1&nbsp;$2')}
const parts=source.trim().split(/\n\s*\n/); const lead=parts[1]; const rest=parts.slice(2); let html=''; let ul=false; let short=false;
for(const p of rest){
  if(p==='## Коротко'){short=true;html+='<aside class="content-key-point"><p><strong>Коротко</strong></p>';continue}
  if(p.startsWith('- ')) {if(!ul){html+='<ul>';ul=true}for(const line of p.split('\n'))html+=`<li>${fmt(line.replace(/^- /,''))}</li>`;continue}
  if(ul){html+='</ul>';ul=false;if(short){html+='</aside>';short=false;html+=fig(0)}}
  if(p.startsWith('## ')){const t=p.slice(3);if(t==='Что показали кейсы и где им нельзя доверять')html+=fig(1);if(t==='Как учитывать обращения и качество')html+=fig(2);if(t==='Когда реклама окупается')html+=fig(3);html+=`<h2>${fmt(t)}</h2>`;continue}
  let t=fmt(p).replace('статье о коллтрекинге для Яндекс Директа','<a href="../kolltreking-dlya-yandeks-direkt/" target="_blank" rel="noopener">статье о коллтрекинге для Яндекс Директа</a>').replace('Кейс продажи или строительства бань не доказывает цену привлечения гостя на аренду.','Кейс продажи или строительства бань не доказывает цену привлечения гостя на аренду. Для производителей подготовлена отдельная статья о <a href="../prodvizhenie-ban-bochek/" target="_blank" rel="noopener">продвижении бань-бочек</a>.');html+=`<p>${t}</p>`;
}
if(ul)html+='</ul>';if(short)html+='</aside>';
let template=fs.readFileSync('.agents/skills/blog/templates/new-article.html','utf8');
const values={SEO_TITLE:title,DESCRIPTION:description,SLUG:slug,ASSET_VERSION:'20261208',OG_IMAGE:`${slug}/${slug}-01-budni-1080.webp`,IMAGE_WIDTH:'1080',IMAGE_HEIGHT:'810',H1:h1,DATE_ISO:'2026-12-08',DATE_RU:'08.12.2026',LEAD:fmt(lead),ARTICLE_BODY:html};
template=template.replace(/\{\{([A-Z_]+)\}\}/g,(_,k)=>values[k]??'');
template=template.replace('<meta property="og:type" content="article" />','<meta property="article:published_time" content="2026-12-08" /><meta property="article:modified_time" content="2026-12-08" /><meta property="og:type" content="article" />');
fs.writeFileSync(path.join(dir,'index.html'),template,'utf8');
console.log('Prepared',path.join(dir,'index.html'));
