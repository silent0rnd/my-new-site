const fs = require('fs');
const path = require('path');
const write = fs.writeFileSync;
const root = path.resolve(__dirname, '..');
const target = 'prodvizhenie-proizvodstva-zhbi';
fs.writeFileSync = function(file, data, ...args) {
  const rel = path.relative(root, path.resolve(file)).replace(/\\/g, '/');
  if (/^blog\/[^/]+\/index\.html$/.test(rel) && rel !== `blog/${target}/index.html`) return;
  if ((rel === 'blog/index.html' || /^blog\/page\/\d+\/index\.html$/.test(rel)) && typeof data === 'string') {
    data = data.replace(/[\u2011\u2013\u2014]/g, '-').replace(/[\u2190-\u21ff\u27f0-\u27ff]/g, '').replace(/&(?:rarr|larr|harr);|&#(?:8594|8592|8596);/g, '');
  }
  return write.call(fs, file, data, ...args);
};
