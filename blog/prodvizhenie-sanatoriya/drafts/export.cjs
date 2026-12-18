const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const sharp = require('sharp');
const generation = require('./image-generation.json');
const names = ['01-kanaly-sanatoriya', '02-auditoriya-sanatoriya', '03-yandex-direct-sanatoriy', '04-ekonomika-zaezda', '05-zagruzka-sanatoriya'];
(async () => {
  for (const [i, image] of generation.images.entries()) {
    const original = path.join(__dirname, names[i] + '.png');
    const master = path.join(__dirname, '..', names[i] + '.jpg');
    assert.ok(!fs.existsSync(original) && !fs.existsSync(master));
    fs.copyFileSync(image.source, original);
    const meta = await sharp(original).metadata();
    assert.equal(meta.width * 3, meta.height * 4, names[i]);
    await sharp(original).resize({width:2896, height:2172, fit:'inside', kernel:sharp.kernel.lanczos3}).jpeg({quality:93, chromaSubsampling:'4:4:4'}).toFile(master);
    const exported = await sharp(master).metadata();
    assert.equal(exported.width, 2896); assert.equal(exported.height, 2172);
    console.log(JSON.stringify({ file: path.basename(master), width:exported.width, height:exported.height, original: names[i] + '.png' }));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
