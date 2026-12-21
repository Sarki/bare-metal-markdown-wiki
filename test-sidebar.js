'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');
const repoFile = f => { const p = path.join(__dirname, f); return fs.existsSync(p) ? p : p + '.example'; }; // config.js/user.css ship as .example templates; the real ones are the user's

function installFolder() {
  let modified = Date.now();
  function entry(text) { return { text: text, modified: ++modified }; }
  const files = { 'Home.md': entry('# Live home\n\n## Live section\n\nLive content'), Guides: { 'A.md': entry('# Zed\n\n## Guide section\n\nGuide content'), 'B.md': entry('# Alpha'), 'notes.txt': entry('plain text'), 'archive.mdb': entry('BINARY_ONLY_SECRET') }, Empty: {} };
  function directory(items, name) {
    return {
      kind: 'directory', name: name,
      async queryPermission() { return 'granted'; },
      async requestPermission() { return 'granted'; },
      async *values() {
        for (const key of Object.keys(items)) yield items[key].text !== undefined ? file(items, key) : directory(items[key], key);
      },
      async getDirectoryHandle(key, options) {
        if (!Object.hasOwn(items, key)) { if (!(options && options.create)) throw new DOMException('Missing directory', 'NotFoundError'); items[key] = {}; }
        return directory(items[key], key);
      },
      async getFileHandle(key, options) {
        if (!Object.hasOwn(items, key)) { if (!(options && options.create)) throw new DOMException('Missing file', 'NotFoundError'); items[key] = entry(''); }
        return file(items, key);
      },
      async removeEntry(key) { delete items[key]; }
    };
  }
  function file(items, key) {
    return {
      kind: 'file', name: key,
      async getFile() { return new File([items[key].text], key, { lastModified: items[key].modified }); },
      async createWritable() {
        let text = '';
        return { async write(value) { text = typeof value === 'string' ? value : await value.text(); }, async close() { items[key] = entry(text); } };
      }
    };
  }
  window.testFiles = files;
  window.showDirectoryPicker = async function () { return directory(files, 'Test folder'); };
}

async function assertExpander(page, open) {
  const shape = await page.locator('[data-folder="Folder0000"] .wb-expander').evaluate(function (e) {
    const style = getComputedStyle(e, '::before');
    const matrix = new DOMMatrix(style.transform === 'none' ? undefined : style.transform);
    return { solid: parseFloat(style.borderLeftWidth) > 0 && style.borderLeftStyle === 'solid', x: matrix.a, y: matrix.b };
  });
  assert(shape.solid && Math.abs(shape.x - (open ? 0 : 1)) < 0.01 && Math.abs(shape.y - (open ? 1 : 0)) < 0.01, open ? 'open folder triangle must point down' : 'closed folder triangle must point right');
}

const shows = function (page, title) { return page.waitForFunction(function (t) { const h = document.querySelector('#page h1'); return h && h.textContent === t; }, title); };
const settle = function (page) { return page.waitForTimeout(300); };
const longHeading = 'Configuring the replication topology across availability zones and regions';
const F0 = '[data-folder="Folder0000"]';
const link = function (slug) { return 'a[data-slug="' + slug + '"]'; };

const searchKey = function (page) { return page.evaluate(function () { return /Mac|iPhone|iPad/.test(navigator.platform); }).then(function (mac) { return mac ? 'Meta+k' : 'Control+k'; }); };

const regressionChecks = [
  ['moving row focus with an arrow key must not open a page', {}, async function (page, { wiki }) {
    await page.goto(wiki);
    await page.locator(F0 + ' .folder-label').click();
    await page.locator(link('Folder0000/Page000001')).click();
    await shows(page, 'Page000001');
    const before = await page.evaluate(function () { return { hash: location.hash, entries: history.length }; });
    await page.locator('#treeRows').focus();
    await page.keyboard.press('ArrowUp');
    await settle(page);
    const after = await page.evaluate(function () { return { hash: location.hash, entries: history.length }; });
    if (after.hash !== before.hash) return 'ArrowUp alone went ' + before.hash + ' -> ' + after.hash + ', history ' + before.entries + ' -> ' + after.entries;
    await page.keyboard.press('Enter');
    await shows(page, 'Page000000');
  }],
  ['typing a letter in the focused tree must not open a page', {}, async function (page, { wiki }) {
    await page.goto(wiki + '#Folder0000%2FPage000002');
    await shows(page, 'Page000002');
    await page.locator('#treeRows').focus();
    await page.keyboard.press('p');
    await settle(page);
    const hash = await page.evaluate(function () { return location.hash; });
    if (hash !== '#Folder0000%2FPage000002') return 'typing "p" went to ' + hash;
  }],
  ['Escape on a focused sidebar link must still close the drawer', { width: 390, height: 844 }, async function (page, { wiki }) {
    await page.goto(wiki + '#Folder0000%2FPage000000');
    await shows(page, 'Page000000');
    await page.locator('#menuBtn').click();
    await page.locator(link('Folder0000/Page000001')).focus();
    await page.keyboard.press('Escape');
    if (await page.evaluate(function () { return document.body.classList.contains('nav-open'); })) return 'drawer still open after Escape';
  }],
  ['the search shortcut must still work from a focused sidebar link', {}, async function (page, { wiki }) {
    await page.goto(wiki + '#Folder0000%2FPage000000');
    await shows(page, 'Page000000');
    await page.locator(link('Folder0000/Page000001')).focus();
    await page.keyboard.press(await page.evaluate(function () { return /Mac|iPhone|iPad/.test(navigator.platform); }) ? 'Meta+k' : 'Control+k');
    const focused = await page.evaluate(function () { return document.activeElement.id; });
    if (focused !== 'search') return 'focus is on "' + focused + '", not the search box';
  }],
  ['a hand-closed folder holding the last clicked row must stay closed across a rebuild', {}, async function (page, { wiki }) {
    await page.goto(wiki);
    await page.locator(F0 + ' .folder-label').click();
    await page.locator(link('Folder0000/Page000000')).click();
    await shows(page, 'Page000000');
    await page.locator(F0 + ' .folder-label').click();
    await page.waitForSelector(F0 + '[aria-expanded="false"]');
    await page.selectOption('#sortBy', 'name');
    await settle(page);
    if (await page.locator(F0).getAttribute('aria-expanded') !== 'false') return 'Folder0000 reopened after the re-sort';
  }],
  ['a hand-closed folder must stay closed when the page with a focused contents row is left', {}, async function (page, { wiki }) {
    await page.goto(wiki);
    await page.locator(F0 + ' .folder-label').click();
    await page.locator(link('Folder0000/Page000000')).click();
    await shows(page, 'Page000000');
    await page.locator('#tree .toclink').click();
    await page.locator(F0 + ' .folder-label').click();
    await page.waitForSelector(F0 + '[aria-expanded="false"]');
    await page.evaluate(function () { location.hash = '#Folder0001%2FPage000100'; });
    await shows(page, 'Page000100');
    await settle(page);
    if (await page.locator(F0).getAttribute('aria-expanded') !== 'false') return 'Folder0000 reopened after navigating away';
  }],
  ['after arrow keys moved focus to a row, clicking that row must open it, on its link or beside it', {}, async function (page, { wiki }) {
    for (const where of ['link', 'beside']) {
      await page.goto(wiki);
      await page.locator(F0 + ' .folder-label').click();
      await page.locator(link('Folder0000/Page000001')).click();
      await shows(page, 'Page000001');
      await page.locator('#treeRows').focus();
      await page.keyboard.press('ArrowUp');
      await settle(page);
      const pre = await page.evaluate(function () { return { h1: document.querySelector('#page h1').textContent, focused: !!document.querySelector('#treeRows .wb-row.wb-focus a[data-slug="Folder0000/Page000000"]') }; });
      if (pre.h1 !== 'Page000001') return 'ArrowUp alone already showed ' + pre.h1 + ', so the click proves nothing';
      if (!pre.focused) return 'ArrowUp did not move row focus to Page000000';
      if (where === 'link') await page.locator(link('Folder0000/Page000000')).click();
      else {
        const spot = await page.locator(link('Folder0000/Page000000')).evaluate(function (a) { const r = a.closest('.wb-row').getBoundingClientRect(), x = a.getBoundingClientRect().left - 8, y = r.top + r.height / 2; return { x: x, y: y, onLink: !!document.elementFromPoint(x, y).closest('a,button') }; });
        if (spot.onLink) return 'the point beside the link is on a link or button, so this half proves nothing';
        await page.mouse.click(spot.x, spot.y);
      }
      try { await shows(page, 'Page000000'); } catch (error) { return 'clicking the keyboard-focused row (' + where + ') left ' + await page.locator('#page h1').textContent() + ' on screen'; }
    }
  }],
  ['a folder opened only by the shown page closes again when another folder\'s page is opened', {}, async function (page, { nested }) {
    await page.goto(nested + '#Outer%2FInner%2FDeep');
    await shows(page, 'Deep');
    await page.waitForSelector('#tree .toclink');
    await page.locator('#tree .toclink').click();
    await settle(page);
    await page.evaluate(function () { location.hash = '#Other%2FElse'; });
    await shows(page, 'Else');
    await settle(page);
    if (await page.locator('[data-folder="Outer"]').getAttribute('aria-expanded') !== 'false') return 'Outer stayed open, so revealing the active row was recorded as a manual open';
  }],
  ['an empty wiki must say so in the sidebar, once', {}, async function (page, { emptyWiki }) {
    await page.goto(emptyWiki);
    await page.waitForSelector('#treeRows', { state: 'attached' });
    await settle(page);
    const text = await page.locator('#tree').innerText();
    const count = (text.match(/No pages|Aucune page/g) || []).length;
    if (count !== 1) return 'the message appears ' + count + ' times in ' + JSON.stringify(text);
  }],
  ['a truncated contents row must carry its full text as a tooltip', {}, async function (page, { wiki }) {
    await page.goto(wiki + '#Folder0000%2FPage000000');
    await page.waitForSelector('#tree .toclink');
    const row = await page.locator('#tree .toclink').evaluate(function (a) { return { cut: a.scrollWidth > a.clientWidth, tip: a.title || a.closest('.wb-title').title || a.closest('.wb-row').title }; });
    if (!row.cut) return 'the contents row is not truncated, so this check proves nothing';
    if (row.tip !== longHeading) return 'heading is cut off and its tooltip is ' + JSON.stringify(row.tip);
  }],
  ['the tree grid must have an accessible name', {}, async function (page, { wiki }) {
    await page.goto(wiki);
    await page.waitForSelector('#treeRows[role="treegrid"]');
    const name = await page.locator('#treeRows').getAttribute('aria-label');
    if (name !== 'Pages') return 'role="treegrid" aria-label is ' + JSON.stringify(name);
  }],
  ['a 320 x 256 viewport (1280 x 1024 at 400 %) must leave at least two tree rows', { width: 320, height: 256 }, async function (page, { wiki }) {
    await page.goto(wiki + '#Folder0000%2FPage000000');
    await shows(page, 'Page000000');
    await page.locator('#menuBtn').click();
    await settle(page);
    const size = await page.evaluate(function () { return { rows: document.getElementById('treeRows').clientHeight, sidebar: document.getElementById('sidebar').clientHeight, scrolls: getComputedStyle(document.getElementById('sidebar')).overflowY }; });
    if (size.rows < 68) return 'tree is ' + size.rows + ' px tall in a ' + size.sidebar + ' px drawer whose overflow is ' + size.scrolls;
  }],
  ['a 320 x 256 drawer with tags must keep two tree rows without covering the tags', { width: 320, height: 256 }, async function (page, { tagged }) {
    await page.goto(tagged + '#Folder0000%2FPage000000');
    await shows(page, 'Page000000');
    await page.locator('#menuBtn').click();
    await settle(page);
    const m = await page.evaluate(function () { const rows = document.getElementById('treeRows').getBoundingClientRect(), tags = document.getElementById('tags').getBoundingClientRect(), s = document.getElementById('sidebar'); return { rows: Math.round(rows.height), tags: Math.round(tags.height), overlap: Math.round(rows.bottom - tags.top), sideways: s.scrollWidth > s.clientWidth && getComputedStyle(s).overflowX !== 'hidden' }; });
    if (!m.tags) return 'the fixture shows no tags, so this check proves nothing';
    if (m.rows < 68) return 'tree is ' + m.rows + ' px tall';
    if (m.overlap > 0) return 'tree rows overlap the tags by ' + m.overlap + ' px';
    if (m.sideways) return 'the drawer scrolls sideways';
    for (const target of ['#tags .tag', '#treeRows ' + link('Folder0000/Page000001')]) {
      try { await page.locator(target).first().click({ trial: true, timeout: 1500 }); } catch (error) { return target + ' cannot be clicked: ' + ((error.message.match(/<[^>]+>[^\n]* intercepts pointer events/) || [error.message.split('\n')[0]])[0]).slice(0, 120); }
    }
  }],
  ['Enter right after focus enters a fresh tree must open the first row', {}, async function (page, { toplevel }) {
    await page.goto(toplevel);
    await page.waitForSelector(link('Alpha'));
    await settle(page);
    await page.locator('#treeRows').focus();
    await page.keyboard.press('Enter');
    await settle(page);
    const hash = await page.evaluate(function () { return location.hash; });
    if (hash !== '#Alpha') return 'the first Enter left the hash at ' + JSON.stringify(hash);
  }],
  ['keys pressed in an empty tree must not raise page errors', {}, async function (page, { emptyWiki }) {
    const errors = [];
    page.on('pageerror', function (error) { errors.push(error.message); });
    await page.goto(emptyWiki);
    await page.waitForSelector('#treeRows', { state: 'attached' });
    await settle(page);
    await page.locator('#treeRows').focus();
    for (const key of ['ArrowDown', 'Enter', 'a']) await page.keyboard.press(key);
    await settle(page);
    if (errors.length) return errors.length + ' page errors, first: ' + errors[0];
  }],
  ['Escape and the search shortcut must work with focus on a tree row reached by arrow keys', { width: 390, height: 844 }, async function (page, { wiki }) {
    await page.goto(wiki + '#Folder0000%2FPage000000');
    await shows(page, 'Page000000');
    await page.locator('#menuBtn').click();
    await page.locator('#treeRows').focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press(await searchKey(page));
    const focused = await page.evaluate(function () { return document.activeElement.id; });
    if (focused !== 'search') return 'the search shortcut left focus on "' + focused + '"';
    await page.locator('#treeRows').focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Escape');
    if (await page.evaluate(function () { return document.body.classList.contains('nav-open'); })) return 'drawer still open after Escape';
  }],
  ['data-scheme must name the mode on screen: system, the theme button or a forced one', {}, async function (page, { wiki, forcedLight }) {
    const scheme = function () { return page.evaluate(function () { return document.documentElement.dataset.scheme; }); };
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(wiki);
    if (await scheme() !== 'dark') return 'a dark system painted data-scheme="' + await scheme() + '"';
    await page.locator('#themeBtn').click();
    if (await scheme() !== 'light') return 'the Light button left data-scheme="' + await scheme() + '"';
    await page.locator('#themeBtn').click();
    if (await scheme() !== 'dark') return 'the Dark button left data-scheme="' + await scheme() + '"';
    await page.emulateMedia({ colorScheme: 'light' });
    await settle(page);
    if (await scheme() !== 'dark') return 'a light system outranked the Dark button';
    await page.locator('#themeBtn').click();
    if (await scheme() !== 'light') return 'System stopped following the light system';
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(forcedLight);
    const forced = await page.evaluate(function () { return { scheme: document.documentElement.dataset.scheme, owner: document.documentElement.hasAttribute('data-owner-theme'), btn: getComputedStyle(document.getElementById('themeBtn')).display }; });
    if (forced.scheme !== 'light' || !forced.owner || forced.btn !== 'none') return 'a forced light mode said ' + JSON.stringify(forced);
  }],
  ['the caret of the browsed document sits inside its haze, seam and all', {}, async function (page, { wiki }) {
    await page.goto(wiki + '#Folder0000%2FPage000000');
    await page.waitForSelector('#tree a[data-slug].active');
    const m = await page.evaluate(function () {
      const row = document.querySelector('#tree a[data-slug].active').closest('.wb-row');
      const exp = row.querySelector('.wb-expander'), a = row.querySelector('a.active');
      const er = exp.getBoundingClientRect(), ar = a.getBoundingClientRect();
      return { painted: getComputedStyle(exp).backgroundColor !== 'rgba(0, 0, 0, 0)', seam: Math.round(er.right) === Math.round(ar.left), squared: getComputedStyle(a).borderTopLeftRadius === '0px' };
    });
    if (!m.painted) return 'the caret of the browsed row is bare, outside the haze';
    if (!m.seam) return 'the caret cell and the haze pill do not meet: ' + JSON.stringify(m);
    if (!m.squared) return 'the haze still curves away from the caret: ' + JSON.stringify(m);
  }],
  ['a TOC click lands its title clear of the sticky crumb bar and lights the entry clicked, the last one too', {}, async function (page, { tall }) {
    await page.goto(tall + '#Tall');
    await page.waitForSelector('#tree .toclink');
    const links = page.locator('#tree .toclink');
    const n = await links.count();
    for (let i = 0; i < n; i++) {
      const link = links.nth(i);
      const label = (await link.textContent()).trim();
      const href = await link.getAttribute('href');
      await link.click();
      await page.waitForTimeout(900); // the smooth scroll has to settle before measuring
      const verdict = await page.evaluate(function (arg) {
        const c = document.getElementById('content').getBoundingClientRect();
        const h = document.getElementById(arg.id);
        const crumb = document.querySelector('.breadcrumbs').getBoundingClientRect();
        const active = document.querySelector('#tree .toclink.active');
        if (!h) return 'no heading for ' + arg.href;
        if (Math.round(h.getBoundingClientRect().top - c.top) < Math.round(crumb.bottom - c.top)) return arg.label + ' lands behind the crumb bar';
        if (!active || active.textContent.trim() !== arg.label) return 'clicked ' + arg.label + ' but ' + (active ? active.textContent.trim() : 'nothing') + ' is lit';
        return '';
      }, { id: href.slice(1), label: label, href: href });
      if (verdict) return verdict;
    }
  }]
];

async function runRegressionChecks(browser, tmp) {
  function site(name, pages, userCss) {
    const dir = path.join(tmp, name); fs.mkdirSync(dir);
    for (const file of ['index.html', 'app.js', 'config.js', 'style.css', 'user.css']) fs.copyFileSync(repoFile(file), path.join(dir, file));
    fs.appendFileSync(path.join(dir, 'config.js'), '\nWIKI.tocSide="left";WIKI.foldersOpen=false;');
    if (userCss) fs.appendFileSync(path.join(dir, 'user.css'), '\n' + userCss);
    fs.symlinkSync(path.join(__dirname, 'vendor'), path.join(dir, 'vendor'), 'dir');
    fs.writeFileSync(path.join(dir, 'data.js'), 'window.PAGES_BUNDLED=' + JSON.stringify(pages.map(function (p) { return { slug: p[0], mtime: 1, content: Buffer.from(p[1]).toString('base64') }; })) + ';window.IMAGES_BUNDLED={};');
    return pathToFileURL(path.join(dir, 'index.html')).href;
  }
  const wiki = site('regressions', [0, 1, 2, 100, 101, 102].map(function (i) {
    const name = 'Page' + String(i).padStart(6, '0');
    return ['Folder' + String(Math.floor(i / 100)).padStart(4, '0') + '/' + name, '# ' + name + '\n\n## ' + longHeading + '\n\nBody'];
  }));
  const nested = site('nested', [['Outer/Inner/Deep', '# Deep\n\n## ' + longHeading + '\n\nBody'], ['Outer/Top', '# Top'], ['Other/Else', '# Else']]);
  const tagged = site('tagged', [0, 1, 2, 100, 101, 102].map(function (i) {
    const name = 'Page' + String(i).padStart(6, '0');
    return ['Folder' + String(Math.floor(i / 100)).padStart(4, '0') + '/' + name, (i === 0 ? '---\ntags: alpha, beta, gamma\n---\n' : '') + '# ' + name + '\n\n## ' + longHeading + '\n\nBody'];
  }));
  const toplevel = site('toplevel', [['Alpha', '# Alpha'], ['Beta', '# Beta']]);
  const emptyWiki = site('empty', []);
  const forcedLight = site('forced-light', [['Home', '# Home']], ':root { color-scheme: light; }');
  let tallMd = '# Tall\n\nIntro.\n\n'; // tall enough to overflow, short enough below the last heading that the page bottom caps its landing
  for (let s = 1; s <= 6; s++) tallMd += '## Section ' + s + '\n\n' + Array.from({ length: 12 }, function (_, i) { return 'Paragraph ' + s + '.' + i + '.'; }).join('\n\n') + '\n\n';
  const tall = site('tall', [['Tall', tallMd]]);
  const defects = [];
  for (const [name, opts, run] of regressionChecks) {
    const page = await browser.newPage({ locale: 'en-US', viewport: { width: opts.width || 1280, height: opts.height || 800 } });
    page.setDefaultTimeout(5000);
    let verdict;
    try { verdict = await run(page, { wiki: wiki, nested: nested, emptyWiki: emptyWiki, tagged: tagged, toplevel: toplevel, forcedLight: forcedLight, tall: tall }); } catch (error) { verdict = 'check could not finish: ' + error.message.split('\n')[0]; }
    if (verdict) defects.push(name + ': ' + verdict);
    await page.close();
  }
  assert.equal(defects.length, 0, defects.join('\n'));
}

async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wiki-sidebar-'));
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  try {
    for (const file of ['index.html', 'app.js', 'config.js', 'style.css', 'user.css']) fs.copyFileSync(repoFile(file), path.join(tmp, file));
    fs.appendFileSync(path.join(tmp, 'config.js'), '\nWIKI.tocSide="left";WIKI.foldersOpen=false;');
    fs.symlinkSync(path.join(__dirname, 'vendor'), path.join(tmp, 'vendor'), 'dir');
    const pages = [];
    for (let i = 0; i < 10000; i++) {
      const slug = 'Folder' + String(Math.floor(i / 100)).padStart(4, '0') + '/Page' + String(i).padStart(6, '0');
      pages.push({ slug: slug, mtime: 1, content: Buffer.from((i === 0 ? '---\ntags: selected\n---\n' : '') + '# ' + slug.split('/').pop() + '\n\n## Section\n\nBody').toString('base64') });
    }
    fs.writeFileSync(path.join(tmp, 'data.js'), 'window.PAGES_BUILT_AT=1772600000;window.PAGES_BUNDLED=' + JSON.stringify(pages) + ';window.IMAGES_BUNDLED={};');
    const page = await browser.newPage({ locale: 'en-US', viewport: { width: 1280, height: 800 } });
    page.setDefaultTimeout(5000);
    const errors = [];
    const remoteRequests = [];
    page.on('pageerror', function (error) { errors.push(error.message); });
    page.on('request', function (request) { if (/^https?:/.test(request.url())) remoteRequests.push(request.url()); });
    await page.goto(pathToFileURL(path.join(tmp, 'index.html')).href);
    await page.waitForSelector("#tree .wb-node-list .wb-row", { timeout: 5000 });
    assert((await page.locator('#mode').getAttribute('title') || '').indexOf('Bundled snapshot built') === 0, 'the source badge must say when the snapshot was built');
    assert(await page.locator('.folder-label').first().evaluate(function (label) { const row = label.closest('.wb-row').getBoundingClientRect(), text = label.getBoundingClientRect(); return text.width > 0 && text.top >= row.top && text.bottom <= row.bottom; }), 'row labels must fit inside their painted row');
    assert(await page.locator("#tree .wb-node-list .wb-row").count() < 60, "a large sidebar must render only viewport rows");
    await assertExpander(page, false);
    await page.locator('[data-folder="Folder0000"] .folder-label').click();
    await assertExpander(page, true);
    await page.locator('a[data-slug="Folder0000/Page000000"]').click();
    await page.waitForFunction(function () { return document.querySelector('#page h1').textContent === 'Page000000'; });
    await page.waitForSelector('#tree .toclink');
    assert.equal(await page.locator('#tree a[aria-current="page"]').getAttribute('data-slug'), 'Folder0000/Page000000');
    await page.evaluate(function () { document.getElementById('treeRows').retained = true; });
    await page.locator('a[data-slug="Folder0000/Page000001"]').click();
    await page.waitForFunction(function () { return document.querySelector('#page h1').textContent === 'Page000001'; });
    assert(await page.evaluate(function () { return document.getElementById('treeRows').retained; }), 'navigation must retain the tree');
    await page.goBack();
    await page.waitForFunction(function () { return document.querySelector('#page h1').textContent === 'Page000000'; });
    await page.goForward();
    await page.waitForFunction(function () { return document.querySelector('#page h1').textContent === 'Page000001'; });
    await page.locator('#tree .toclink').click();
    assert.equal(new URL(page.url()).hash, '#Folder0000%2FPage000001');
    await page.selectOption('#sortBy', 'name');
    await page.waitForFunction(function () { return document.querySelector('a[data-slug="Folder0000/Page000001"]').textContent === 'Page000001.md'; });
    await page.locator('[data-folder="Folder0000"] .folder-label').click();
    await page.selectOption('#sortBy', 'title');
    assert.equal(await page.locator('[data-folder="Folder0000"]').getAttribute('aria-expanded'), 'false', 'manual collapse must survive redraw');
    await page.locator('.tag[data-tag="selected"]').click();
    await page.waitForFunction(function () { return document.querySelectorAll('#tree [data-folder]').length === 1; });
    assert.equal(await page.locator('[data-folder="Folder0000"]').getAttribute('aria-expanded'), 'false');
    await page.locator('[data-folder="Folder0000"] .folder-label').click();
    assert.equal(await page.locator('#tree a[data-slug]').count(), 1);
    await page.locator('.tag[data-tag="selected"]').click();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#menuBtn').click();
    await page.locator('a[data-slug="Folder0000/Page000000"]').click();
    await page.waitForFunction(function () { return !document.body.classList.contains('nav-open'); });
    assert.equal(await page.locator('#menuBtn').getAttribute('aria-expanded'), 'false');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.addInitScript(installFolder);
    await page.reload();
    await page.locator('#mode').click();
    await page.locator('#choose').click();
    await page.waitForFunction(function () { return document.getElementById('mode').textContent === 'live · Test folder' && !document.getElementById('refresh').classList.contains('scanning'); });
    assert(await page.locator('[data-new="page"][data-path=""]').isVisible());
    await page.locator('[data-folder="Guides"] .folder-label').click();
    await page.locator('a[data-slug="Guides/A"]').click();
    await page.waitForFunction(function () { return document.querySelector('#page h1') && document.querySelector('#page h1').textContent === 'Zed'; });
    await page.waitForSelector('#tree .toclink');
    await page.locator('[data-edit="open"]').click();
    await page.waitForSelector('#editSave');
    assert.equal(await page.locator('#tree .toclink').count(), 0, 'editing must clear inline contents');
    assert.equal(await page.locator('#editWrap').getAttribute('aria-pressed'), 'true', 'the long-line switch must start on');
    assert.equal(await page.locator('.CodeMirror-wrap').count(), 1, 'EasyMDE must break the long lines while the switch is on');
    await page.locator('#editWrap').click();
    assert.equal(await page.locator('#editWrap').getAttribute('aria-pressed'), 'false', 'the switch must show it is off');
    assert.equal(await page.locator('.CodeMirror-wrap').count(), 0, 'the switch off must let a long line run past the editor edge');
    await page.locator('#editWrap').click(); // back on: the default the rest of this run reads the editor with
    assert.equal(await page.locator('.CodeMirror-wrap').count(), 1, 'the switch on must break the long lines again');
    await page.locator('#editCancel').click();
    await page.waitForSelector('#tree .toclink');
    await page.locator('[data-new="page"][data-path="Empty"]').click();
    await page.locator('.modal-card input').fill('Created');
    await page.locator('.modal-card .btn--green').click();
    await page.waitForFunction(function () { return !!window.testFiles.Empty['Created.md']; });
    assert.equal(await page.evaluate(function () { return window.testFiles.Empty['Created.md'].text; }), '---\ntitle: Created\ntags:\n---\n\n# Created\n', 'a new page must start with the title, the tags line and the heading');
    await page.waitForSelector('a[data-slug="Empty/Created"]');
    await page.waitForSelector('#editSave'); // a created page lands straight in the editor
    assert.equal(await page.evaluate(function () { return document.querySelector('.CodeMirror').CodeMirror.getValue(); }), '---\ntitle: Created\ntags:\n---\n\n# Created\n', 'the editor must open on that starter text');
    await page.locator('#editCancel').click();
    await page.locator('[data-ren="page"][data-path="Empty/Created"]').click();
    await page.locator('.modal-card input').fill('Renamed');
    await page.locator('.modal-card .btn--green').click();
    await page.waitForFunction(function () { return !!window.testFiles.Empty['Renamed.md'] && !window.testFiles.Empty['Created.md']; });
    await page.waitForSelector('a[data-slug="Empty/Renamed"]');
    await page.locator('[data-del="page"][data-path="Empty/Renamed"]').click();
    await page.locator('.modal-card .btn--red').click();
    await page.waitForFunction(function () { return !window.testFiles.Empty['Renamed.md']; });
    await page.waitForSelector('a[data-slug="Empty/Renamed"]', { state: 'detached' });
    await page.locator('#allText').check();
    await page.waitForFunction(function () { return !document.getElementById('refresh').classList.contains('scanning'); });
    await page.waitForSelector('a[data-slug="/Guides/notes.txt"]');
    const otherGroup = page.locator('#tree .wb-row').filter({ has: page.locator('.folder-label', { hasText: /^Not text$/ }) });
    await otherGroup.waitFor();
    assert.equal(await otherGroup.getAttribute('aria-expanded'), 'false');
    assert.equal(await page.locator('a[data-slug="/Guides/archive.mdb"]').count(), 0);
    await otherGroup.locator('.folder-label').click();
    await page.locator('a[data-slug="/Guides/archive.mdb"]').click();
    await page.waitForSelector('#page .text-file');
    assert((await page.locator('#page .text-file').textContent()).includes('BINARY_ONLY_SECRET'));
    await page.locator('#search').fill('plain text');
    await page.locator('#searchResults a').filter({ hasText: 'notes.txt' }).waitFor({ timeout: 2000 });
    assert.equal(await page.locator('#searchResults a').filter({ hasText: 'notes.txt' }).count(), 1);
    await page.locator('#search').fill('archive.mdb');
    await page.waitForTimeout(200);
    assert.equal(await page.locator('#searchResults a').filter({ hasText: 'archive.mdb' }).count(), 0);
    await page.locator('#search').fill('BINARY_ONLY_SECRET');
    await page.waitForTimeout(200);
    assert.equal(await page.locator('#searchResults a').filter({ hasText: 'archive.mdb' }).count(), 0);
    await page.locator('#search').fill('');
    await otherGroup.locator('.folder-label').click();
    await page.selectOption('#sortBy', 'name');
    assert.equal(await otherGroup.getAttribute('aria-expanded'), 'false');
    await page.selectOption('#sortBy', 'title');

    await page.locator('[data-ren="file"][data-path="Guides/notes.txt"]').click();
    await page.locator('.modal-input').fill('renamed.txt');
    await page.locator('.modal-card [data-act="1"]').click();
    await page.waitForSelector('a[data-slug="/Guides/renamed.txt"]');
    await page.locator('[data-del="file"][data-path="Guides/renamed.txt"]').click();
    await page.locator('.modal-card [data-act="1"]').click();
    await page.waitForFunction(function () { return !testFiles.Guides['renamed.txt']; });
    await page.waitForSelector('a[data-slug="/Guides/renamed.txt"]', { state: 'detached' });
    await page.selectOption('#sortBy', 'type-grouped');
    await page.waitForFunction(function () { return !!document.querySelector('[data-folder=".md"]'); });
    assert.equal(await page.locator('#tree [data-new],#tree [data-ren],#tree [data-del],#tree [draggable="true"]').count(), 0, 'type groups must not expose filesystem mutations');
    await page.selectOption('#sortBy', 'name');
    await page.waitForSelector('a[data-slug="Guides/A"]');
    await page.locator('a[data-slug="Guides/A"]').dragTo(page.locator('[data-folder="Empty"] .folder-label'));
    await page.locator('.modal-card [data-act="0"]').click();
    assert(await page.evaluate(function () { return !!testFiles.Guides['A.md'] && !testFiles.Empty['A.md']; }), 'cancel must not move a file');
    await page.locator('a[data-slug="Guides/A"]').dragTo(page.locator('[data-folder="Empty"] .folder-label'));
    await page.locator('.modal-card [data-act="1"]').click();
    await page.waitForFunction(function () { return !!testFiles.Empty['A.md'] && !testFiles.Guides['A.md']; });
    await page.locator('[data-folder="Empty"] .folder-label').click();
    await page.waitForSelector('a[data-slug="Empty/A"]');
    await page.locator('a[data-slug="Empty/A"]').dragTo(page.locator('a[data-slug="Guides/B"]'));
    await page.locator('.modal-card [data-act="1"]').click();
    await page.waitForFunction(function () { return !!testFiles.Guides['A.md'] && !testFiles.Empty['A.md']; });
    await page.locator('[data-new="folder"][data-path=""]').click();
    await page.locator('.modal-input').fill('Created folder');
    await page.locator('.modal-card [data-act="1"]').click();
    await page.waitForSelector('[data-folder="Created folder"]');
    await page.locator('[data-ren="folder"][data-path="Created folder"]').click();
    await page.locator('.modal-input').fill('Renamed folder');
    await page.locator('.modal-card [data-act="1"]').click();
    await page.waitForSelector('[data-folder="Renamed folder"]');
    await page.locator('[data-del="folder"][data-path="Renamed folder"]').click();
    await page.locator('.modal-card [data-act="1"]').click();
    await page.waitForFunction(function () { return !testFiles['Renamed folder']; });
    await page.waitForSelector('[data-folder="Renamed folder"]', { state: 'detached' });
    await page.locator('a[data-slug="Guides/A"]').click();
    await page.waitForFunction(function () { return document.querySelector('#page h1') && document.querySelector('#page h1').textContent === 'Zed'; });
    const entriesBeforeKeys = await page.evaluate(function () { return history.length; });
    await page.locator('#treeRows').focus();
    await page.keyboard.press('Control+Home');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('h');
    await page.waitForTimeout(300);
    assert.equal(await page.locator('#page h1').textContent(), 'Zed', 'moving keyboard focus must not open a page');
    assert.equal(await page.evaluate(function () { return history.length; }), entriesBeforeKeys, 'moving keyboard focus must not add history entries');
    assert.deepEqual(await page.evaluate(function () { const row = document.getElementById(document.getElementById('treeRows').getAttribute('aria-activedescendant')); return row && [row.classList.contains('wb-focus'), row.textContent]; }), [true, 'Home.md'], 'tree keyboard focus must be exposed as the focused row');
    await page.keyboard.press('Control+Home');
    await page.keyboard.press('Enter');
    await page.waitForFunction(function () { return document.querySelector('#page h1').textContent === 'Live home'; });
    const headings = Array.from({ length: 80 }, function (_, i) { return '## Section' + i + '\n\n' + 'text '.repeat(100); }).join('\n\n');
    fs.writeFileSync(path.join(tmp, 'data.js'), 'window.PAGES_BUNDLED=' + JSON.stringify([{ slug: 'home', mtime: 1, content: Buffer.from('# Home\n\n' + headings).toString('base64') }]) + ';window.IMAGES_BUNDLED={};');
    await page.goto('about:blank');
    await page.goto(pathToFileURL(path.join(tmp, 'index.html')).href + '#home');
    await page.waitForSelector('#tree .toclink');
    const activeHref = await page.evaluate(async function () {
      const heading = document.querySelectorAll('#page h2')[70];
      heading.scrollIntoView();
      await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame);
      document.getElementById('treeRows').scrollTop = 34 * 70;
      return '#' + heading.id;
    });
    await page.waitForSelector('#tree .toclink[href="' + activeHref + '"]');
    await page.waitForFunction(function (href) { const link = document.querySelector('#tree .toclink[href="' + href + '"]'); return link && link.classList.contains('active'); }, activeHref, { timeout: 2000 });
    fs.appendFileSync(path.join(tmp, 'config.js'), '\nWIKI.editButton=false;WIKI.tocSide="right";');
    await page.reload();
    await page.waitForSelector('#tocRail .toclink');
    assert.equal(await page.locator('#tree .toclink').count(), 0, 'wide right-side contents must stay in the rail');
    await page.locator('#themeBtn').click(); await page.locator('#themeBtn').click();
    assert(await page.evaluate(function () { return getComputedStyle(document.getElementById('treeRows')).backgroundColor === getComputedStyle(document.getElementById('sidebar')).backgroundColor; }), 'tree must follow the sidebar theme');
    const resizer = await page.locator('#resizer').boundingBox();
    await page.mouse.move(resizer.x + resizer.width / 2, resizer.y + 30); await page.mouse.down();
    await page.mouse.move(350, resizer.y + 30); await page.mouse.up();
    assert.equal(await page.locator('#sidebar').evaluate(function (e) { return e.getBoundingClientRect().width; }), 350);
    await page.locator('#mode').click(); await page.locator('#choose').click();
    await page.waitForFunction(function () { return document.getElementById('mode').textContent === 'live · Test folder' && !document.getElementById('refresh').classList.contains('scanning'); });
    assert.equal(await page.locator('#tree [data-new],#tree [data-ren],#tree [data-del],#tree [draggable="true"]').count(), 0, 'read-only mode must not expose filesystem mutations');
    const packed = path.join(tmp, 'index-all.html');
    execFileSync(process.execPath, [path.join(__dirname, 'bundle.js'), packed], { stdio: 'pipe' });
    await page.goto('about:blank');
    await page.goto(pathToFileURL(packed).href + '#home');
    await page.waitForSelector('#tree .toclink');
    assert.equal(await page.locator('#page h1').textContent(), 'Home');
    assert.equal(await page.locator('template#wunderbaum-license').count(), 1);
    assert.equal(remoteRequests.length, 0, remoteRequests.join('\n'));
    assert.equal(errors.length, 0, errors.join('\n'));
    await runRegressionChecks(browser, tmp);
    console.log('test-sidebar: standalone virtualization, navigation, contents, sorting, tags, folder state, mobile, editing, create/rename/delete, drag/drop and keyboard passed');
  } finally {
    await browser.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
main().catch(function (error) { console.error(error); process.exitCode = 1; });
