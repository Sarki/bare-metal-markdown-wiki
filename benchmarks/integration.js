'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');

async function main() {
  const root = path.join(__dirname, '..');
  const baseline = '50427d2b2266e2dd218517183a81bbdaffe1350e';
  const repoFile = f => { const p = path.join(root, f); return fs.existsSync(p) ? p : p + '.example'; }; // config.js/user.css ship as .example templates; the real ones are the user's
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wiki-integration-benchmark-'));
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const results = [];
  try {
    for (const variant of ['baseline', 'integrated']) {
      const folder = path.join(tmp, variant); fs.mkdirSync(folder);
      for (const name of ['index.html', 'app.js', 'style.css', 'config.js', 'user.css']) {
        const content = variant === 'baseline' && ['index.html', 'app.js', 'style.css'].includes(name) ? execFileSync('git', ['show', baseline + ':' + name], { cwd: root }) : fs.readFileSync(repoFile(name));
        fs.writeFileSync(path.join(folder, name), content);
      }
      fs.appendFileSync(path.join(folder, 'config.js'), '\nWIKI.tocSide="left";WIKI.foldersOpen=false;');
      fs.symlinkSync(path.join(root, 'vendor'), path.join(folder, 'vendor'), 'dir');
      const pages = Array.from({ length: 10000 }, function (_, i) {
        const slug = 'Folder' + String(Math.floor(i / 100)).padStart(4, '0') + '/Page' + String(i).padStart(6, '0');
        return { slug: slug, mtime: 1, content: Buffer.from('# ' + slug.split('/').pop() + '\n\n## Section\n\nBody').toString('base64') };
      });
      fs.writeFileSync(path.join(folder, 'data.js'), 'window.PAGES_BUNDLED=' + JSON.stringify(pages) + ';window.IMAGES_BUNDLED={};');
      for (let trial = 0; trial < 3; trial++) {
        const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
        const errors = [], remoteRequests = [];
        page.on('pageerror', function (e) { errors.push(e.message); });
        page.on('request', function (r) { if (/^https?:/.test(r.url())) remoteRequests.push(r.url()); });
        await page.goto(pathToFileURL(path.join(folder, 'index.html')).href + '#Folder0000%2FPage000000');
        await page.waitForSelector('a[data-slug="Folder0000/Page000000"]');
        const samples = await page.evaluate(async function () {
          const samples = [];
          for (let i = 1; i <= 22; i++) {
            await new Promise(requestAnimationFrame);
            const slug = 'Folder0000/Page' + String(i).padStart(6, '0');
            const start = performance.now();
            await new Promise(function (done) {
              window.addEventListener('hashchange', function () { queueMicrotask(done); }, { once: true });
              location.hash = '#' + encodeURIComponent(slug);
            });
            document.getElementById('tree').getBoundingClientRect();
            document.getElementById('page').getBoundingClientRect();
            if (document.querySelector('#page h1').textContent !== slug.split('/').pop()) throw new Error('Navigation did not finish');
            if (i > 2) samples.push(performance.now() - start);
            await new Promise(requestAnimationFrame);
          }
          return { timings: samples, elements: document.getElementById('tree').querySelectorAll('*').length, userAgent: navigator.userAgent };
        });
        if (errors.length || remoteRequests.length) throw new Error(JSON.stringify({ errors, remoteRequests }));
        results.push(Object.assign({ variant, trial, remoteRequests: remoteRequests.length }, samples));
        await page.close();
      }
    }
    const summary = ['baseline', 'integrated'].map(function (variant) {
      const group = results.filter(function (r) { return r.variant === variant; });
      const times = group.flatMap(function (r) { return r.timings; }).sort(function (a, b) { return a - b; });
      return { variant, samples: times.length, medianMs: (times[29] + times[30]) / 2, p95Ms: times[Math.ceil(times.length * 0.95) - 1], sidebarElements: group[0].elements };
    });
    const output = { date: new Date().toISOString(), baseline, pages: 10000, summary, results };
    fs.writeFileSync(path.join(__dirname, 'integration-results.json'), JSON.stringify(output, null, 2) + '\n');
    console.table(summary);
  } finally { await browser.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
}
main().catch(function (e) { console.error(e); process.exitCode = 1; });
