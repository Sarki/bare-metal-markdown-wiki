'use strict';
const fs = require('fs');
const path = require('path');

async function main() {
  const root = process.argv[2];
  if (!root) throw new Error('Usage: node benchmarks/build-sidebar.js <unpacked wunderbaum 0.15.0 package>');
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  if (pkg.version !== '0.15.0') throw new Error('Expected Wunderbaum 0.15.0');
  const functions = require('./baseline-sidebar');
  const runner = fs.readFileSync(path.join(__dirname, 'sidebar.js'), 'utf8').replace('ORIGINAL_FUNCTIONS', functions);
  const css = fs.readFileSync(path.join(root, 'dist/wunderbaum.css'), 'utf8').replace(/\/\*# sourceMappingURL=.*?\*\//g, '');
  const js = fs.readFileSync(path.join(root, 'dist/wunderbaum.umd.min.js'), 'utf8').replace(/\/\/# sourceMappingURL=.*/g, '');
  const license = fs.readFileSync(path.join(root, 'LICENSE'), 'utf8');
  const appCss = fs.readFileSync(path.join(__dirname, 'baseline-style.css'), 'utf8');
  const html = '<!doctype html><meta charset="utf-8"><title>Standalone sidebar benchmark</title>' +
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; connect-src \'none\'">' +
    '<style>' + appCss + '\n' + css + '\nbody{display:block;padding:20px;overflow:auto}#host{position:relative;width:340px;height:600px;overflow:auto;border:1px solid #888}#tree{position:relative;min-height:100%;width:100%}pre{white-space:pre-wrap}button{margin:8px}.bench-collapsed::before{content:"▸"}.bench-expanded::before{content:"▾"}</style>' +
    '<h1>Standalone sidebar benchmark</h1><p>Read-only sidebar; generated data; no filesystem or page rendering. Network access is blocked by policy.</p><button id="run">Run benchmark</button><pre id="status">Ready</pre><div id="host"><div id="tree" class="tree"></div></div><pre id="results"></pre>' +
    '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script><script>' + runner.replace(/<\/script/gi, '<\\/script') + '</script><details><summary>Wunderbaum license</summary><pre>' + license.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</pre></details>';
  fs.writeFileSync(path.join(__dirname, 'sidebar.html'), html);
  console.log('Wrote benchmarks/sidebar.html (' + Buffer.byteLength(html) + ' bytes)');
}
main().catch(function (e) { console.error(e); process.exitCode = 1; });
