const fs = require('fs');
const path = require('path');
if(!/generate-blog-archive\.js$/.test(process.argv[1]||''))return;
const root=path.resolve(__dirname,'..');
const target=path.join(root,'blog/prodvizhenie-stroitelstva-fundamentov/index.html');
const nativeWrite=fs.writeFileSync;
const manifestPath=path.join(__dirname,"fundament-build-manifest.json");
const changed=fs.existsSync(manifestPath)?JSON.parse(fs.readFileSync(manifestPath,"utf8")).changed:[];
const skipped=[];
fs.writeFileSync=function(file,content,...args){
  const resolved=path.resolve(file);
  const relative=path.relative(root,resolved).replace(/\\/g,'/');
  const permitted=resolved===target || relative==='blog/index.html' || /^blog\/page\/\d+\/index\.html$/.test(relative) || relative==='sitemap.xml' || relative==='scripts/blog-related-topics.json';
  if(!permitted){skipped.push(relative);return;}
  let next=String(content).replace(/[\u2011\u2013\u2014]/g,'-').replace(/\s*<span aria-hidden="true">[\u2190-\u21ff]+<\/span>/g,'');
  if(fs.existsSync(resolved)&&fs.readFileSync(resolved,'utf8')===next)return;
  if(!changed.includes(relative))changed.push(relative);return nativeWrite.call(fs,file,next,...args);
};
process.on('exit',()=>{
  nativeWrite.call(fs,path.join(__dirname,'fundament-build-manifest.json'),JSON.stringify({changed,skippedUnrelated:[...new Set(skipped)]},null,2));
  console.log(JSON.stringify({scopedBuildChanged:changed.length,unrelatedPagesPreserved:new Set(skipped).size}));
});


