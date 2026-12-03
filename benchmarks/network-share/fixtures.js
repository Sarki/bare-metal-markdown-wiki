'use strict';
const fs = require('node:fs');
const path = require('node:path');

const root = process.argv[2];
if (!root) throw new Error('Pass a directory for generated fixtures');
for (const profile of ['baseline', 'latency', 'bandwidth']) {
  const dir = path.join(root, profile);
  fs.mkdirSync(dir, { recursive: true });
  for (const size of [512, 1024, 4096]) {
    for (let round = 0; round < 6; round++) {
      fs.writeFileSync(path.join(dir, 'sample-' + size + '-' + round + '.unknown'), Buffer.alloc(131072, 65), { flag: 'wx' });
    }
  }
}
fs.writeFileSync(path.join(root, 'Home.md'), '# Network test\n\nLocal SMB fixture.\n', { flag: 'wx' });
