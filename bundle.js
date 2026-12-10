'use strict';
const fs = require('fs');
const path = require('path');
const { gzipSync } = require('fflate');
const { minify } = require('html-minifier-terser');

const root = __dirname;
const out = path.resolve(process.argv[2] || path.join(root, 'index-all.html'));
const FONTS = { woff2: { type: 'font/woff2', format: 'woff2' }, woff: { type: 'font/woff', format: 'woff' }, ttf: { type: 'font/ttf', format: 'truetype' } };

function source(file, closingTag) {
  const p = path.join(root, file); // config.js/user.css ship as .example: a fresh clone has no real file, so the bundle falls back to the example
  const text = fs.readFileSync(fs.existsSync(p) ? p : p + '.example', 'utf8');
  if (text.toLowerCase().includes(closingTag)) throw new Error(file + ' contains ' + closingTag + ', so it cannot be inlined');
  return text;
}

function embedFonts(css, cssFile) {
  const dir = path.dirname(path.join(root, cssFile));
  return css.replace(/src:([^;}]*)/g, (whole, list) => {
    const embedded = [...list.matchAll(/url\(([^)]+)\) format\("[^"]+"\)/g)]
      .map(([, url]) => ({ file: path.join(dir, url), font: FONTS[path.extname(url).slice(1)] }))
      .filter(({ file, font }) => font && fs.existsSync(file))
      .map(({ file, font }) => 'url(data:' + font.type + ';base64,' + fs.readFileSync(file).toString('base64') + ') format("' + font.format + '")');
    if (!embedded.length) throw new Error(cssFile + ': no font file to embed for src:' + list);
    return 'src:' + embedded.join(',');
  });
}

async function loadBundle() {
  try {
    if (typeof DecompressionStream === 'undefined') throw new Error('This browser cannot decompress the wiki. Use a current browser or open index.html.');
    const bytes = Uint8Array.from(atob(document.getElementById('wiki-payload').textContent), c => c.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const html = await new Response(stream).text();
    document.open();
    document.write(html);
    document.close();
  } catch (error) {
    document.getElementById('wiki-loading').textContent = 'Could not load the wiki: ' + error.message;
  }
}

async function bundle() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
    .replace('<script src="vendor/wunderbaum.min.js"></script>', function (script) { return '<template id="wunderbaum-license">' + source('vendor/wunderbaum.LICENSE', '</template') + '</template>' + script; })
    .replace('<script src="vendor/istextorbinary.min.js"></script>', function (script) { return '<template id="istextorbinary-license">' + source('vendor/istextorbinary.LICENSE', '</template') + '</template>' + script; })
    .replace(/<link rel="stylesheet" href="([^"]+)">/g, (whole, file) => '<style>' + embedFonts(source(file, '</style'), file) + '</style>')
    .replace(/<script src="([^"]+)"><\/script>/g, (whole, file) => file === 'data.js' ? whole : '<script>' + source(file, '</script') + '</script>');

  const minified = await minify(html, {
    collapseWhitespace: true,
    conservativeCollapse: true,
    removeComments: true,
    minifyCSS: true,
    minifyJS: true
  });
  const payload = Buffer.from(gzipSync(Buffer.from(minified), { level: 9, mtime: 0 })).toString('base64');
  const loader = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Local Wiki</title></head><body><p id="wiki-loading" role="status">Loading wiki…</p><noscript>Enable JavaScript to load the wiki.</noscript><script id="wiki-payload" type="application/gzip">' + payload + '</script><script>(' + loadBundle.toString() + ')();</script></body></html>';
  fs.writeFileSync(out, loader);
  console.log('Wrote ' + path.relative(process.cwd(), out) + ' (' + Buffer.byteLength(loader) + ' bytes)');
}

bundle().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
