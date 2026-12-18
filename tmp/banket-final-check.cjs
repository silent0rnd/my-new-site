const fs=require('fs');
const path=require('path');
const assert=require('assert/strict');
const sharp=require('sharp');
const {parseHTML}=require('linkedom');
(async()=>{
  const root=path.resolve(__dirname,'..');
  const slug='prodvizhenie-banketnogo-zala';
  const url=`http://127.0.0.1:8000/blog/${slug}/`;
  const response=await fetch(url);assert.equal(response.status,200);assert.equal(response.url,url);
  const html=await response.text();
  const {document}=parseHTML(html);
  const article=document.querySelector('article.legal-document');
  const figures=[...article.querySelectorAll('figure.article-figure')];
  assert.equal(figures.length,4);
  const names=['01-istochniki-klientov','02-yandex-direct','03-kvalifikatsiya-i-bron','04-prognoz-byudzheta'];
  const resourceUrls=[];
  for(let i=0;i<4;i++){
    const f=figures[i];const img=f.querySelector('img');assert.equal(img.getAttribute('src'),names[i]+'.jpg');
    const sourceMeta=await sharp(path.join(root,'blog',slug,img.getAttribute('src'))).metadata();
    assert.deepEqual([sourceMeta.width,sourceMeta.height],[2896,2172]);
    resourceUrls.push(new URL(img.getAttribute('src'),url));
    const variants=f.querySelector('source').getAttribute('srcset').split(',').map(s=>s.trim().split(/\s+/));
    assert.deepEqual(variants.map(v=>v[1]),['640w','1080w','1720w']);
    for(let n=0;n<3;n++){
      assert.equal(variants[n][0],`${names[i]}-${[640,1080,1720][n]}.webp`);
      const m=await sharp(path.join(root,'blog',slug,variants[n][0])).metadata();assert.deepEqual([m.width,m.height],[[640,480],[1080,810],[1720,1290]][n]);
      resourceUrls.push(new URL(variants[n][0],url));
    }
  }
  assert.equal(figures[0].previousElementSibling.querySelector('table').localName,'table');
  assert(figures[0].nextElementSibling.textContent.includes('Яндекс Карты и 2ГИС'));
  assert(figures[1].nextElementSibling.textContent.startsWith('Сколько стоит реклама'));
  assert(figures[2].previousElementSibling.textContent.startsWith('Менеджер при первом контакте'));
  assert(figures[2].nextElementSibling.textContent.startsWith('Сравнивайте источники по когортам'));
  assert(figures[3].previousElementSibling.textContent.startsWith('Формулы: количество лидов'));
  assert(figures[3].nextElementSibling.textContent.startsWith('При рабочем сценарии конверсия'));
  const toc=[...article.querySelectorAll('[data-article-anchor]')];for(const a of toc)assert(document.getElementById(a.getAttribute('href').slice(1)));
  const source=fs.readFileSync('C:/Users/user/Desktop/НОВЫЕ СТАТЬИ/prodvizhenie-banketnogo-zala/article.md','utf8');
  const internal=[...source.matchAll(/\[[^\]]+\]\((https:\/\/naklikay\.ru[^)]+)\)/g)].map(m=>new URL(m[1]).pathname);
  for(const p of internal)resourceUrls.push(new URL(p,url));
  const fetched=[];
  for(let offset=0;offset<resourceUrls.length;offset+=3){
    fetched.push(...await Promise.all(resourceUrls.slice(offset,offset+3).map(async u=>{const r=await fetch(u,{method:'HEAD'});assert.equal(r.status,200,u.href);assert.equal(r.url,u.href);return u.pathname;})));
  }
  const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'banket-build-manifest.json'),'utf8'));
  const files=[...new Set([...manifest.changed,'tmp/banket-package.cjs','tmp/banket-build-scope.cjs','tmp/banket-export.cjs','tmp/banket-final-check.cjs','tmp/banket-images.json','tmp/banket-build-manifest.json'])];
  const forbidden=/[\u2011\u2013\u2014\u2190-\u21ff\u27f0-\u27ff]|&(?:rarr|larr|harr|rightarrow|leftarrow);|(?:-->|<--|->|<-)(?![^<]*>)/u;
  for(const file of files){
    let value=fs.readFileSync(path.join(root,file),'utf8');
    if(file.endsWith('.html'))value=value.replace(/<!--[\s\S]*?-->/g,'');
    const checkPattern=file.endsWith('.cjs')?/[\u2011\u2013\u2014\u2190-\u21ff\u27f0-\u27ff]/u:forbidden;
    assert(!checkPattern.test(value),`Forbidden dash or arrow in ${file}`);
  }
  const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');assert.equal(sitemap.split(`<loc>https://naklikay.ru/blog/${slug}/</loc>`).length-1,1);
  assert(!/<SEO-META>|<ARTICLE-BODY>|IMAGE-SPEC|\{\{[A-Z0-9_]+\}\}/.test(html));
  console.log(JSON.stringify({http:response.status,sourceImages:4,webp:12,httpResources:fetched.length,tocAnchors:toc.length,figurePositions:'ok',textFilesChecked:files.length,sitemap:'URL added and verified',changed:manifest.changed}));
})().catch(e=>{console.error(e);process.exitCode=1;});
