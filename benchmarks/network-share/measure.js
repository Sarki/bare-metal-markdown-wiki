'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');

const mounted = process.argv[2];
if (!mounted || !fs.statSync(mounted).isDirectory()) throw new Error('Pass the mounted wiki share directory');
const sizes = [512, 1024, 4096];
const profiles = [
  { name: 'baseline', args: ['delay', '0ms', 'rate', '0bit'] },
  { name: 'latency', args: ['delay', '100ms', 'rate', '0bit'] },
  { name: 'bandwidth', args: ['delay', '20ms', 'rate', '1mbit'] }
];

async function measure() {
  const browser = await chromium.launch();
  const results = [];
  try {
    for (const profile of profiles) {
      execFileSync('docker', ['exec', 'wiki-network-lab', 'tc', 'qdisc', 'replace', 'dev', 'eth0', 'root', 'netem', ...profile.args]);
      const page = await browser.newPage();
      await page.setContent('<input type="file" multiple>');
      const files = [];
      for (let round = 0; round < 6; round++) {
        for (const size of sizes) {
          files.push(path.join(mounted, profile.name, 'sample-' + size + '-' + round + '.unknown'));
        }
      }
      await page.locator('input').setInputFiles(files);
      const observations = await page.evaluate(async function (sizes) {
        const result = [];
        const files = Array.from(document.querySelector('input').files);
        for (let round = 0; round < 6; round++) {
          const order = sizes.slice(round % sizes.length).concat(sizes.slice(0, round % sizes.length));
          for (const size of order) {
            const file = files.find(function (file) { return file.name === 'sample-' + size + '-' + round + '.unknown'; });
            const start = performance.now();
            const bytes = await file.slice(0, size).arrayBuffer();
            const ms = performance.now() - start;
            if (bytes.byteLength !== size || !new Uint8Array(bytes).every(function (byte) { return byte === 65; })) {
              throw new Error('Unexpected sample contents');
            }
            result.push({ size: size, ms: ms });
          }
        }
        return result;
      }, sizes);
      const summary = sizes.map(function (size) {
        const times = observations.filter(function (value) { return value.size === size; }).map(function (value) { return value.ms; }).sort(function (a, b) { return a - b; });
        return {
          bytes: size,
          medianMs: Number(((times[2] + times[3]) / 2).toFixed(2)),
          minMs: Number(times[0].toFixed(2)),
          maxMs: Number(times[5].toFixed(2))
        };
      });
      results.push({ profile: profile.name, netem: profile.args, summary: summary, observations: observations });
      console.error(JSON.stringify({ profile: profile.name, summary: summary }));
      await page.close();
    }
    console.log(JSON.stringify({ browser: browser.version(), results: results }, null, 2));
  } finally {
    try { await browser.close(); }
    finally { execFileSync('docker', ['exec', 'wiki-network-lab', 'tc', 'qdisc', 'replace', 'dev', 'eth0', 'root', 'netem', 'delay', '0ms', 'rate', '0bit']); }
  }
}

measure().catch(function (error) { console.error(error); process.exitCode = 1; });
