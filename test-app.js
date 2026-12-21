/* test-app.js — smoke test for app.js source passes (wiki links, footnotes,
   code-run protection). Loads app.js, extracts the functions verbatim, runs them.
   Run: node test-app.js. Exits non-zero on failure. */
'use strict';
global.window = global;

const MarkdownIt = require('./vendor/markdown-it.min.js');
require('./vendor/mdit-extras.js');
const md = new MarkdownIt({ html: true, linkify: true });
global.md = md;

const grab = require('./test-grab.js');
const STEMS = {};
global.STEM = {}; global.PAGES = {};
(0, eval)([grab('escapeHtml'), grab('markHits'), grab('resolveSlug'), grab('outsideCode'), grab('WIKI_LINK_RE'), grab('normalizeParts'), grab('absPath'), grab('resolveMdPath'), grab('decodeLinkRef'), grab('extRe'),
           grab('wikiLinks'), grab('encodeLinkSpaces'), grab('withFootnotes'), grab('isSearchShortcut'), grab('usesDarkScheme'), grab('nextTheme'), grab('uiDict'), grab('tr'), grab('renameRisks')].join('\n') + '\n;global.nextTheme=nextTheme;global.isSearchShortcut=isSearchShortcut;global.usesDarkScheme=usesDarkScheme;global.withFootnotes=withFootnotes;global.wikiLinks=wikiLinks;global.encodeLinkSpaces=encodeLinkSpaces;global.absPath=absPath;global.extRe=extRe;global.markHits=markHits;global.tr=tr;global.renameRisks=renameRisks;global.decodeLinkRef=decodeLinkRef;');
['Home', 'Guides/Deep/Basics', 'Guides/Basics', 'Guides/Nope'].forEach(function (s) {
  global.PAGES[s] = { slug: s };
  const k = s.split('/').pop().toLowerCase();
  (global.STEM[k] = global.STEM[k] || []).push(s);
});

const cases = [
  ['wiki link in prose',            'go [[Basics|b]]',                               'href="#Guides%2FBasics"'],
  ['stem wins shallower',           '[[Basics]]',                                     '#Guides%2FBasics'],
  ['path form resolves',            '[[Guides/Nope]]',                                '#Guides%2FNope'],
  ['rooted form resolves, label drops the /', '[[/Guides/Nope]]',                     '>Guides/Nope</a>'],
  ['unknown target marked',         '[[Ghost]]',                                      'class="broken-wiki"'],
  ['fence protects wiki links',     'x\n```\n[[Basics]]\n```\ny',                     'code>[[Basics]'],
  ['backtick span protects links',  'see `[[Home]]` here',                            '[[Home]]', '!<span class="broken-wiki">'],
  ['inline backticks inside fence', 'a\n```html\npress `<kbd>x</kbd>` code\n[[Basics]]\n```', '[[Basics]]'],
  ['space in a .md link',           '[x](My File.md)',                                'href="My%20File.md"', '!>[x]('],
  ['space in an image',             '![pic](My Pic.png)',                             'src="My%20Pic.png"'],
  ['link title keeps its spaces',   '[x](My File.md "a title")',                      'href="My%20File.md"', 'title="a title"'],
  ['fence protects link spaces',    '```\n[x](My File.md)\n```',                      '[x](My File.md)'],
  ['footnote ref outside code',     'claim.[^a]\n\n[^a]: def',                         '<sup id="fnref-1">'],
  ['footnote def not eaten in fence','```\n[^a]: def\n```\n',                           'code>[^a]: def', '!class="footnotes"'],
  ['footnote ref in fence kept',    '```\n[^a]\n```',                                   '[^a]'],
  ['footnote span outside code',    'see `[^a]` ok',                                   '[^a]', '!<sup id="fnref-'],
  ['footnote named after a built-in','x.[^constructor]\n\n[^constructor]: def',       '<sup id="fnref-1">', '<li id="fn-1">def <a'],
  ['four-backtick fence: def after it survives', '````markdown\n```\n````\n\nclaim.[^a]\n\n[^a]: def', '<sup id="fnref-1">', '<li id="fn-1">def <a', '!>[^a]: def'],
  ['four-backtick fence: def inside it stays code', '````markdown\n```\n[^a]: def inside\n````\n\nclaim.[^a]\n\n[^a]: real', '\n[^a]: def inside', '<li id="fn-1">real <a', '!<li id="fn-1">def inside'],
];
(async function () {
let bad = 0;
for (const c of cases) {
  const html = withFootnotes(encodeLinkSpaces(wikiLinks(c[1]))); // exactly renderMarkdown's chain
  const ok = c.slice(2).every(function (s) {
    return s.charAt(0) === '!' ? !html.includes(s.slice(1)) : html.includes(s);
  });
  if (!ok) { bad++; console.log('FAIL: ' + c[0] + '\n  got: ' + html.replace(/\n/g, '\\n')); }
}
const pathCases = [ // image/.md refs resolve against the page's folder
  ['pic.png', 'Guides', 'Guides/pic.png'],
  ['./pic.png', 'Guides', 'Guides/pic.png'],
  ['sub/pic.png', 'Guides', 'Guides/sub/pic.png'],
  ['../shared/x.png', 'Guides', 'shared/x.png'],
  ['/root.png', 'Guides', 'root.png'],
  ['pic.png#frag', 'Guides', 'Guides/pic.png'],
  ['pic.png', '', 'pic.png'],
];
for (const [t, want] of [['My%20File.md', 'My File.md'], ['a%2Bb.md', 'a+b.md'], ['bad%zz.md', 'bad%zz.md']]) { // %20 from the encoder, hand-typed %xx, and a malformed escape left as typed
  const got = decodeLinkRef(t);
  if (got !== want) { bad++; console.log('FAIL: decodeLinkRef ' + JSON.stringify(t) + ' -> ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)); }
}
global.PAGES['My File'] = { slug: 'My File' }; // slugs carry no .md, exactly like the real index
{ // the path fixMdLinks walks for [x](My File.md): decoded ref, then the slug lookup
  const s = resolveMdPath(decodeLinkRef('My%20File.md'), '');
  if (s !== 'My File') { bad++; console.log('FAIL: a spaced link resolves to ' + JSON.stringify(s)); }
}
for (const [t, base, want] of pathCases) {
  const got = absPath(t, base);
  if (got !== want) { bad++; console.log('FAIL: absPath ' + JSON.stringify(t) + ' @ ' + JSON.stringify(base) + ': got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)); }
}
const extCases = [ // imageExts in config.js drives live-render image loading
  ['default list', undefined, ['a.png', 'b.JPG', 'c.jpeg', 'd.gif', 'e.svg', 'f.webp'], ['x.txt', 'y.md', 'z.pdf']],
  ['custom list', ['bmp', 'avif'], ['a.bmp', 'b.AVIF'], ['c.png', 'd.jpg']],
  ['junk entries dropped', ['png', 'jpg$|<x'], ['ok.png'], ['a.jpg', 'b.svg']],
];
for (const [name, list, inList, outList] of extCases) {
  const re = extRe(list);
  for (const n of inList) if (!re.test(n)) { bad++; console.log('FAIL: extRe(' + name + ') should match ' + n); }
  for (const n of outList) if (re.test(n)) { bad++; console.log('FAIL: extRe(' + name + ') should NOT match ' + n); }
}
const fre = extRe([], 'zip|tar|gz'); // fileExts fallback: an empty or junk list keeps the built-in list, and gz catches .tar.gz through the $ anchor
for (const [n, want] of [['a.TAR.GZ', true], ['data.zip', true], ['x.tar', true], ['y.png', false]]) if (fre.test(n) !== want) { bad++; console.log('FAIL: fileExts fallback list on ' + n); }
const markCases = [ // searched terms come back <mark>ed in results, query never injects HTML
  ['marks all hits, any case', 'Foo bar BAZ bar', ['bar'], 'Foo <mark>bar</mark> BAZ <mark>bar</mark>'],
  ['escapes text and query',   'a<b> a',           ['a<b'], '<mark>a&lt;b</mark>&gt; a'],
  ['no hit = escaped only',    'x & y',            ['zzz'], 'x &amp; y'],
  ['several terms, longest wins a position', 'foo foobar', ['foo', 'foobar'], '<mark>foo</mark> <mark>foobar</mark>'],
];
for (const [name, text, terms, want] of markCases) {
  const got = markHits(text, terms);
  if (got !== want) { bad++; console.log('FAIL: markHits ' + name + ': got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)); }
}
const keyCases = [ // Cmd K on a Mac, Ctrl K elsewhere; Ctrl K on a Mac stays the text-field shortcut
  ['mac cmd k',          true,  { metaKey: true, key: 'k' },                 true],
  ['mac cmd K caps',     true,  { metaKey: true, key: 'K' },                 true],
  ['mac ctrl k',         true,  { ctrlKey: true, key: 'k' },                 false],
  ['mac cmd shift k',    true,  { metaKey: true, shiftKey: true, key: 'k' }, false],
  ['mac cmd alt k',      true,  { metaKey: true, altKey: true, key: 'k' },   false],
  ['mac cmd ctrl k',     true,  { metaKey: true, ctrlKey: true, key: 'k' },  false],
  ['other ctrl k',       false, { ctrlKey: true, key: 'k' },                 true],
  ['other meta k',       false, { metaKey: true, key: 'k' },                 false],
  ['other ctrl j',       false, { ctrlKey: true, key: 'j' },                 false],
];
for (const [name, mac, e, want] of keyCases) {
  const got = isSearchShortcut(Object.assign({ metaKey: false, ctrlKey: false, altKey: false, shiftKey: false }, e), mac);
  if (got !== want) { bad++; console.log('FAIL: isSearchShortcut ' + name + ': got ' + got + ', want ' + want); }
}
const schemeCases = [ // the CSS color-scheme value decides, the system setting only when both are allowed
  ['both, system dark',  'light dark', true,  true],
  ['both, system light', 'light dark', false, false],
  ['forced light',       'light',      true,  false],
  ['forced dark',        'dark',       false, true],
  ['normal = light',     'normal',     true,  false],
];
for (const [name, scheme, systemDark, want] of schemeCases) {
  const got = usesDarkScheme(scheme, systemDark);
  if (got !== want) { bad++; console.log('FAIL: usesDarkScheme ' + name + ': got ' + got + ', want ' + want); }
}
const themeCases = [['system', 'light'], ['light', 'dark'], ['dark', 'system']]; // the theme button cycles System → Light → Dark
for (const [from, want] of themeCases) {
  const got = nextTheme(from);
  if (got !== want) { bad++; console.log('FAIL: nextTheme ' + from + ': got ' + got + ', want ' + want); }
}
const sidebarFactory = (0, eval)('(function (env) {\n' +
  'let PAGES = env.pages, FILES = env.files, mode = env.mode, showAllText = env.showAllText, sidebarSort = env.sort, activeTag = "", treeOpen = null, shownPage = env.shown || "", landingPage = "", foldersOpen = false, sidebarOrder = env.order;\n' +
  'const liveDirs = env.dirs || [], liveListed = null, liveUnread = Object.assign(Object.create(null), env.unread), liveHandle = env.handle || null, editButton = true; const out = {}; function el() { return out; } function markActive() {} function tr(k) { return k; }\n' +
  [grab('escapeHtml'), grab('titleOf'), grab('taggedSlugs'), grab('sidebarOrderSpecs'), grab('offeredOrders'), grab('shownOrder'), grab('kindKey'), grab('PENCIL_PATH'), grab('sidebarSource')].join('\n') +
  '\nreturn sidebarSource(); })');
function sidebarRows(source) {
  return source.children.flatMap(function visit(node) { return [node].concat((node.children || []).flatMap(visit)); });
}
function sidebarLabels(source) {
  return sidebarRows(source).map(function (node) { return node.folder ? '[' + node.title + ']' : node.title; }).join(' | ');
}
function sidebarMarkup(source) {
  return source.buttons + sidebarRows(source).map(function (node) { return node.html; }).join('');
}
function sidebarFor(sort, opts) {
  opts = opts || {};
  const page = function (slug, title) { return { slug: slug, title: title, folder: slug.indexOf('/') < 0 ? '' : slug.slice(0, slug.lastIndexOf('/')), tags: [] }; };
  const file = function (path, ext) { const cut = path.lastIndexOf('/'); return { key: '/' + path, path: path, folder: cut < 0 ? '' : path.slice(0, cut), name: path.slice(cut + 1), title: path.slice(cut + 1), ext: ext }; };
  const pages = { Home: page('Home', 'Welcome'), 'Guides/Basics': page('Guides/Basics', 'Basics guide'), 'Guides/Advanced': page('Guides/Advanced', 'Zeta') };
  const files = opts.textOff ? {} : { 'Guides/data.csv': file('Guides/data.csv', 'csv'), 'Guides/notes.txt': file('Guides/notes.txt', 'txt'), 'top.js': file('top.js', 'js') };
  const html = sidebarFactory({ pages: pages, files: files, mode: opts.mode || 'live', showAllText: !opts.textOff, sort: sort, order: opts.order || 'files' });
  return sidebarLabels(html);
}
const sidebarCases = [
  ['by title: pages by title, files by name', 'title', {}, 'top.js | Welcome | [Guides] | Basics guide | data.csv | notes.txt | Zeta'],
  ['by file name', 'name', {}, 'Home.md | top.js | [Guides] | Advanced.md | Basics.md | data.csv | notes.txt'],
  ['by type, within folders', 'type', {}, 'top.js | Home.md | [Guides] | data.csv | Advanced.md | Basics.md | notes.txt'],
  ['grouped by type', 'type-grouped', {}, '[.csv] | Guides/data.csv | [.js] | top.js | [.md] | Guides/Advanced.md | Guides/Basics.md | Home.md | [.txt] | Guides/notes.txt'],
  ['type falls back to title with text files off', 'type', { textOff: true }, 'Welcome | [Guides] | Basics guide | Zeta'],
  ['by type keeps extension order when folders mix in alphabetically', 'type', { order: 'alpha' }, '[Guides] | data.csv | Advanced.md | Basics.md | notes.txt | top.js | Home.md'],
  ['type falls back to title in bundled mode', 'type-grouped', { textOff: true, mode: 'bundled' }, 'Welcome | [Guides] | Basics guide | Zeta'],
];
const alphaFactory = function (slugs, order) {
  const pages = {}; slugs.forEach(function (sl) { const cut = sl.lastIndexOf('/'); pages[sl] = { slug: sl, folder: cut < 0 ? '' : sl.slice(0, cut), title: sl.slice(cut + 1), tags: [] }; });
  const html = sidebarFactory({ pages: pages, files: {}, mode: 'bundled', showAllText: false, sort: 'title', order: order || 'alpha' });
  return sidebarLabels(html);
};
sidebarCases.push(['alpha stays alphabetical when folder names differ in case', null, null, '[archive] | y | beta | yak | [Zeta] | x']);
sidebarCases.push(['folders first sorts folder names ignoring case', null, 'folders', '[archive] | y | [Zeta] | x | beta | yak']);
sidebarCases.push(['files first sorts folder names ignoring case', null, 'files', 'beta | yak | [archive] | y | [Zeta] | x']);
for (const [name, sort, opts, want] of sidebarCases) {
  const got = sort === null ? alphaFactory(['beta', 'yak', 'Zeta/x', 'archive/y'], opts) : sidebarFor(sort, opts);
  if (got !== want) { bad++; console.log('FAIL: sidebar ' + name + ':\n  got  ' + got + '\n  want ' + want); }
}
{
  const html = sidebarFactory({ pages: { 'Read/a': { slug: 'Read/a', title: 'A', folder: 'Read', tags: [] } }, files: {}, mode: 'live', showAllText: false, sort: 'title', order: 'files', dirs: ['Read', 'Waiting'], unread: { Waiting: true } });
  const nodes = sidebarRows(html), waiting = nodes.find(function (n) { return n.path === 'Waiting'; }), read = nodes.find(function (n) { return n.path === 'Read'; });
  if (!waiting.classes.includes('unread') || !waiting.html.includes('unread-dot') || read.classes.includes('unread')) { bad++; console.log('FAIL: sidebar marks only the folder not read yet, greyed with a dot'); }
}
{
  const files = {
    '/Sub/notes.txt': { key: '/Sub/notes.txt', path: 'Sub/notes.txt', folder: 'Sub', name: 'notes.txt', title: 'notes.txt', ext: 'txt', isText: true },
    '/Sub/archive.mdb': { key: '/Sub/archive.mdb', path: 'Sub/archive.mdb', folder: 'Sub', name: 'archive.mdb', title: 'archive.mdb', ext: 'mdb', isText: false },
    '/report.pdf': { key: '/report.pdf', path: 'report.pdf', folder: '', name: 'report.pdf', title: 'report.pdf', ext: 'pdf', isText: false }
  };
  const source = sidebarFactory({ pages: {}, files: files, mode: 'live', showAllText: true, sort: 'title', order: 'files', dirs: ['Sub'], handle: {} });
  const sub = source.children.find(function (node) { return node.title === 'Sub'; });
  const group = sub.children.find(function (node) { return node.notText; });
  const rootGroup = source.children.find(function (node) { return node.notText; });
  if (!group || group.expanded || group.children.length !== 1 || group.children[0].title !== 'archive.mdb' || !rootGroup || rootGroup.expanded) {
    bad++; console.log('FAIL: not text files appear under a collapsed group in their own directory');
  }
}
function liveSidebar(sort) {
  const pages = { 'Guides/Basics': { slug: 'Guides/Basics', title: 'Basics', folder: 'Guides', tags: [] } };
  const files = { '/Guides/data.csv': { key: '/Guides/data.csv', path: 'Guides/data.csv', folder: 'Guides', name: 'data.csv', title: 'data.csv', ext: 'csv' } };
  return sidebarFactory({ pages: pages, files: files, mode: 'live', showAllText: true, sort: sort, order: 'files', handle: { name: 'A' }, dirs: ['Empty', 'Guides'] });
}
const folderSource = liveSidebar('name'), typeSource = liveSidebar('type-grouped');
const inFolders = sidebarMarkup(folderSource), byType = sidebarMarkup(typeSource);
function bareSidebar(dirs) { return sidebarFactory({ pages: {}, files: {}, mode: 'live', showAllText: false, sort: 'title', order: 'files', handle: { name: 'A' }, dirs: dirs }); }
const foldersOnly = bareSidebar(['Guides', 'Notes']), nothingAtAll = bareSidebar([]);
const liveSidebarCases = [
  ['a page row can be renamed, deleted and dragged', /<span class="trow"><a draggable="true" data-move="page" data-path="Guides\/Basics"[^>]*>Basics\.md<\/a><button[^>]*data-ren="page"[^>]*data-path="Guides\/Basics"/.test(inFolders) && /data-del="page" data-path="Guides\/Basics"/.test(inFolders)],
  ['a text file row can be renamed, deleted and dragged', /<span class="trow"><a draggable="true" data-move="file" data-path="Guides\/data\.csv" href="#%2FGuides%2Fdata\.csv" data-slug="\/Guides\/data\.csv">data\.csv<\/a><button[^>]*data-ren="file" data-path="Guides\/data\.csv" title="renameFile"/.test(inFolders) && /data-del="file" data-path="Guides\/data\.csv" title="delFile"/.test(inFolders)],
  ['an empty folder gets a row with its own buttons', sidebarRows(folderSource).some(function (n) { return n.folder && n.path === 'Empty'; }) && /data-new="page" data-path="Empty"/.test(inFolders)],
  ['grouped by type lists both files', /data-slug="Guides\/Basics"/.test(byType) && /data-slug="\/Guides\/data\.csv"/.test(byType)],
  ['grouped by type offers nothing to create, rename, delete or drag', !/data-new|data-ren|data-del|data-move|draggable/.test(byType)],
  ['grouped by type shows no empty folder among the type groups', !/data-path="Empty"/.test(byType)],
  ['a listed folder that holds only folders shows those folders', sidebarLabels(foldersOnly) === '[Guides] | [Notes]'],
  ['a folder with no page and no folder says so', nothingAtAll.children.length === 0],
];
for (const [name, ok] of liveSidebarCases) {
  if (!ok) { bad++; console.log('FAIL: live sidebar ' + name + ':\n  ' + inFolders + '\n  ' + byType); }
}
const pageFactory = (0, eval)('(function (env) {\n' +
  'let PAGES = { Big: env.page }, mode = "live", tocHtml = ""; const editButton = true;\n' +
  'const crumbs = { html: "", insertAdjacentHTML(where, h) { this.html += h; } };\n' +
  'const pageEl = { innerHTML: "", insertAdjacentHTML(where, h) { this.innerHTML = h + this.innerHTML; }, querySelector() { return crumbs; } };\n' +
  'function el(id) { return id === "page" ? pageEl : { innerHTML: "" }; } function tr(k) { return k + " %1 %2"; } function placeToc() {} function crumbHtml() { return ""; }\n' +
  'function renderMarkdown(t) { return "MD[" + t.length + "]"; } function fixMdLinks() {} function highlightCode() {} function runKaTeX() {} function runMermaid() {} function addCopyButtons() {} function buildToc() {} function renderBacklinks() {}\n' +
  [grab('escapeHtml'), grab('heavyTextBytes'), grab('PENCIL_PATH'), grab('renderPage')].join('\n') +
  '\nrenderPage("Big"); return pageEl.innerHTML + crumbs.html; })');
const cutPage = pageFactory({ page: { slug: 'Big', title: 'Big', folder: '', content: 'x', fullBytes: 209715200 } });
const wholePage = pageFactory({ page: { slug: 'Big', title: 'Big', folder: '', content: 'x', fullBytes: 900000 } });
const pageCases = [
  ['a page over 1 MB says how much of it is shown', cutPage.indexOf((209715200).toLocaleString()) !== -1 && cutPage.indexOf((1000000).toLocaleString()) !== -1],
  ['a page over 1 MB has no Edit button', !/data-edit="open"/.test(cutPage)],
  ['a page under 1 MB has its Edit button and no size note', /data-edit="open"/.test(wholePage) && wholePage.indexOf((900000).toLocaleString()) === -1],
];
for (const [name, ok] of pageCases) {
  if (!ok) { bad++; console.log('FAIL: page ' + name + ':\n  ' + cutPage.replace(/<svg[\s\S]*?<\/svg>/g, '') + '\n  ' + wholePage.replace(/<svg[\s\S]*?<\/svg>/g, '')); }
}
const searchFactory = (0, eval)('(function (env) {\n' +
  'let PAGES = env.pages, FILES = env.files, liveHandle = env.root, folderTexts = { folder: null, items: [] }, shownResults = "", lastAction = 0, foregroundRead = null, textRender = null, scanCache = {};\n' +
  'const WIKI = {}; const els = { searchResults: { innerHTML: "", classList: { add() {}, remove() {}, contains() { return true; } } }, clearSearch: { classList: { toggle() {} } } }; function el(id) { return els[id]; } function tr(k) { return k === "hit" ? "%1 hit" : k === "hits" ? "%1 hits" : k; }\n' + // stubbed so the panel text does not follow the machine's locale
  'let loadLog = [], looseSteps = [], loadLogOpen = false, rereadLoad = null, loading = null, openAsk = null;\n' + ['looseStepsMax', 'logStep', 'keepStep', 'dropFromLoadLog', 'loggedNow', 'endStep', 'stepText', 'logged', 'bytesNote'].map(grab).join('\n') + '\n' +
  [grab('escapeHtml'), grab('searchTerms'), grab('markHits'), grab('snippet'), grab('intSetting'), grab('heavyTextBytes'), grab('fileAt'), grab('idleAfterMs'), grab('idleIn'), grab('idleWork'), grab('pendingForeground'), grab('loadFolderTexts'), grab('doSearch')].join('\n') +
  '\nreturn async function (folder, q) { await loadFolderTexts(folder); doSearch(q); return els.searchResults.innerHTML; }; })');
function fakeDir(node) {
  return {
    async getDirectoryHandle(n) { return fakeDir(node[n]); },
    async getFileHandle(n) { return { async getFile() { return { size: node[n].length, async text() { return node[n]; } }; } }; }
  };
}
async function searchIn(folder, q) {
  const disk = { 'top.txt': 'needle at the top', Guides: { 'notes.txt': 'a needle here', 'big.log': 'needle ' + 'x'.repeat(1000001) }, Other: { 'far.txt': 'needle far away' } };
  const file = function (path) { const cut = path.lastIndexOf('/'); return { key: '/' + path, path: path, folder: cut < 0 ? '' : path.slice(0, cut), name: path.slice(cut + 1) }; };
  const pages = { 'Other/Deep': { slug: 'Other/Deep', title: 'Deep', folder: 'Other', haystack: 'deep needle', plain: 'deep needle' } };
  const files = {}; ['top.txt', 'Guides/notes.txt', 'Guides/big.log', 'Other/far.txt'].forEach(function (p) { files['/' + p] = file(p); });
  const html = await searchFactory({ pages: pages, files: files, root: fakeDir(disk) })(folder, q);
  return (html.match(/href="#[^"]+"/g) || []).map(function (h) { return decodeURIComponent(h.slice(7, -1)); }).sort().join(', ');
}
const searchCases = [
  ['Guides folder', 'Guides', 'needle', '/Guides/notes.txt, Other/Deep'],
  ['root folder', '', 'needle', '/top.txt, Other/Deep'],
  ['Other folder', 'Other', 'needle', '/Other/far.txt, Other/Deep'],
  ['space splits words', 'Guides', 'needle here', '/Guides/notes.txt'],
  ['one word missing, no hit', 'Guides', 'needle there', ''],
];
for (const [name, folder, q, want] of searchCases) {
  const got = await searchIn(folder, q);
  if (got !== want) { bad++; console.log('FAIL: search ' + name + ': got ' + got + ', want ' + want); }
}
// ranking and phrases: most hits first, "quotes" hold a phrase together, "" alone searches nothing
{
  const pages = {
    'A/Rich': { slug: 'A/Rich', title: 'Rich', folder: 'A', haystack: 'needle needle and a needle more', plain: 'needle needle and a needle more' },
    'B/Lean': { slug: 'B/Lean', title: 'Lean', folder: 'B', haystack: 'one needle here', plain: 'one needle here' },
    'C/None': { slug: 'C/None', title: 'None', folder: 'C', haystack: 'nothing here', plain: 'nothing here' },
    'D/Phrase': { slug: 'D/Phrase', title: 'Phrase', folder: 'D', haystack: 'the quick brown fox', plain: 'the quick brown fox' },
  };
  const run = async function (q) {
    const html = await searchFactory({ pages: pages, files: {}, root: fakeDir({}) })('', q);
    return (html.match(/href="#[^"]+"/g) || []).map(function (h) { return decodeURIComponent(h.slice(7, -1)); }).join(', ');
  };
  const ranked = await run('needle');
  if (ranked !== 'A/Rich, B/Lean') { bad++; console.log('FAIL: search ranking: got ' + ranked + ', want A/Rich, B/Lean'); }
  const counted = await searchFactory({ pages: pages, files: {}, root: fakeDir({}) })('', 'needle');
  if (counted.indexOf('>3 hits<') === -1 || counted.indexOf('>1 hit<') === -1) { bad++; console.log('FAIL: search: results should carry their hit count: ' + counted); }
  if (await run('quick brown') !== 'D/Phrase') { bad++; console.log('FAIL: search: words apart should find the phrase page'); }
  if (await run('"quick brown fox"') !== 'D/Phrase') { bad++; console.log('FAIL: search: a quoted phrase should find the phrase page'); }
  if ((await searchFactory({ pages: pages, files: {}, root: fakeDir({}) })('', '""')) !== '') { bad++; console.log('FAIL: search: empty quotes should show nothing'); }
}
const idleSearchFactory = (0, eval)('(function (env) {\n' +
  'let PAGES = env.pages, FILES = env.files, liveHandle = env.root, folderTexts = { folder: null, items: [] }, shownResults = "", lastAction = 0, foregroundRead = null, textRender = null, scanCache = {};\n' +
  'function classes(on) { const s = new Set(on); return { add(c) { s.add(c); }, remove(c) { s.delete(c); }, contains(c) { return s.has(c); }, toggle(c, v) { if (v === undefined ? !s.has(c) : v) s.add(c); else s.delete(c); } }; }\n' +
  'const box = { classList: classes(["hidden"]), html: "", rebuilt: 0 };\n' +
  'Object.defineProperty(box, "innerHTML", { get() { return box.html; }, set(v) { box.html = v; box.rebuilt++; } });\n' +
  'const WIKI = {}, els = { searchResults: box, clearSearch: { classList: classes([]) }, search: { value: "" } };\n' +
  'function el(id) { return els[id]; } function tr(k) { return k === "hit" ? "%1 hit" : k === "hits" ? "%1 hits" : k; }\n' +
  'const setTimeout = function (work) { env.timers.push(work); return 0; };\n' +
  'let loadLog = [], looseSteps = [], loadLogOpen = false, rereadLoad = null, loading = null, openAsk = null;\n' +
  ['looseStepsMax', 'logStep', 'keepStep', 'dropFromLoadLog', 'loggedNow', 'endStep', 'stepText', 'logged', 'bytesNote', 'escapeHtml', 'searchTerms', 'markHits', 'snippet', 'intSetting', 'heavyTextBytes', 'fileAt', 'idleAfterMs', 'noteAction', 'idleIn', 'idleWork', 'pendingForeground', 'loadFolderTexts', 'doSearch'].map(grab).join('\n') +
  '\nreturn {\n' +
  '  showPageIn(folder) { noteAction(); return loadFolderTexts(folder); },\n' + // the click that opens a page, and what showPage starts for its folder (app.js showPage, last lines)
  '  type(q) { noteAction(); els.search.value = q; doSearch(q); },\n' + // keydown, then the search box input listener
  '  pause() { lastAction = 0; env.timers.splice(0).forEach(function (work) { work(); }); },\n' +
  '  rescan() { folderTexts = { folder: null, items: [] }; },\n' + // what applyLive does to the search index when a rescan lands
  '  get rebuilt() { return box.rebuilt; },\n' +
  '  get indexed() { return folderTexts.items.map(function (item) { return item.key; }).join(); },\n' +
  '  get panel() { return els.searchResults.classList.contains("hidden") ? "(closed)" : els.searchResults.innerHTML; }\n' +
  '}; })');

async function settleSearch() { for (let i = 0; i < 30; i++) await new Promise(function (r) { setImmediate(r); }); }
{
  const disk = { Guides: { 'notes.txt': 'a needle here' } };
  const files = { '/Guides/notes.txt': { key: '/Guides/notes.txt', path: 'Guides/notes.txt', folder: 'Guides', name: 'notes.txt' } };
  const pages = { 'Guides/Intro': { slug: 'Guides/Intro', title: 'Intro', folder: 'Guides', haystack: 'intro words', plain: 'intro words' } };
  const app = idleSearchFactory({ pages: pages, files: files, root: fakeDir(disk), timers: [] });
  const late = [];
  const indexing = app.showPageIn('Guides'); await settleSearch(); // the user opens Guides/Intro
  app.type('needle'); await settleSearch(); // and searches straight away
  if (app.indexed !== '') late.push('setup: the sibling file was indexed while the user was active: ' + app.indexed);
  if (app.panel.indexOf('noResults') === -1) late.push('setup: panel while typing: ' + app.panel);
  app.pause(); await indexing; await settleSearch(); // the user stops and looks at the results
  if (app.indexed !== '/Guides/notes.txt') late.push('setup: after the pause the index holds: ' + app.indexed);
  if (app.panel.indexOf('#%2FGuides%2Fnotes.txt') === -1) late.push('the open result panel never got the sibling file hit; it still shows: ' + app.panel);
  if (late.length) { bad++; console.log('FAIL: a search typed before the sibling text files were indexed shows their hits once the index arrives\n  ' + late.join('\n  ')); }
}
{
  const disk = { Guides: { 'notes.txt': 'nothing relevant' } };
  const files = { '/Guides/notes.txt': { key: '/Guides/notes.txt', path: 'Guides/notes.txt', folder: 'Guides', name: 'notes.txt' } };
  const hit = function (folder, title) { return { slug: folder + '/' + title, title: title, folder: folder, haystack: 'needle ' + title, plain: 'needle ' + title }; };
  const pages = { 'Guides/Intro': hit('Guides', 'Intro'), 'Ref/Api': hit('Ref', 'Api') };
  const app = idleSearchFactory({ pages: pages, files: files, root: fakeDir(disk), timers: [] });
  const kept = [];
  await app.showPageIn(''); app.type('needle'); await settleSearch();
  if (app.panel !== '<a href="#Guides%2FIntro"><span class="hits">1 hit</span><span class="crumb">Guides / Intro</span><mark>needle</mark> Intro</a><a href="#Ref%2FApi"><span class="hits">1 hit</span><span class="crumb">Ref / Api</span><mark>needle</mark> Api</a>') kept.push('setup: panel after typing: ' + app.panel);
  const typed = app.rebuilt;
  await app.showPageIn('Ref'); await settleSearch(); // Enter on the Ref / Api hit: a folder with no text files
  if (app.rebuilt !== typed) kept.push('opening a hit in a folder with no text files rebuilt the panel ' + (app.rebuilt - typed) + ' time(s)');
  const indexing = app.showPageIn('Guides'); await settleSearch(); // Enter on Guides / Intro: its sibling file holds no hit
  app.pause(); await indexing; await settleSearch();
  if (app.indexed !== '/Guides/notes.txt') kept.push('setup: after the pause the index holds: ' + app.indexed);
  if (app.rebuilt !== typed) kept.push('indexing a sibling file with no hit rebuilt the panel ' + (app.rebuilt - typed) + ' time(s)');
  if (kept.length) { bad++; console.log('FAIL: opening a search hit, or indexing a file without one, leaves the open result panel and its focus alone\n  ' + kept.join('\n  ')); }
}
{
  const disk = { Guides: { 'a.txt': 'a needle here' } };
  const files = { '/Guides/a.txt': { key: '/Guides/a.txt', path: 'Guides/a.txt', folder: 'Guides', name: 'a.txt' } };
  const app = idleSearchFactory({ pages: {}, files: files, root: fakeDir(disk), timers: [] });
  const same = [];
  let indexing = app.showPageIn('Guides'); app.pause(); await indexing; await settleSearch();
  app.type('needle'); await settleSearch(); // the panel shows the a.txt hit; the user Tabs onto it
  const typed = app.rebuilt, shown = app.panel;
  app.rescan(); indexing = app.showPageIn('Guides'); app.pause(); await indexing; await settleSearch(); // a rescan lands and the folder is indexed again
  if (app.panel !== shown) same.push('setup: the results changed: ' + app.panel);
  if (app.rebuilt !== typed) same.push('indexing again rewrote the unchanged panel ' + (app.rebuilt - typed) + ' time(s)');
  if (same.length) { bad++; console.log('FAIL: an index pass that finds the hits already shown leaves the open result panel and its focus alone\n  ' + same.join('\n  ')); }
}
for (const [name, change] of [
  ['a file deleted outside the wiki', function (disk, files) { delete disk.Guides['a.txt']; delete files['/Guides/a.txt']; }],
  ['a file edited so it no longer holds the query', function (disk) { disk.Guides['a.txt'] = 'nothing here now'; }]
]) {
  const disk = { Guides: { 'a.txt': 'a needle here' } };
  const files = { '/Guides/a.txt': { key: '/Guides/a.txt', path: 'Guides/a.txt', folder: 'Guides', name: 'a.txt' } };
  const app = idleSearchFactory({ pages: {}, files: files, root: fakeDir(disk), timers: [] });
  const gone = [];
  let indexing = app.showPageIn('Guides'); app.pause(); await indexing; await settleSearch();
  app.type('needle'); await settleSearch();
  if (app.panel.indexOf('#%2FGuides%2Fa.txt') === -1) gone.push('setup: the a.txt hit is not shown: ' + app.panel);
  change(disk, files);
  app.rescan(); indexing = app.showPageIn('Guides'); app.pause(); await indexing; await settleSearch(); // the rescan that notices it lands and the folder is indexed again
  if (app.panel !== '<a>noResults</a>') gone.push('the open result panel should say there are no results, it shows: ' + app.panel);
  if (gone.length) { bad++; console.log('FAIL: after ' + name + ', the open result panel drops its hit once the folder is indexed again\n  ' + gone.join('\n  ')); }
}
const builtinWiki = (0, eval)('(function (window) {\n' +
  'let RAW, TEXTRAW, IMAGES, PAGES, STEM, FILES, folderTexts, mode = "bundled", showAllText = false, sidebarSort = "title", activeTag = "", treeOpen = null, shownPage = "", landingPage = "", foldersOpen = false, sidebarOrder = "files";\n' +
  'const els = {}; function el(id) { return els[id] = els[id] || { innerHTML: "", classList: { add() {} } }; } function markActive() {} function placeToc() {} function tr(k) { return k; } const liveDirs = [], liveListed = null, liveUnread = Object.create(null), liveHandle = null, editButton = true;\n' +
  'let loadLog = [], looseSteps = [], loadLogOpen = false, rereadLoad = null, loading = null, openAsk = null;\n' + ['looseStepsMax', 'logStep', 'keepStep', 'dropFromLoadLog', 'loggedNow', 'endStep', 'stepText', 'logged', 'bytesNote'].map(grab).join('\n') + '\n' +
  ['b64toUtf8', 'loadBundled', 'escapeHtml', 'titleOf', 'parseFrontmatter', 'normalizeParts', 'resolveSlug', 'absPath', 'resolveMdPath', 'buildIndex', 'WIKI_LINK_RE', 'outLinks', 'outsideCode', 'wikiLinks',
   'fixMdLinks', 'taggedSlugs', 'sidebarOrderSpecs', 'offeredOrders', 'shownOrder', 'kindKey', 'sidebarSource', 'renderHome', 'renderTags'].map(grab).join('\n') +
  '\nloadBundled(); buildIndex(); const source = sidebarSource(); renderHome(); renderTags();\n' +
  'const img = { src: "", getAttribute() { return "constructor"; } }; fixMdLinks({ querySelectorAll(s) { return s === "img[src]" ? [img] : []; } }, "");\n' +
  'return { tree: source, home: els.page.innerHTML, tags: els.tags.innerHTML, link: wikiLinks("[[toString]] [[valueOf]]"), img: img.src, unknown: [titleOf("hasOwnProperty"), resolveSlug("__proto__"), resolveMdPath("isPrototypeOf.md", "")] }; })');
const builtins = (function () {
  const raw = [
    { slug: 'constructor', mtime: 1, src: '---\ntags: constructor, __proto__\n---\n# Ctor page' },
    { slug: 'constructor/notes', mtime: 2, src: '# Notes' },
    { slug: '__proto__/toString', mtime: 3, src: '# Proto string' }
  ];
  const bundled = raw.map(function (p) { return { slug: p.slug, mtime: p.mtime, content: Buffer.from(p.src).toString('base64') }; });
  try { return builtinWiki({ PAGES_BUNDLED: bundled }); } catch (e) { return { error: e.message }; }
})();
const builtinCases = [
  ['index and sidebar build from built-in names', builtins.error, undefined],
  ['sidebar lists each built-in folder once', builtins.tree && sidebarRows(builtins.tree).filter(function (n) { return n.folder; }).map(function (n) { return n.title; }).join(' | '), '__proto__ | constructor'],
  ['sidebar holds every page', builtins.tree && (sidebarMarkup(builtins.tree).match(/data-slug="[^"]+"/g) || []).sort().join(' '), 'data-slug="__proto__/toString" data-slug="constructor" data-slug="constructor/notes"'],
  ['home groups pages under built-in folder names', builtins.home && (builtins.home.match(/home-folder">[^<]*/g) || []).join(' '), 'home-folder">(root) home-folder">__proto__ home-folder">constructor'],
  ['tags named after built-ins', builtins.tags && (builtins.tags.match(/data-tag="[^"]+"/g) || []).join(' '), 'data-tag="constructor" data-tag="__proto__"'],
  ['wiki link to a built-in stem', builtins.link, '[toString](#__proto__%2FtoString) <span class="broken-wiki">[valueOf]</span>'],
  ['image named after a built-in', builtins.img, 'articles/constructor'],
  ['missing built-in slugs stay missing', JSON.stringify(builtins.unknown), '["hasOwnProperty",null,null]']
];
for (const [name, got, want] of builtinCases) {
  if (got !== want) { bad++; console.log('FAIL: built-in names: ' + name + ':\n  got  ' + got + '\n  want ' + want); }
}
const i18nCases = [ // the interface dictionary: language choice, fallbacks, config override
  ['browser fr, no config = fr', function () { global.WIKI = {}; Object.defineProperty(global, 'navigator', { value: { language: 'fr-FR' }, configurable: true }); delete tr.lang; return tr('save') === 'Enregistrer' && tr('langCode') === 'fr'; }],
  ['browser de (no pack) falls back to en', function () { global.WIKI = {}; Object.defineProperty(global, 'navigator', { value: { language: 'de' }, configurable: true }); delete tr.lang; return tr('save') === 'Save'; }],
  ['config language beats the browser', function () { global.WIKI = { language: 'en' }; Object.defineProperty(global, 'navigator', { value: { language: 'fr' }, configurable: true }); delete tr.lang; return tr('save') === 'Save'; }],
  ['unknown config language falls back to en', function () { global.WIKI = { language: 'zz' }; delete tr.lang; return tr('save') === 'Save'; }],
  ['a pack in config.js languages works, missing keys fall back to en', function () { global.WIKI = { language: 'de', languages: { de: { save: 'Speichern' } } }; Object.defineProperty(global, 'navigator', { value: { language: 'de' }, configurable: true }); delete tr.lang; return tr('save') === 'Speichern' && tr.lang === 'de' && tr('cancel') === 'Cancel'; }],
  ['owner pack beats the built-in one', function () { global.WIKI = { language: 'fr', languages: { fr: { save: 'Sauver' } } }; delete tr.lang; return tr('save') === 'Sauver' && tr('cancel') === 'Annuler'; }],
  ['config ui override wins', function () { global.WIKI = { language: 'fr', ui: { save: 'Stocker' } }; delete tr.lang; return tr('save') === 'Stocker' && tr('cancel') === 'Annuler'; }],
  ['a page rename lists its name as text, never as markup', function () { global.WIKI = { language: 'en' }; delete tr.lang; const risks = renameRisks('page', '<img src=x onerror=alert(1)>'); return risks.length === 1 && risks[0].indexOf('[[&lt;img src=x onerror=alert(1)&gt;]]') !== -1 && risks[0].indexOf('<') === -1; }],
  ['a folder rename lists the folder and open-tab risks', function () { global.WIKI = { language: 'en' }; delete tr.lang; const risks = renameRisks('folder', 'Guides'); return risks.length === 2 && risks[0] === 'Relative links pointing into the folder are NOT rewritten and may break; the whole folder is moved file by file.' && risks[1] === 'Do not close this tab until the sidebar updates: a big folder takes a moment to move, and closing mid-move can leave it half-moved.'; }],
  ['a text file rename warns that links to the file are not rewritten', function () { global.WIKI = { language: 'en' }; delete tr.lang; const risks = renameRisks('file', 'data.csv'); return risks.length === 1 && risks[0] === 'Links pointing at this file are NOT rewritten and may break.'; }],
  ['a page rename shows a name holding $$, $& or $\' as it is written', function () { global.WIKI = { language: 'en' }; delete tr.lang; return ['Budget$$', 'Q$&A', "it$'s"].every(function (name) { return renameRisks('page', name)[0].indexOf('[[' + escapeHtml(name) + ']]') !== -1; }); }],
  ['the badge menu entries follow the interface language, like their tooltips', function () {
    const els = {}; const el = function (id) { return els[id] || (els[id] = { textContent: '', innerHTML: '', classList: { toggle: function () {}, contains: function () { return false; } } }); };
    const make = (0, eval)('(function (window, el, showDirectoryPicker) { let liveHandle = null, wikiHandle = null, mode = "bundled", editing = null, showAllText = false, sidebarSort = "title";\n' + [grab('syncLeave'), grab('uiDict'), grab('tr'), grab('sidebarOrderSpecs'), grab('offeredOrders'), grab('shownOrder'), grab('fillSortBy'), grab('folderLabel'), grab('setMode')].join('\n') + '\nreturn function (m) { liveHandle = m === "live" ? { name: "A" } : null; mode = m; setMode(m); }; })');
    const shown = function (language, m) { make({ WIKI: { language: language } }, el, function () {})(m); return els.choose.textContent + ' | ' + els.leave.textContent; };
    return shown('fr', 'bundled') === 'Rendu en direct d’un dossier… | Revenir au mode embarqué (data.js)' && shown('fr', 'live') === 'Ouvrir un autre dossier… | Revenir au mode embarqué (data.js)' && shown('en', 'bundled') === 'Live render a folder… | Back to bundled (data.js)' && shown('en', 'live') === 'Open another folder… | Back to bundled (data.js)';
  }],
  ['the empty home names the Live render menu entry without its ellipsis', function () {
    const page = { innerHTML: '', classList: { add: function () {}, remove: function () {} } };
    const home = (0, eval)('(function (window, el, PAGES, document) { let tocHtml = "", activeTag = ""; function placeToc() {} function taggedSlugs() { return []; }\n' + [grab('uiDict'), grab('tr'), grab('renderHome')].join('\n') + '\nreturn renderHome; })');
    return [['en', '<b>Live render a folder</b>.</p>'], ['fr', '<b>Rendu en direct d’un dossier</b>.</p>']].every(function (pair) { home({ WIKI: { language: pair[0] } }, function () { return page; }, {}, { title: '' })(); return page.innerHTML.endsWith(pair[1]); });
  }],
  ['the fr pack covers every en key', function () { const d = uiDict(); return Object.keys(d.en).every(function (k) { return k in d.fr; }); }],
];
for (const [name, fn] of i18nCases) {
  if (!fn()) { bad++; console.log('FAIL: i18n ' + name); }
}
global.WIKI = {}; delete tr.lang;
const total = builtinCases.length + searchCases.length + sidebarCases.length + liveSidebarCases.length + pageCases.length + themeCases.length + schemeCases.length + cases.length + pathCases.length + extCases.length + markCases.length + keyCases.length + i18nCases.length;
if (bad) { console.log(bad + ' failed'); process.exit(1); }
console.log('test-app: ' + total + '/' + total + ' passed');
})();
