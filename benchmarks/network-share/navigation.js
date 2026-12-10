'use strict';
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '../..');
const baselineCommit = '2ec6734';
const baseline = execFileSync('git', ['show', baselineCommit + ':app.js'], { cwd: root, encoding: 'utf8' });
const current = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const variants = [{ name: 'baseline', limit: 8 }].concat([1, 2, 4, 8].map(limit => ({ name: 'paused-' + limit, limit })));
const reportPath = path.join(__dirname, 'navigation-results.json');
const preview = '<root>' + 'A'.repeat(788002) + '</root>';
assert.equal(Buffer.byteLength(preview), 788015);

function netem(delay) {
  execFileSync('docker', ['exec', 'wiki-network-lab', 'tc', 'qdisc', 'replace', 'dev', 'eth0', 'root', 'netem', 'delay', delay, 'rate', '0bit']);
}

function trialSource(variant) {
  const source = variant.name === 'baseline' ? baseline : current;
  const walkLimit = /const callsAtOnce = \d+;/, shareLimit = /const share = shareGate\(\d+\);/;
  assert(walkLimit.test(source) && shareLimit.test(source));
  const poll = /^    setInterval\(function \(\) \{ if \(Date\.now\(\) >= nextPoll.*$/m;
  assert(poll.test(source));
  return source.replace(walkLimit, 'const callsAtOnce = ' + variant.limit + ';').replace(shareLimit, 'const share = shareGate(' + variant.limit + ');').replace(poll, '');
}

function fixtures(base, name) {
  const folder = path.join(base, name);
  fs.mkdirSync(path.join(folder, 'A_Target'), { recursive: true });
  fs.writeFileSync(path.join(folder, 'Home.md'), '# Home\n\nNavigation benchmark');
  fs.writeFileSync(path.join(folder, 'A_Target/preview.xml'), preview);
  for (let d = 0; d < 8; d++) {
    const bulk = path.join(folder, 'B_Bulk' + d);
    fs.mkdirSync(bulk);
    for (let f = 0; f < 16; f++) fs.writeFileSync(path.join(bulk, 'p' + f + '.md'), '# Page\n\n' + 'x'.repeat(248));
  }
}

async function measure(parent, origin, variant, name) {
  await parent.evaluate(async () => {
    document.querySelectorAll('iframe').forEach(frame => frame.remove());
    await new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase('localwiki');
      request.onsuccess = resolve; request.onerror = reject; request.onblocked = () => reject(new Error('Previous wiki database is still open'));
    });
    localStorage.setItem('all-text', '1');
  });
  const src = origin + '/wiki/index.html?variant=' + variant.name + '&fixture=' + name + '#Home';
  const attached = parent.waitForEvent('frameattached');
  await parent.evaluate(src => { const frame = document.createElement('iframe'); frame.style.cssText = 'width:1200px;height:800px'; frame.src = src; document.body.appendChild(frame); }, src);
  const wiki = await attached;
  await wiki.waitForURL(src);
  await wiki.waitForSelector('#choose', { state: 'attached' });
  await wiki.evaluate(() => {
    document.querySelector('#showLoadLog').click();
    document.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    document.querySelector('#choose').click();
  });
  await wiki.waitForFunction(() => document.querySelector('a[data-slug="/A_Target/preview.xml"]') && document.querySelector('#refresh').classList.contains('scanning'), undefined, { timeout: 60000 });
  const pendingAtClick = await wiki.evaluate(() => {
    const pending = [...document.querySelector('#loadLog').children].filter(row => /(?:list folder|stat file).*not finished/.test(row.textContent)).length;
    document.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    location.hash = '#/A_Target/preview.xml';
    return pending;
  });
  assert(pendingAtClick > 0, 'Scan completed before the measured click');
  await wiki.waitForFunction(() => [...document.querySelector('#loadLog').children].some(row => /^shown  A_Target\/preview\.xml  /.test(row.textContent)), undefined, { timeout: 90000 });
  assert.equal(await wiki.locator('#page pre code').textContent(), preview);
  await wiki.waitForFunction(() => !document.querySelector('#refresh').classList.contains('scanning') && ![...document.querySelector('#loadLog').children].some(row => /not finished/.test(row.textContent)), undefined, { timeout: 90000 });
  const lines = await wiki.locator('#loadLog > div').allTextContents();
  const clickMs = Number(lines.find(line => /^shown  A_Target\/preview\.xml  /.test(line)).match(/  (\d+) ms after click/)[1]);
  const scanMs = Number(lines.find(line => /open folder  /.test(line)).match(/  (\d+) ms/)[1]);
  const stats = lines.filter(line => /^\s*stat file  /.test(line)).length;
  const listings = lines.filter(line => /^\s*list folder  /.test(line)).length;
  assert.equal(stats, 130); assert.equal(listings, 10);
  const selected = lines.filter(line => /(?:A_Target\/preview\.xml|wait for page)/.test(line));
  const searchReads = selected.filter(line => /^\s*read text for search  /.test(line)).length;
  if (variant.name !== 'baseline') assert.equal(searchReads, 0);
  return { clickMs, scanMs, pendingAtClick, stats, listings, searchReads, maxActive: Math.max(...lines.map(line => Number((/; io (\d+)/.exec(line) || [0, 0])[1]))), selected };
}

async function main() {
  let browser, server, created;
  const mounts = JSON.parse(execFileSync('docker', ['inspect', '--format', '{{json .Mounts}}', 'wiki-network-lab'], { encoding: 'utf8' }));
  const share = mounts.find(value => value.Destination === '/srv/wiki' && value.Type === 'bind');
  assert(share, 'Docker test share bind mount was not found');
  created = fs.mkdtempSync(path.join(share.Source, 'navigation-'));
  const report = { date: new Date().toISOString(), complete: false, baselineCommit, currentSha256: crypto.createHash('sha256').update(current).digest('hex'), delay: '100 ms outbound; unlimited bandwidth', rounds: 3, fixture: { files: 130, directories: 10, previewBytes: Buffer.byteLength(preview) }, periodicPolling: false, trials: [] };
  try {
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n');
    let parent;
    if (process.argv[2]) {
      browser = await chromium.connectOverCDP(process.argv[2]);
      parent = browser.contexts()[0].pages().find(page => page.url().startsWith('http://127.0.0.1:') && !page.url().includes('/wiki/'));
      assert(parent && await parent.evaluate(() => window.benchmarkRoot instanceof FileSystemDirectoryHandle), 'Select the mounted Docker share in the benchmark browser first');
    } else {
      server = http.createServer((request, response) => response.end('<title>Wiki navigation benchmark</title><button onclick="showDirectoryPicker({mode:\'read\'}).then(root=>{window.benchmarkRoot=root;document.querySelector(\'output\').textContent=root.name})">Select mounted Docker share</button><output></output>'));
      await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
      browser = await chromium.launch({ headless: false });
      parent = await browser.newPage(); await parent.goto('http://127.0.0.1:' + server.address().port);
      await parent.getByRole('button').click();
      console.log('Select the mounted Docker share in the folder picker.');
      await parent.waitForFunction(() => window.benchmarkRoot, undefined, { timeout: 0 });
    }
    report.browser = browser.version();
    const origin = new URL(parent.url()).origin;
    let activeVariant, activeFixture;
    await parent.route('**/wiki/**', async route => {
      const requested = new URL(route.request().url()).pathname.slice('/wiki/'.length);
      const file = path.resolve(root, requested);
      assert(file.startsWith(root + path.sep));
      const src = fs.existsSync(file) ? file : file + '.example'; // a fresh clone has the .example templates, not the real config.js/user.css
      if (requested === 'index.html') {
        const setup = '<script>window.showDirectoryPicker=async function(){return (await parent.benchmarkRoot.getDirectoryHandle(' + JSON.stringify(path.basename(created)) + ')).getDirectoryHandle(' + JSON.stringify(activeFixture) + ');};</script>';
        return route.fulfill({ contentType: 'text/html', body: fs.readFileSync(file, 'utf8').replace('<head>', '<head>' + setup) });
      }
      if (requested === 'app.js') return route.fulfill({ contentType: 'text/javascript', body: trialSource(activeVariant) });
      if (requested === 'config.js') return route.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(src, 'utf8') + '\nwindow.WIKI.foldersOpen=true;' });
      const type = file.endsWith('.js') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : 'application/octet-stream';
      await route.fulfill({ contentType: type, body: fs.readFileSync(src) });
    });
    netem('100ms');
    for (let round = 0; round < 3; round++) {
      const order = variants.slice(round).concat(variants.slice(0, round));
      for (const variant of order) {
        activeVariant = variant; activeFixture = 'round-' + round + '-' + variant.name;
        fixtures(created, activeFixture);
        const trial = { round, variant: variant.name, limit: variant.limit, ...await measure(parent, origin, variant, activeFixture) };
        report.trials.push(trial); fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n');
        console.log(JSON.stringify({ round, variant: variant.name, clickMs: trial.clickMs, scanMs: trial.scanMs, searchReads: trial.searchReads }));
      }
    }
    report.complete = true; fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n');
    console.log('Saved ' + reportPath);
  } finally {
    try { if (browser) await browser.close(); }
    finally { if (server) server.close(); try { netem('0ms'); } finally { fs.rmSync(created, { recursive: true }); } }
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
