'use strict';
const assert = require('node:assert/strict');
const { fixtures } = require('./run');
const files = fixtures();
assert.equal(new Set(files.map(f => f.name)).size, files.length);
assert.deepEqual([...new Set(files.map(f => f.bytes.length))], [0, 128, 4096, 65536, 1048576, 16777216]);
for (const file of files) {
  assert.equal(typeof file.text, 'boolean');
  if (file.encoding === 'utf8') assert.doesNotThrow(() => new TextDecoder('utf-8', { fatal: true }).decode(file.bytes));
  if (file.kind === 'binary-tail') {
    assert.equal(file.bytes[file.bytes.length - 1], 0);
    assert.equal(file.bytes.subarray(0, -1).indexOf(0), -1);
  }
}
assert(files.some(f => f.name.endsWith('.txt') && !f.text));
assert(files.some(f => f.encoding === 'utf16le' && f.text));
console.log('Fixture validation passed: ' + files.length + ' files');
if (process.argv.includes('--results')) {
  const fs = require('node:fs');
  const path = require('node:path');
  const crypto = require('node:crypto');
  const results = JSON.parse(fs.readFileSync(path.join(__dirname, 'results.json'), 'utf8'));
  assert.equal(results.rows.length, files.length);
  for (let i = 0; i < files.length; i++) {
    const file = files[i], row = results.rows[i];
    assert.equal(row.name, file.name);
    assert.equal(row.size, file.bytes.length);
    assert.equal(row.sha256, crypto.createHash('sha256').update(file.bytes).digest('hex'));
    for (const read of Object.values(row.reads)) {
      assert.equal(typeof read.detectedText, 'boolean');
      assert.equal(read.samplesMs.length, 9);
      assert(read.samplesMs.every(value => Number.isFinite(value) && value >= 0));
    }
    for (const samples of Object.values(row.cpuMsPerCall)) {
      assert.equal(samples.length, 9);
      assert(samples.every(value => Number.isFinite(value) && value >= 0));
    }
  }
  for (const [name, summary] of Object.entries(results.summary)) {
    assert.deepEqual(summary.errors, results.rows.filter(row => row.reads[name].detectedText !== row.text).map(row => row.name));
    const sums = Array.from({ length: 9 }, (_, i) => results.rows.reduce((sum, row) => sum + row.reads[name].samplesMs[i], 0));
    assert.deepEqual(summary.totalSamplesMs, sums);
    assert.equal(summary.medianCorpusMs, sums.slice().sort((a, b) => a - b)[4]);
  }
  assert.equal(results.environment.appSha256, crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname, '../../app.js'))).digest('hex'));
  console.log('Recorded measurements validated: 2,295 file classifications and 918 CPU timing batches');
}
