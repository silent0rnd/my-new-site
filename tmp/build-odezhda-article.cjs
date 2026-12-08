const fs = require('fs');
const slug = 'prodvizhenie-brenda-odezhdy';
const dir = `blog/${slug}`;
let lines = fs.readFileSync(`${dir}/drafts/chernovik.md`, 'utf8').split(/\r?\n/);
const title = 'Как привлечь клиентов бренду одежды: реклама, бюджет и прогноз';
const h1 = lines[0].slice(2);
const description = 'Как бренду одежды привлечь покупателей: Яндекс Директ, другие каналы, результаты кейсов, стоимость качественного лида и расчёт бюджета.';
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\b(\d{1,3}) (\d{3})\b/g,'$1&nbsp;$2');
const link = (text,url) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
function enrich(t) {
 let s=esc(t).replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>');
 const pairs=[['интернет-магазине японской косметики','/cases/japanese-cosmetics-store-yandex-direct/'],['собственный сайт помогает управлять ассортиментом','/blog/reklama-wildberries-ozon-yandex-direct/'],['сравнивать категории по заказам','/blog/lichnyy-kabinet-yandex-direct/'],['проверяйте реальные поисковые фразы','/blog/minus-slova-dlya-yandeks-direkt/'],['Рассчитайте маржу','/blog/yunit-ekonomika/']];
 for(const [a,b] of pairs) if(s.includes(a))s=s.replace(a,link(a,b));
 return s;
}
const image = (n,topic,alt,caption) => {const stem=`${slug}-0${n}-${topic}`;return `<figure class="article-figure"><picture><source type="image/webp" srcset="${stem}-640.webp 640w, ${stem}-1080.webp 1080w, ${stem}-1720.webp 1720w" sizes="(max-width: 720px) calc(100vw - 36px), 860px" /><img src="${stem}.png" alt="${alt}" width="1448" height="1086"${n===1?' fetchpriority="high"':' loading="lazy" decoding="async"'} /></picture><figcaption>${caption}</figcaption></figure>`};
let lead=lines[2], body=[], mode='', list=[];
function close(){if(list.length){body.push(`<${mode}>${list.map(v=>`<li>${enrich(v)}</li>`).join('')}</${mode}>`);list=[];mode='';}}
for(let i=4;i<lines.length;i++){
 let t=lines[i].trim();if(!t){close();continue}
 if(t==='Коротко:'){body.push('<aside class="content-key-point"><p><strong>Коротко</strong></p>');mode='aside';continue}
 if(t.startsWith('- ')){if(mode==='aside'){body.push(`<ul>${lines.slice(i,i+4).map(v=>`<li>${enrich(v.slice(2))}</li>`).join('')}</ul></aside>`);i+=3;mode='';body.push(image(1,'tovar','Подготовка товара и размеров к продвижению','Перед запуском проверьте наличие размеров и условия покупки.'));continue}if(mode!=='ul'){close();mode='ul'}list.push(t.slice(2));continue}
 const n=t.match(/^\d+\. (.*)/);if(n){if(mode!=='ol'){close();mode='ol'}list.push(n[1]);continue}
 close();if(t.startsWith('### ')){body.push(`<h3>${enrich(t.slice(4))}</h3>`);continue}
 if(t.startsWith('## ')){if(t.includes('Что такое качественный'))body.push(image(3,'zakaz','Статусы заказа одежды от оформления до выкупа','Разделяйте оформленные заказы, выкуп и возвраты.'));if(t.includes('Как рассчитать бюджет'))body.push(image(4,'byudzhet','Пример расчёта рекламного бюджета бренда одежды','Расчёт бюджета зависит от стоимости обращения и доли выкупленных заказов.'));body.push(`<h2>${enrich(t.slice(3))}</h2>`);continue}
 body.push(`<p>${enrich(t)}</p>`);if(t.startsWith('В РСЯ тестируйте'))body.push(image(2,'direct','Поиск, РСЯ и возврат посетителей интернет-магазина','Поиск отвечает на готовый спрос, а РСЯ помогает знакомить покупателей с товарами и возвращать посетителей.'));
}
close();
let template=fs.readFileSync('.agents/skills/blog/templates/new-article.html','utf8');
const vals={SEO_TITLE:title,DESCRIPTION:description,SLUG:slug,ASSET_VERSION:'20261126-related-binder',OG_IMAGE:`${slug}/${slug}-01-tovar-1080.webp`,IMAGE_WIDTH:'1080',IMAGE_HEIGHT:'810',H1:h1,DATE_ISO:'2026-12-08',DATE_RU:'8 декабря 2026',LEAD:enrich(lead),ARTICLE_BODY:body.join('\n')};
for(const [k,v] of Object.entries(vals))template=template.replaceAll(`{{${k}}}`,v);
template=template.replace('<meta name="twitter:card"',`<meta property="article:published_time" content="2026-12-08" /><meta property="article:modified_time" content="2026-12-08" /><meta property="og:url" content="https://naklikay.ru/blog/${slug}/" /><meta name="twitter:title" content="${title}" /><meta name="twitter:description" content="${description}" /><meta name="twitter:image" content="https://naklikay.ru/blog/${slug}/${slug}-01-tovar-1080.webp" />\n  <meta name="twitter:card"`);
fs.writeFileSync(`${dir}/index.html`,template);
