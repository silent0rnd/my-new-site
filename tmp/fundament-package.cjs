const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');
const {parseHTML} = require('linkedom');
const root = path.resolve(__dirname, '..');
const source = 'C:/Users/user/Desktop/НОВЫЕ СТАТЬИ/prodvizhenie-stroitelstva-fundamentov';
const raw = fs.readFileSync(path.join(source, 'article.md'), 'utf8');
const clean = s => s.replace(/[\u2011\u2013\u2014]/g, '-');
const meta = Object.fromEntries(raw.match(/<SEO-META>([\s\S]*?)<\/SEO-META>/)[1].trim().split(/\r?\n/).map(s => {const i=s.indexOf(':'); return [s.slice(0,i),clean(s.slice(i+1).trim())];}));
const slug = meta.slug;
const dir = path.join(root,'blog',slug);
const specs = fs.readFileSync(path.join(source,'image-specs.md'),'utf8').split(/## IMAGE-SPEC-\d \| GENERATE/).slice(1).map(s => ({file:s.match(/Файл: `([^`]+)`/)[1],alt:clean(s.match(/Alt: (.+)/)[1]),caption:clean(s.match(/Подпись: (.+)/)[1])}));
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function typeset(s) {return clean(s).replace(/\d(?:[\d \u00a0]*\d)?/g, n => {const d=n.replace(/[ \u00a0]/g,''); return d.length>4 ? d.replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0') : d;}).replace(/(\d) (₽|%)/g,'$1\u00a0$2');}
function inline(s){return esc(typeset(s)).replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_,label,url)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');}
const body = raw.match(/<ARTICLE-BODY>([\s\S]*?)<\/ARTICLE-BODY>/)[1].trim();
const blocks=body.split(/\r?\n\s*\r?\n/);
assert.equal(blocks.shift(), '# '+meta.h1);
const lead=blocks.shift();
const rendered=[];
const expected=[{tag:'h1',text:meta.h1},{tag:'p',text:lead}];
let head=0;
function figure(n){const s=specs[n-1]; return `<figure class="article-figure"><img src="${s.file}" alt="${esc(s.alt)}" width="2896" height="2172" loading="lazy" decoding="async" /><figcaption>${inline(s.caption)}</figcaption></figure>`;}
for(const block of blocks){
  if(block.startsWith('При ограниченном бюджете'))rendered.push(figure(1));
  if(/^#{2,3} /.test(block)){
    const [,marks,text]=block.match(/^(#{2,3}) (.+)$/s); const tag='h'+marks.length;
    rendered.push(`<${tag} id="section-${++head}">${inline(text)}</${tag}>`); expected.push({tag,text});
  }else if(block.startsWith('|')){
    const rows=block.split(/\r?\n/).map(s=>s.trim().slice(1,-1).split('|').map(c=>c.trim()));
    const labels=rows.shift(); assert(rows.shift().every(c=>/^:?-+:?$/.test(c)));
    const row=(cells,tag)=>'<tr>'+cells.map((c,i)=>`<${tag}${tag==='td'?` data-label="${esc(typeset(labels[i]))}"`:''}>${inline(c)}</${tag}>`).join('')+'</tr>';
    rendered.push('<div class="article-table-wrap"><table class="article-table"><thead>'+row(labels,'th')+'</thead><tbody>'+rows.map(r=>row(r,'td')).join('')+'</tbody></table></div>');
    expected.push({tag:'table',cells:[labels,...rows].flat()});
  }else{
    const key=/^(В рабочем сценарии 40% квалификации|По окончании теста руководителю)/.test(block)?' class="content-key-point"':'';
    rendered.push(`<p${key}>${inline(block)}</p>`);expected.push({tag:'p',text:block});
  }
  if(block.startsWith('Гарантию описывайте так'))rendered.push(figure(2));
  if(block.startsWith('Пример стартового распределения месячного медиабюджета'))rendered.push(figure(3));
  if(block.startsWith('В карточке сделки храните источник'))rendered.push(figure(4));
  if(block.startsWith('В рабочем сценарии 40% квалификации'))rendered.push(figure(5));
}
const date='2026-12-18';
const cover=slug+'/'+specs[0].file.replace('.jpg','-1080.webp');
let html=fs.readFileSync(path.join(root,'.agents/skills/blog/templates/new-article.html'),'utf8');
const vals={SEO_TITLE:meta.seo_title,DESCRIPTION:meta.meta_description,SLUG:slug,H1:meta.h1,DATE_ISO:date,DATE_RU:'18 декабря 2026',ASSET_VERSION:'20261126-related-binder',OG_IMAGE:cover,IMAGE_WIDTH:'1080',IMAGE_HEIGHT:'810',LEAD:inline(lead),ARTICLE_BODY:rendered.join('\n')};
html=html.replace(/\{\{([A-Z0-9_]+)\}\}/g,(_,k)=>['LEAD','ARTICLE_BODY'].includes(k)?vals[k]:esc(vals[k]));
html=html.replace('<link rel="icon"', '<link rel="icon" href="/favicon.ico" sizes="any" />\n  <link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32" />\n  <link rel="icon"');
html=html.replace('<meta property="og:type"',`<meta property="article:published_time" content="${date}" />\n  <meta property="article:modified_time" content="${date}" />\n  <meta property="og:url" content="${meta.canonical}" />\n  <meta property="og:site_name" content="Naklikay.ru" />\n  <meta property="og:image:alt" content="${esc(specs[0].alt)}" />\n  <meta property="og:image:type" content="image/webp" />\n  <meta name="twitter:title" content="${esc(meta.seo_title)}" />\n  <meta name="twitter:description" content="${esc(meta.meta_description)}" />\n  <meta name="twitter:image" content="https://naklikay.ru/blog/${cover}" />\n  <meta property="og:type"`);
assert.equal((html.match(/<figure /g)||[]).length,5);
const norm=s=>clean(s).replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*\*/g,'').replace(/(\d)[ \u00a0]+(?=\d)/g,'$1').replace(/\s+/g,' ').trim();
function verify(content){
  const {document}=parseHTML(content);
  const article=document.querySelector('article.legal-document');
  const nodes=[...article.querySelectorAll('h1,h2,h3,p,table')].filter(n=>!n.closest('.article-meta,.article-breadcrumbs,.article-toc,.article-figure,.article-author,.related-articles,.partner-promo') && !n.closest('[data-partner-promo]') && !n.closest('aside'));
  const expectedNodes=nodes.slice(0,expected.length);
  assert.equal(expectedNodes.length,expected.length);
  expected.forEach((b,i)=>{
    const n=expectedNodes[i];assert.equal(n.localName,b.tag,`Block ${i}`);
    if(b.cells)assert.deepEqual([...n.querySelectorAll('th,td')].map(c=>norm(c.textContent)),b.cells.map(norm));
    else assert.equal(norm(n.textContent),norm(b.text),`Text block ${i}`);
  });
  assert.equal(document.querySelector('title').textContent,meta.seo_title);
  assert.equal(document.querySelector('meta[name=description]').getAttribute('content'),meta.meta_description);
  const links=[...body.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m=>[m[1],m[2]]);
  const actual=[...article.querySelectorAll('a')].filter(a=>!a.closest('nav,aside,.related-articles,[data-partner-promo],.partner-promo')).map(a=>[a.textContent,a.getAttribute('href')]);
  assert.deepEqual(actual.slice(0,links.length),links);
  specs.forEach((s,i)=>{const f=document.querySelectorAll('figure.article-figure')[i];assert.equal(f.querySelector('img').getAttribute('alt'),s.alt);assert.equal(norm(f.querySelector('figcaption').textContent),norm(s.caption));});
  const figs=[...article.querySelectorAll('figure.article-figure')];
  assert.equal(figs.length,5);
  assert.equal(figs[0].previousElementSibling.querySelector('table').localName,'table');
  assert(figs[0].nextElementSibling.textContent.startsWith('При ограниченном бюджете'));
  assert(figs[1].previousElementSibling.textContent.startsWith('Гарантию описывайте так'));
  assert(figs[2].previousElementSibling.textContent.startsWith('Пример стартового распределения месячного медиабюджета'));
  assert(figs[3].previousElementSibling.textContent.startsWith('В карточке сделки храните источник'));
  assert(figs[4].previousElementSibling.textContent.startsWith('В рабочем сценарии 40% квалификации'));
  assert.equal(document.querySelector('link[rel=canonical]').getAttribute('href'),meta.canonical);
  return {blocks:expected.length,tables:expected.filter(b=>b.tag==='table').length,links:links.length,figures:specs.length,positions:'ok'};
}
if(process.argv.includes('--verify')){console.log(JSON.stringify(verify(fs.readFileSync(path.join(dir,'index.html'),'utf8'))));process.exit();}
assert.equal(meta.canonical,`https://naklikay.ru/blog/${slug}/`);
assert(!fs.existsSync(path.join(dir,'index.html')),'Target exists');
assert(!fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').includes(`<loc>${meta.canonical}</loc>`));
const duplicates=[];
for(const item of fs.readdirSync(path.join(root,'blog'),{withFileTypes:true})){
  const file=path.join(root,'blog',item.name,'index.html');if(!item.isDirectory()||!fs.existsSync(file))continue;
  const doc=parseHTML(fs.readFileSync(file,'utf8')).document;
  if(doc.querySelector('title')?.textContent===meta.seo_title || doc.querySelector('h1')?.textContent===meta.h1 || doc.querySelector('meta[name=description]')?.getAttribute('content')===meta.meta_description) duplicates.push(item.name);
}
assert.deepEqual(duplicates,[]);
for(const [,url] of [...body.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)]){
  const u=new URL(url);assert.equal(u.hostname,'naklikay.ru');const p=path.join(root,decodeURIComponent(u.pathname),'index.html');assert(fs.existsSync(p),`Missing link ${url}`);
  if(u.hash)assert(parseHTML(fs.readFileSync(p,'utf8')).document.getElementById(u.hash.slice(1)));
}
console.log(JSON.stringify({preflight:'ok',...verify(html)}));
if(process.argv.includes('--stage'))fs.writeFileSync(path.join(__dirname,'fundament-article.html'),html);
if(!process.argv.includes('--write'))process.exit();
for(const s of specs)assert(fs.existsSync(path.join(dir,s.file)),`Missing illustration ${s.file}`);
fs.writeFileSync(path.join(dir,'index.html'),clean(html));
let card=fs.readFileSync(path.join(root,'.agents/skills/blog/templates/new-article-card.html'),'utf8');
card=card.replace(/\{\{([A-Z0-9_]+)\}\}/g,(_,k)=>esc(({...vals,CARD_WEBP:cover,CARD_IMAGE:cover,CARD_ALT:specs[0].alt})[k]));
card=clean(card).replace(/ <span aria-hidden="true">[^<]*<\/span>/g,'');
const archive=path.join(root,'blog/index.html');const archiveHtml=fs.readFileSync(archive,'utf8');const insertion=archiveHtml.indexOf('<div class="case-card-reveal">');assert(insertion>=0);
fs.writeFileSync(archive,archiveHtml.slice(0,insertion)+card+'\n'+archiveHtml.slice(insertion));
console.log('Article and archive card written');


