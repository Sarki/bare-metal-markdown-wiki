'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const vm = require('vm');
const { gunzipSync } = require('zlib');


async function test() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bundle-'));
  const out = path.join(tmp, 'index-all.html');
  const repoFile = f => { const p = path.join(__dirname, f); return fs.existsSync(p) ? p : p + '.example'; }; // the real config.js/user.css are the user's; a fresh clone only has the .example
  const read = f => fs.readFileSync(repoFile(f), 'utf8');
  const sources = ['index.html', 'app.js', 'config.js', 'style.css', 'user.css'];
  const before = sources.map(read);
  execFileSync(process.execPath, [path.join(__dirname, 'bundle.js'), out], { stdio: 'inherit' });
  const packed = fs.readFileSync(out, 'utf8');
  function unpack(html) {
    const payload = html.match(/<script id="wiki-payload" type="application\/gzip">([^<]+)<\/script>/);
    return payload ? gunzipSync(Buffer.from(payload[1], 'base64')).toString('utf8') : html;
  }
  const html = unpack(packed);

  let bad = 0, total = 0;
  function check(name, ok) { total++; if (!ok) { bad++; console.log('FAIL: ' + name); } }

  check('bundle compresses the assembled document by at least half', Buffer.byteLength(packed) < Buffer.byteLength(html) / 2);

  const scriptSrcs = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]*)"/g)].map(m => m[1]);
  check('only data.js is loaded by src, got ' + JSON.stringify(scriptSrcs), JSON.stringify(scriptSrcs) === '["data.js"]');
  check('no stylesheet links remain', !/<link\b[^>]*rel="stylesheet"/.test(html));
  function libraryAfterLicense(licenseId) {
    const embedded = html.match(new RegExp('id="?' + licenseId + '"?>[\\s\\S]*?</template><script>([\\s\\S]*?)</script>'));
    const context = { navigator: { userAgent: '' } };
    context.window = context; context.self = context;
    if (embedded) vm.runInNewContext(embedded[1], context);
    return context;
  }
  const tree = libraryAfterLicense('wunderbaum-license');
  check('Wunderbaum and its license are embedded', typeof (tree.mar10 && tree.mar10.Wunderbaum) === 'function' && html.includes('Copyright (c) 2021-2025 Martin Wendt'));
  const detector = libraryAfterLicense('istextorbinary-license');
  check('text detector and dependency licenses are embedded', typeof (detector.WikiTextDetector && detector.WikiTextDetector.isText) === 'function' && html.includes('istextorbinary 9.5.0') && html.includes('buffer 6.0.3'));
  check('no katex font file urls remain', !/url\(fonts\//.test(html));
  check('katex fonts are embedded', /url\(data:font\/woff2;base64,/.test(html));

  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).filter(Boolean);
  check('all inline scripts parse', scripts.length > 0 && scripts.every(s => { new vm.Script(s); return true; }));
  check('bundling leaves source files untouched', sources.every((f, i) => read(f) === before[i]));

  const copy = path.join(tmp, 'repo');
  fs.cpSync(__dirname, copy, { recursive: true, filter: f => !f.includes(path.sep + '.git') && !f.includes(path.sep + '.codegraph') && !f.includes(path.sep + 'node_modules') && !f.endsWith('KaTeX_AMS-Regular.woff2') }); // .codegraph is a local tool index like .git: copying it races its watcher and adds nothing to the test
  let missingFont = null;
  try { execFileSync(process.execPath, [path.join(copy, 'bundle.js'), path.join(tmp, 'broken.html')], { stdio: 'pipe', env: { ...process.env, NODE_PATH: path.join(__dirname, 'node_modules') } }); }
  catch (e) { missingFont = e.stderr.toString(); }
  check('a font with no file to embed fails the bundle', missingFont !== null && missingFont.includes('KaTeX_AMS-Regular'));
  const fixtureHtml = '<!doctype html><html><head><link rel="stylesheet" href="style.css"></head><body>    <div id="result">Hello world</div>    <script src="app.js"></script><script src="data.js"></script></body></html>';
  const fixtureScript = 'globalThis.result = ' + ' '.repeat(1000) + '"Hello world";';
  const fixtureCss = 'body { ' + ' '.repeat(1000) + 'color: red; }';
  fs.writeFileSync(path.join(copy, 'index.html'), fixtureHtml);
  fs.writeFileSync(path.join(copy, 'app.js'), fixtureScript);
  fs.writeFileSync(path.join(copy, 'style.css'), fixtureCss);
  execFileSync(process.execPath, [path.join(copy, 'bundle.js'), out], { stdio: 'inherit', env: { ...process.env, NODE_PATH: path.join(__dirname, 'node_modules') } });
  const fixtureBundle = fs.readFileSync(out, 'utf8');
  for (const file of ['index.html', 'app.js', 'style.css']) fs.utimesSync(path.join(copy, file), 123456789, 123456789);
  execFileSync(process.execPath, [path.join(copy, 'bundle.js'), out], { cwd: tmp, stdio: 'inherit', env: { ...process.env, NODE_PATH: path.join(__dirname, 'node_modules'), TZ: 'Pacific/Honolulu' } });
  check('identical sources produce identical bytes regardless of file dates, working directory and time zone', fs.readFileSync(out, 'utf8') === fixtureBundle);
  const minified = unpack(fixtureBundle);
  check('bundle removes unnecessary markup, script and style whitespace', Buffer.byteLength(minified) < Buffer.byteLength(fixtureHtml + fixtureScript + fixtureCss) / 2);
  const context = {};
  for (const [, script] of minified.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) vm.runInNewContext(script, context);
  check('minified script preserves string contents and execution', context.result === 'Hello world');
  check('minified markup preserves visible text', minified.includes('>Hello world</div>'));
  check('minified styles preserve the rule', /body\{color:(?:red|#f00)\}/.test(minified));
  const loaderScript = [...packed.matchAll(/<script\b(?![^>]*type=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('');
  async function runLoader(payload, decompressor) {
    const events = [], status = { textContent: '' };
    const document = {
      getElementById(id) { return id === 'wiki-payload' ? { textContent: payload } : status; },
      open() { events.push('open'); },
      write(text) { events.push(text); },
      close() { events.push('close'); }
    };
    await vm.runInNewContext(loaderScript, { document, Uint8Array, atob, Blob, Response, DecompressionStream: decompressor });
    return { events, status: status.textContent };
  }
  const payload = packed.match(/<script id="wiki-payload" type="application\/gzip">([^<]+)<\/script>/)[1];
  const gzip = Buffer.from(payload, 'base64');
  check('gzip header has a fixed timestamp and platform', gzip.readUInt32LE(4) === 0 && gzip[9] === 3);
  const loaded = await runLoader(payload, DecompressionStream);
  check('loader restores the complete document in parser order', loaded.events.length === 3 && loaded.events[0] === 'open' && loaded.events[1] === html && loaded.events[2] === 'close');
  const unsupported = await runLoader(payload, undefined);
  check('unsupported browsers get an actionable error', unsupported.events.length === 0 && unsupported.status.includes('open index.html'));
  const corrupt = await runLoader('broken!', DecompressionStream);
  check('corrupt payload reports an error without replacing the document', corrupt.events.length === 0 && corrupt.status.startsWith('Could not load the wiki:'));
  fs.rmSync(tmp, { recursive: true, force: true });

  if (bad) { console.log(bad + ' failed'); process.exit(1); }
  console.log('test-bundle: ' + total + '/' + total + ' passed');

}

test().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
