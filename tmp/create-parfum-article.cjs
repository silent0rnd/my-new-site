const fs=require('fs'),path=require('path');
const {extractSource,parseMarkdown,renderBlock,inlineMarkdown}=require('../scripts/blog-refresh-lib');
const dir='blog/prodvizhenie-parfyumerii', draft=dir+'/drafts';
const source=fs.readFileSync(draft+'/prodvizhenie-parfyumerii-tekst.txt','utf8').replace(/^\uFEFF/,'');
const {seo,body}=extractSource(source), blocks=parseMarkdown(body);const title=blocks.shift().text,lead=blocks.shift().text;
const names=fs.readdirSync(dir).filter(n=>n.endsWith('.png')).sort(); if(names.length!==5)throw Error('Требуется пять иллюстраций');
const figures=[
['перед запуском','Причины ухода покупателей парфюмерии и способы их устранить','Проверьте описание аромата, оригинальность товара, доставку и оформление заказа.'],
['которыми магазин действительно располагает','Какие сведения помогают выбрать аромат в интернет-магазине','Карточка товара помогает представить аромат и оценить условия покупки.'],
['Для подарочных предложений создайте подборку','Выбор страницы магазина под запрос покупателя духов','Посадочная страница соответствует тому, что ищет покупатель.'],
['а не рыночный ориентир','Как поиск, товарная реклама, РСЯ и VK привлекают покупателей парфюмерии','Рекламные каналы помогают находить покупателей и возвращать посетителей.'],
['рекламная стоимость должна быть ниже этого остатка','Пример расчёта остатка с заказа парфюмерии до расходов на рекламу','Из выручки вычитают переменные расходы и получают остаток до рекламы.']];
let markup='', inserted=new Set();
for(let i=0;i<blocks.length;i++){
 let b=blocks[i];
 if(b.type==='h2'&&b.text==='Коротко'){const list=blocks[++i];if(list.type!=='ul')throw Error('Коротко');markup+=`<aside class="content-key-point"><p>Коротко</p>${renderBlock(list)}</aside>\n`;continue;}
 let out=renderBlock(b).replace(/href="\/blog\/([^/]+)\/"/g,'href="../../$1/"').replace(/&#8209;/g,'-');markup+=out+'\n';
 for(let j=0;j<figures.length;j++)if((j===0&&b.type==='ol'&&b.items.some(x=>x.includes('Не может быстро оформить заказ'))) || (j!==0&&b.type==='p'&&b.text.includes(figures[j][0]))){markup+=`<figure class="article-figure"><img src="${names[j]}" alt="${figures[j][1]}" width="1448" height="1086" loading="lazy" decoding="async" /><figcaption>${figures[j][2]}</figcaption></figure>\n`;inserted.add(j);}
}
if(inserted.size!==5)throw Error('Не найдены все точки вставки: '+[...inserted]);
let tpl=fs.readFileSync('.agents/skills/blog/templates/new-article.html','utf8');
const image=seo.slug+'/'+names[0].replace('.png','-1080.webp');
const map={SEO_TITLE:seo.seo_title,DESCRIPTION:seo.meta_description,SLUG:seo.slug,ASSET_VERSION:'20261126-related-binder',OG_IMAGE:image,IMAGE_WIDTH:'1080',IMAGE_HEIGHT:'810',H1:title,DATE_ISO:'2026-11-29',DATE_RU:'29 ноября 2026',LEAD:inlineMarkdown(lead),ARTICLE_BODY:markup};
tpl=tpl.replace(/\{\{([A-Z_]+)\}\}/g,(_,k)=>{if(!(k in map))throw Error(k);return map[k]});
tpl=tpl.replace('<link rel="icon" href="/assets/avatar-donut.svg?v=2"', '<link rel="icon" href="/favicon.ico" sizes="any" /><link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32" /><link rel="icon" href="/assets/avatar-donut.svg?v=2"');
tpl=tpl.replace('<meta property="og:type"', '<meta property="article:published_time" content="2026-11-29" /><meta property="article:modified_time" content="2026-11-29" /><meta property="og:type"');
fs.writeFileSync(dir+'/index.html',tpl);
let card=fs.readFileSync('.agents/skills/blog/templates/new-article-card.html','utf8');const cm={...map,CARD_WEBP:image,CARD_IMAGE:seo.slug+'/'+names[0],CARD_ALT:'Причины ухода покупателей парфюмерии и способы их устранить'};
card=card.replace(/\{\{([A-Z_]+)\}\}/g,(_,k)=>cm[k]??(()=>{throw Error(k)})()).replace('<span aria-hidden="true">→</span>','');
let archive=fs.readFileSync('blog/index.html','utf8');if(archive.includes('href="'+seo.slug+'/"'))throw Error('Карточка уже существует');const position=archive.indexOf('<div class="case-card-reveal">');if(position<0)throw Error('Не найдено место карточки');archive=archive.slice(0,position)+card+'\n'+archive.slice(position);fs.writeFileSync('blog/index.html',archive);
console.log('Создана страница, добавлена карточка, перенесены пять PNG.');

