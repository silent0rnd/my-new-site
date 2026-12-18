const fs=require('fs');
const path=require('path');
const sharp=require('sharp');
const assert=require('assert/strict');
const {validateIllustration}=require('../scripts/validate-blog-illustration');
(async()=>{
  const jobs=JSON.parse(fs.readFileSync(path.join(__dirname,'fundament-images.json'),'utf8'));
  const dir=path.resolve(__dirname,'../blog/prodvizhenie-stroitelstva-fundamentov');
  fs.mkdirSync(dir,{recursive:true});
  for(const job of jobs){
    const metadata=await sharp(job.source).metadata();
    assert.equal(metadata.width*3,metadata.height*4,'Source must be 4:3');
    const output=path.join(dir,job.name);
    await sharp(job.source).resize({width:2896,height:2172,fit:'inside',kernel:'lanczos3'}).jpeg({quality:93,chromaSubsampling:'4:4:4'}).toFile(output);
    const final=await sharp(output).metadata();
    assert.equal(final.width,2896);assert.equal(final.height,2172);assert.equal(final.format,'jpeg');
    await sharp(output).raw().toBuffer();
    const check=await validateIllustration(job.source);
    console.log(JSON.stringify({name:job.name,sourceDimensions:[metadata.width,metadata.height],master:[final.width,final.height],validator:check.errors,metrics:check.metrics}));
  }
})().catch(e=>{console.error(e);process.exitCode=1;});

