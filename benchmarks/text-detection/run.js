'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');
const esbuild = require('esbuild');
const grab = require('../../test-grab');

function fixtures() {
  const files = [{ name: 'empty.unknown', bytes: Buffer.alloc(0), text: true, encoding: 'utf8', kind: 'empty' }];
  for (const size of [128, 4096, 65536, 1048576, 16777216]) {
    const add = (kind, ext, bytes, text, encoding) => files.push({ name: kind + '-' + size + '.' + ext, kind, bytes, text, encoding });
    const ascii = Buffer.alloc(size, 'a');
    const unicode = Buffer.alloc(size, ' ');
    const phrase = Buffer.from('Hello café 日本語 🌊\n');
    for (let i = 0; i + phrase.length <= size; i += phrase.length) phrase.copy(unicode, i);
    const utf16 = Buffer.alloc(size);
    utf16.writeUInt16LE(0xfeff, 0);
    for (let i = 2; i < size; i += 2) utf16.writeUInt16LE(65, i);
    const binary = Buffer.alloc(size);
    let seed = 123456;
    for (let i = 0; i < size; i++) { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; binary[i] = seed >>> 24; }
    const tail = Buffer.from(ascii); tail[size - 1] = 0;
    const gap = Buffer.from(ascii); gap[Math.min(256, size - 1)] = 0;
    const incomplete = Buffer.from(ascii); incomplete[size - 1] = 0xc3;
    add('ascii', 'txt', ascii, true, 'utf8');
    add('ascii-unknown', 'unknown', ascii, true, 'utf8');
    add('unicode', 'unknown', unicode, true, 'utf8');
    add('utf16', 'unknown', utf16, true, 'utf16le');
    add('binary', 'bin', binary, false, 'binary');
    add('binary-unknown', 'unknown', binary, false, 'binary');
    add('binary-disguised', 'txt', binary, false, 'binary');
    add('binary-tail', 'unknown', tail, false, 'binary');
    add('binary-gap', 'unknown', gap, false, 'binary');
    add('invalid-utf8-tail', 'unknown', incomplete, false, 'binary');
  }
  return files;
}

async function measure({ metadata, rounds }) {
  const files = Array.from(document.querySelector('input').files);
  const { isText, Buffer } = window.candidate;
  const ours = window.ours;
  const sampleSize = 4096;
  function byName(name) {
    if (/\.md$/i.test(name) || textExtRe.test(name)) return true;
    if (imgExtRe.test(name) || binaryExtRe.test(name)) return false;
    return null;
  }
  const methods = {
    'ours-4k': async file => ours(new Uint8Array(await file.slice(0, sampleSize).arrayBuffer())),
    'library-4k': async file => isText(null, Buffer.from(await file.slice(0, sampleSize).arrayBuffer())),
    'library-full': async file => isText(null, Buffer.from(await file.arrayBuffer())),
    'ours-auto': async file => byName(file.name) ?? methods['ours-4k'](file),
    'library-auto-4k': async file => isText(file.name) ?? methods['library-4k'](file)
  };
  const rows = [];
  for (let index = 0; index < files.length; index++) {
    const file = files[index];
    const bytes = new Uint8Array(await file.slice(0, sampleSize).arrayBuffer());
    const buffer = Buffer.from(bytes.buffer);
    const calls = { ours: () => ours(bytes), library: () => isText(null, buffer) };
    const cpu = { ours: [], library: [] };
    let sink = 0;
    for (const call of Object.values(calls)) for (let i = 0; i < 100; i++) sink += +call();
    for (let round = 0; round < rounds; round++) {
      for (const name of round % 2 ? ['library', 'ours'] : ['ours', 'library']) {
        const start = performance.now();
        for (let i = 0; i < 1000; i++) sink += +calls[name]();
        cpu[name].push((performance.now() - start) / 1000);
      }
    }
    const reads = {};
    const names = Object.keys(methods);
    for (const name of names) { await methods[name](file); reads[name] = { samplesMs: [], detectedText: null }; }
    for (let round = 0; round < rounds; round++) {
      const order = names.slice(round % names.length).concat(names.slice(0, round % names.length));
      for (const name of order) {
        const start = performance.now();
        const detected = await methods[name](file);
        reads[name].samplesMs.push(performance.now() - start);
        if (reads[name].detectedText !== null && reads[name].detectedText !== detected) throw new Error('Unstable classification');
        reads[name].detectedText = detected;
      }
    }
    rows.push({ ...metadata[index], cpuMsPerCall: cpu, reads, sink });
  }
  return { userAgent: navigator.userAgent, rows };
}

function median(values) { const sorted = values.slice().sort((a, b) => a - b); return sorted[Math.floor(sorted.length / 2)]; }

async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wiki-text-detection-'));
  let browser;
  try {
    const files = fixtures();
    for (const file of files) fs.writeFileSync(path.join(tmp, file.name), file.bytes);
    const bundle = await esbuild.build({
      stdin: { contents: "import { isText } from 'istextorbinary'; import { Buffer } from 'buffer'; window.candidate = { isText, Buffer };", resolveDir: __dirname },
      bundle: true, write: false, platform: 'browser', format: 'iife', alias: { path: require.resolve('path-browserify') }
    });
    browser = await chromium.launch();
    const page = await browser.newPage();
    await page.setContent('<input type="file" multiple>');
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    await page.addScriptTag({ path: path.join(__dirname, '../../vendor/istextorbinary.min.js') });
    const extracted = ['extRe', 'isTextSample', 'textExtRe', 'binaryExtRe'].map(grab).join('\n');
    const cfgPath = path.join(__dirname, '../../config.js'); const config = fs.readFileSync(fs.existsSync(cfgPath) ? cfgPath : cfgPath + '.example', 'utf8'); // the real config.js is the user's; a fresh clone only has the .example
    await page.addScriptTag({ content: config + '\n' + extracted + '\nconst imgExtRe = extRe(WIKI.imageExts); window.ours = isTextSample;' });
    await page.locator('input').setInputFiles(files.map(file => path.join(tmp, file.name)));
    const metadata = files.map(({ bytes, ...file }) => ({ ...file, size: bytes.length, sha256: crypto.createHash('sha256').update(bytes).digest('hex') }));
    const results = await page.evaluate(measure, { metadata, rounds: 9 });
    results.environment = { date: new Date().toISOString(), cpu: os.cpus()[0].model, platform: os.platform(), browser: browser.version(), library: JSON.parse(fs.readFileSync(path.join(__dirname, 'node_modules/istextorbinary/package.json'), 'utf8')).version, commit: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(), appSha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname, '../../app.js'))).digest('hex'), bundleBytes: bundle.outputFiles[0].contents.length, rounds: 9, cpuCallsPerRound: 1000 };
    results.summary = {};
    for (const name of Object.keys(results.rows[0].reads)) {
      const totalSamplesMs = Array.from({ length: 9 }, (_, i) => results.rows.reduce((sum, row) => sum + row.reads[name].samplesMs[i], 0));
      const errors = results.rows.filter(row => row.reads[name].detectedText !== row.text).map(row => row.name);
      results.summary[name] = { medianCorpusMs: median(totalSamplesMs), totalSamplesMs, errors };
    }
    results.cpuSummary = Object.fromEntries(['ours', 'library'].map(name => [name, { medianCorpusMs: median(Array.from({ length: 9 }, (_, i) => results.rows.reduce((sum, row) => sum + row.cpuMsPerCall[name][i], 0))) }]));
    fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify(results, null, 2) + '\n');
    console.log(JSON.stringify({ environment: results.environment, summary: results.summary, cpuSummary: results.cpuSummary }, null, 2));
  } finally {
    if (browser) await browser.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

module.exports = { fixtures };
if (require.main === module) main().catch(error => { console.error(error); process.exitCode = 1; });
