'use strict';

const fs = require('fs');
const path = require('path');

const target = process.argv[2];
if (!target) {
  console.error('usage: node make-stress-folder.js <target-folder>');
  process.exit(1);
}

const marker = path.join(target, '.stress-folder');
const megabyte = 1024 * 1024;
const hugeFileBytes = 200 * megabyte;
const hugeFiles = ['huge-page.md', 'huge-text.txt', 'huge-table.csv', 'huge-binary.bin'];
const topFolders = 100;
const subFoldersPerFolder = 10;
const filesPerSubFolder = 10;
const smallFileNames = ['page-1.md', 'page-2.md', 'page-3.md', 'page-4.md', 'page-5.md', 'page-6.md', 'page-7.md', 'notes.txt', 'events.log', 'table.csv'];

if (fs.existsSync(target) && fs.readdirSync(target).length && !fs.existsSync(marker)) {
  console.error(target + ' is not empty and was not made by this script: pick another folder');
  process.exit(1);
}

function numbered(prefix, n) { return prefix + '-' + String(n).padStart(3, '0'); }

function megabyteOf(name) {
  if (name.endsWith('.bin')) return Buffer.alloc(megabyte, 0);
  const line = name.endsWith('.csv') ? 'id,name,value,comment\n' : 'A line of filler text for ' + name + ', repeated until the file is huge.\n';
  return Buffer.alloc(megabyte, line);
}

function writeHuge(name) {
  const file = path.join(target, name);
  if (fs.existsSync(file) && fs.statSync(file).size === hugeFileBytes) return;
  const chunk = megabyteOf(name), fd = fs.openSync(file, 'w');
  try {
    if (name.endsWith('.md')) fs.writeSync(fd, '# Huge page\n\n');
    let written = fs.fstatSync(fd).size;
    while (written < hugeFileBytes) written += fs.writeSync(fd, chunk, 0, Math.min(megabyte, hugeFileBytes - written));
  } finally { fs.closeSync(fd); }
}

function smallText(name, folder, sub) {
  if (name.endsWith('.md')) return '---\ntitle: ' + folder + ' ' + sub + ' ' + name.replace(/\.md$/, '') + '\ntags: [stress]\n---\n\nA small page in ' + folder + '/' + sub + '. Back to [[Home]].\n';
  if (name.endsWith('.csv')) return 'id,name\n1,' + folder + '\n2,' + sub + '\n';
  return 'A small text file in ' + folder + '/' + sub + '.\n';
}

fs.mkdirSync(target, { recursive: true });
fs.writeFileSync(marker, 'made by make-stress-folder.js\n');
fs.writeFileSync(path.join(target, 'Home.md'), '# Stress folder\n\n' + hugeFiles.length + ' files of 200 MB at the top, then ' + topFolders + ' folders of ' + subFoldersPerFolder + ' folders of ' + filesPerSubFolder + ' files.\n');
fs.writeFileSync(path.join(target, 'readme.txt'), 'Made by make-stress-folder.js to test how the wiki loads a big folder.\n');
hugeFiles.forEach(writeHuge);

for (let d = 1; d <= topFolders; d++) {
  const folder = numbered('folder', d);
  for (let s = 1; s <= subFoldersPerFolder; s++) {
    const sub = numbered('sub', s), dir = path.join(target, folder, sub);
    fs.mkdirSync(dir, { recursive: true });
    smallFileNames.slice(0, filesPerSubFolder).forEach(function (name) { fs.writeFileSync(path.join(dir, name), smallText(name, folder, sub)); });
  }
}

console.log('Wrote ' + target + ': ' + hugeFiles.length + ' files of 200 MB, ' + topFolders * subFoldersPerFolder + ' folders under ' + topFolders + ' top folders, ' + topFolders * subFoldersPerFolder * filesPerSubFolder + ' small files');
