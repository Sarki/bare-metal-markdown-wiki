'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const http = require('node:http');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');
const grab = require('../../test-grab');

const names = ['extRe', 'textExtRe', 'binaryExtRe', 'chromeSaveTempFile', 'listsAsText', 'isIndexed', 'pageNamed', 'readBeforeItChanged', 'statFile', 'watchedFile', 'looksLikeText', 'isTextSample', 'loadLive', 'landedOf', 'stampHeader', 'stampOf', 'placeListing', 'forgotten', 'forgetWhere', 'callsAtOnce', 'showAgainAfterGrowth', 'wholeWalk', 'leadsToFocus', 'inFront', 'closeness', 'nearFocus', 'inTurn', 'walkFolders', 'shareGate', 'focusScan', 'share', 'onShare', 'logged', 'logStep', 'looseStepsMax', 'bytesNote', 'endStep', 'stepText', 'addLogRow', 'isNotFoundErr', 'entriesOf', 'statOf'];

function scanner(source) {
  return `(function () {
    let extensionSamples = Object.create(null), liveHandle = null, scanCache = Object.create(null), IMAGES = Object.create(null), lastAction = 0;
    let shownPage = '', showAllText = true, loading = null, loadLog = [], looseSteps = [], loadLogOpen = false;
    const WIKI = {}, imgExtRe = /\\.(png|jpg|jpeg|gif|svg|webp)$/i;
    ${source}
    return async function (root) {
      extensionSamples = Object.create(null); liveHandle = null; scanCache = Object.create(null); loadLog = []; looseSteps = [];
      const load = { steps: [], alive: function () { return true; } };
      const walk = Object.assign({}, wholeWalk, { load });
      const started = performance.now();
      const live = await loadLive(root, null, walk);
      return { ms: performance.now() - started, textPaths: live.texts.filter(file => file.isText !== false).map(file => file.path), statted: Object.values(live.cache).filter(file => file.ms !== 0).length, listed: Object.keys(live.listed).length };
    };
  })()`;
}

async function runTrial({ variant, scenario, delayMs }) {
  const counts = { lists: 0, stats: 0, samples: 0, sampleBytes: 0 };
  const wait = async () => { if (delayMs) await new Promise(done => setTimeout(done, delayMs)); };
  const key = scenario.kind + '-' + scenario.count + '-' + (scenario.extensions || 0);
  window.fixtureRoots = window.fixtureRoots || new Map();
  if (!window.fixtureRoots.has(key)) {
    const storage = await navigator.storage.getDirectory();
    const root = await storage.getDirectoryHandle(key, { create: true });
    for (let start = 0; start < scenario.count; start += 8) {
      await Promise.all(Array.from({ length: Math.min(8, scenario.count - start) }, async (_, offset) => {
        const i = start + offset;
        const parent = await root.getDirectoryHandle('Folder' + Math.floor(i / 100), { create: true });
        let extension;
        if (scenario.kind === 'repeated') extension = 'unknown' + (i % scenario.extensions);
        else if (scenario.kind === 'unique') extension = 'unknown' + i;
        else if (scenario.kind === 'extensionless') extension = '';
        else extension = i % 4 === 0 ? 'txt' : i % 4 === 1 ? 'bin' : 'unknown' + i % 2;
        const name = 'file' + String(i).padStart(5, '0') + (extension ? '.' + extension : '');
        const file = await parent.getFileHandle(name, { create: true });
        const writer = await file.createWritable();
        const bytes = new Uint8Array(16384); if (i % 2 === 0) bytes.fill(97);
        await writer.write(bytes); await writer.close();
      }));
    }
    window.fixtureRoots.set(key, root);
  }
  function wrap(handle) {
    if (handle.kind === 'directory') return {
      name: handle.name, kind: handle.kind,
      async *values() { counts.lists++; await wait(); for await (const entry of handle.values()) yield wrap(entry); }
    };
    return {
      name: handle.name, kind: handle.kind,
      async getFile() {
        counts.stats++; await wait();
        const backing = await handle.getFile();
        return {
          size: backing.size, lastModified: backing.lastModified,
          slice(start, end) {
            const part = backing.slice(start, end);
            return { async arrayBuffer() { counts.samples++; counts.sampleBytes += part.size; await wait(); return part.arrayBuffer(); } };
          }
        };
      }
    };
  }
  const root = wrap(window.fixtureRoots.get(key));
  const result = await window.scanners[variant](root);
  return { ...result, counts };
}

function median(values) { return values.slice().sort((a,b) => a-b)[Math.floor(values.length / 2)]; }

async function main() {
  const baselineCommit = 'f524aad940283aeb9966243155371a34995ebd7d';
  const baseline = execFileSync('git', ['show', baselineCommit + ':app.js'], { encoding: 'utf8' });
  const current = fs.readFileSync(path.join(__dirname, '../../app.js'), 'utf8');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wiki-scan-benchmark-'));
  let browser;
  const server = http.createServer((request, response) => { response.end('<html><title>Scan benchmark</title></html>'); });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  try {
    const grabFile = path.join(tmp, 'grab.js');
    fs.writeFileSync(grabFile, fs.readFileSync(path.join(__dirname, '../../test-grab.js')));
    fs.writeFileSync(path.join(tmp, 'app.js'), baseline);
    const grabBaseline = require(grabFile);
    const extracted = { baseline: names.map(grabBaseline).join('\n'), shortcut: names.concat(['idleWork', 'idleIn', 'idleAfterMs', 'tokenWhenIdle', 'extensionVerdict']).map(grab).join('\n') };
    browser = await chromium.launch();
    const page = await browser.newPage();
    await page.goto('http://127.0.0.1:' + server.address().port);
    await page.addScriptTag({ path: path.join(__dirname, '../../vendor/istextorbinary.min.js') });
    await page.addScriptTag({ content: 'window.scanners = { baseline: ' + scanner(extracted.baseline) + ', shortcut: ' + scanner(extracted.shortcut) + ' };' });
    const scenarios = [
      { name: '100 files, 2 unknown extensions', kind: 'repeated', count: 100, extensions: 2, delayMs: 0 },
      { name: '1000 files, 2 unknown extensions', kind: 'repeated', count: 1000, extensions: 2, delayMs: 0 },
      { name: '1000 files, 20 unknown extensions', kind: 'repeated', count: 1000, extensions: 20, delayMs: 0 },
      { name: '1000 files, unique unknown extensions', kind: 'unique', count: 1000, delayMs: 0 },
      { name: '1000 files, no extensions', kind: 'extensionless', count: 1000, delayMs: 0 },
      { name: '1000 files, half known extensions', kind: 'mixed', count: 1000, extensions: 2, delayMs: 0 },
      { name: '1000 files, 2 unknown extensions, simulated 5 ms operations', kind: 'repeated', count: 1000, extensions: 2, delayMs: 5 },
      { name: '1000 files, unique extensions, simulated 5 ms operations', kind: 'unique', count: 1000, delayMs: 5 }
    ];
    const results = { environment: { date: new Date().toISOString(), cpu: os.cpus()[0].model, browser: browser.version(), baselineCommit, currentAppSha256: crypto.createHash('sha256').update(current).digest('hex'), trials: 5, storage: 'Chromium origin-private filesystem', fileBytes: 16384, sampledBytes: 4096 }, scenarios: [] };
    for (const scenario of scenarios) {
      const trials = { baseline: [], shortcut: [] };
      for (let round = -1; round < 5; round++) {
        const order = round % 2 === 0 ? ['baseline', 'shortcut'] : ['shortcut', 'baseline'];
        const pair = {};
        for (const variant of order) {
          const sample = await page.evaluate(runTrial, { variant, scenario, delayMs: scenario.delayMs });
          const expectedStats = scenario.kind === 'mixed' ? scenario.count * 3 / 4 : scenario.count;
          assert.equal(sample.counts.stats, expectedStats);
          assert.equal(sample.statted, expectedStats);
          assert.equal(sample.listed, 1 + Math.ceil(scenario.count / 100));
          assert.equal(sample.counts.lists, sample.listed);
          assert.equal(sample.textPaths.length, scenario.count / 2);
          assert(Number.isFinite(sample.ms) && sample.ms > 0);
          const baselineReads = scenario.kind === 'mixed' ? scenario.count / 2 : scenario.count;
          const expectedReads = variant === 'baseline' ? baselineReads : scenario.extensions || scenario.count;
          assert.equal(sample.counts.samples, expectedReads);
          assert.equal(sample.counts.sampleBytes, expectedReads * 4096);
          pair[variant] = sample.textPaths;
          if (round >= 0) trials[variant].push({ ms: sample.ms, counts: sample.counts });
        }
        assert.deepEqual(pair.shortcut, pair.baseline);
      }
      const baselineMs = median(trials.baseline.map(sample => sample.ms));
      const shortcutMs = median(trials.shortcut.map(sample => sample.ms));
      results.scenarios.push({ ...scenario, baselineMs, shortcutMs, speedup: baselineMs / shortcutMs, reductionPercent: (1 - shortcutMs / baselineMs) * 100, trials });
      console.log(scenario.name + ': ' + baselineMs.toFixed(1) + ' -> ' + shortcutMs.toFixed(1) + ' ms (' + (baselineMs / shortcutMs).toFixed(2) + 'x)');
    }
    fs.writeFileSync(path.join(__dirname, 'scan-results.json'), JSON.stringify(results, null, 2) + '\n');
  } finally {
    if (browser) await browser.close();
    await new Promise(done => server.close(done));
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
