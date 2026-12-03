'use strict';
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

async function build() {
  const root = path.resolve(__dirname, '../..');
  const result = await esbuild.build({
    stdin: {
      contents: "import { isText } from 'istextorbinary'; import { Buffer } from 'buffer'; export { isText }; export function isTextSample(bytes) { return isText(null, Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength)); }",
      resolveDir: __dirname
    },
    bundle: true,
    write: false,
    platform: 'browser',
    format: 'iife',
    globalName: 'WikiTextDetector',
    minify: true,
    legalComments: 'none',
    metafile: true,
    alias: { path: require.resolve('path-browserify') }
  });
  const packages = new Set();
  for (const input of Object.keys(result.metafile.inputs)) {
    const match = input.match(/node_modules\/([^/]+)\//);
    if (match) packages.add(match[1]);
  }
  const licenses = Array.from(packages).sort().map(function (name) {
    const dir = path.join(__dirname, 'node_modules', name);
    const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    const license = fs.readdirSync(dir).find(function (file) { return /^license(\.|$)/i.test(file); });
    return name + ' ' + pkg.version + '\n\n' + fs.readFileSync(path.join(dir, license), 'utf8');
  });
  fs.writeFileSync(path.join(root, 'vendor/istextorbinary.min.js'), result.outputFiles[0].text);
  fs.writeFileSync(path.join(root, 'vendor/istextorbinary.LICENSE'), licenses.join('\n\n'));
}
build().catch(function (error) { console.error(error); process.exitCode = 1; });
