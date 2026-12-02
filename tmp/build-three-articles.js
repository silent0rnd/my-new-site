const fs=require('fs');
const path=require('path');
const articles=require('./three-articles-content.js');
const root=path.resolve(__dirname,'..');
const template=fs.readFileSync(path.join(root,'.agents/skills/blog/templates/new-article.html'),'utf8');
const captions=[
['Проверьте значимость, отличие от конкурентов, доказательства и возможность выполнить обещание.','Учебный пример: сопоставляйте предложения конкурентов при одинаковых условиях.','Конкретное обещание требует проверки по фактическим обращениям.','Сравнивайте рекламные формулировки по качеству заявок и расходам.'],
['Учебный пример: разделите внутренние стороны бизнеса и внешние условия рынка.','Учебный пример: для анализа используйте данные обращений, отзывы и сведения о конкурентах.','Учебный пример: свяжите сильную сторону с возможностью и назначьте измеримое действие.','Назначьте ответственного и срок пересмотра результатов.'],
['Выберите тип сайта по задаче клиента и необходимым функциям.','Разделите разработку, содержание сайта и рекламные расходы.','До запуска проверьте формы, мобильную версию и доставку заявок.','В учебном примере 20 000 рублей расходов и 10 целевых заявок дают 2000 рублей за заявку.']
];
const positions=[[2,3,4,5],[1,3,4,6],[1,2,6,5]];
for(let ai=0;ai<articles.length;ai++){
 const a=articles[ai],dir=path.join(root,'blog',a.slug);
 for(let i=1;i<=4;i++)if(!fs.existsSync(path.join(dir,`${a.slug}-0${i}.png`)))throw Error(`Missing image ${a.slug} ${i}`);
 let body='<aside class="content-key-point"><p>Коротко</p><ul><li>'+a.lead+'</li></ul></aside>\n';
 a.sections.forEach(([heading,content],si)=>{
  body+=`<h2>${heading}</h2>\n${content}\n`;
  positions[ai].forEach((pos,ii)=>{if(si!==pos)return;let n=ii+1,base=`${a.slug}-0${n}`,caption=captions[ai][ii].replace(/20 000/g,'20&nbsp;000');body+=`<figure class="article-figure"><img src="${base}.png" alt="${caption}" width="1448" height="1086"${n===1?'':' loading="lazy" decoding="async"'} /><figcaption>${caption}</figcaption></figure>\n`;});
 });
 const values={SEO_TITLE:a.title,DESCRIPTION:a.description,SLUG:a.slug,OG_IMAGE:`${a.slug}/${a.slug}-01-1080.webp`,IMAGE_WIDTH:'1080',IMAGE_HEIGHT:'810',ASSET_VERSION:'20261126-related-binder',H1:a.h1,DATE_ISO:'2026-12-02',DATE_RU:'2 декабря 2026',LEAD:a.lead,ARTICLE_BODY:body};
 let html=template.replace(/\{\{([A-Z_]+)\}\}/g,(_,k)=>{if(!(k in values))throw Error(k);return values[k]});
 html=html.replace('</head>','  <meta property="article:modified_time" content="2026-12-02" />\n</head>');
 fs.writeFileSync(path.join(dir,'index.html'),html);
}
const archive=path.join(root,'blog/index.html');let html=fs.readFileSync(archive,'utf8');
const cards=articles.map(a=>`<div class="case-card-reveal"><article class="blog-card"><a class="blog-card__media" href="${a.slug}/" tabindex="-1" aria-hidden="true"><picture><source srcset="${a.slug}/${a.slug}-01-1080.webp" type="image/webp" /><img src="${a.slug}/${a.slug}-01.png" alt="${a.h1}" width="1080" height="810" loading="lazy" decoding="async" /></picture></a><div class="blog-card__body"><p class="blog-card__meta"><time datetime="2026-12-02">2 декабря 2026</time></p><h2 class="blog-card__title"><a href="${a.slug}/">${a.h1}</a></h2><p class="blog-card__text">${a.description}</p><a class="blog-card__link" href="${a.slug}/">Читать статью</a></div></article></div>`).join('\n');
if(articles.some(a=>html.includes(`href="${a.slug}/"`)))throw Error('Card already exists');
const marker='<div class="blog-list" data-blog-archive data-blog-page="1">';if(!html.includes(marker))throw Error('Archive marker missing');
fs.writeFileSync(archive,html.replace(marker,marker+'\n'+cards));
