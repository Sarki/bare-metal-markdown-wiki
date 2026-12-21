'use strict';


const grab = require('./test-grab.js');
const detectorContext = {};
require('node:vm').runInNewContext(require('node:fs').readFileSync(require('node:path').join(__dirname, 'vendor/istextorbinary.min.js'), 'utf8'), detectorContext);
const GRABBED = ['titleOf', 'parseFrontmatter', 'buildIndex', 'renderLanding', 'route', 'loadLive', 'folderStamp', 'fileAt', 'versionOf', 'readForEdit', 'saveFile',
  'landedOf', 'applyLive', 'sameTextFiles', 'syncLeave', 'viewName', 'folderOf', 'showPage', 'placeListing', 'forgotten', 'forgetWhere', 'forgetFolder', 'pageNamed', 'readBeforeItChanged', 'statFile', 'callsAtOnce', 'pendingForeground', 'cancelForegroundRead', 'readInFront', 'idleAfterMs', 'noteAction', 'idleIn', 'idleWork', 'tokenWhenIdle', 'showAgainAfterGrowth', 'wholeWalk', 'leadsToFocus', 'inFront', 'closeness', 'focusOn', 'wakeWalk', 'nearFocus', 'inTurn', 'walkFolders', 'showSoFar', 'showFolder', 'chooseFolder', 'showChange', 'refreshLive', 'pollLive', 'editMsg', 'toast', 'draftReadOnly', 'lockEditor', 'makeEditor', 'wikiSnippets', 'insertSnip', 'wikiButtons', 'draftText', 'openEditor', 'saveEditor', 'cancelEditor', 'leaveLive', 'showBundled', 'isIndexed',
  'focusScan', 'shareGate', 'share', 'statOf', 'readOf', 'entriesOf', 'stampOf', 'walkStats', 'imageBytes', 'pageText', 'kbIsWikiFolder',
  'splitLines', 'matchLines', 'merge3', 'changedLines', 'checkEditedPage', 'mergeIncoming', 'showChanges', 'reconcile', 'putMerged', 'showConflicts', 'pickConflict', 'scanBadge', 'sidebarExpanded', 'copyText', 'copyLoadLog', 'looseStepsMax', 'logStep', 'keepStep', 'logLine', 'clockOf', 'startAsk', 'askFor', 'endAsk', 'searchTyped', 'doSearch', 'searchTerms', 'markHits', 'snippet', 'intSetting', 'dropFromLoadLog', 'clearLoadLog', 'loggedNow', 'endStep', 'stepText', 'addLogRow', 'logged', 'bytesNote', 'cappedText', 'readNote', 'onShare', 'showLoadLog', 'hideLoadLog', 'isTextSample', 'chromeSaveTempFile', 'extRe', 'binaryExtRe', 'textExtRe', 'listsAsText', 'renderTextFile', 'heavyTextBytes', 'loadFolderTexts', 'stampHeader', 'watchedFile', 'looksLikeText', 'extensionVerdict', 'previewEditor', 'uiDict', 'tr', 'translateToolbar', 'validName', 'isNotFoundErr', 'createEntry', 'deleteEntry', 'moveContents', 'moveEntry', 'hintTrigger', 'kbUnder', 'folderLabel', 'snapshotFor', 'snapshotSet', 'snapshotForget', 'snapshotRekey', 'b64Utf8', 'b64toUtf8', 'snapshotBody', 'serializeSnapshot', 'mergeSnapshots', 'readSnapshotFile', 'queueSnapshot', 'writeSnapshot', 'reconcileSnapshot', 'depositStamp', 'depositExt', 'handleExists', 'depositBusy', 'depositFile', 'insertDeposit', 'armSurfaceDrop', 'veilFiles', 'snapSettled', 'outsideCode', 'protectMath'].map(grab).join('\n');

const factory = (0, eval)(`(function (env) {
  const el = env.el, location = env.location, document = env.document, window = env.window || {};
  const showDirectoryPicker = function (o) { env.pickOpts = o; return env.pick(); };
  const imgExtRe = /\\.(png|svg)$/i, wikiName = 'W', dirKey = 'dir /w/';
  const IDB = { get: async function () { return env.remembered; }, set: async function (k, v) { env.savedKey = k; env.savedHandle = v; }, del: async function () { env.forgot = true; } };
  function loadBundled() { RAW = env.bundled || []; BUNDLED = Object.create(null); RAW.forEach(function (p) { BUNDLED[p.slug] = p.src; }); IMAGES = {}; TEXTRAW = []; folderTexts = { folder: null, items: [] }; } // env.bundled is the stand-in for data.js's PAGES_BUNDLED
  let snapState = Object.create(null), snapRemoved = Object.create(null), snapTrusted = false, snapLast = null, snapPending = false, snapDirty = false, snapWriting = false, snapFlight = null, snapReconciling = false, snapReconciledAt = 0, builtAt = 0;
  let RAW = [], BUNDLED = Object.create(null), PAGES = {}, IMAGES = {}, STEM = {}, mode = 'bundled', liveHandle = null, wikiHandle = null, liveDirs = [], liveListed = null, liveUnread = {}, lastRefresh = 0, pollEvery = 5000, scanCache = {}, extensionSamples = Object.create(null), liveStamp = '', editing = null, editNext = null, wrapLines = true, lineNums = false, shownPage = '', loading = null, liveWarned = false, tocHtml = '', toastTimer = null, treeOpen = null;
  const navigator = { clipboard: { writeText: async function (text) { env.clipboard = text; } } };
  const setTimeout = function (work) { if (env.timers) env.timers.push(work); return 0; }, clearTimeout = function () {}; // no timer really runs, so the toast's 2.5s auto-hide cannot keep the test process awake; with env.timers set a test fires them itself
  let landingPage = env.landingPage || '';
  let loadLog = [], looseSteps = [], loadLogOpen = false, rereadLoad = null, openAsk = null, shownResults = '';
  const WIKI = {};
  let lastAction = 0, folderFocus = '', FILES = {}, TEXTRAW = [], showAllText = !!env.showAllText, folderTexts = { folder: null, items: [] }, textRender = null, foregroundRead = null;
  function highlightCode() {} function addCopyButtons() {}
  function closeNav() {} function renderSidebar() { env.sidebarRenders = (env.sidebarRenders || 0) + 1; } function renderTags() {} function placeToc() {} function markActive() {}
  function setMode(m) { env.label = m === 'live' ? folderLabel() : 'bundled'; el('mode').textContent = m === 'live' ? 'live · ' + folderLabel() : 'bundled'; el('refresh').classList.toggle('hidden', m !== 'live'); syncLeave(); } // mirrors the real setMode's button states
  function crumbHtml(slug) { return '<nav>' + slug + '</nav>'; }
  function escapeHtml(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function outLinks() { return new Set(); }
  async function fileToDataURI(f) { return 'data:' + await f.text(); }
  function renderPage(slug) {
    const p = PAGES[slug];
    env.pageRenders = (env.pageRenders || 0) + 1; // how often a refresh actually rebuilt the article
    el('page').innerHTML = p ? 'PAGE ' + slug + ' | title=' + p.title + ' | tags=' + p.tags.join(',') + ' | ' + p.content : 'NOTFOUND ' + slug;
    el('editNote').textContent = ''; // the real renderPage rebuilds that slot empty every render
  }
  function renderHome() { el('page').innerHTML = 'HOME ' + Object.keys(PAGES).sort().join(','); }
  function renderMarkdown(t) { return 'MD[' + t + ']'; } function fixMdLinks() {} function highlightCode() {} function runKaTeX() {} function runMermaid(node) { env.mermaidSawHidden = !!(node && node.hidden); } // previewEditor's friends, stubbed so the test checks the wiring, not the renderer; runMermaid records whether its box was on screen, since a hidden box now means "wait forever"
  ${GRABBED}
  return {
    route: route, showChange: showChange, refreshLive: refreshLive, pollLive: pollLive, openEditor: openEditor, saveEditor: saveEditor, cancelEditor: cancelEditor, chooseFolder: chooseFolder, leaveLive: leaveLive, depositFile: depositFile, armSurfaceDrop: armSurfaceDrop,
    mergeIncoming: mergeIncoming, showChanges: showChanges, pickConflict: pickConflict, previewEditor: previewEditor, createEntry: createEntry, deleteEntry: deleteEntry, folderStamp: folderStamp, moveEntry: moveEntry, hintTrigger: hintTrigger, imageBytes: imageBytes, pageText: pageText,
    async start(h) { loadBundled(); applyLive(await loadLive(h)); liveHandle = h; mode = 'live'; buildIndex(); setMode('live'); return route(); }, // loadBundled first, like boot: the data.js text is what indexes live pages nobody has opened yet; route's promise resolves once the lazy read of the page on screen has landed
    async restore(h) { loadBundled(); buildIndex(); setMode('bundled'); route(); await showFolder(h); }, // the startup auto-restore path, mirror of app.js start(): snapshot GUI first, folder walk second
    loadBundled: loadBundled, searchTyped: searchTyped, showLoadLog: showLoadLog, hideLoadLog: hideLoadLog, copyLoadLog: copyLoadLog, snapshotForget: snapshotForget, snapshotSet: snapshotSet,
    protectMath: protectMath, outsideCode: outsideCode,
    async boot() { loadBundled(); buildIndex(); setMode(mode); route(); const h = await IDB.get(dirKey); if (h) { const t = await kbUnder(h); wikiHandle = t.wiki; await snapshotFor(t.wiki); await showFolder(t.kb, true); } }, // mirrors app.js init: the stored handle is the wiki folder, articles/ under it is the KB
    forceRefresh(showProgress) { lastRefresh = 0; return refreshLive(showProgress); },
    clickFolderRow(path, isOpen) { sidebarExpanded(path, !isOpen); },
    setShowAllText(on) { showAllText = on; },
    act() { noteAction(); },
    pause() { lastAction = 0; env.timers.splice(0).forEach(function (work) { work(); }); },
    get files() { return Object.keys(FILES).filter(function (key) { return FILES[key].isText !== false; }); }, get notTextFiles() { return Object.keys(FILES).filter(function (key) { return FILES[key].isText === false; }); }, get folderTexts() { return folderTexts; }, get mode() { return mode; },
    get editing() { return editing; }, get treeOpen() { return treeOpen; }, get pages() { return PAGES; }, get handle() { return liveHandle && liveHandle.name; }, get dirs() { return liveDirs; }, get listed() { return liveListed; },
    get pollEvery() { return pollEvery; }, get images() { return IMAGES; }, get cache() { return scanCache; }, get stamp() { return liveStamp; }, get unread() { return Object.keys(liveUnread).sort().join(); }
  };
})`);

let clock = Date.now();
function page(text) { return { bytes: Buffer.isBuffer(text) ? text : Buffer.from(text, 'utf8'), modified: ++clock }; }
function dropFile(name, type, bytes) { return { name: name, type: type, size: bytes.length, bytes: bytes, slice(a, b) { const part = bytes.subarray(a, b); return { async arrayBuffer() { return part.buffer.slice(part.byteOffset, part.byteOffset + part.length); } }; } }; } // the File a real deposit receives: slice() is what the chunked write eats
function textOf(f) { return f.bytes.toString('utf8'); }
function isFile(n) { return Buffer.isBuffer(n.bytes); }
function fakeFolder(name, tree) {
  const ctl = { hold: new Set(), pending: [], failOnce: new Set(), failAlways: new Set(), failStat: new Set(), holdWrite: new Set(), pendingWrites: [], stats: {}, reads: {}, samples: {}, holdSamples: false, heldSamples: [], failSampleOnce: new Set(), slowStat: null, slowList: null };
  function dir(node, prefix) {
    return {
      kind: 'directory',
      async queryPermission() { return 'granted'; },
      async requestPermission() { return 'granted'; },
      async getDirectoryHandle(n, opts) { if (!node[n]) { if (!opts || !opts.create) throw new Error('NotFoundError'); node[n] = {}; } if (isFile(node[n])) throw new Error('NotFoundError'); return dir(node[n], prefix + n + '/'); },
      async getFileHandle(n, opts) {
        if (!node[n]) { if (!opts || !opts.create) throw new Error('NotFoundError'); node[n] = page(''); }
        return file(node[n], n, prefix + n);
      },
      async removeEntry(n, opts) { if (!node[n]) throw new Error('NotFoundError'); if (!isFile(node[n]) && Object.keys(node[n]).length && !(opts && opts.recursive)) throw new Error('InvalidStateError'); delete node[n]; }, // like the real API: a NON-EMPTY folder needs { recursive: true }; an empty one deletes fine
      async *values() { if (ctl.slowList) await ctl.slowList(prefix); for (const k of Object.keys(node)) { if (!node[k]) continue; yield isFile(node[k]) ? file(node[k], k, prefix + k) : Object.assign(dir(node[k], prefix + k + '/'), { name: k }); } }
    };
  }
  function file(f, n, p) {
    return {
      kind: 'file', name: n,
      async getFile() {
        ctl.stats[p] = (ctl.stats[p] || 0) + 1;
        if (ctl.failStat.has(p)) throw new Error('NotReadableError');
        if (ctl.slowStat) await ctl.slowStat(p); // ctl.slowStat(path) makes one stat cost time: how a share round-trip behaves
        const snap = f.bytes;
        return {
          lastModified: f.modified,
          size: snap.length, // a real File has one, and the scan's unchanged-file cache keys on it
          slice(a, b) { const part = snap.subarray(a, b); return { async arrayBuffer() { ctl.samples[p] = (ctl.samples[p] || 0) + 1; if (ctl.failSampleOnce.delete(p)) throw new Error('NotReadableError'); if (ctl.holdSamples) await new Promise(function (r) { ctl.heldSamples.push(r); }); return part.buffer.slice(part.byteOffset, part.byteOffset + part.length); } }; },
          bytes: snap, // so a stub File handed to another stub's write() keeps its exact bytes, like a real Blob
          async text() {
            ctl.reads[p] = (ctl.reads[p] || 0) + 1; // every fetch of the bytes, so a test can tell a stat from a read
            if (ctl.failAlways.has(p) || ctl.failOnce.delete(p)) throw new Error('NotReadableError');
            if (ctl.hold.has(p)) await new Promise(function (res) { ctl.pending.push({ path: p, res: res }); });
            return new TextDecoder().decode(snap);
          }
        };
      },
      async createWritable() {
        let buf = '';
        return {
          async write(s) { if (s && s.bytes) buf = s.bytes.toString('utf8'); else if (s && typeof s.arrayBuffer === 'function') buf = Buffer.from(await s.arrayBuffer()).toString('utf8'); else buf += s; }, // write(file) is the copy path: real File is a Blob, the stub carries .bytes, and a chunked deposit hands over Blob slices
          async close() {
            if (ctl.holdWrite.has(p)) await new Promise(function (res) { ctl.pendingWrites.push(res); });
            f.bytes = Buffer.from(buf, 'utf8'); f.modified = ++clock;
          }
        };
      }
    };
  }
  const root = Object.assign(dir(tree, ''), { name: name });
  return {
    root: root, ctl: ctl,
    releaseOne(p) { const i = ctl.pending.findIndex(function (x) { return x.path === p; }); if (i >= 0) ctl.pending.splice(i, 1)[0].res(); },
    releaseAll() { ctl.hold.clear(); ctl.holdWrite.clear(); ctl.pending.splice(0).forEach(function (x) { x.res(); }); ctl.pendingWrites.splice(0).forEach(function (r) { r(); }); }
  };
}
function withoutTiming(line) { return line.replace(/  timing:.*$/, ''); }
function stripClock(l) { return l.replace(/^\d\d:\d\d:\d\d\.\d{3}  /, ''); } // rows start with their clock time; after stripClock an indented ask-child row keeps its two-space indent
function isAskRow(l) { return /^(click|pick folder|search|shown|replaced|not shown)  /.test(stripClock(withoutTiming(l))); }
async function settle() { for (let i = 0; i < 30; i++) await new Promise(function (r) { setImmediate(r); }); }

function makeApp(opts) {
  opts = opts || {};
  const els = {}; let html = ''; let editorEls = null;
  function mk() {
    return { innerHTML: '', value: '', textContent: '', scrollTop: 0, children: [], appendChild(child) { child.parent = this; this.children.push(child); }, remove() { this.parent.children.splice(this.parent.children.indexOf(this), 1); }, readOnly: false, disabled: false, selectionStart: 0, selectionEnd: 0, scrolledTo: false,
      style: { props: {}, setProperty(k, v) { this.props[k] = v; } }, // the deposit bar's fill rides a custom property; the stub keeps what was set so tests can read it back
      querySelector() { return null; }, // the surface veil finds its box through it; the shim's boxes have none, so the wiring stands down unless a test fakes one
      classList: (function () { const s = new Set(); return { add(c) { s.add(c); }, remove(...cs) { cs.forEach(function (c) { s.delete(c); }); }, toggle(c, on) { if (on === undefined) { if (s.has(c)) s.delete(c); else s.add(c); } else if (on) s.add(c); else s.delete(c); }, has(c) { return s.has(c); }, contains(c) { return s.has(c); } }; })(), // real enough that the loading-note overlay's hidden state can be asserted
      focus() {}, scrollIntoView() { this.scrolledTo = true; }, setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b; }, setRangeText() {}, dispatchEvent() {}, // insertDeposit writes into the plain textarea and pings it; the shim keeps the calls harmless
      setAttribute() {}, addEventListener() {}, removeEventListener() {} }; // the editor bar's drop zone wires listeners on open: a no-op is enough for the shim, and the toast's × sets its aria-label through the same door
  }
  const pageEl = mk();
  Object.defineProperty(pageEl, 'innerHTML', {
    get() { return html; },
    set(v) { html = v; editorEls = {}; ['editText', 'editMsg', 'editSave', 'editCancel', 'editAlert', 'editConflicts', 'editPreview', 'editPreviewBox'].forEach(function (id) { if (v.indexOf('id="' + id + '"') !== -1) editorEls[id] = mk(); }); }
  });
  const env = {
    showAllText: opts.showAllText, location: { hash: opts.hash || '', reload: function () { env.reloads = (env.reloads || 0) + 1; } }, document: { hidden: false, title: '', createElement: mk }, landingPage: opts.landingPage || '', label: '', pick: null, window: Object.assign({ WikiTextDetector: detectorContext.WikiTextDetector }, opts.window),
    el(id) { if (id === 'page') return pageEl; if (/^edit(Text|Msg|Save|Cancel|Alert|Conflicts|Preview|PreviewBox)$/.test(id)) return (editorEls && editorEls[id]) || null; return els[id] || (els[id] = mk()); }
  };
  const app = factory(env);
  return {
    app: app, env: env,
    screen() { return html; },
    editor() { return env.el('editText'); },
    msg() { const m = env.el('editMsg'); return m ? m.textContent : null; },
    toastMsg() { const t = els.toast; return t ? t.textContent : null; },
    hidden(id) { const e = els[id]; return !e || e.classList.has('hidden'); },
    noteMsg() { const n = els.loadNote; return n && n.textContent && !n.classList.has('hidden') ? n.textContent : null; },
    alert() { const a = env.el('editAlert'); return a ? a.innerHTML : null; },
    conflicts() { const c = env.el('editConflicts'); return c ? c.innerHTML : null; },
    traceLines() { return env.el('loadLog').children.map(function (row) { return row.textContent; }); },
    logLines() { return this.traceLines().map(withoutTiming).filter(function (l) { return !isAskRow(l); }).map(stripClock).map(function (l) { return l.replace(/^  /, '').replace(/  done \+\d+ ms$/, ''); }); },
    go(hash) { env.location.hash = hash; return app.route(); }, // route's promise: it resolves once the lazy read of the new page has landed
    click(hash) { env.location.hash = hash; return app.route(true); }
  };
}

const tests = [];
function test(name, fn) { tests.push([name, fn]); }
function check(problems, ok, what) { if (!ok) problems.push(what); }

test('baseline: an edit is saved and the saved text is shown', async function () {
  const tree = { 'Home.md': page('v1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'v2'; await w.app.saveEditor();
  const bad = [];
  check(bad, textOf(tree['Home.md']) === 'v2', 'file on disk is ' + JSON.stringify(textOf(tree['Home.md'])));
  check(bad, w.screen().includes('| v2'), 'screen: ' + w.screen());
  check(bad, /^Saved\./.test(w.toastMsg() || ''), 'no centered overlay after Save: ' + JSON.stringify(w.toastMsg()));
  check(bad, /build/.test(w.toastMsg() || ''), 'no build reminder in the overlay: ' + JSON.stringify(w.toastMsg()));
  if (bad.length) throw new Error(bad.join('\n  '));
});

t('the ↻ button dims while the editor is open and comes back when it closes, since re-reading would clobber an open draft', async function () {
  const tree = { 'Home.md': page('v1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  const bad = [];
  const isDim = function () { return w.env.el('refresh').disabled; };
  check(bad, isDim() === false, '↻ starts live: disabled=' + isDim());
  await w.app.openEditor();
  check(bad, isDim() === true, '↻ still live while editing: disabled=' + isDim());
  w.app.cancelEditor(); await settle();
  check(bad, isDim() === false, '↻ stayed dim after Cancel: disabled=' + isDim());
  await w.app.openEditor(); w.editor().value = 'v2'; await w.app.saveEditor();
  check(bad, isDim() === false, '↻ stayed dim after Save: disabled=' + isDim());
  return bad;
});

t('a deposit in flight turns the bar slot into its readout — the name and the size of the file — and gives it back when the bytes land', async function () {
  const tree = { 'Guides': { 'Basics.md': page('v1') } }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Guides/Basics' }); await w.app.start(f.root);
  await w.app.openEditor();
  const bad = [], slot = w.env.el('editDrop');
  f.ctl.holdWrite.add('Guides/attachments/big.epub'); // the hold sits at close(), which is where a slow share spends its seconds
  const p = w.app.depositFile(dropFile('big.epub', 'application/epub+zip', Buffer.alloc(3145728)), function () {});
  await settle();
  check(bad, slot.classList.has('busy') && /big\.epub/.test(slot.textContent) && /3,145,728 bytes/.test(slot.textContent), 'slot mid-write: ' + JSON.stringify(slot.textContent) + ' busy=' + slot.classList.has('busy'));
  check(bad, slot.classList.has('sealing') && slot.style.props['--dep'] === '100%', 'the flush held with the fill full: --dep ' + JSON.stringify(slot.style.props) + ' sealing=' + slot.classList.has('sealing'));
  f.releaseAll(); await p; await settle();
  check(bad, !slot.classList.has('busy') && !slot.classList.has('sealing') && !/big\.epub/.test(slot.textContent), 'slot after the write: ' + JSON.stringify(slot.textContent));
  return bad;
});

t('a file drag hovering the writing surface raises the veil, a text drag does not, and a drop on the plain-text editor deposits instead of handing the file to the browser', async function () {
  const tree = { 'Guides': { 'Basics.md': page('v1') } }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Guides/Basics' }); await w.app.start(f.root);
  await w.app.openEditor(); // no vendor in the shim: the plain textarea is the editor, and it has no drop handler of its own
  const bad = [];
  const ed = { ls: {}, addEventListener(t, fn) { (this.ls[t] = this.ls[t] || []).push(fn); }, appendChild(c) { this.veil = c; } };
  w.app.armSurfaceDrop(ed);
  const fire = function (t, e) { ed.ls[t].forEach(function (fn) { fn(e); }); };
  const drag = { types: ['Files'], files: [dropFile('note.txt', 'text/plain', Buffer.from('hi'))] };
  fire('dragenter', { dataTransfer: drag });
  check(bad, ed.veil.hidden === false, 'no veil for a file drag: hidden=' + ed.veil.hidden);
  fire('dragleave', {});
  check(bad, ed.veil.hidden === true, 'the veil stuck after the drag left: hidden=' + ed.veil.hidden);
  fire('dragenter', { dataTransfer: { types: ['text/plain'] } });
  check(bad, ed.veil.hidden === true, 'a selection dragged inside the text raised the veil');
  fire('drop', { dataTransfer: drag, preventDefault() {} });
  await settle();
  check(bad, Object.keys(tree.Guides.attachments || {}).length === 1, 'the plain-text drop did not deposit: ' + JSON.stringify(Object.keys(tree.Guides.attachments || {})));
  return bad;
});

test('dropping an image beside a page deposits it in img/ under a stamped name, registers it for the autocomplete and hands back the markdown', async function () {
  const tree = { 'Guides': { 'Basics.md': page('v1') } }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Guides/Basics' }); await w.app.start(f.root);
  await w.app.openEditor();
  let md = null;
  await w.app.depositFile(dropFile('My Pic.png', 'image/png', Buffer.from('png!')), function (s) { md = s; });
  const bad = [], names = Object.keys(tree.Guides.img || {});
  check(bad, names.length === 1 && /^Basics_\d{4}-\d{2}-\d{2}-\d{6}\.png$/.test(names[0]), 'img/ holds ' + JSON.stringify(names));
  check(bad, names.length === 1 && textOf(tree.Guides.img[names[0]]) === 'png!', 'the bytes did not land whole');
  check(bad, md === '![My Pic.png](img/' + names[0] + ')', 'the markdown handed back: ' + JSON.stringify(md));
  check(bad, !!w.app.images['Guides/img/' + names[0]], 'the autocomplete pool missed it: ' + JSON.stringify(Object.keys(w.app.images)));
  check(bad, w.app.dirs.indexOf('Guides/img') !== -1, 'the deposit did not put img/ in the tree folder list: ' + JSON.stringify(w.app.dirs));
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('a non-image drop keeps its dropped name in attachments/ and hands back a link, no stamp', async function () {
  const tree = { 'Guides': { 'Basics.md': page('v1') } }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Guides/Basics' }); await w.app.start(f.root);
  await w.app.openEditor();
  let md = null;
  await w.app.depositFile(dropFile('report final.pdf', 'application/pdf', Buffer.from('pdf!')), function (s) { md = s; });
  const bad = [], ent = (tree.Guides.attachments || {})['report final.pdf'];
  check(bad, !!ent && textOf(ent) === 'pdf!', 'attachments/ did not keep the dropped name: ' + JSON.stringify(Object.keys(tree.Guides.attachments || {})));
  check(bad, md === '[report final.pdf](attachments/report final.pdf)', 'the markdown handed back: ' + JSON.stringify(md));
  check(bad, w.app.dirs.indexOf('Guides/attachments') !== -1, 'the deposit did not put attachments/ in the tree folder list: ' + JSON.stringify(w.app.dirs));
  if (bad.length) throw new Error(bad.join('\n  '));
});

t('Bundled clicked while a walk is running works and sticks: the walk forfeits its slot and cannot put live back', async function () {
  const tree = { 'Home.md': page('v1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' });
  w.env.bundled = [{ slug: 'Home', mtime: 1, src: 'bundled home' }];
  await w.app.start(f.root); // live, Home showing v1
  const g = holdFirstWalk(f); // the next walk is held: a ↻/focus refresh in flight when Bundled gets clicked
  const refreshing = w.app.forceRefresh(); await settle();
  w.app.leaveLive();
  const bad = [];
  check(bad, w.env.label === 'bundled' && w.env.forgot, 'clicking Bundled mid-walk left it at ' + w.env.label + ', forgot=' + w.env.forgot);
  check(bad, /bundled home/.test(w.screen()) && !w.noteMsg(), 'right after the click: screen ' + w.screen() + ', note ' + w.noteMsg()); // leaveLive re-renders the snapshot at once
  g.release(); await refreshing; await settle();
  check(bad, w.env.label === 'bundled' && !/v1/.test(w.screen()) && !w.app.handle, 'the landed walk put live back: label ' + w.env.label + ', handle ' + w.app.handle + ', screen ' + w.screen());
  check(bad, /bundled home/.test(w.screen()), 'the bundled snapshot is not on screen: ' + w.screen());
  check(bad, !w.noteMsg(), 'the walking note stayed up after the abandoned walk');
  return bad;
});

t('the Bundled (leave) button is off the screen while an editor is open, and back when the editor closes', async function () {
  const tree = { 'Home.md': page('v1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  const bad = [];
  check(bad, !w.hidden('leave'), 'no Bundled button in live mode to begin with');
  await w.app.openEditor();
  check(bad, !!w.app.editing, 'the editor did not open');
  check(bad, w.hidden('leave'), 'Bundled still clickable while editing — that click can only be ignored, which reads as a dead button mid-edit');
  w.app.cancelEditor(); await settle();
  check(bad, !w.app.editing && !w.hidden('leave'), 'Bundled never came back after the editor closed');
  return bad;
});

test('Preview renders the draft through the wiki engine and toggles off; it never touches disk', async function () {
  const tree = { 'Home.md': page('v1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  const bad = [];
  await w.app.openEditor(); w.editor().value = '---\ntitle: Home\ntags: meta\n---\ndraft [[X]]';
  check(bad, /id="editPreviewBox"[^>]*hidden/.test(w.screen()), 'the editor markup lost its hidden preview box');
  const box = w.env.el('editPreviewBox'); box.hidden = true; // the markup ships the box hidden
  w.app.previewEditor();
  check(bad, /Click outside/.test(box.innerHTML) && box.innerHTML.endsWith('MD[draft [[X]]]'), 'the box did not get the draft through the wiki engine: ' + JSON.stringify(box.innerHTML));
  check(bad, !/title: Home/.test(box.innerHTML), 'the front matter leaked into the preview: ' + JSON.stringify(box.innerHTML));
  check(bad, box.hidden === false, 'the box stayed hidden after Preview');
  check(bad, w.env.mermaidSawHidden === false, 'runMermaid ran while the preview box was still hidden, so every diagram in it would wait forever');
  w.app.previewEditor();
  check(bad, box.hidden === true, 'a second Preview click did not hide the box');
  check(bad, textOf(tree['Home.md']) === 'v1', 'preview wrote to disk');
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('every save reminds about re-running the build, since only the build updates the snapshot', async function () {
  const tree = { 'A.md': page('a'), 'B.md': page('b') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#A' }); await w.app.start(f.root);
  const bad = [];
  await w.app.openEditor(); w.editor().value = 'a2'; await w.app.saveEditor();
  check(bad, /build/.test(w.toastMsg() || ''), 'no reminder in the overlay after the first save: ' + JSON.stringify(w.toastMsg()));
  w.go('#B'); await w.app.openEditor(); w.editor().value = 'b2'; await w.app.saveEditor();
  check(bad, /build/.test(w.toastMsg() || ''), 'the second save stopped reminding about the build: ' + JSON.stringify(w.toastMsg()));
  check(bad, textOf(tree['A.md']) === 'a2' && textOf(tree['B.md']) === 'b2', 'disk: A=' + textOf(tree['A.md']) + ' B=' + textOf(tree['B.md']));
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('a refresh that finds no change leaves the screen alone, so browsing the tree survives it', async function () {
  const tree = { 'Home.md': page('v1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  const bad = [];
  const before = w.env.pageRenders || 0;
  await w.app.forceRefresh(); await w.app.pollLive();
  check(bad, (w.env.pageRenders || 0) === before, 'a no-change refresh redrew the page ' + ((w.env.pageRenders || 0) - before) + 'x: that is what slams the sidebar tree shut mid-browse');
  tree['Home.md'] = page('v2');
  await w.app.forceRefresh();
  check(bad, (w.env.pageRenders || 0) > before && w.screen().includes('v2'), 'a real change was skipped: renders ' + w.env.pageRenders + ', screen ' + w.screen());
  return bad;
});

test('baseline: a poll shows a change made by someone else', async function () {
  const tree = { 'Home.md': page('v1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  tree['Home.md'] = page('their v2'); await w.app.pollLive();
  if (!w.screen().includes('their v2')) throw new Error('screen: ' + w.screen());
});

test('editing writes nothing beside the page', async function () {
  const tree = { 'A.md': page('a') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#A' }); await w.app.start(f.root);
  await w.app.openEditor(); await w.app.pollLive();
  if (!w.editor() || w.editor().value !== 'a') throw new Error('editor while editing: ' + (w.editor() ? JSON.stringify(w.editor().value) : 'not open'));
  if (Object.keys(tree).join(',') !== 'A.md') throw new Error('folder while editing: ' + Object.keys(tree));
});

test('while editing, a poll picks up an image dropped into the folder so the link autocomplete can name it', async function () {
  const tree = { 'Home.md': page('v1'), Guides: { 'pic.png': page('pdata') } }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor();
  tree.Guides['shot.png'] = page('sdata'); // a full refresh is off-limits mid-edit, but the picture has to reach the completion map anyway
  await w.app.pollLive();
  const bad = [];
  check(bad, w.app.images['Guides/shot.png'], 'the image added while editing never reached the completion map: ' + Object.keys(w.app.images).join(','));
  check(bad, w.app.images['Guides/pic.png'], 'the merge lost an image the folder still has: ' + Object.keys(w.app.images).join(','));
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('while editing, a poll notices their save and offers a merge without touching my text', async function () {
  const tree = { 'Home.md': page('v1\n') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'v1 mine\n';
  const bad = [];
  await w.app.pollLive();
  check(bad, w.alert() === '', 'a warning with nothing changed: ' + w.alert());
  tree['Home.md'] = page('their v2\n'); await w.app.pollLive();
  check(bad, /Someone else saved this page/.test(w.alert()) && /data-edit="merge"/.test(w.alert()), 'no merge offer: ' + w.alert());
  check(bad, w.editor() && w.editor().value === 'v1 mine\n', 'the draft box changed: ' + (w.editor() ? w.editor().value : 'gone'));
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('merging their save into my draft keeps both edits, and the next save writes them', async function () {
  const tree = { 'Home.md': page('title\nintro\nmiddle\nend\n') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'title\nmy intro\nmiddle\nend\n';
  tree['Home.md'] = page('title\nintro\nmiddle\nend\ntheir line\n'); await w.app.pollLive();
  w.app.mergeIncoming();
  const bad = [];
  check(bad, w.editor().value === 'title\nmy intro\nmiddle\nend\ntheir line\n', 'draft after merge: ' + JSON.stringify(w.editor().value));
  check(bad, w.alert() === '', 'the warning stayed: ' + w.alert());
  await w.app.pollLive();
  check(bad, w.alert() === '', 'the merged version was reported again: ' + w.alert());
  await w.app.saveEditor();
  check(bad, textOf(tree['Home.md']) === 'title\nmy intro\nmiddle\nend\ntheir line\n', 'file on disk: ' + JSON.stringify(textOf(tree['Home.md'])));
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('merging keeps my cursor on the text I was typing', async function () {
  const tree = { 'Home.md': page('a\nb\nc\n') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'a\nb\nc mine\n'; w.editor().setSelectionRange(10, 10);
  tree['Home.md'] = page('their first line\na\nb\nc\n'); await w.app.pollLive();
  w.app.mergeIncoming();
  const v = w.editor().value, at = w.editor().selectionStart;
  if (v.slice(0, at) !== 'their first line\na\nb\nc mine') throw new Error('cursor after merge sits after ' + JSON.stringify(v.slice(0, at)));
});

test('merging keeps a cursor at the end of my text before the lines they added at the end', async function () {
  const tree = { 'Home.md': page('a\nb\nc\nd\n') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().setSelectionRange(8, 8);
  tree['Home.md'] = page('a\nb\nc\nd\ne\n'); await w.app.pollLive();
  w.app.mergeIncoming();
  if (w.editor().selectionStart !== 8) throw new Error('cursor after merge at ' + w.editor().selectionStart + ', expected 8 (before their new line)');
});

test('a save of identical text raises no warning and the next save goes through', async function () {
  const tree = { 'Home.md': page('a\nb\n') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'a\nb mine\n';
  tree['Home.md'] = page('a\nb\n'); await w.app.pollLive();
  const bad = [];
  check(bad, w.alert() === '', 'warning for a save that changed nothing: ' + w.alert());
  await w.app.saveEditor();
  check(bad, textOf(tree['Home.md']) === 'a\nb mine\n', 'file on disk: ' + JSON.stringify(textOf(tree['Home.md'])));
  await w.app.openEditor(); tree['Home.md'] = page('a\nb theirs\n'); await w.app.pollLive();
  check(bad, /^Someone else saved this page while you were editing\./.test(w.alert() || ''), 'no warning for a save that changed the text: ' + w.alert());
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('a Windows line-ending page keeps them through a merge and through a clash', async function () {
  const tree = { 'Home.md': page('a\r\nb\r\nc\r\nd\r\ne\r\n') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'a mine\nb\nc\nd\ne mine\n';
  tree['Home.md'] = page('a\r\nb\r\nc theirs\r\nd\r\ne\r\n'); await w.app.pollLive();
  w.app.mergeIncoming();
  const bad = [];
  check(bad, w.editor().value === 'a mine\nb\nc theirs\nd\ne mine\n', 'draft after merge: ' + JSON.stringify(w.editor().value));
  tree['Home.md'] = page('a\r\nb\r\nc theirs\r\nd\r\ne theirs\r\n'); await w.app.saveEditor();
  check(bad, /e theirs/.test(w.conflicts() || ''), 'no clash offered: ' + w.conflicts());
  w.app.pickConflict(Number(/data-k="(\d+)"/.exec(w.conflicts())[1]), 'mine'); await w.app.saveEditor();
  check(bad, textOf(tree['Home.md']) === 'a mine\r\nb\r\nc theirs\r\nd\r\ne mine\r\n', 'file on disk: ' + JSON.stringify(textOf(tree['Home.md'])));
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('a re-save that only changes line endings raises no warning, and Save keeps the new endings', async function () {
  const tree = { 'Home.md': page('a\r\nb\r\n') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'a\nb mine\n';
  tree['Home.md'] = page('a\nb\n'); await w.app.pollLive();
  const bad = [];
  check(bad, w.alert() === '', 'warning: ' + w.alert());
  await w.app.saveEditor();
  check(bad, textOf(tree['Home.md']) === 'a\nb mine\n', 'file on disk: ' + JSON.stringify(textOf(tree['Home.md'])));
  await w.app.openEditor(); tree['Home.md'] = page('a\r\nb theirs\r\n'); await w.app.pollLive();
  check(bad, /^Someone else saved this page while you were editing\./.test(w.alert() || ''), 'no warning for a save that changed the text: ' + w.alert());
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('a warning clears when they put the page back as it was', async function () {
  const tree = { 'Home.md': page('v1\n') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor();
  tree['Home.md'] = page('v2\n'); await w.app.pollLive();
  if (!/^Someone else saved this page while you were editing\./.test(w.alert() || '')) throw new Error('no warning for their change: ' + w.alert());
  tree['Home.md'] = page('v1\n'); await w.app.pollLive();
  if (w.alert() !== '') throw new Error('warning after the revert: ' + w.alert());
});

test('a slow check that finishes after their save was merged raises no warning', async function () {
  const tree = { 'Home.md': page('a\nb\nc\n') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'a mine\nb\nc\n';
  tree['Home.md'] = page('a\nb\nc theirs\n');
  f.ctl.hold.add('Home.md'); const slow = w.app.pollLive(); await settle(); f.ctl.hold.delete('Home.md');
  await w.app.pollLive();
  if (!/^Someone else saved this page while you were editing\./.test(w.alert() || '')) throw new Error('no warning for their save: ' + w.alert());
  w.app.mergeIncoming();
  f.releaseAll(); await slow; await settle();
  if (w.alert() !== '') throw new Error('warning for the version already merged: ' + w.alert());
});

test('Keep both adds only the lines that differ, not the ones we both wrote', async function () {
  const tree = { 'Home.md': page('Old title\nold body\n') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'New title\nmine\n';
  tree['Home.md'] = page('New title\ntheirs\n'); await w.app.pollLive(); w.app.mergeIncoming();
  w.app.pickConflict(Number(/data-k="(\d+)"/.exec(w.conflicts())[1]), 'both');
  if (w.editor().value !== 'New title\ntheirs\nmine\n') throw new Error('draft: ' + JSON.stringify(w.editor().value));
});

test('markup in their text is shown as text in both previews', async function () {
  const tree = { 'Home.md': page('a\nb\n') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'a\nb <i>mine</i>\n';
  tree['Home.md'] = page('a\nb <img src=x> & co\n'); await w.app.pollLive();
  w.app.showChanges(); const changes = w.alert(); w.app.mergeIncoming();
  const bad = [];
  check(bad, !/<img|<i>/.test(changes) && /&amp; co/.test(changes), 'what changed: ' + changes);
  check(bad, !/<img|<i>/.test(w.conflicts()) && /&amp; co/.test(w.conflicts()), 'conflicts: ' + w.conflicts());
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('show what changed lists the lines they removed and added', async function () {
  const tree = { 'Home.md': page('a\nb\nc\n') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor();
  tree['Home.md'] = page('a\nB\nc\n'); await w.app.pollLive();
  w.app.showChanges();
  if (!w.alert().includes('<pre>- b\n+ B</pre>')) throw new Error('alert: ' + w.alert());
});

test('a merge that overlaps locks the box and asks, conflict by conflict, which side to keep', async function () {
  const tree = { 'Home.md': page('a\nb\nc\nd\ne\n') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'a mine\nb\nc\nd\ne mine\n';
  tree['Home.md'] = page('a theirs\nb\nc theirs\nd\ne theirs\n'); await w.app.pollLive();
  w.app.mergeIncoming();
  const bad = [];
  check(bad, w.editor().readOnly && w.env.el('editSave').disabled, 'the box or Save stayed usable during the choice');
  check(bad, w.conflicts().includes('a theirs') && w.conflicts().includes('a mine') && w.conflicts().includes('e mine'), 'conflicts shown: ' + w.conflicts());
  const k = /data-k="(\d+)"/g, ks = []; let x; while ((x = k.exec(w.conflicts()))) if (ks.indexOf(x[1]) < 0) ks.push(x[1]);
  check(bad, ks.length === 2, 'expected 2 conflicts, got ' + ks.length);
  w.app.pickConflict(Number(ks[0]), 'mine');
  check(bad, w.editor().readOnly, 'the box unlocked with a conflict still open');
  w.app.pickConflict(Number(ks[1]), 'both');
  check(bad, w.editor().value === 'a mine\nb\nc theirs\nd\ne theirs\ne mine\n', 'resolved draft: ' + JSON.stringify(w.editor().value));
  check(bad, !w.editor().readOnly && !w.env.el('editSave').disabled && w.conflicts() === '', 'still locked after every conflict was decided');
  await w.app.saveEditor();
  check(bad, textOf(tree['Home.md']) === 'a mine\nb\nc theirs\nd\ne theirs\ne mine\n', 'file on disk: ' + JSON.stringify(textOf(tree['Home.md'])));
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('saving over their save on other lines merges and saves', async function () {
  const tree = { 'Home.md': page('a\nb\nc\n') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'a mine\nb\nc\n';
  tree['Home.md'] = page('a\nb\nc theirs\n'); await w.app.saveEditor();
  const bad = [];
  check(bad, textOf(tree['Home.md']) === 'a mine\nb\nc theirs\n', 'file on disk: ' + JSON.stringify(textOf(tree['Home.md'])));
  check(bad, !w.app.editing, 'the editor stayed open');
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('hintTrigger spots a half-typed link right at the caret: [[word gives pages, ![alt](word gives images, [x](word gives either, anything else gives nothing', function () {
  const w = makeApp({});
  const bad = [], ht = w.app.hintTrigger;
  let r = ht('See [[G'); // the real caller passes line-start → caret, so start is a column in that slice
  check(bad, r && r.word === 'G' && r.start === 6 && r.ext === '' && r.close === ']]' && r.list === 'pages', '[[G: ' + JSON.stringify(r));
  r = ht('[[');
  check(bad, r && r.word === '' && r.start === 2, 'bare [[ : ' + JSON.stringify(r));
  r = ht('[text](Gui');
  check(bad, r && r.word === 'Gui' && r.start === 7 && r.ext === '.md' && r.close === ')' && r.list === 'both', '](: ' + JSON.stringify(r));
  r = ht('![pic](My P');
  check(bad, r && r.word === 'My P' && r.start === 7 && r.list === 'media' && r.ext === '' && r.close === ')', 'image form: ' + JSON.stringify(r));
  r = ht('![](');
  check(bad, r && r.list === 'media' && r.word === '' && r.start === 4, 'image form, empty alt: ' + JSON.stringify(r));
  check(bad, ht('![alt with space](a b').word === 'a b', 'alt text with spaces still reaches the path');
  check(bad, ht('[x]] and ![p](im').list === 'media', 'an image form after a stray ]] still completes as media');
  check(bad, ht('[[a|b') === null, 'alias [[a|b still completes');
  check(bad, ht('[[done]] next') === null, 'word after a closed [[done]] completes');
  check(bad, ht('plain text (paren)') === null, 'a plain word with parens completes');
  check(bad, ht('![pic](a.png) and plain') === null, 'a closed image completes nothing');
  check(bad, ht('[x](a b').word === 'a b', '](: a space is part of the name now');
  check(bad, ht('](') !== null && ht('](').word === '', '](: bare completes');
  r = ht('[[My Fil');
  check(bad, r && r.word === 'My Fil', '[[ with a space in the slug: ' + JSON.stringify(r));
  return bad;
});

test('an attachment link reads as a real file only when the wiki page was opened from the picked folder itself', function () {
  const bad = [];
  const at = function (protocol, pathname) { return (0, eval)('(function (location) { ' + grab('kbIsWikiFolder') + '; return kbIsWikiFolder; })')({ protocol: protocol, pathname: pathname }); };
  check(bad, at('file:', '/home/u/My%20KB/index.html')({ name: 'My KB' }) === true, 'the wiki opened from the picked folder was not recognized');
  check(bad, at('file:', '/home/u/Other/index.html')({ name: 'My KB' }) === false, 'a picked folder elsewhere was mistaken for the wiki folder: a relative link there points at nothing');
  check(bad, at('http:', '/docs/index.html')({ name: 'docs' }) === false, 'an http-served wiki was promised a file:/// path it cannot have');
  check(bad, at('file:', '/home/u/MyKB/index.html')(null) === false, 'no folder picked and still a true');
  return bad;
});

test('the popup lists what the link form can point at: [[ pages, ![ images, ]( both, and a pick closes the link', function () {
  const bad = [];
  const boxes = [], h = {};
  const PAGES = { 'Guides/Basics': {}, 'My Page': {}, 'Guides/Deep': {} }; // keys without an extension, exactly like the real index
  const IMAGES = { 'My Pic.png': {}, 'Guides/Sub Dir/Deep.png': {} }; // name-only entries, exactly as the live scan stores them now
  const api = (0, eval)('(function (escapeHtml, PAGES, IMAGES, document) { ' + ['hintTrigger', 'attachLinkHint'].map(grab).join('\n') + '; return { attachLinkHint: attachLinkHint }; })')(function (s) { return s; }, PAGES, IMAGES, { createElement: function () { const b = { className: '', style: {}, innerHTML: '', addEventListener: function () {}, remove: function () { b.gone = true; }, querySelector: function (sel) { return sel === '.cm-hint-sel' && b.innerHTML.indexOf('cm-hint-sel') !== -1 ? { scrollIntoView: function (o) { b.scrolledTo = o; } } : null; } }; boxes.push(b); return b; } });
  let text = '';
  const cm = {
    on: function (ev, fn) { h[ev] = fn; },
    getOption: function () { return false; },
    getCursor: function () { return { line: 0, ch: text.length }; },
    getRange: function (from, to) { return text.slice(0, to.ch); }, // line start -> caret, like the real caller
    replaceRange: function (s, from, to) { text = text.slice(0, from.ch) + s + text.slice(to.ch); },
    cursorCoords: function () { return { left: 0, bottom: 0 }; },
    getWrapperElement: function () { return { appendChild: function () {} }; }
  };
  api.attachLinkHint(cm);
  const shown = function (t) { text = t; h.cursorActivity(); const b = boxes.filter(function (x) { return !x.gone; }).pop(); return b ? b.innerHTML.split('<div').filter(Boolean) : []; };
  check(bad, shown('[[Deep').join(',') === 'Guides/Deep', 'a wikilink offers an image next to the page: ' + shown('[[Deep').join(','));
  check(bad, shown('![](My P').join(',') === 'My Pic.png', 'the image form does not offer the scanned images: ' + shown('![](My P').join(','));
  const both = shown('[x](My P').join(',');
  check(bad, both.indexOf('My Page') !== -1 && both.indexOf('My Pic.png') !== -1, ']( offers neither the page nor the image: ' + both);
  check(bad, shown('[[done]] next').length === 0, 'a closed [[done]] still shows a list');
  text = '![pic](My P'; h.cursorActivity(); h.keydown(null, { key: 'Enter', preventDefault: function () {} });
  check(bad, text === '![pic](/My Pic.png)', 'picking an image left: ' + JSON.stringify(text));
  text = '[x](Basics'; h.cursorActivity(); h.keydown(null, { key: 'Enter', preventDefault: function () {} });
  check(bad, text === '[x](/Guides/Basics.md)', 'picking a page lost its root-anchored .md path: ' + JSON.stringify(text));
  text = '[[My P'; h.cursorActivity(); h.keydown(null, { key: 'Enter', preventDefault: function () {} });
  check(bad, text === '[[My Page]]', 'a name-only wikilink was rooted for no reason: ' + JSON.stringify(text));
  text = '[[Basics'; h.cursorActivity(); h.keydown(null, { key: 'Enter', preventDefault: function () {} });
  check(bad, text === '[[Guides/Basics]]', 'a wikilink should stay a plain slug: ' + JSON.stringify(text));
  PAGES['Aardvark/Deep'] = {}; PAGES['Guides/Notes'] = {}; IMAGES['Guides/guides.png'] = {}; // the pool is read fresh per keystroke, so widening the index after attach works
  api.attachLinkHint(cm, 'Guides/Idx.md'); // attach again with the edited page's folder as context: these handlers replace the ones above
  const deep = shown('](Deep').join(',');
  check(bad, deep.indexOf('Guides/Deep') < deep.indexOf('Sub Dir') && deep.indexOf('Sub Dir') < deep.indexOf('Aardvark'), 'the edited page folder does not lead the list: ' + deep);
  const g = shown('](guides').join(',');
  check(bad, g.indexOf('guides.png') < g.indexOf('Notes'), 'the match moved by the folder-name match: ' + g);
  text = '](Deep'; h.cursorActivity(); h.keydown(null, { key: 'ArrowDown', preventDefault: function () {} });
  const scrolled = boxes.filter(function (x) { return !x.gone; }).pop();
  check(bad, scrolled.scrolledTo && scrolled.scrolledTo.block === 'nearest', 'the list never follows the highlighted entry down: ' + JSON.stringify(scrolled.scrolledTo));
  return bad;
});

t('with the vendored editor present, EasyMDE is the draft: saving, merging and clashes all go through it, and leaving tears it down', async function () {
  const tree = { 'Home.md': page('v1\n') }; const f = fakeFolder('A', tree);
  let made = null;
  const w = makeApp({ hash: '#Home', window: { EasyMDE: function (opts) {
    const self = { text: opts.element.value, cursor: 0, readOnly: false, history: true, torn: false, buttons: [{ disabled: false }, { disabled: false }] }; made = self;
    return {
      value: function () { return self.text; },
      codemirror: {
        setOption: function (k, v) { if (k === 'readOnly') self.readOnly = v; },
        getCursor: function () { return self.cursor; }, indexFromPos: function (i) { return i; }, posFromIndex: function (i) { return i; },
        setCursor: function (i) { self.cursor = i; }, setValue: function (t) { self.text = t; self.history = true; }, clearHistory: function () { self.history = false; },
        getScrollInfo: function () { return { left: 0, top: 0 }; }, scrollTo: function () {}
      },
      toTextArea: function () { self.torn = true; },
      gui: { toolbar: { querySelectorAll: function (q) { return q === 'button' ? self.buttons : []; } } }
    };
  } } });
  await w.app.start(f.root);
  const bad = [];
  await w.app.openEditor();
  check(bad, made && made.text === 'v1\n', 'the file text never reached the editor: ' + JSON.stringify(made && made.text));
  made.text = 'from the editor\n'; w.editor().value = 'stale hidden textarea';
  await w.app.saveEditor();
  check(bad, textOf(tree['Home.md']) === 'from the editor\n', 'the hidden textarea was saved instead of the editor: ' + JSON.stringify(textOf(tree['Home.md'])));
  check(bad, made.torn === true, 'the editor instance was not torn down after the save');

  tree['Home.md'] = page('a\nb\nc\nd\ne\n'); await w.app.forceRefresh();
  await w.app.openEditor();
  made.text = 'a\nb\nc\nd\ne mine\n'; made.cursor = 8;
  tree['Home.md'] = page('a theirs\nb\nc\nd\ne\n'); await w.app.pollLive();
  w.app.mergeIncoming();
  check(bad, made.text === 'a theirs\nb\nc\nd\ne mine\n', 'merged editor text: ' + JSON.stringify(made.text));
  check(bad, made.cursor === 15, 'the cursor did not follow my line: ' + made.cursor);
  check(bad, made.history === false, 'undo could step back past the merge to a draft without their lines');

  tree['Home.md'] = page('a theirs\nb\nc\nd\ne theirs\n'); await w.app.pollLive();
  w.app.mergeIncoming();
  check(bad, made.readOnly === true, 'the editor stayed writable during a clash');
  check(bad, made.buttons.every(function (x) { return x.disabled; }), 'the toolbar (bold, undo...) could still change the text during a clash');
  const k = /data-k="(\d+)"/.exec(w.conflicts());
  w.app.pickConflict(Number(k && k[1]), 'mine');
  check(bad, made.readOnly === false && made.text === 'a theirs\nb\nc\nd\ne mine\n', 'after the clash: ' + JSON.stringify(made));
  check(bad, made.buttons.every(function (x) { return !x.disabled; }), 'the toolbar stayed disabled after the clash was decided');

  w.app.cancelEditor(); await settle();
  check(bad, made.torn === true, 'the editor instance was not torn down when cancelling');
  return bad; // t() wrapper expects the list back; the throw form was for bare test(), and it hid every failure as a bad.length TypeError
});

test('saving over their save on the same lines writes nothing and asks which side to keep', async function () {
  const tree = { 'Home.md': page('v1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'mine';
  tree['Home.md'] = page('theirs'); await w.app.saveEditor();
  const bad = [];
  check(bad, textOf(tree['Home.md']) === 'theirs', 'file on disk is ' + JSON.stringify(textOf(tree['Home.md'])));
  check(bad, w.editor() && w.editor().value === 'mine', 'editor text lost');
  check(bad, /Someone else/.test(w.msg() || ''), 'message: ' + w.msg());
  check(bad, w.conflicts().includes('theirs') && w.conflicts().includes('data-side="mine"'), 'no choice offered: ' + w.conflicts());
  check(bad, w.env.el('editConflicts').scrolledTo, 'the choices were left wherever they are, possibly far above the Save button the user just clicked');
  w.app.pickConflict(0, 'mine'); await w.app.saveEditor();
  check(bad, textOf(tree['Home.md']) === 'mine', 'after keeping mine, file on disk is ' + JSON.stringify(textOf(tree['Home.md'])));
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('two overlapping reloads do not drop pages or strip front matter', async function () {
  const tree = { 'Home.md': page('---\ntitle: Fancy\ntags: t1\n---\nhome v1'), 'Zed.md': page('zed v1') };
  const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Zed' }); w.env.bundled = [{ slug: 'Home', mtime: 1, src: '---\ntitle: Fancy\ntags: t1\n---\nhome v1' }]; // Home is never opened, so its title and tags answer from the last build (the lazy md contract)
  await w.app.start(f.root);
  const bad = [];
  f.ctl.hold.add('Zed.md');
  const r1 = w.app.forceRefresh(); await settle();
  tree['Zed.md'] = page('zed v2');
  const r2 = w.app.pollLive(); await settle();
  f.releaseOne('Zed.md'); await settle();
  check(bad, !/^NOTFOUND/.test(w.screen()), 'after the first reload finished the open page rendered as: ' + w.screen());
  f.releaseAll(); await r1; await r2; await settle();
  await w.app.pollLive();
  check(bad, w.app.pages.Home && w.app.pages.Home.title === 'Fancy', 'Home title is ' + JSON.stringify(w.app.pages.Home && w.app.pages.Home.title) + ', want "Fancy"');
  check(bad, w.app.pages.Home && w.app.pages.Home.tags.join() === 't1', 'Home tags are ' + JSON.stringify(w.app.pages.Home && w.app.pages.Home.tags) + ', want ["t1"]');
  check(bad, w.screen().includes('zed v2'), 'screen: ' + w.screen());
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('a poll notices a changed file and re-reads the page on screen', async function () { // the walk only stats, so "retrying a failed read" became "the poll busts the entry and the view reads again"
  const tree = { 'Home.md': page('v1'), 'Other.md': page('o') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  tree['Home.md'] = page('their v2');
  await w.app.pollLive();
  if (!w.screen().includes('their v2')) throw new Error('still stale after a healthy poll: ' + w.screen());
});

test('a reload interrupted by opening an editor is not counted as shown', async function () {
  const tree = { 'A.md': page('a v1'), 'B.md': page('b') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#B' }); await w.app.start(f.root);
  tree['A.md'] = page('a v2');
  f.ctl.hold.add('A.md');
  const r = w.app.pollLive(); await settle();
  await w.app.openEditor();
  f.releaseAll(); await r; await settle();
  await w.go('#A');
  await w.app.pollLive();
  if (!w.screen().includes('a v2')) throw new Error('A is stale after a healthy poll: ' + w.screen());
});

test('after a footnote click, a change by someone else is still shown', async function () {
  const tree = { 'Home.md': page('v1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  w.go('#fn-1');
  tree['Home.md'] = page('their v2'); await w.app.pollLive(); await w.app.pollLive();
  if (!w.screen().includes('their v2')) throw new Error('screen: ' + w.screen());
});

test('after a footnote click, Edit opens the page that is on screen', async function () {
  const tree = { 'Home.md': page('v1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  w.go('#fn-1');
  await w.app.openEditor();
  if (!w.app.editing || w.app.editing.slug !== 'Home') throw new Error('editor did not open; editing = ' + JSON.stringify(w.app.editing));
});

test('after a footnote click, Cancel closes the editor', async function () {
  const tree = { 'Home.md': page('v1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  w.go('#fn-1');
  await w.app.openEditor();
  f.ctl.failOnce.add('Home.md');
  w.app.cancelEditor(); await settle();
  if (w.editor() || w.app.editing) throw new Error('editor still open; screen: ' + w.screen());
});

test('a slow Edit on page A does not replace the draft on page B', async function () {
  const tree = { 'A.md': page('a'), 'B.md': page('b') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#A' }); await w.app.start(f.root);
  f.ctl.hold.add('A.md');
  const open = w.app.openEditor(); await settle();
  w.go('#B'); await w.app.openEditor(); w.editor().value = 'draft B';
  f.releaseAll(); await open; await settle();
  const bad = [];
  check(bad, w.editor() && w.editor().value === 'draft B', 'editor now holds ' + JSON.stringify(w.editor() && w.editor().value));
  check(bad, w.app.editing && w.app.editing.slug === 'B', 'editing = ' + JSON.stringify(w.app.editing && w.app.editing.slug));
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('a slow save of page A does not wipe the draft on page B', async function () {
  const tree = { 'A.md': page('a'), 'B.md': page('b') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#A' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'a edited';
  f.ctl.holdWrite.add('A.md');
  const save = w.app.saveEditor(); await settle();
  w.go('#B'); await w.app.openEditor(); w.editor().value = 'draft B';
  f.releaseAll(); await save; await settle();
  const bad = [];
  check(bad, w.editor() && w.editor().value === 'draft B', 'B editor: ' + (w.editor() ? JSON.stringify(w.editor().value) : 'gone, screen: ' + w.screen()));
  check(bad, w.app.editing && w.app.editing.slug === 'B', 'editing = ' + JSON.stringify(w.app.editing));
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('text typed while a save is in flight is not silently dropped', async function () {
  const tree = { 'A.md': page('a') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#A' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'a edited';
  f.ctl.holdWrite.add('A.md');
  const save = w.app.saveEditor(); await settle();
  const ta = w.editor();
  if (ta.readOnly || ta.disabled) { f.releaseAll(); await save; return; }
  ta.value = 'a edited, plus a typo fix';
  f.releaseAll(); await save; await settle();
  if (!(w.editor() && w.editor().value === 'a edited, plus a typo fix' && w.app.editing)) throw new Error('box was editable during the save and the extra text is gone; screen: ' + w.screen());
});

test('a save that succeeds is never left as a dead editor when the follow-up reload fails', async function () {
  const tree = { 'Home.md': page('v1'), 'Other.md': page('o') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'v2';
  f.ctl.failOnce.add('Other.md');
  await w.app.saveEditor();
  const bad = [];
  check(bad, textOf(tree['Home.md']) === 'v2', 'file on disk is ' + JSON.stringify(textOf(tree['Home.md'])));
  if (w.editor()) {
    check(bad, !!w.app.editing, 'editor is on screen but editing is null, so Save is a silent no-op');
    check(bad, w.msg() !== 'Saving\u2026', 'message is stuck on "Saving\u2026" after the file was written');
  } else {
    await w.app.pollLive();
    check(bad, w.screen().includes('| v2'), 'screen after the next poll: ' + w.screen());
  }
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('a folder switch that fails to load does not redirect saves to the new folder', async function () {
  const treeA = { 'Home.md': page('A home') }; const a = fakeFolder('A', treeA);
  const treeB = { 'Home.md': page('B home'), 'Bad.md': page('x') }; const b = fakeFolder('B', treeB);
  b.ctl.failStat.add('Bad.md'); // the scan cannot fail on a read any more (md text is lazy), so the dead share is modelled at the stat
  const w = makeApp({ hash: '#Home' }); await w.app.start(a.root);
  w.env.pick = async function () { return b.root; };
  await w.app.chooseFolder();
  const bad = [];
  const id = (w.env.pickOpts || {}).id || '';
  check(bad, /^w[0-9a-z]{1,31}$/.test(id), 'picker id must be a short token (Chrome caps ids at 32 chars): ' + JSON.stringify(id));
  check(bad, (w.env.label === 'bundled' ? null : w.env.label) === w.app.handle, 'topbar says folder ' + w.env.label + ' and shows ' + JSON.stringify(w.screen()) + ', but edits go to folder ' + w.app.handle);
  await w.app.openEditor();
  if (w.editor()) { w.editor().value = 'edited'; await w.app.saveEditor(); }
  check(bad, textOf(treeB['Home.md']) === 'B home', 'B/Home.md on disk is now ' + JSON.stringify(textOf(treeB['Home.md'])));
  if (bad.length) throw new Error(bad.join('\n  '));
});

for (const viaBanner of [false, true]) {
  test('a colleague re-saving the page as non-UTF-8 is never overwritten' + (viaBanner ? ' (banner, Merge, then Save)' : ' (Save)'), async function () {
    const tree = { 'Home.md': page('title\n\ncafe\n') }; const f = fakeFolder('A', tree);
    const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
    await w.app.openEditor(); w.editor().value = 'my title\n\ncafe\n';
    tree['Home.md'] = page(Buffer.from('title\n\ncaf\xE9\n', 'latin1'));
    if (viaBanner) { await w.app.pollLive(); w.app.mergeIncoming(); }
    await w.app.saveEditor();
    const bad = [];
    check(bad, tree['Home.md'].bytes.includes(0xE9), 'their byte was replaced: ' + tree['Home.md'].bytes.toString('hex'));
    check(bad, w.app.editing && w.editor(), 'the editor closed');
    check(bad, /UTF-8/.test(w.msg() || ''), 'message: ' + w.msg());
    if (bad.length) throw new Error(bad.join('\n  '));
  });
}

test('the remembered folder is keyed per install path, so other local wikis do not live-render it', async function () {
  const tree = { 'Home.md': page('b home') }; const b = fakeFolder('B', tree);
  const w = makeApp({ hash: '#Home' });
  w.env.pick = async function () { return b.root; };
  await w.app.chooseFolder();
  const bad = [];
  check(bad, w.env.savedKey === 'dir /w/', 'remembered under ' + JSON.stringify(w.env.savedKey) + ': one shared key makes every file:// page on the machine live-render the last folder picked');
  check(bad, w.env.savedHandle === b.root, 'remembered folder: ' + (w.env.savedHandle && w.env.savedHandle.name));
  check(bad, w.env.label === 'B', 'not live after choosing: ' + w.env.label);
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('picking the wiki folder live-renders the articles/ under it, remembers the wiki folder and names it in the badge', async function () {
  const wiki = fakeFolder('wiki', { articles: { 'Home.md': page('kb home') }, 'Loose.md': page('loose') });
  const w = makeApp({ hash: '#Home' });
  w.env.pick = async function () { return wiki.root; };
  await w.app.chooseFolder();
  const bad = [];
  check(bad, !!w.app.pages['Home'], 'the articles/ under the pick never reached the index: ' + Object.keys(w.app.pages).join(','));
  check(bad, !w.app.pages['Loose'], 'a file outside articles/ leaked into the KB: ' + Object.keys(w.app.pages).join(','));
  check(bad, w.env.savedHandle === wiki.root, 'remembered ' + (w.env.savedHandle && w.env.savedHandle.name) + ': the wiki folder is the one that has to be remembered, data.js sits beside articles/');
  check(bad, w.env.label === 'wiki', 'badge names ' + w.env.label + ', not the articles/ folder');
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('a save in live render writes data.js in the wiki folder, and a burst of saves is one write', async function () {
  const tree = { articles: { 'Home.md': page('# Home\n\nold text') }, 'data.js': page('window.PAGES_BUNDLED=[];') };
  const wiki = fakeFolder('wiki', tree);
  const w = makeApp({ hash: '#Home' });
  w.env.bundled = [{ slug: 'Home', mtime: 1, src: '# Home\n\nold text' }]; // what data.js held when the wiki was built
  w.env.remembered = wiki.root;
  w.env.timers = [];
  await w.app.boot();
  const bad = [];
  await w.app.openEditor(); w.editor().value = '# Home\n\nfirst edit'; await w.app.saveEditor();
  await w.app.openEditor(); w.editor().value = '# Home\n\nsecond edit'; await w.app.saveEditor();
  const writes = function () { return w.env.timers.filter(function (f) { return /writeSnapshot/.test(String(f)); }); };
  check(bad, writes().length === 1, 'two saves queued ' + writes().length + ' snapshot writes: a burst must be one');
  w.env.timers.splice(0).forEach(function (work) { work(); });
  await settle();
  const written = textOf(tree['data.js']), content = /"content":"([^"]*)"/.exec(written);
  check(bad, content && Buffer.from(content[1], 'base64').toString('utf8') === '# Home\n\nsecond edit', 'data.js holds ' + JSON.stringify(written.slice(0, 140)));
  check(bad, /window\.PAGES_BUILT_AT=\d+;/.test(written), 'no build stamp in data.js: ' + JSON.stringify(written.slice(0, 140)));
  check(bad, /"slug":"Home"/.test(written), 'the page is not in data.js under its slug');
  if (bad.length) throw new Error(bad.join('\n  '));
});

const bundleText = function (list) {
  return 'window.PAGES_BUNDLED=[\n' + list.map(function (p) { return '{"slug":' + JSON.stringify(p[0]) + ',"mtime":' + p[1] + ',"content":"' + Buffer.from(p[2], 'utf8').toString('base64') + '"}'; }).join(',\n') + '\n];\n';
};
const bundledOf = function (text) {
  const out = {}; const re = /\{"slug":(.*?),"mtime":(\d+),"content":"([^"]*)"\}/g; let m;
  while ((m = re.exec(text))) out[JSON.parse(m[1])] = { mtime: +m[2], src: Buffer.from(m[3], 'base64').toString('utf8') };
  return out;
};

test('a save merges into the data.js another writer changed instead of writing its own mirror over it', async function () {
  const tree = { articles: { 'Home.md': page('# Home\n\nold text') }, 'data.js': page('') };
  const wiki = fakeFolder('wiki', tree);
  const w = makeApp({ hash: '#Home' });
  w.env.remembered = wiki.root;
  w.env.timers = [];
  await w.app.boot();
  const bad = [], flush = function () { w.env.timers.splice(0).forEach(function (work) { work(); }); };
  // a colleague's wiki saves between my scan and my write: their page is in the folder and in data.js, and my scan has not run since
  tree.articles['Guide.md'] = page('# Guide\n\nwritten by someone else');
  tree['data.js'] = page(bundleText([['Home', Math.floor(tree.articles['Home.md'].modified / 1000), '# Home\n\nold text'], ['Guide', Math.floor(tree.articles['Guide.md'].modified / 1000), '# Guide\n\nwritten by someone else']]));
  await w.app.openEditor(); w.editor().value = '# Home\n\nmy edit'; await w.app.saveEditor();
  flush(); await settle();
  const held = bundledOf(textOf(tree['data.js']));
  check(bad, held.Guide && held.Guide.src === '# Guide\n\nwritten by someone else', 'the colleague page was written over: ' + JSON.stringify(Object.keys(held)));
  check(bad, held.Home && held.Home.src === '# Home\n\nmy edit', 'my edit did not land: ' + JSON.stringify(held.Home));
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('a page this session removed does not come back from the data.js still holding it', async function () {
  const tree = { articles: { 'Home.md': page('h'), 'Guide.md': page('g') }, 'data.js': page('') };
  const wiki = fakeFolder('wiki', tree);
  tree['data.js'] = page(bundleText([['Home', 1, 'h'], ['Guide', 2, 'g']]));
  const w = makeApp({ hash: '#Home' });
  w.env.remembered = wiki.root;
  w.env.timers = [];
  await w.app.boot();
  const bad = [], flush = function () { w.env.timers.splice(0).forEach(function (work) { work(); }); };
  w.app.snapshotSet('Home', 1, 'h edited'); flush(); await settle(); // the first write is what reads data.js and trusts it
  check(bad, bundledOf(textOf(tree['data.js'])).Guide, 'setup: the snapshot never took the pages data.js already held');
  w.app.snapshotForget('Guide'); flush(); await settle();
  const held = bundledOf(textOf(tree['data.js']));
  check(bad, held.Guide === undefined, 'the removed page came back: ' + JSON.stringify(Object.keys(held)));
  check(bad, held.Home && held.Home.src === 'h edited', 'the page that stayed is gone: ' + JSON.stringify(held));
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('a page changed outside the wiki reaches data.js on the next scan, even in a session that never saves', async function () {
  const tree = { articles: { 'Home.md': page('# Home\n\nfirst') }, 'data.js': page('') };
  const wiki = fakeFolder('wiki', tree);
  tree['data.js'] = page(bundleText([['Home', Math.floor(tree.articles['Home.md'].modified / 1000), '# Home\n\nfirst']])); // a fresh snapshot: picking the folder seeds the mirror from it
  const w = makeApp({ hash: '#Home' });
  w.env.remembered = wiki.root;
  w.env.timers = [];
  await w.app.boot();
  const bad = [], flush = function () { w.env.timers.splice(0).forEach(function (work) { work(); }); };
  const edited = page('# Home\n\nedited in a text editor'); edited.modified += 5000; tree.articles['Home.md'] = edited; // a machine the wiki never saw: only the next scan can notice. The fake clock ticks by the millisecond, so the edit has to move the mtime a whole second
  await w.app.forceRefresh(); await settle(); flush(); await settle(); flush(); await settle();
  const held = bundledOf(textOf(tree['data.js']));
  check(bad, held.Home && held.Home.src === '# Home\n\nedited in a text editor', 'the out-of-band edit never reached data.js: ' + JSON.stringify(held));
  if (bad.length) throw new Error(bad.join('\n  '));
});

const oldFormat = function (list) { // the shape build.sh produced before the wiki could read data.js back: keys unquoted, values escaped the JSON way
  return 'window.PAGES_BUNDLED=[\n' + list.map(function (p) { return '{slug:' + JSON.stringify(p[0]) + ', mtime:' + p[1] + ', content:"' + Buffer.from(p[2], 'utf8').toString('base64') + '"}'; }).join(',\n') + '\n];\n';
};

test('a data.js built before the wiki could read itself back is still understood: its pages seed the mirror and a new page reaches it', async function () {
  const tree = { articles: { 'Home.md': page('# Home\n\nfirst') }, 'data.js': page('') };
  const wiki = fakeFolder('wiki', tree);
  tree['data.js'] = page(oldFormat([['Home', Math.floor(tree.articles['Home.md'].modified / 1000), '# Home\n\nfirst']]));
  const w = makeApp({ hash: '#Home' });
  w.env.remembered = wiki.root;
  w.env.timers = [];
  await w.app.boot();
  const bad = [], flush = function () { w.env.timers.splice(0).forEach(function (work) { work(); }); };
  const added = page('# Test\n\nadded outside the wiki'); added.modified += 5000; tree.articles['Test.md'] = added;
  await w.app.forceRefresh(); await settle(); flush(); await settle(); flush(); await settle();
  const held = bundledOf(textOf(tree['data.js']));
  check(bad, held.Home && held.Home.src === '# Home\n\nfirst', 'the old-format page was lost: ' + JSON.stringify(Object.keys(held)));
  check(bad, held.Test && held.Test.src === '# Test\n\nadded outside the wiki', 'the new page never reached data.js: ' + JSON.stringify(held));
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('a snapshot queued moments before leaving live mode is still written', async function () {
  const tree = { articles: { 'Home.md': page('h') }, 'data.js': page('') };
  const wiki = fakeFolder('wiki', tree);
  tree['data.js'] = page(bundleText([['Home', Math.floor(tree.articles['Home.md'].modified / 1000), 'h']])); // a fresh snapshot: the boot scan finds no drift and writes nothing on its own
  const w = makeApp({ hash: '#Home' });
  w.env.remembered = wiki.root;
  w.env.timers = [];
  await w.app.boot();
  const bad = [], flush = function () { w.env.timers.splice(0).forEach(function (work) { work(); }); };
  w.app.snapshotSet('New', 1, 'starter text'); // a create, moments before leaving
  w.app.leaveLive(); // back to bundled before the 2.5 s debounce fires: the queued write must survive the mode switch
  flush(); await settle();
  const held = bundledOf(textOf(tree['data.js']));
  check(bad, held.New && held.New.src === 'starter text', 'the queued snapshot was dropped when live mode ended: ' + JSON.stringify(Object.keys(held)));
  check(bad, held.Home && held.Home.src === 'h', 'the page that stayed is gone: ' + JSON.stringify(held));
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('leaving live reloads the page only once the snapshot write has landed and the folder is forgotten', async function () {
  const tree = { articles: { 'Home.md': page('h') }, 'data.js': page('') };
  const wiki = fakeFolder('wiki', tree);
  tree['data.js'] = page(bundleText([['Home', Math.floor(tree.articles['Home.md'].modified / 1000), 'h']])); // a fresh snapshot: the boot scan finds no drift and writes nothing on its own
  const w = makeApp({ hash: '#Home' });
  w.env.remembered = wiki.root;
  w.env.timers = [];
  await w.app.boot();
  const bad = [];
  wiki.ctl.holdWrite.add('data.js'); // the write will sit at close(): reloading now would read a half-written data.js
  w.app.snapshotSet('New', 1, 'starter text');
  w.app.pause(); // fire the debounce so the write is in flight, parked at close()
  await settle();
  w.app.leaveLive();
  await settle();
  check(bad, w.env.label === 'bundled', 'the view did not switch to bundled on the click');
  check(bad, w.env.reloads === undefined, 'the page reloaded while data.js was still half-written');
  wiki.releaseAll();
  await settle();
  const held = bundledOf(textOf(tree['data.js']));
  check(bad, held.New && held.New.src === 'starter text', 'the held snapshot never landed: ' + JSON.stringify(Object.keys(held)));
  check(bad, w.env.reloads === 1, 'the page reloaded ' + w.env.reloads + ' times after the write landed, not once');
  check(bad, w.env.forgot === true, 'the reload went out before the folder was forgotten');
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('the Bundled button goes back to the snapshot, never yanks the folder mid-edit, and forgets the folder', async function () {
  const tree = { 'Home.md': page('live home') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); w.env.bundled = [{ slug: 'Home', mtime: 1, src: 'bundled home' }];
  await w.app.start(f.root);
  const bad = [];
  await w.app.openEditor(); w.app.leaveLive();
  check(bad, w.app.editing && w.env.label === 'A', 'leaving yanked the folder out from under an open draft');
  w.app.cancelEditor(); w.app.leaveLive();
  check(bad, w.env.label === 'bundled', 'label after leaving: ' + w.env.label);
  check(bad, w.app.handle === null, 'still connected to ' + w.app.handle);
  check(bad, w.screen().includes('bundled home'), 'page after leaving: ' + w.screen());
  check(bad, w.env.forgot === true, 'the remembered folder was not forgotten, so the next open would go live again');
  check(bad, (await w.app.refreshLive()) === false, 'a refresh pulled live back in');
  await w.app.pollLive();
  check(bad, w.env.label === 'bundled', 'the heartbeat came back live');
  if (bad.length) throw new Error(bad.join('\n  '));
});

test('saving a page that is not UTF-8 does not destroy the characters it could not decode', async function () {
  const legacy = Buffer.from([0x63, 0x61, 0x66, 0xE9, 0x0A]);
  const tree = { 'Legacy.md': page(legacy) }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Legacy' }); await w.app.start(f.root);
  await w.app.openEditor();
  if (w.editor() || w.env.el('editNote').textContent !== 'This page is not saved as UTF-8 text, so saving it here would damage its special characters. Convert it to UTF-8 in a text editor first.') throw new Error('editor ' + (w.editor() ? 'opened' : 'refused') + ', note: ' + JSON.stringify(w.env.el('editNote').textContent));
  if (w.editor()) { w.editor().value += 'one more line\n'; await w.app.saveEditor(); }
  if (!tree['Legacy.md'].bytes.includes(0xE9)) throw new Error('bytes on disk: ' + tree['Legacy.md'].bytes.toString('hex') + ' (e9 became ef bf bd)');
});

function t(name, fn) { test(name, async function () { const bad = await fn(); if (bad.length) throw new Error(bad.join('\n  ')); }); }
function gateStamp(f) {
  const orig = f.root.values.bind(f.root); const g = { on: false, waiters: [] };
  f.root.values = async function* () { yield* orig(); if (g.on) await new Promise(function (r) { g.waiters.push(r); }); };
  g.release = function () { g.on = false; g.waiters.splice(0).forEach(function (r) { r(); }); };
  return g;
}

t('a second Save click while the first is in flight writes nothing and the editor is locked', async function () {
  const tree = { 'A.md': page('a') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#A' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'a edited';
  f.ctl.holdWrite.add('A.md');
  const s1 = w.app.saveEditor(); await settle();
  const s2 = w.app.saveEditor(); await settle();
  const bad = [];
  check(bad, f.ctl.pendingWrites.length === 1, 'writes in flight: ' + f.ctl.pendingWrites.length);
  check(bad, w.editor().readOnly === true, 'textarea not read-only');
  check(bad, w.env.el('editSave').disabled === true && w.env.el('editCancel').disabled === true, 'buttons not disabled');
  f.releaseAll(); await s1; await s2; await settle();
  check(bad, textOf(tree['A.md']) === 'a edited', 'disk: ' + textOf(tree['A.md']));
  check(bad, !w.editor() && !w.app.editing && w.screen().includes('| a edited'), 'screen: ' + w.screen());
  return bad;
});

t('a save refused by a clash leaves Cancel usable and unlocks the box once the clash is decided', async function () {
  const tree = { 'A.md': page('a') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#A' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'mine';
  tree['A.md'] = page('theirs'); await w.app.saveEditor();
  const bad = [];
  check(bad, w.env.el('editCancel').disabled === false, 'Cancel disabled while choosing');
  w.app.pickConflict(0, 'theirs');
  check(bad, w.editor() && w.editor().readOnly === false, 'textarea still read-only');
  check(bad, w.env.el('editSave').disabled === false && w.env.el('editCancel').disabled === false, 'buttons still disabled');
  check(bad, w.app.editing && w.app.editing.saving === false, 'saving flag still set');
  return bad;
});

t('a write that throws unlocks the editor and says so', async function () {
  const tree = { 'A.md': page('a') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#A' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'mine';
  f.ctl.failOnce.add('A.md');
  await w.app.saveEditor();
  const bad = [];
  check(bad, w.editor() && w.editor().value === 'mine' && w.editor().readOnly === false, 'editor lost or locked');
  check(bad, /^Could not save/.test(w.msg() || ''), 'message: ' + w.msg());
  check(bad, textOf(tree['A.md']) === 'a', 'disk: ' + textOf(tree['A.md']));
  await w.app.saveEditor();
  check(bad, textOf(tree['A.md']) === 'mine', 'retry did not write; disk: ' + textOf(tree['A.md']));
  return bad;
});

t('leaving during the write does not throw (lockEditor is not called on a missing editor) and the save is picked up by the next poll', async function () {
  const tree = { 'A.md': page('a'), 'B.md': page('b') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#A' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'a edited';
  f.ctl.holdWrite.add('A.md');
  const save = w.app.saveEditor(); await settle();
  w.go('#B');
  f.releaseAll(); await save; await settle();
  const bad = [];
  check(bad, w.screen().startsWith('PAGE B'), 'screen: ' + w.screen());
  await w.app.pollLive(); await w.go('#A'); // awaited: #A's text now arrives with the lazy read, not with the scan
  check(bad, w.screen().includes('| a edited'), 'A after poll: ' + w.screen());
  return bad;
});

t('while the reload after a save is still reading, a draft started on another page survives', async function () {
  const tree = { 'A.md': page('a'), 'B.md': page('b') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#A' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'a edited';
  const hold = gateStamp(f); hold.on = true;
  const save = w.app.saveEditor(); await settle();
  const bad = [];
  check(bad, textOf(tree['A.md']) === 'a edited', 'disk: ' + textOf(tree['A.md']));
  w.go('#B'); await settle();
  await w.app.openEditor();
  check(bad, !!w.editor(), 'could not open B while the reload was in flight');
  if (w.editor()) w.editor().value = 'draft B';
  hold.release(); await save; await settle();
  check(bad, w.editor() && w.editor().value === 'draft B', 'B draft: ' + (w.editor() ? w.editor().value : 'gone; screen ' + w.screen()));
  check(bad, w.app.editing && w.app.editing.slug === 'B', 'editing = ' + JSON.stringify(w.app.editing));
  return bad;
});

t('loading is released after a failed stamp check and after a failed reload', async function () {
  const tree = { 'Home.md': page('v1'), 'Other.md': page('o') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  const orig = f.root.values.bind(f.root); let boom = 1;
  f.root.values = async function* () { if (boom-- > 0) throw new Error('NetworkError'); yield* orig(); };
  await w.app.pollLive();
  tree['Home.md'] = page('v2'); f.ctl.failOnce.add('Other.md');
  await w.app.pollLive();
  const ok = await w.app.forceRefresh();
  const bad = [];
  check(bad, ok === true, 'refresh returned ' + ok);
  check(bad, w.screen().includes('| v2'), 'screen: ' + w.screen());
  return bad;
});

t('Edit pressed twice on a slow drive opens one editor and keeps what was typed', async function () {
  const tree = { 'A.md': page('a') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#A' }); await w.app.start(f.root);
  f.ctl.hold.add('A.md');
  const o1 = w.app.openEditor(); await settle();
  const o2 = w.app.openEditor(); await settle();
  f.releaseOne('A.md'); await o1; await settle();
  w.editor().value = 'typed';
  f.releaseAll(); await o2; await settle();
  return w.editor() && w.editor().value === 'typed' ? [] : ['editor: ' + (w.editor() && w.editor().value)];
});

t('a reload of folder A that finishes after a switch to folder B must not put A back on screen', async function () {
  const treeA = { 'Home.md': page('A home'), 'Slow.md': page('s') }; const a = fakeFolder('A', treeA);
  const treeB = { 'Home.md': page('B home') }; const b = fakeFolder('B', treeB);
  const w = makeApp({ hash: '#Home' }); await w.app.start(a.root);
  a.ctl.hold.add('Slow.md');
  const r = w.app.forceRefresh(); await settle();
  w.env.pick = async function () { return b.root; };
  await w.app.chooseFolder();
  const bad = [];
  check(bad, w.screen().includes('B home'), 'right after the switch: ' + w.screen());
  a.releaseAll(); await r; await settle();
  check(bad, w.screen().includes('B home'), 'topbar says ' + w.env.label + ', edits go to ' + w.app.handle + ', screen shows: ' + w.screen());
  check(bad, !w.app.pages.Slow, 'index holds A\'s pages: ' + Object.keys(w.app.pages));
  await w.app.pollLive();
  if (bad.length) bad.push('(after the next poll: ' + w.screen() + ')');
  return bad;
});

t('switching folder after a footnote click must show the new folder', async function () {
  const treeA = { 'Home.md': page('A home') }; const a = fakeFolder('A', treeA);
  const treeB = { 'Home.md': page('B home') }; const b = fakeFolder('B', treeB);
  const w = makeApp({ hash: '#Home' }); await w.app.start(a.root);
  w.go('#fn-1');
  w.env.pick = async function () { return b.root; };
  await w.app.chooseFolder();
  const bad = [];
  check(bad, w.screen().includes('B home'), 'topbar says ' + w.env.label + ', screen shows: ' + w.screen());
  await w.app.pollLive(); await w.app.pollLive();
  if (bad.length) bad.push('(after two more polls: ' + w.screen() + ')');
  return bad;
});

t('switching folder after a footnote click while an editor is open must not leave that editor pointed at the new folder', async function () {
  const treeA = { 'Home.md': page('same') }; const a = fakeFolder('A', treeA);
  const treeB = { 'Home.md': page('same') }; treeB['Home.md'].modified = treeA['Home.md'].modified; const b = fakeFolder('B', treeB);
  const w = makeApp({ hash: '#Home' }); await w.app.start(a.root);
  w.go('#fn-1');
  await w.app.openEditor(); w.editor().value = 'meant for A';
  w.env.pick = async function () { return b.root; };
  await w.app.chooseFolder();
  if (w.editor()) await w.app.saveEditor();
  const bad = [];
  check(bad, textOf(treeB['Home.md']) === 'same', 'B/Home.md on disk is now ' + JSON.stringify(textOf(treeB['Home.md'])) + '; A/Home.md is ' + JSON.stringify(textOf(treeA['Home.md'])));
  check(bad, textOf(treeA['Home.md']) === 'meant for A', 'the draft did not land in A/Home.md, which is ' + JSON.stringify(textOf(treeA['Home.md'])));
  return bad;
});

t('Save pressed while an earlier reload is still reading must not show the old text as the result', async function () {
  const tree = { 'Home.md': page('v1'), 'Slow.md': page('s') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  f.ctl.hold.add('Slow.md');
  const r = w.app.forceRefresh(); await settle();
  await w.app.openEditor(); w.editor().value = 'v2'; const s = w.app.saveEditor(); await settle();
  const bad = [];
  check(bad, textOf(tree['Home.md']) === 'v2', 'disk: ' + textOf(tree['Home.md']));
  check(bad, !w.screen().includes('| v1'), 'right after Save the screen shows: ' + w.screen());
  f.releaseAll(); await r; await s; await settle();
  check(bad, w.screen().includes('| v2'), 'after the earlier reload finished: ' + w.screen());
  await w.app.pollLive();
  if (bad.length) bad.push('(after the next poll: ' + w.screen() + ')');
  return bad;
});

function holdNextHandle(f) {
  const orig = f.root.getFileHandle.bind(f.root); const g = { armed: true, release: null };
  f.root.getFileHandle = async function (n) { if (g.armed) { g.armed = false; await new Promise(function (res) { g.release = res; }); } return orig(n); };
  return g;
}

t('a draft started on another page during the wait survives (the re-check after the wait)', async function () {
  const tree = { 'Home.md': page('v1'), 'Slow.md': page('s'), 'Other.md': page('o') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  f.ctl.hold.add('Slow.md');
  const r = w.app.forceRefresh(); await settle();
  await w.app.openEditor(); w.editor().value = 'v2';
  const s = w.app.saveEditor(); await settle();
  w.go('#Other'); await w.app.openEditor();
  const bad = [];
  check(bad, !!w.editor(), 'could not open Other during the wait');
  if (w.editor()) w.editor().value = 'draft O';
  f.releaseAll(); await r; await s; await settle();
  await new Promise(function (res) { setTimeout(res, 250); }); await settle();
  check(bad, w.editor() && w.editor().value === 'draft O', 'draft: ' + (w.editor() ? w.editor().value : 'gone; screen ' + w.screen()));
  check(bad, w.app.editing && w.app.editing.slug === 'Other', 'editing = ' + JSON.stringify(w.app.editing));
  check(bad, textOf(tree['Home.md']) === 'v2', 'disk: ' + textOf(tree['Home.md']));
  return bad;
});

t('a save of A that is refused after the user left does not throw and says nothing in page B\'s editor', async function () {
  const bad = [];
  for (const draft of [false, true]) {
    const tree = { 'A.md': page('a'), 'B.md': page('b') }; const f = fakeFolder('A', tree);
    const w = makeApp({ hash: '#A' }); await w.app.start(f.root);
    await w.app.openEditor(); w.editor().value = 'mine';
    const g = holdNextHandle(f);
    let threw = null;
    const s = w.app.saveEditor().catch(function (e) { threw = e; }); await settle();
    tree['A.md'] = page('theirs');
    w.go('#B');
    if (draft) { await w.app.openEditor(); w.editor().value = 'draft B'; }
    g.release(); await s; await settle();
    check(bad, !threw, (draft ? 'with' : 'without') + ' a draft on B, saveEditor threw: ' + (threw && threw.message));
    check(bad, textOf(tree['A.md']) === 'theirs', 'disk: ' + textOf(tree['A.md']));
    if (draft) check(bad, w.editor() && w.editor().value === 'draft B' && !w.msg(), 'B editor: ' + (w.editor() ? JSON.stringify(w.editor().value) + ', message ' + JSON.stringify(w.msg()) : 'gone'));
  }
  return bad;
});

function pause(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }
function holdStat(f, path) {
  const waiting = [], others = f.ctl.slowStat; let held = true;
  f.ctl.slowStat = function (p) { return p === path && held ? new Promise(function (res, rej) { waiting.push({ res: res, rej: rej }); }) : others && others(p); };
  return function (failing) { held = false; waiting.splice(0).forEach(function (call) { if (failing) call.rej(new Error(failing === true ? 'NotFoundError' : failing)); else call.res(); }); };
}
function holdList(f, folders) {
  const waiting = []; let held = true;
  f.ctl.slowList = function (prefix) { return held && folders.indexOf(prefix.slice(0, -1)) !== -1 ? new Promise(function (res, rej) { waiting.push({ res: res, rej: rej }); }) : null; };
  return function (failing) { held = false; waiting.splice(0).forEach(function (call) { if (failing) call.rej(new Error(failing === true ? 'NotFoundError' : failing)); else call.res(); }); };
}
function holdFirstWalk(f) {
  const orig = f.root.values.bind(f.root); const g = { armed: true, waiters: [], walks: 0 };
  f.root.values = async function* () { g.walks++; const held = g.armed; g.armed = false; yield* orig(); if (held) await new Promise(function (r) { g.waiters.push(r); }); };
  g.release = function () { g.waiters.splice(0).forEach(function (r) { r(); }); };
  return g;
}
function copyOf(tree) { const c = {}; Object.keys(tree).forEach(function (k) { c[k] = { bytes: tree[k].bytes, modified: tree[k].modified }; }); return c; }

t('the restore walk keeps the snapshot content on screen while the folder is walked, and a dead walk over the content leaves it alone', async function () {
  const tree = { 'Home.md': page('v1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' });
  w.env.bundled = [{ slug: 'Home', mtime: 1, src: 'bundled home' }]; // data.js content, so the page is NOT blank when the walk starts
  const g = holdFirstWalk(f);
  const restoring = w.app.restore(f.root); await settle();
  const bad = [];
  check(bad, /bundled home/.test(w.screen()), 'while walking the screen said: ' + w.screen());
  g.release(); await restoring;
  check(bad, /v1/.test(w.screen()), 'after the walk: screen ' + w.screen());
  f.root.values = async function* () { throw new Error('share gone'); }; // now a walk that dies over the content: the content must stay
  w.env.pick = async function () { return f.root; };
  await w.app.chooseFolder();
  check(bad, /v1/.test(w.screen()), 'after the dead walk: screen ' + w.screen());
  return bad;
});

t('an Edit read of folder A that finishes after a switch to an identical copy B opens no editor and writes nothing into B', async function () {
  const treeA = { 'Home.md': page('same') }; const a = fakeFolder('A', treeA);
  const treeB = copyOf(treeA); const b = fakeFolder('B', treeB);
  const w = makeApp({ hash: '#Home' }); await w.app.start(a.root);
  a.ctl.hold.add('Home.md');
  const open = w.app.openEditor(); await settle();
  w.env.pick = async function () { return b.root; };
  await w.app.chooseFolder();
  a.releaseAll(); await open; await settle();
  const bad = [];
  check(bad, !w.editor(), 'topbar says ' + w.env.label + ', and an editor opened from the read of folder A');
  if (w.editor()) { w.editor().value = 'typed after the switch'; await w.app.saveEditor(); }
  check(bad, textOf(treeB['Home.md']) === 'same', 'B/Home.md on disk is now ' + JSON.stringify(textOf(treeB['Home.md'])) + '; A/Home.md is ' + JSON.stringify(textOf(treeA['Home.md'])));
  await w.app.openEditor();
  check(bad, w.editor() && w.editor().value === 'same' && w.env.label === 'B', 'Edit in ' + w.env.label + ' afterwards gave ' + (w.editor() ? JSON.stringify(w.editor().value) : 'no editor'));
  return bad;
});

t('an older, slower folder pick that finishes after a newer pick does not take over or close the draft', async function () {
  const a = fakeFolder('A', { 'Home.md': page('A home') });
  const treeB = { 'Home.md': page('B home') }; const b = fakeFolder('B', treeB);
  const treeC = { 'Home.md': page('C home') }; const c = fakeFolder('C', treeC);
  const w = makeApp({ hash: '#Home' }); await w.app.start(a.root);
  let stall; const stalled = new Promise(function (r) { stall = r; });
  b.ctl.slowStat = async function (p) { if (p === 'Home.md') await stalled; }; // only the stat walk can make a pick slow now
  w.env.pick = async function () { return b.root; };
  const slow = w.app.chooseFolder(); await settle();
  w.env.pick = async function () { return c.root; };
  await w.app.chooseFolder();
  await w.app.openEditor();
  const bad = [];
  check(bad, !!w.editor(), 'could not open an editor in C');
  if (w.editor()) w.editor().value = 'draft C';
  stall(); await slow; await settle();
  check(bad, w.app.handle === 'C' && w.env.label === 'C', 'folder is now ' + w.app.handle + ', topbar says ' + w.env.label);
  check(bad, w.editor() && w.editor().value === 'draft C', 'draft: ' + (w.editor() ? w.editor().value : 'gone; screen ' + w.screen()));
  return bad;
});

t('with no editor open, the newer pick still wins', async function () {
  const a = fakeFolder('A', { 'Home.md': page('A home') });
  const b = fakeFolder('B', { 'Home.md': page('B home') });
  const c = fakeFolder('C', { 'Home.md': page('C home') });
  const w = makeApp({ hash: '#Home' }); await w.app.start(a.root);
  let stall; const stalled = new Promise(function (r) { stall = r; });
  b.ctl.slowStat = async function (p) { if (p === 'Home.md') await stalled; };
  w.env.pick = async function () { return b.root; };
  const slow = w.app.chooseFolder(); await settle();
  w.env.pick = async function () { return c.root; };
  await w.app.chooseFolder();
  stall(); await slow; await settle();
  return w.app.handle === 'C' && w.screen().includes('C home') ? [] : ['folder ' + w.app.handle + ', screen ' + w.screen()];
});

t('a slow folder pick that lands after the user started a draft does not close the draft', async function () {
  const treeA = { 'Home.md': page('A home') }; const a = fakeFolder('A', treeA);
  const b = fakeFolder('B', { 'Home.md': page('B home') });
  const listing = holdFirstWalk(b);
  const w = makeApp({ hash: '#Home' }); await w.app.start(a.root);
  w.env.pick = async function () { return b.root; };
  const slow = w.app.chooseFolder(); await settle();
  await w.app.openEditor(); w.editor().value = 'draft A';
  listing.release(); await slow; await settle();
  const bad = [];
  check(bad, w.editor() && w.editor().value === 'draft A', 'draft: ' + (w.editor() ? w.editor().value : 'gone; screen ' + w.screen()));
  if (w.editor()) await w.app.saveEditor();
  check(bad, textOf(treeA['Home.md']) === 'draft A', 'A/Home.md: ' + textOf(treeA['Home.md']));
  return bad;
});

t('the folder button does not throw away an open draft', async function () {
  const treeA = { 'Home.md': page('A home') }; const a = fakeFolder('A', treeA);
  const treeB = { 'Home.md': page('B home') }; const b = fakeFolder('B', treeB);
  const w = makeApp({ hash: '#Home' }); await w.app.start(a.root);
  await w.app.openEditor(); w.editor().value = 'draft A';
  w.env.pick = async function () { return b.root; };
  await w.app.chooseFolder(); await settle();
  const bad = [];
  check(bad, w.editor() && w.editor().value === 'draft A', 'draft: ' + (w.editor() ? w.editor().value : 'gone; screen ' + w.screen()));
  check(bad, w.app.handle === 'A', 'folder is now ' + w.app.handle);
  return bad;
});

t('a save in folder B finishes while a reload of the old folder A is still stalled', async function () {
  const a = fakeFolder('A', { 'Home.md': page('A home'), 'Slow.md': page('s') });
  const treeB = { 'Home.md': page('B home') }; const b = fakeFolder('B', treeB);
  const w = makeApp({ hash: '#Home' }); await w.app.start(a.root);
  a.ctl.hold.add('Slow.md');
  const r = w.app.forceRefresh(); await settle();
  w.env.pick = async function () { return b.root; };
  await w.app.chooseFolder();
  await w.app.openEditor(); w.editor().value = 'B edited';
  const s = w.app.saveEditor(); await settle(); await pause(250); await settle();
  const bad = [];
  check(bad, textOf(treeB['Home.md']) === 'B edited', 'disk: ' + textOf(treeB['Home.md']));
  check(bad, !w.editor() && w.screen().includes('| B edited'), 'file is written, but ' + (w.editor() ? 'the editor is still locked on ' + JSON.stringify(w.msg()) : 'screen shows ' + w.screen()));
  a.releaseAll(); await r; await s; await settle();
  check(bad, w.screen().includes('| B edited') && w.app.handle === 'B', 'after A settled: folder ' + w.app.handle + ', screen ' + w.screen());
  return bad;
});

t('a save finishes while an earlier reload of the same folder is stuck on another file', async function () {
  const tree = { 'Home.md': page('v1'), 'Stuck.md': page('s') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  f.ctl.hold.add('Stuck.md');
  const r = w.app.forceRefresh(); await settle();
  await w.app.openEditor(); w.editor().value = 'v2';
  const s = w.app.saveEditor(); await settle(); await pause(250); await settle();
  const bad = [];
  check(bad, textOf(tree['Home.md']) === 'v2', 'disk: ' + textOf(tree['Home.md']));
  check(bad, !w.editor() && w.screen().includes('| v2'), 'file is written, but ' + (w.editor() ? 'the editor is still locked on ' + JSON.stringify(w.msg()) : 'screen shows ' + w.screen()));
  f.releaseAll(); await r; await s; await settle();
  check(bad, w.screen().includes('| v2'), 'after the stuck read settled: ' + w.screen());
  return bad;
});

t('Save shows the saved text even when every folder read fails afterwards', async function () {
  const tree = { 'Home.md': page('v1'), 'Other.md': page('o') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); w.env.bundled = [{ slug: 'Other', mtime: 1, src: 'o' }]; await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = '---\ntitle: New\ntags: t9\n---\nv2';
  f.ctl.failAlways.add('Other.md');
  await w.app.saveEditor(); await settle();
  const bad = [];
  check(bad, !w.editor() && w.screen().includes('title=New | tags=t9 | v2'), 'screen: ' + w.screen());
  f.ctl.failAlways.clear(); await w.app.pollLive();
  check(bad, w.screen().includes('title=New | tags=t9 | v2') && w.app.pages.Other.content === 'o', 'after a healthy poll: ' + w.screen()); // Other was never opened: its text answers from the last-build copy
  return bad;
});

t('Save keeps the other pages\' titles and tags (the index is rebuilt from source, not from stripped bodies)', async function () {
  const tree = { 'Home.md': page('v1'), 'Fancy.md': page('---\ntitle: Fancy\ntags: t1\n---\nbody') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); w.env.bundled = [{ slug: 'Fancy', mtime: 1, src: '---\ntitle: Fancy\ntags: t1\n---\nbody' }]; await w.app.start(f.root); // Fancy stays closed: the last build is where its title and tags come from now
  await w.app.openEditor(); w.editor().value = 'v2'; await w.app.saveEditor();
  const p = w.app.pages.Fancy;
  return p && p.title === 'Fancy' && p.tags.join() === 't1' && p.content === 'body' ? [] : ['Fancy is now ' + JSON.stringify(p && { title: p.title, tags: p.tags, content: p.content })];
});

t('after a read that never settles, the refresh button still reloads', async function () {
  const tree = { 'Home.md': page('v1'), 'Stuck.md': page('s') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  let stall; const stalled = new Promise(function (r) { stall = r; });
  f.ctl.slowStat = async function (p) { if (p === 'Stuck.md') await stalled; }; // a stat that never comes back: that is what a stalled walk is made of now
  const r = w.app.forceRefresh(); await settle();
  stall();
  tree['Home.md'] = page('their v2');
  const ok = await w.app.forceRefresh();
  const bad = [];
  check(bad, ok === true && w.screen().includes('their v2'), 'refresh returned ' + ok + ', screen: ' + w.screen());
  await w.app.pollLive();
  tree['Home.md'] = page('their v3'); await w.app.pollLive();
  check(bad, w.screen().includes('their v3'), 'polls after that: ' + w.screen());
  f.releaseAll(); await r; await settle();
  check(bad, w.screen().includes('their v3'), 'after the stuck read finally settled: ' + w.screen());
  return bad;
});

t('the refresh button pressed during a poll\'s stamp check reloads, and the overtaken poll does nothing more', async function () {
  const tree = { 'Home.md': page('v1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  const g = holdFirstWalk(f);
  const p = w.app.pollLive(); await settle();
  tree['Home.md'] = page('their v2'); // new bytes AND a new mtime, as a real edit has
  const ok = await w.app.forceRefresh();
  const bad = [];
  check(bad, ok === true && w.screen().includes('their v2'), 'refresh returned ' + ok + ', screen: ' + w.screen());
  const walks = g.walks;
  g.release(); await p; await settle();
  check(bad, g.walks === walks, 'the overtaken poll started ' + (g.walks - walks) + ' more folder walk(s)');
  return bad;
});

t('polls do not pile up behind a slow stamp check', async function () {
  const tree = { 'Home.md': page('v1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  const g = holdFirstWalk(f);
  const p1 = w.app.pollLive(); await settle();
  await w.app.pollLive(); await w.app.pollLive();
  const bad = [];
  check(bad, g.walks === 1, 'folder walks started: ' + g.walks);
  g.release(); await p1; await settle();
  tree['Home.md'] = page('v2'); await w.app.pollLive();
  check(bad, w.screen().includes('| v2'), 'polling did not resume: ' + w.screen());
  return bad;
});

t('a save whose user walked away is in the index as soon as the write lands, with no poll', async function () {
  const tree = { 'A.md': page('a'), 'B.md': page('b') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#A' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'a edited';
  f.ctl.holdWrite.add('A.md');
  const save = w.app.saveEditor(); await settle();
  w.go('#B');
  f.releaseAll(); await save; await settle();
  const bad = [];
  check(bad, w.screen().startsWith('PAGE B'), 'screen: ' + w.screen());
  await w.go('#A'); // awaited: A's text rides the lazy read now, even though the save already knows it
  check(bad, w.screen().includes('| a edited'), 'back on A without a poll: ' + w.screen());
  return bad;
});

t('a save that lands while the user drafts another page leaves that draft alone', async function () {
  const tree = { 'A.md': page('a'), 'B.md': page('b') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#A' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'a edited';
  f.ctl.holdWrite.add('A.md');
  const save = w.app.saveEditor(); await settle();
  w.go('#B'); await w.app.openEditor(); w.editor().value = 'draft B';
  f.releaseAll(); await save; await settle();
  const bad = [];
  check(bad, w.editor() && w.editor().value === 'draft B' && w.app.editing.slug === 'B', 'B draft: ' + (w.editor() ? w.editor().value : 'gone; screen ' + w.screen()));
  await w.app.saveEditor();
  check(bad, textOf(tree['A.md']) === 'a edited' && textOf(tree['B.md']) === 'draft B', 'disk: A=' + textOf(tree['A.md']) + ' B=' + textOf(tree['B.md']));
  return bad;
});

t('a reload that read the page before Save never puts the old text back, even after the user passed through another editor', async function () {
  const tree = { 'Home.md': page('v1'), 'Slow.md': page('s'), 'B.md': page('b') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  f.ctl.hold.add('Slow.md');
  const r = w.app.forceRefresh(); await settle();
  await w.app.openEditor(); w.editor().value = 'v2';
  f.ctl.holdWrite.add('Home.md');
  const s = w.app.saveEditor(); await settle();
  w.go('#B'); await w.app.openEditor();
  f.ctl.holdWrite.clear(); f.ctl.pendingWrites.splice(0).forEach(function (x) { x(); }); await s; await settle();
  w.go('#Home');
  f.releaseAll(); await r; await settle();
  return w.screen().includes('| v2') ? [] : ['screen: ' + w.screen()];
});

t('a refresh (button, focus, Cancel) during a slow folder pick does not cancel the pick', async function () {
  const a = fakeFolder('A', { 'Home.md': page('A home') });
  const b = fakeFolder('B', { 'Home.md': page('B home') });
  const w = makeApp({ hash: '#Home' }); await w.app.start(a.root);
  let stall; const stalled = new Promise(function (r) { stall = r; });
  b.ctl.slowStat = async function (p) { if (p === 'Home.md') await stalled; }; // a pick is held by the stat walk now, not by a read
  w.env.pick = async function () { return b.root; };
  const slow = w.app.chooseFolder(); await settle();
  const r = await w.app.forceRefresh(); await w.app.pollLive();
  stall(); await slow; await settle();
  return r === false && w.app.handle === 'B' && w.screen().includes('B home') ? [] : ['refresh returned ' + r + ', folder ' + w.app.handle + ', screen ' + w.screen()];
});

t('a save in A while a pick of B is loading writes A, shows the saved text, and B still arrives', async function () {
  const treeA = { 'Home.md': page('A home') }; const a = fakeFolder('A', treeA);
  const treeB = { 'Home.md': page('B home') }; const b = fakeFolder('B', treeB);
  const w = makeApp({ hash: '#Home' }); await w.app.start(a.root);
  await w.app.openEditor(); w.editor().value = 'A edited';
  a.ctl.holdWrite.add('Home.md');
  const s = w.app.saveEditor(); await settle();
  w.go('#Home');
  let stall; const stalled = new Promise(function (r) { stall = r; });
  b.ctl.slowStat = async function (p) { if (p === 'Home.md') await stalled; }; // only the stat walk can hold a pick now
  w.env.pick = async function () { return b.root; };
  const slow = w.app.chooseFolder(); await settle();
  a.releaseAll(); await s; await settle();
  const bad = [];
  check(bad, textOf(treeA['Home.md']) === 'A edited' && textOf(treeB['Home.md']) === 'B home', 'disk: A=' + textOf(treeA['Home.md']) + ' B=' + textOf(treeB['Home.md']));
  stall(); await slow; await settle();
  check(bad, w.app.handle === 'B' && w.screen().includes('B home'), 'folder ' + w.app.handle + ', screen ' + w.screen());
  return bad;
});

t('a save of A/Home that lands after a switch to B does not put A\'s text into B\'s index', async function () {
  const treeA = { 'Home.md': page('A home') }; const a = fakeFolder('A', treeA);
  const treeB = { 'Home.md': page('B home') }; const b = fakeFolder('B', treeB);
  const w = makeApp({ hash: '#Home' }); await w.app.start(a.root);
  await w.app.openEditor(); w.editor().value = 'A edited';
  a.ctl.holdWrite.add('Home.md');
  const s = w.app.saveEditor(); await settle();
  w.go('#Home');
  w.env.pick = async function () { return b.root; };
  await w.app.chooseFolder();
  a.releaseAll(); await s; await settle();
  w.go('#Home');
  const bad = [];
  check(bad, textOf(treeA['Home.md']) === 'A edited' && textOf(treeB['Home.md']) === 'B home', 'disk: A=' + textOf(treeA['Home.md']) + ' B=' + textOf(treeB['Home.md']));
  check(bad, w.screen().includes('B home'), 'screen: ' + w.screen());
  return bad;
});

function sidebarModel(shown, hash, treeOpen, live, folders) {
  const tree = { innerHTML: '' };
  const fn = grab('taggedSlugs') + grab('sidebarOrderSpecs') + grab('offeredOrders') + grab('shownOrder') + grab('kindKey') + grab('PENCIL_PATH') + grab('sidebarSource');
  const f = (0, eval)('(function (tree, location, shownPage) { const PAGES = { "guides/setup": { folder: "guides", tags: [], title: "Setup" }, Home: { folder: "", tags: [], title: "Home" } }; const activeTag = "", landingPage = "", foldersOpen = false, sidebarOrder = "files", FILES = {}, mode = "bundled", showAllText = false, sidebarSort = "title"; let treeOpen = arguments[3]; let liveHandle = arguments[4] ? { name: "A" } : null; let liveDirs = arguments[5] || []; let liveListed = arguments[6] ? Object.fromEntries(arguments[6].map(function (p) { return [p, true]; })) : null; const liveUnread = {}; const editButton = true; function tr(k) { return k; } function el() { return tree; } function escapeHtml(s) { return s; } function titleOf(s) { return PAGES[s].title; } ' + fn + ' return sidebarSource(); })');
  const source = f(tree, { hash: hash }, shown, treeOpen || null, live, folders || [], arguments[5] || null);
  const nodes = source.children.flatMap(function visit(node) { return [node].concat((node.children || []).flatMap(visit)); });
  return { nodes: nodes, html: source.buttons + nodes.map(function (n) { return n.html; }).join('') };
}
t('a redraw after a footnote click keeps the shown page\'s folder open in the sidebar', async function () {
  const before = sidebarModel('guides/setup', '#guides%2Fsetup'); const after = sidebarModel('guides/setup', '#fn-1');
  const bad = [];
  check(bad, before.nodes.find(function (n) { return n.path === 'guides'; }).expanded, 'baseline folder closed');
  check(bad, after.nodes.find(function (n) { return n.path === 'guides'; }).expanded, 'folder closed with #fn-1 in the address bar');
  return bad;
});

t('folders opened or closed by hand survive every sidebar redraw', async function () {
  const bad = [];
  const closed = sidebarModel('guides/setup', '#guides%2Fsetup', { guides: false });
  check(bad, !closed.nodes.find(function (n) { return n.path === 'guides'; }).expanded, 'a hand-closed folder reopened');
  const opened = sidebarModel('Home', '#Home', { guides: true });
  check(bad, opened.nodes.find(function (n) { return n.path === 'guides'; }).expanded, 'a hand-opened folder collapsed again');
  return bad;
});

t('bundled mode has no create buttons; live mode has them at the root and on every folder', async function () {
  const bad = [];
  check(bad, !/data-new|data-del|data-ren|data-move/.test(sidebarModel('Home', '#Home').html), 'bundled sidebar has live actions');
  const live = sidebarModel('Home', '#Home', null, true).html;
  check(bad, (live.match(/data-new="page"/g) || []).length === 2 && (live.match(/data-new="folder"/g) || []).length === 2, 'create buttons at root + on the folder: ' + live);
  check(bad, /data-new="page" data-path="guides"/.test(live), 'no folder-scoped page button: ' + live);
  const seeded = sidebarModel('Home', '#Home', null, true, ['guides/sub']).html;
  check(bad, /data-path="guides\/sub"/.test(seeded), 'the empty new folder is missing from the tree: ' + seeded);
  check(bad, /data-new="page" data-path="guides\/sub"/.test(seeded), 'the empty new folder has no buttons of its own: ' + seeded);
  check(bad, (live.match(/data-del="page"/g) || []).length === 2 && (live.match(/data-del="folder"/g) || []).length === 1, 'trash buttons on every page and folder: ' + live);
  check(bad, (live.match(/data-ren="page"/g) || []).length === 2 && (live.match(/data-ren="folder"/g) || []).length === 1, 'rename buttons on every page and folder: ' + live);
  check(bad, /draggable="true" data-move="page" data-path="guides\/setup"/.test(live) && /draggable="true" data-move="folder" data-path="guides"/.test(live), 'live rows carry the drag handles: ' + live);
  return bad;
});

t('during a first walk a folder that is named but not yet listed reads as waiting, not empty', async function () {
  const bad = [];
  const mid = sidebarModel('Home', '#Home', null, true, ['guides', 'guides/sub'], ['']);
  check(bad, mid.nodes.find(function (n) { return n.path === 'guides'; }).classes.includes('pending'), 'a folder waiting its turn looks complete');
  check(bad, mid.nodes.find(function (n) { return n.path === 'guides/sub'; }).classes.includes('pending'), 'a folder two layers down looks complete');
  check(bad, mid.nodes.find(function (n) { return n.path === 'guides'; }).tooltip === 'notScanned', 'a waiting folder has no tooltip');
  const done = sidebarModel('Home', '#Home', null, true, ['guides', 'guides/sub'], ['', 'guides/', 'guides/sub/']);
  check(bad, done.nodes.every(function (n) { return !(n.classes || '').includes('pending'); }), 'folders stay grey after the walk reached them');
  const created = sidebarModel('Home', '#Home', null, true, ['guides/sub']);
  check(bad, created.nodes.every(function (n) { return !(n.classes || '').includes('pending'); }), 'a new empty folder is greyed as if unscanned');
  return bad;
});

t('a save that returns after someone else overwrote the page and a reload showed it: the next poll shows theirs', async function () {
  const tree = { 'A.md': page('a'), 'B.md': page('b') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#A' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'mine';
  const orig = f.root.getFileHandle.bind(f.root); let release = null;
  f.root.getFileHandle = async function (n) {
    const fh = await orig(n); const get = fh.getFile.bind(fh); let calls = 0;
    fh.getFile = async function () { if (++calls === 2) await new Promise(function (res) { release = res; }); return get(); };
    return fh;
  };
  const s = w.app.saveEditor(); await settle();
  const bad = [];
  check(bad, textOf(tree['A.md']) === 'mine' && typeof release === 'function', 'setup: the write should be on disk with saveFile still waiting; disk ' + textOf(tree['A.md']));
  f.root.getFileHandle = orig;
  w.go('#B');
  tree['A.md'].bytes = Buffer.from('theirs'); tree['A.md'].modified = ++clock;
  const ok = await w.app.forceRefresh();
  check(bad, ok === true && w.app.pages.A.content === '', 'setup: the reload should have dropped A without re-reading it; refresh ' + ok + ', index ' + JSON.stringify(w.app.pages.A.content));
  release(); await s; await settle();
  await w.app.pollLive(); await w.app.pollLive();
  await w.go('#A'); // the disk text arrives with the view now, not with the polls
  check(bad, w.screen().includes('| theirs'), 'disk has ' + JSON.stringify(textOf(tree['A.md'])) + ' but after two polls the screen shows: ' + w.screen());
  return bad;
});

t('the only page is saved, then someone removes it: the next polls stop showing it', async function () {
  const tree = { 'Home.md': page('v1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = 'v2'; await w.app.saveEditor();
  delete tree['Home.md'];
  await w.app.pollLive(); await w.app.pollLive();
  return w.screen().startsWith('NOTFOUND') ? [] : ['the folder is empty but after two polls the screen shows: ' + w.screen()];
});

t('with all text files on, a text file in the folder opens as its text', async function () {
  const tree = { 'Home.md': page('home'), 'notes.txt': page('hello <b>'), sub: { 'a.json': page('{"k":1}') } }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#/notes.txt', showAllText: true }); await w.app.start(f.root); await settle();
  const bad = [];
  check(bad, w.screen().includes('hello &lt;b>'), 'notes.txt screen: ' + w.screen());
  w.go('#/sub/a.json'); await settle();
  check(bad, w.screen().includes('{"k":1}'), 'sub/a.json screen: ' + w.screen());
  w.go('#Home'); await settle();
  check(bad, w.screen().includes('PAGE Home'), 'Home.md no longer renders as a page: ' + w.screen());
  return bad;
});

t('not text files can be previewed while files under dot folders stay excluded', async function () {
  const tree = { 'Home.md': page('home'), 'pic.bin': page(Buffer.from([0x89, 0x50, 0x00, 0x01])), 'bad.opaque': page(Buffer.from([0xff, 0xfe, 0x41])), '.git': { config: page('[core]') }, '.env': page('SECRET=1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#/pic.bin', showAllText: true }); await w.app.start(f.root); await settle();
  const bad = [];
  check(bad, w.screen().includes('text-file'), 'pic.bin preview: ' + w.screen());
  await w.go('#/bad.opaque'); await settle();
  check(bad, w.screen().includes('text-file'), 'unknown binary preview: ' + w.screen());
  for (const p of ['.git/config', '.env']) { w.go('#/' + p); await settle(); check(bad, w.screen().startsWith('NOTFOUND /' + p), p + ': ' + w.screen()); }
  return bad;
});

t('with all text files off, text files are not opened', async function () {
  const tree = { 'Home.md': page('home'), 'notes.txt': page('hello') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#/notes.txt' }); await w.app.start(f.root); await settle();
  return w.screen().startsWith('NOTFOUND /notes.txt') ? [] : ['notes.txt opened with the toggle off: ' + w.screen()];
});

t('turning all text files on, then a poll, finds the text files already there and new ones', async function () {
  const tree = { 'Home.md': page('home'), 'notes.txt': page('hello') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#/notes.txt' }); await w.app.start(f.root);
  w.app.setShowAllText(true); await w.app.forceRefresh(); await settle();
  const bad = [];
  check(bad, w.screen().includes('hello'), 'after turning it on: ' + w.screen());
  tree['new.txt'] = page('fresh'); await w.app.pollLive(); w.go('#/new.txt'); await settle();
  check(bad, w.screen().includes('fresh'), 'a new text file was missed by the poll: ' + w.screen());
  return bad;
});

t('a text file with no extension and a page of the same name both open', async function () {
  const tree = { 'foo.md': page('the page'), foo: page('the text file') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#/foo', showAllText: true }); await w.app.start(f.root); await settle();
  const bad = [];
  check(bad, w.screen().includes('the text file'), '#/foo: ' + w.screen());
  w.go('#foo'); await settle();
  check(bad, w.screen().includes('PAGE foo') && w.screen().includes('the page'), '#foo: ' + w.screen());
  return bad;
});

function modelScroll(w) {
  const c = w.env.el('content'); let top = 0; const log = [];
  Object.defineProperty(c, 'scrollTop', {
    get() { return top; },
    set(v) { const tall = /<pre|^PAGE /.test(w.screen()); log.push({ asked: v, pageAtThatMoment: w.screen() }); top = tall ? v : 0; }
  });
  return { el: c, log: log, force(v) { top = v; } };
}

t('OPUS-1 / SONNET-1: a poll that finds a change elsewhere keeps the scroll position of the open text file', async function () {
  const tree = { 'Home.md': page('home'), 'notes.log': page('line\n'.repeat(500)) }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#/notes.log', showAllText: true }); await w.app.start(f.root); await settle();
  const s = modelScroll(w); s.force(500);
  tree['Home.md'] = page('home v2'); tree['New.md'] = page('new'); await w.app.pollLive(); await settle();
  const bad = [];
  const last = s.log[s.log.length - 1];
  check(bad, s.el.scrollTop === 500, 'scroll after the poll is ' + s.el.scrollTop + ' (was 500); the restore ran while the page held only: ' + JSON.stringify(last && last.pageAtThatMoment));
  check(bad, Object.keys(w.app.pages).sort().join() === 'Home,New', 'pages after the poll: ' + Object.keys(w.app.pages));
  return bad;
});

t('control: the same poll keeps the scroll position of an open Markdown page', async function () {
  const tree = { 'Home.md': page('home'), 'Other.md': page('o') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  const s = modelScroll(w); s.force(500);
  tree['Other.md'] = page('o v2'); tree['New.md'] = page('new'); await w.app.pollLive(); await settle();
  const bad = s.el.scrollTop === 500 ? [] : ['md page scroll is ' + s.el.scrollTop];
  check(bad, Object.keys(w.app.pages).sort().join() === 'Home,New,Other', 'pages after the poll: ' + Object.keys(w.app.pages));
  return bad;
});

t('a poll defers while a text preview is pending and observes changes after the preview finishes', async function () {
  const tree = { 'Home.md': page('home'), 'notes.txt': page('v1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  f.ctl.hold.add('notes.txt');
  w.go('#/notes.txt'); await settle();
  tree['notes.txt'] = page('v2'); await w.app.pollLive(); await settle();
  const mine = f.ctl.pending.filter(function (x) { return x.path === 'notes.txt'; });
  f.ctl.hold.clear();
  mine.reverse().forEach(function (x) { f.ctl.pending.splice(f.ctl.pending.indexOf(x), 1); x.res(); });
  await settle();
  const bad = [];
  check(bad, mine.length === 1, 'the poll started another read while the preview was pending: ' + mine.length);
  check(bad, w.screen().includes('v1'), 'the pending preview failed to finish: ' + w.screen());
  await w.app.pollLive(); await settle();
  check(bad, w.screen().includes('v2'), 'and the next poll does not correct it: ' + w.screen());
  return bad;
});

t('SOL-1: turning the toggle on lists an .svg that was already watched as an image', async function () {
  const tree = { 'Home.md': page('home'), 'diagram.svg': page('<svg></svg>') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root); await settle();
  w.app.setShowAllText(true); await w.app.forceRefresh(); await settle();
  await w.app.pollLive(); await w.app.pollLive(); await settle();
  return w.app.files.indexOf('/diagram.svg') !== -1 ? [] : ['toggle on, a refresh and two polls later the listed text files are: ' + JSON.stringify(w.app.files)];
});

t('SOL-1: turning the toggle off stops listing that .svg', async function () {
  const tree = { 'Home.md': page('home'), 'diagram.svg': page('<svg></svg>') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  const bad = [];
  check(bad, w.app.files.indexOf('/diagram.svg') !== -1, 'setup: svg not listed with the toggle on from the start: ' + JSON.stringify(w.app.files));
  w.app.setShowAllText(false); await w.app.forceRefresh(); await settle();
  await w.app.pollLive(); await w.app.pollLive(); await settle();
  check(bad, w.app.files.length === 0, 'toggle off, a refresh and two polls later still listed: ' + JSON.stringify(w.app.files));
  return bad;
});

t('OPUS-5: a toggle flipped while another folder is loading is corrected by the next poll at the latest', async function () {
  const treeA = { 'Home.md': page('A home') }; const a = fakeFolder('A', treeA);
  const treeB = { 'diagram.svg': page('<svg></svg>'), 'Slow.md': page('s') }; const b = fakeFolder('B', treeB);
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(a.root); await settle();
  const releaseSlow = holdStat(b, 'Slow.md');
  w.env.pick = async function () { return b.root; };
  const c = w.app.chooseFolder(); await settle();
  w.app.setShowAllText(false); w.app.forceRefresh();
  releaseSlow(); await c; await settle();
  const bad = [];
  check(bad, w.app.handle === 'B', 'setup: the switch to B should have landed, folder is ' + w.app.handle);
  await w.app.pollLive(); await settle();
  check(bad, w.app.files.length === 0, 'toggle off, one poll after the switch, still listed: ' + JSON.stringify(w.app.files));
  w.app.setShowAllText(true); await w.app.forceRefresh(); await settle();
  check(bad, JSON.stringify(w.app.files) === '["/diagram.svg"]', 'toggle back on, a refresh later the listed text files are: ' + JSON.stringify(w.app.files));
  return bad;
});

t('SOL-2: Back to bundled during a slow live refresh stays bundled', async function () {
  const tree = { 'Home.md': page('live home'), 'Slow.md': page('s') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); w.env.bundled = [{ slug: 'Home', mtime: 1, src: 'bundled home' }];
  await w.app.start(f.root); await settle();
  tree['Home.md'] = page('live home v2');
  const releaseSlow = holdStat(f, 'Slow.md');
  const r = w.app.forceRefresh(); await settle();
  w.app.leaveLive();
  const bad = [];
  check(bad, w.env.label === 'bundled' && w.screen().includes('bundled home'), 'setup: right after leaving: ' + w.env.label + ' / ' + w.screen());
  releaseSlow(); await r; await settle();
  check(bad, w.app.mode === 'bundled' && w.env.label === 'bundled' && w.screen().includes('bundled home'), 'after the refresh finished: mode ' + w.app.mode + ', badge ' + w.env.label + ', screen ' + w.screen());
  return bad;
});

function breakFile(f, name, how) {
  const orig = f.root.values.bind(f.root);
  f.root.values = async function* () {
    for await (const e of orig()) {
      if (e.name !== name) { yield e; continue; }
      const get = e.getFile.bind(e);
      e.getFile = async function () {
        if (how === 'getFile') throw new Error('NotReadableError');
        const file = await get();
        file.slice = function () { return { async arrayBuffer() { throw new Error('NotReadableError'); } }; };
        file.text = async function () { throw new Error('NotReadableError'); };
        return file;
      };
      yield e;
    }
  };
}
for (const how of ['read', 'getFile']) {
  t('SOL-4: with the toggle on, one unreadable non-Markdown file (' + how + ' fails) does not stop Home.md updates', async function () {
    const tree = { 'Home.md': page('v1'), 'locked.db': page('x') }; const f = fakeFolder('A', tree);
    const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
    breakFile(f, 'locked.db', how);
    tree['Home.md'] = page('their v2');
    await w.app.pollLive(); await w.app.pollLive(); await w.app.forceRefresh(); await settle();
    return w.screen().includes('their v2') ? [] : ['two polls and a manual refresh later the screen still shows: ' + w.screen()];
  });
  t('SOL-4: with the toggle on, a folder holding one unreadable non-Markdown file (' + how + ' fails) can still be opened', async function () {
    const tree = { 'Home.md': page('B home'), 'locked.db': page('x') }; const f = fakeFolder('B', tree);
    breakFile(f, 'locked.db', how);
    const w = makeApp({ hash: '#Home', showAllText: true });
    w.env.pick = async function () { return f.root; };
    await w.app.chooseFolder(); await settle();
    return w.env.label === 'B' ? [] : ['after choosing the folder the badge says: ' + JSON.stringify(w.env.label) + ' and the screen: ' + JSON.stringify(w.screen())];
  });
}
t('control: with the toggle off, the same unreadable file is ignored', async function () {
  const tree = { 'Home.md': page('v1'), 'locked.db': page('x') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root); await settle();
  breakFile(f, 'locked.db', 'getFile');
  tree['Home.md'] = page('their v2'); await w.app.pollLive(); await settle();
  return w.screen().includes('their v2') ? [] : ['screen: ' + w.screen()];
});

t('SOL-6 / SONNET-2: an oversized file whose read was pending while the index was rebuilt does not throw', async function () {
  const tree = { 'Home.md': page('home'), 'big.log': page('x'.repeat(1000001)), 'z.txt': page('z'), sub: { 'x.md': page('x') } }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#sub/x', showAllText: true }); await w.app.start(f.root); await settle();
  const orig = f.root.getFileHandle.bind(f.root); let release = null;
  f.root.getFileHandle = async function (n) { if (n === 'big.log' && !release) await new Promise(function (res) { release = res; }); return orig(n); };
  const seen = []; const onReject = function (e) { seen.push(e); }; process.on('unhandledRejection', onReject);
  w.go('#Home'); await settle();
  const bad = [];
  check(bad, typeof release === 'function', 'setup: the folder-text read of big.log should be pending');
  w.app.setShowAllText(false); await w.app.forceRefresh(); await settle();
  check(bad, w.app.files.length === 0, 'setup: the index should hold no text files now: ' + JSON.stringify(w.app.files));
  if (release) release();
  await settle(); await settle();
  process.removeListener('unhandledRejection', onReject);
  check(bad, seen.length === 0, 'unhandled rejection: ' + (seen[0] && seen[0].message));
  return bad;
});

t('SONNET-3: opening a second file in the same folder does not re-read the folder or empty its search list', async function () {
  const tree = { 'Home.md': page('home'), 'a.txt': page('needle a'), 'b.txt': page('needle b') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#/a.txt', showAllText: true }); await w.app.start(f.root); await settle();
  const bad = [];
  check(bad, w.app.folderTexts.items.length === 2, 'setup: both files should be searchable: ' + w.app.folderTexts.items.length);
  f.ctl.reads = {};
  w.go('#/b.txt');
  check(bad, w.app.folderTexts.items.length === 2, 'right after the click, searchable text files in the folder: ' + w.app.folderTexts.items.length + ' (a search typed now finds none of them)');
  await settle();
  check(bad, Object.keys(f.ctl.reads).join() === 'b.txt' && f.ctl.reads['b.txt'] === 1, 'content reads: ' + JSON.stringify(f.ctl.reads));
  return bad;
});

t('OPUS-4 / SONNET-4: a text file over the heavy limit is not read whole into the page', async function () {
  const tree = { 'Home.md': page('home'), 'big.log': page('x'.repeat(3000000)) }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#/big.log', showAllText: true }); await w.app.start(f.root); await settle();
  const bad = w.screen().length < 2000000 ? [] : ['the page now holds ' + w.screen().length + ' characters of a 3,000,000-byte file'];
  check(bad, w.screen() === '<nav>big.log</nav><p class="meta">This file is ' + (3000000).toLocaleString() + ' bytes; only the first ' + (1000000).toLocaleString() + ' are shown.</p><pre class="text-file"><code class="language-plaintext">' + 'x'.repeat(1000000) + '</code></pre>', 'the page is not the first 1,000,000 bytes under the size note: ' + w.screen().slice(0, 300));
  return bad;
});

t('navigating away while a text file is still being read leaves the new page on screen', async function () {
  const tree = { 'Home.md': page('home'), 'notes.txt': page('slow text') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  f.ctl.hold.add('notes.txt');
  w.go('#/notes.txt'); await settle();
  w.go('#Home'); await settle();
  f.releaseAll(); await settle();
  return w.screen().startsWith('PAGE Home') ? [] : ['the late read painted over the page: ' + w.screen()];
});

t('opening a text file in a subfolder makes that folder\'s text files, and only those, searchable', async function () {
  const tree = { 'Home.md': page('home'), 'top.txt': page('top'), sub: { 'a.txt': page('a'), 'b.json': page('{}'), deeper: { 'c.txt': page('c') } } }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#/sub/a.txt', showAllText: true }); await w.app.start(f.root); await settle();
  const got = w.app.folderTexts.items.map(function (i) { return i.key; }).sort().join(', ');
  return got === '/sub/a.txt, /sub/b.json' ? [] : ['searchable text files: ' + got];
});

t('switching to another folder that has a file of the same name does not show the old folder\'s text while the new one is read', async function () {
  const a = fakeFolder('A', { 'Home.md': page('h'), 'notes.txt': page('TEXT FROM A') });
  const b = fakeFolder('B', { 'Home.md': page('h'), 'notes.txt': page('TEXT FROM B') });
  const w = makeApp({ hash: '#/notes.txt', showAllText: true }); await w.app.start(a.root); await settle();
  b.ctl.hold.add('notes.txt');
  w.env.pick = async function () { return b.root; };
  const c = w.app.chooseFolder(); await settle();
  const bad = [];
  check(bad, w.env.label === 'B', 'setup: badge should say B: ' + w.env.label);
  check(bad, w.screen().indexOf('TEXT FROM A') === -1, 'badge says ' + w.env.label + ' while the page shows: ' + w.screen());
  b.releaseAll(); await c; await settle();
  check(bad, w.screen().indexOf('TEXT FROM B') !== -1, 'after the read: ' + w.screen());
  return bad;
});

t('a text file over the size limit is found in search by its name', async function () {
  const tree = { 'Home.md': page('home'), 'server.log': page('x'.repeat(1200000)), 'small.txt': page('s') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  const item = w.app.folderTexts.items.find(function (i) { return i.key === '/server.log'; });
  return item && item.haystack.indexOf('server.log') !== -1 && item.haystack.indexOf('xxx') === -1 ? [] : ['search entry for server.log: ' + JSON.stringify(item && item.haystack.slice(0, 40))];
});

t('a multibyte character cut at the size limit does not show as a replacement character', async function () {
  const tree = { 'Home.md': page('home'), 'big.log': page('x'.repeat(999999) + '\u20ac' + 'y'.repeat(100)) }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#/big.log', showAllText: true }); await w.app.start(f.root); await settle();
  const bad = [];
  check(bad, w.screen().includes('only the first'), 'setup: the cut note should show: ' + w.screen().slice(0, 200));
  check(bad, w.screen().indexOf('\ufffd') === -1, 'the shown text ends with: ' + JSON.stringify(w.screen().slice(-40)));
  return bad;
});

t('a page and a folder named after built-in object properties open, and other such names are not found', async function () {
  const tree = { 'constructor.md': page('ctor'), constructor: { 'notes.md': page('inside') }, 'notes.txt': page('n') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#constructor', showAllText: true }); await w.app.start(f.root); await settle();
  const bad = [];
  check(bad, w.screen().startsWith('PAGE constructor |'), 'constructor.md: ' + w.screen());
  w.go('#constructor%2Fnotes'); await settle();
  check(bad, w.screen().startsWith('PAGE constructor/notes |'), 'constructor/notes.md: ' + w.screen());
  for (const name of ['toString', 'hasOwnProperty', '__proto__', '/constructor']) { w.go('#' + encodeURIComponent(name)); await settle(); check(bad, w.screen().startsWith('NOTFOUND ' + name), name + ': ' + w.screen()); }
  return bad;
});

function scanTree() { return { 'a.md': page('a'), 'b.md': page('b'), Sub: { 'c.md': page('c') } }; }
t('opening a folder shows how many files it has read beside the folder being read, then the folder name', async function () {
  const f = fakeFolder('A', scanTree());
  const w = makeApp(); w.env.pick = async function () { return f.root; };
  const releaseC = holdStat(f, 'Sub/c.md');
  const opening = w.app.chooseFolder(); await settle();
  const bad = [];
  const badge = function () { return w.env.el('mode').textContent; };
  check(bad, badge() === 'scanning\u2026 2 files \u00b7 2 directories \u00b7 Sub', 'badge mid-scan: ' + JSON.stringify(badge()));
  releaseC(); await opening;
  check(bad, badge() === 'live · A', 'badge after the scan: ' + JSON.stringify(badge()));
  return bad;
});

t('the first directory count stays visible while its first file stat is blocked', async function () {
  const f = fakeFolder('A', { 'a.md': page('a') });
  const w = makeApp(); w.env.pick = async function () { return f.root; };
  const release = holdStat(f, 'a.md');
  const opening = w.app.chooseFolder(); await settle();
  const bad = [];
  check(bad, w.env.el('mode').textContent === 'scanning… 0 files · 1 directory · A', 'progress after the root listing: ' + w.env.el('mode').textContent);
  release(); await opening;
  return bad;
});

t('directory progress includes empty directories once and excludes unfinished listings', async function () {
  const f = fakeFolder('A', { Empty: {}, Waiting: {} });
  const w = makeApp(); w.env.pick = async function () { return f.root; };
  const release = holdList(f, ['Waiting']);
  const opening = w.app.chooseFolder(); await settle();
  const bad = [];
  check(bad, w.env.el('mode').textContent.includes('0 files · 2 directories'), 'progress before Waiting answered: ' + w.env.el('mode').textContent);
  await w.app.showChange(['Empty']); await settle();
  check(bad, w.env.el('mode').textContent.includes('0 files · 2 directories'), 'rereading Empty counted it twice: ' + w.env.el('mode').textContent);
  check(bad, w.env.el('scanNote').textContent === w.env.el('mode').textContent, 'accessible progress differs from the visible badge');
  release(); await opening;
  check(bad, w.env.el('mode').textContent === 'live · A', 'progress did not clear after completion');
  return bad;
});

t('the refresh button shows the scan count while it re-reads the folder', async function () {
  const tree = scanTree(), f = fakeFolder('A', tree);
  const w = makeApp(); await w.app.start(f.root);
  tree.Sub['c.md'] = page('c changed'); const releaseC = holdStat(f, 'Sub/c.md');
  const refreshing = w.app.refreshLive(true); await settle();
  const bad = [];
  const badge = function () { return w.env.el('mode').textContent; };
  check(bad, badge() === 'scanning\u2026 2 files \u00b7 2 directories \u00b7 Sub', 'badge mid-refresh: ' + JSON.stringify(badge()));
  releaseC(); await refreshing;
  check(bad, badge() === 'live · A', 'badge after the refresh: ' + JSON.stringify(badge()));
  return bad;
});

t('background re-reads (the 5-second poll and the focus refresh) leave the badge alone', async function () {
  const tree = scanTree(); const f = fakeFolder('A', tree);
  const w = makeApp(); await w.app.start(f.root);
  const bad = [];
  const badge = function () { return w.env.el('mode').textContent; };
  tree.Sub['c.md'] = page('c v2'); tree['p.md'] = page('p');
  const releasePoll = holdStat(f, 'Sub/c.md');
  const polling = w.app.pollLive(); await settle();
  check(bad, badge() === 'live · A', 'badge during a poll: ' + JSON.stringify(badge()));
  releasePoll(); await polling;
  check(bad, Object.keys(w.app.pages).sort().join() === 'Sub/c,a,b,p', 'pages after the poll: ' + Object.keys(w.app.pages).sort());
  tree['q.md'] = page('q');
  const releaseFocus = holdStat(f, 'Sub/c.md');
  const focusing = w.app.forceRefresh(); await settle();
  check(bad, badge() === 'live · A', 'badge during a focus refresh: ' + JSON.stringify(badge()));
  releaseFocus(); await focusing;
  check(bad, Object.keys(w.app.pages).sort().join() === 'Sub/c,a,b,p,q', 'pages after the focus refresh: ' + Object.keys(w.app.pages).sort());
  return bad;
});

t('a scan that fails on a file puts the badge back instead of leaving it on scanning', async function () {
  const tree = scanTree(), f = fakeFolder('A', tree);
  const w = makeApp(); w.env.pick = async function () { return f.root; };
  const bad = [];
  const badge = function () { return w.env.el('mode').textContent; };
  f.ctl.failStat.add('Sub/c.md');
  await w.app.chooseFolder();
  check(bad, badge() === 'bundled', 'badge after a failed open: ' + JSON.stringify(badge()));
  f.ctl.failStat.delete('Sub/c.md');
  await w.app.chooseFolder();
  tree.Sub['c.md'] = page('c changed'); f.ctl.failStat.add('Sub/c.md');
  const refreshed = await w.app.forceRefresh(true);
  check(bad, refreshed === false, 'the refresh did not fail: ' + refreshed);
  check(bad, badge() === 'live · A', 'badge after a failed refresh: ' + JSON.stringify(badge()));
  return bad;
});

t('a remembered folder whose scan fails on one file leaves the badge on bundled, even when another file finishes afterwards', async function () {
  const f = fakeFolder('A', { 'a.md': page('a'), 'b.md': page('b') });
  let releaseB = null;
  f.ctl.slowStat = function (p) { return p === 'a.md' ? Promise.reject(new Error('NotReadableError')) : new Promise(function (r) { releaseB = r; }); };
  const w = makeApp(); w.env.remembered = f.root; await w.app.boot(); await settle();
  const bad = [];
  const badge = function () { return w.env.el('mode').textContent; };
  check(bad, w.app.mode === 'bundled', 'mode after the failed restore: ' + w.app.mode);
  check(bad, badge() === 'bundled', 'badge right after the failed restore: ' + JSON.stringify(badge()));
  releaseB(); await settle();
  check(bad, badge() === 'bundled', 'badge after the late file finished: ' + JSON.stringify(badge()));
  return bad;
});

t('the Back to bundled entry stays hidden when a progress refresh gives way to the editor', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'b.md': page('b') });
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root); await settle();
  const releaseB = holdStat(f, 'b.md');
  const refreshing = w.app.forceRefresh(true); await settle();
  await w.app.openEditor();
  const bad = [];
  check(bad, !!w.app.editing, 'setup: the editor did not open');
  releaseB(); await refreshing; await settle();
  check(bad, w.hidden('leave'), 'Back to bundled is offered again while the editor is open');
  return bad;
});

t('a page read that lands after you moved on leaves the folder\'s text files searchable', async function () {
  const f = fakeFolder('A', { 'A.md': page('a'), 'B.md': page('b'), 'n.txt': page('needle') });
  const w = makeApp({ hash: '#B', showAllText: true }); await w.app.start(f.root); await settle();
  const bad = [];
  check(bad, w.app.folderTexts.items.length === 1, 'setup: the text file should be searchable: ' + w.app.folderTexts.items.length);
  f.ctl.hold.add('A.md');
  const toA = w.go('#A'); await settle();
  w.go('#B'); await settle();
  f.releaseAll(); await toA; await settle();
  check(bad, w.app.folderTexts.items.length === 1, 'searchable text files after the late read: ' + w.app.folderTexts.items.length);
  return bad;
});

t('opening a page while a progress scan is walking leaves the scan count in the badge', async function () {
  const f = fakeFolder('A', scanTree());
  const w = makeApp({ hash: '#a' }); await w.app.start(f.root); await settle();
  const releaseC = holdStat(f, 'Sub/c.md');
  const refreshing = w.app.forceRefresh(true); await settle();
  await w.go('#b'); await settle();
  const bad = [];
  const badge = w.env.el('mode').textContent;
  check(bad, /^scanning/.test(badge), 'badge after opening a page mid-scan: ' + JSON.stringify(badge));
  releaseC(); await refreshing;
  return bad;
});

t('a freshly picked folder shows every folder it has listed while a file is still being statted', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), Sub: { 'c.md': page('c'), Deep: { 'd.md': page('d') } } });
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const releaseC = holdStat(f, 'Sub/c.md');
  const opening = w.app.chooseFolder(); await settle();
  const bad = [];
  check(bad, w.app.mode === 'live' && /home/.test(w.screen()), 'mid-walk: mode ' + w.app.mode + ', screen ' + w.screen());
  check(bad, Object.keys(w.app.pages).sort().join() === 'Home,Sub/Deep/d,Sub/c', 'pages listed mid-walk: ' + Object.keys(w.app.pages).sort().join());
  check(bad, w.app.dirs.join() === 'Sub,Sub/Deep', 'folders listed mid-walk: ' + w.app.dirs.join());
  check(bad, !w.app.stamp, 'a walk still statting already left a stamp: ' + JSON.stringify(w.app.stamp));
  check(bad, Object.keys(w.app.listed).sort().join('|') === '|Sub/|Sub/Deep/', 'listed prefixes mid-walk, the sidebar\'s pending marker keys off these: ' + Object.keys(w.app.listed).sort().join('|'));
  releaseC(); await opening; await settle();
  check(bad, Object.keys(w.app.pages).sort().join() === 'Home,Sub/Deep/d,Sub/c', 'pages after the walk: ' + Object.keys(w.app.pages).sort().join());
  check(bad, Object.keys(w.app.listed).sort().join('|') === '|Sub/|Sub/Deep/', 'a finished walk leaves nothing pending: ' + Object.keys(w.app.listed).sort().join('|'));
  check(bad, !!w.app.stamp, 'the finished walk left no stamp for the poll to compare');
  return bad;
});

t('a deep-linked page shows as soon as its folder is listed, while a file next to it is still being statted', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), Other: { 'o.md': page('o') }, Sub: { Deep: { 'd.md': page('deep text'), 'e.md': page('e') } } });
  const w = makeApp({ hash: '#Sub/Deep/d' }); w.env.pick = async function () { return f.root; }; w.go('#Sub/Deep/d');
  const releaseO = holdStat(f, 'Sub/Deep/e.md');
  const opening = w.app.chooseFolder(); await settle();
  const bad = [];
  check(bad, /deep text/.test(w.screen()), 'screen while Sub/Deep/e.md is still being statted: ' + w.screen());
  releaseO(); await opening;
  return bad;
});

t('the folder of the page you open is read before the folders still waiting their turn', async function () {
  const tree = { 'Home.md': page('home') }; const names = [];
  for (let i = 10; i < 30; i++) { names.push('D' + i); tree['D' + i] = { 'x.md': page('x' + i) }; }
  const f = fakeFolder('A', tree); const statted = [], held = [];
  f.ctl.slowStat = function (p) { if (p === 'Home.md') return null; statted.push(p.split('/')[0]); if (statted.length <= 4) return new Promise(function (r) { held.push(r); }); return null; };
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; };
  const opening = w.app.chooseFolder(); await settle();
  const bad = [];
  check(bad, statted.length === 4, 'folders being read at once: ' + statted.length);
  const waiting = names.filter(function (n) { return statted.indexOf(n) === -1; }), wanted = waiting[waiting.length - 1];
  w.go('#' + wanted + '/x'); await settle();
  held.splice(0).forEach(function (r) { r(); }); await opening; await settle();
  check(bad, statted[4] === wanted, 'read first after the click on ' + wanted + ': ' + statted[4]);
  check(bad, Object.keys(w.app.pages).length === 21, 'pages after the walk: ' + Object.keys(w.app.pages).length);
  return bad;
});

t('a folder that lands while you edit does not close the editor', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), Sub: { 'c.md': page('c') } });
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const releaseC = holdStat(f, 'Sub/c.md');
  const opening = w.app.chooseFolder(); await settle();
  await w.app.openEditor();
  const bad = [];
  check(bad, !!w.app.editing, 'setup: the editor did not open on the top folder');
  releaseC(); await opening; await settle();
  check(bad, !!w.app.editing, 'the editor was closed by the rest of the walk');
  return bad;
});

t('a refresh asked for while the first walk is still reading does not restart it', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), Sub: { 'c.md': page('c') } });
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; };
  w.go('#Home'); const releaseC = holdStat(f, 'Sub/c.md'); let listings = 0;
  const opening = w.app.chooseFolder(); await settle();
  const orig = f.root.values.bind(f.root); f.root.values = function () { listings++; return orig(); };
  const bad = [];
  check(bad, w.app.forceRefresh() === false, 'the refresh was not refused');
  releaseC(); await opening; await settle();
  check(bad, listings === 0, 'the folder was listed again ' + listings + ' time(s) by the refresh');
  check(bad, Object.keys(w.app.pages).sort().join() === 'Home,Sub/c', 'pages after the walk: ' + Object.keys(w.app.pages).sort().join());
  return bad;
});

t('a first walk that dies after showing its top folder goes back to the bundled snapshot and keeps the folder remembered', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), Sub: { 'c.md': page('c') } });
  const w = makeApp({ hash: '#Home' }); w.env.bundled = [{ slug: 'Home', mtime: 1, src: 'bundled home' }];
  w.env.remembered = f.root; f.ctl.failStat.add('Sub/c.md');
  await w.app.boot(); await settle();
  const bad = [];
  check(bad, w.app.mode === 'bundled' && /bundled home/.test(w.screen()), 'after the dead walk: mode ' + w.app.mode + ', screen ' + w.screen());
  check(bad, w.app.dirs.length === 0, 'folders of the half-read tree still listed: ' + w.app.dirs.join());
  check(bad, !w.env.forgot, 'the remembered folder was forgotten over one failed read');
  return bad;
});

t('a remembered folder that reads cleanly opens live', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home') });
  const w = makeApp({ hash: '#Home' }); w.env.remembered = f.root; await w.app.boot(); await settle();
  const bad = [];
  check(bad, w.app.mode === 'live', 'mode: ' + w.app.mode);
  check(bad, w.env.el('mode').textContent === 'live · A', 'badge: ' + JSON.stringify(w.env.el('mode').textContent));
  check(bad, w.screen().includes('| home'), 'screen: ' + w.screen());
  return bad;
});

t('a text file is sampled once: rescans and polls of an unchanged folder do not sample it again', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'notes.memo': page('hello') });
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  await w.app.forceRefresh(); await w.app.pollLive(); await w.app.forceRefresh(); await settle();
  const bad = [];
  check(bad, f.ctl.samples['notes.memo'] === 1, 'samples of notes.memo: ' + f.ctl.samples['notes.memo']);
  check(bad, w.app.files.indexOf('/notes.memo') !== -1, 'not listed: ' + JSON.stringify(w.app.files));
  return bad;
});

t('a text file whose first sample failed is sampled again by the next scan and listed', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'notes.memo': page('hello') });
  f.ctl.failSampleOnce.add('notes.memo');
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  const bad = [];
  check(bad, w.app.files.indexOf('/notes.memo') === -1, 'listed although its sample failed: ' + JSON.stringify(w.app.files));
  await w.app.forceRefresh(); await settle();
  check(bad, f.ctl.samples['notes.memo'] === 2, 'samples of notes.memo: ' + f.ctl.samples['notes.memo']);
  check(bad, w.app.files.indexOf('/notes.memo') !== -1, 'still not listed after the second sample: ' + JSON.stringify(w.app.files));
  return bad;
});

t('a text file whose sample failed, followed by a scan that failed on another file, is listed by the next clean scan', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'notes.memo': page('hello') });
  f.ctl.failSampleOnce.add('notes.memo');
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  let failed = false;
  f.ctl.slowStat = function (p) { if (p === 'Home.md' && !failed) { failed = true; return new Promise(function (res, rej) { setImmediate(function () { setImmediate(function () { rej(new Error('NotReadableError')); }); }); }); } return Promise.resolve(); };
  const bad = [];
  check(bad, (await w.app.forceRefresh()) === false, 'the second scan did not fail'); await settle();
  check(bad, f.ctl.samples['notes.memo'] === 1, 'a scan that died while statting still sampled: samples of notes.memo ' + f.ctl.samples['notes.memo']);
  f.ctl.slowStat = null;
  await w.app.forceRefresh(); await settle();
  check(bad, f.ctl.samples['notes.memo'] === 2, 'samples of notes.memo after the clean scan: ' + f.ctl.samples['notes.memo']);
  check(bad, w.app.files.indexOf('/notes.memo') !== -1, 'not listed after a clean scan: ' + JSON.stringify(w.app.files));
  return bad;
});

t('a file whose retried sample turns out binary costs no redraw of the open page', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'blob.opaque': page(Buffer.from([0, 1, 2, 3])) });
  f.ctl.failSampleOnce.add('blob.opaque');
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  const before = w.env.pageRenders;
  await w.app.forceRefresh(); await settle();
  const bad = [];
  check(bad, f.ctl.samples['blob.opaque'] === 2, 'the retry did not happen, so the test proves nothing: samples of blob.opaque ' + f.ctl.samples['blob.opaque']);
  check(bad, w.env.pageRenders === before, 'page renders went ' + before + ' -> ' + w.env.pageRenders);
  return bad;
});

t('a file listed late while another stops being text at the same time and count: the list follows', async function () {
  const tree = { 'Home.md': page('home'), 'a.memo': page('late text'), 'BEFORE': page('was text') }; const f = fakeFolder('A', tree);
  f.ctl.failSampleOnce.add('a.memo');
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  const bad = [];
  check(bad, JSON.stringify(w.app.files) === '["/BEFORE"]', 'setup: ' + JSON.stringify(w.app.files));
  tree['BEFORE'].bytes = Buffer.from([0, 1, 2, 3]);
  await w.app.forceRefresh(); await settle();
  check(bad, JSON.stringify(w.app.files) === '["/a.memo"]', 'the list did not follow: ' + JSON.stringify(w.app.files));
  return bad;
});

t('once a late-sampled file is listed, later refreshes and polls redraw nothing', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'notes.memo': page('hello'), 'other.memo': page('there') });
  f.ctl.failSampleOnce.add('notes.memo');
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  const r0 = w.env.pageRenders;
  await w.app.forceRefresh(); await settle();
  const r1 = w.env.pageRenders;
  await w.app.forceRefresh(); await w.app.pollLive(); await w.app.forceRefresh(); await settle();
  const bad = [];
  check(bad, w.app.files.indexOf('/notes.memo') !== -1, 'not listed: ' + JSON.stringify(w.app.files));
  check(bad, r1 === r0 + 1, 'listing the late file should cost one redraw: ' + r0 + ' -> ' + r1);
  check(bad, w.env.pageRenders === r1, 'the same list was redrawn: ' + r1 + ' -> ' + w.env.pageRenders);
  return bad;
});

t('text files that answer in another order on the next scan are the same list: no redraw', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'a.txt': page('one'), 'b.txt': page('two') });
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  const before = w.env.pageRenders, statsBefore = [f.ctl.stats['a.txt'], f.ctl.stats['b.txt']];
  f.ctl.slowStat = function (p) { return p === 'a.txt' ? new Promise(function (res) { setImmediate(function () { setImmediate(res); }); }) : Promise.resolve(); };
  await w.app.forceRefresh(); await settle();
  const bad = w.env.pageRenders === before ? [] : ['page renders went ' + before + ' -> ' + w.env.pageRenders];
  check(bad, JSON.stringify(w.app.files) === '["/a.txt","/b.txt"]', 'listed text files: ' + JSON.stringify(w.app.files));
  check(bad, f.ctl.stats['a.txt'] === statsBefore[0] + 1 && f.ctl.stats['b.txt'] === statsBefore[1] + 1, 'stats of a.txt, b.txt went ' + statsBefore + ' -> ' + [f.ctl.stats['a.txt'], f.ctl.stats['b.txt']]);
  return bad;
});

t('an extensionless text file rewritten as binary at another size stops being listed', async function () {
  const tree = { 'Home.md': page('home'), 'NOTES': page('hello') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  const bad = [];
  check(bad, w.app.files.indexOf('/NOTES') !== -1, 'not listed at first: ' + JSON.stringify(w.app.files));
  tree['NOTES'] = page(Buffer.from([0, 1, 2, 3, 4, 5, 6, 7]));
  await w.app.pollLive(); await settle();
  check(bad, w.app.files.indexOf('/NOTES') === -1, 'binary now, still listed: ' + JSON.stringify(w.app.files));
  return bad;
});

t('an edit to a text file moves the poll stamp, and only with all text files on', async function () {
  const bad = [];
  for (const on of [true, false]) {
    const tree = { 'Home.md': page('home'), 'notes.txt': page('hello') }; const f = fakeFolder('A', tree);
    const w = makeApp({ hash: '#Home', showAllText: on }); await w.app.start(f.root); await settle();
    const before = await w.app.folderStamp(f.root);
    tree['notes.txt'] = page('hello again');
    const moved = (await w.app.folderStamp(f.root)) !== before;
    check(bad, moved === on, 'all text files ' + (on ? 'on' : 'off') + ': stamp moved = ' + moved);
  }
  return bad;
});

t('leaving live mode while a refresh is still reading stops the refresh button spinning', async function () {
  const tree = scanTree(), f = fakeFolder('A', tree);
  const w = makeApp(); const spinning = new Set();
  w.env.el('refresh').classList = { add(c) { spinning.add(c); }, remove(c) { spinning.delete(c); }, toggle() {} };
  await w.app.start(f.root);
  tree.Sub['c.md'] = page('c changed'); const releaseC = holdStat(f, 'Sub/c.md');
  const refreshing = w.app.forceRefresh(true); await settle();
  const bad = [];
  check(bad, spinning.has('scanning'), 'the button does not spin mid-refresh');
  w.app.leaveLive();
  releaseC(); await refreshing; await settle();
  check(bad, w.app.mode === 'bundled', 'mode after leaving: ' + w.app.mode);
  check(bad, !spinning.has('scanning'), 'the button still spins after leaving');
  return bad;
});

t('picking another folder mid-scan: the first scan stops writing to the badge', async function () {
  const a = fakeFolder('A', scanTree()); const b = fakeFolder('B', { 'Home.md': page('b') });
  const w = makeApp();
  const badge = function () { return w.env.el('mode').textContent; };
  const releaseA = holdStat(a, 'a.md'), releaseC = holdStat(a, 'Sub/c.md');
  w.env.pick = async function () { return a.root; };
  const first = w.app.chooseFolder(); await settle();
  w.env.pick = async function () { return b.root; };
  await w.app.chooseFolder();
  const bad = [];
  check(bad, badge() === 'live · B', 'badge after B opened: ' + JSON.stringify(badge()));
  releaseA(); await settle();
  check(bad, badge() === 'live · B', 'badge while A is still walking: ' + JSON.stringify(badge()));
  releaseC(); await first;
  check(bad, badge() === 'live · B', 'badge after A gave up: ' + JSON.stringify(badge()));
  return bad;
});

t('live mode creates a page with the starter text, and a folder: no overwrite, no path games', async function () {
  const tree = { 'Home.md': page('v1'), 'Guides': { 'Basics.md': page('b1') } }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  const bad = [];
  const starter = function (n) { return '---\ntitle: ' + n + '\ntags:\n---\n\n# ' + n + '\n'; };
  let r = await w.app.createEntry(f.root, true, '', 'New Page');
  check(bad, r.ok === true && r.slug === 'New Page' && textOf(tree['New Page.md']) === starter('New Page'), 'root page: ' + JSON.stringify(textOf(tree['New Page.md'])));
  check(bad, /already exists/.test((await w.app.createEntry(f.root, true, '', 'Home')).error || ''), 'an existing page could be overwritten');
  check(bad, /already exists/.test((await w.app.createEntry(f.root, false, '', 'Guides')).error || ''), 'an existing folder name was not refused');
  r = await w.app.createEntry(f.root, false, '', 'Sub');
  check(bad, r.ok === true && r.slug === 'Sub', 'folder: ' + JSON.stringify(r));
  r = await w.app.createEntry(f.root, true, 'Sub', 'Deep'); // into the folder that was just made
  check(bad, r.ok === true && r.slug === 'Sub/Deep' && textOf(tree.Sub['Deep.md']) === starter('Deep'), 'page inside the new folder: ' + JSON.stringify(textOf(tree.Sub['Deep.md'])));
  for (const n of ['', '.', '..', 'a/b', 'a\\b', 'a:b', 'a*b', 'x.', '"q"'])
    check(bad, /Invalid name/.test((await w.app.createEntry(f.root, true, '', n)).error || ''), 'name ' + JSON.stringify(n) + ' should be refused');
  await w.app.forceRefresh();
  check(bad, w.app.pages['New Page'] && w.app.pages['Sub/Deep'], 'the new pages never reached the index: ' + Object.keys(w.app.pages).join(',')); // indexed from the last build, so the starter text only shows up once the page is read — same as before
  check(bad, w.app.dirs.indexOf('Sub') !== -1, 'the new empty folder never reached the scan: ' + w.app.dirs.join(','));
  return bad;
});

t('live mode deletes pages and whole folders: gone from disk, index and scan', async function () {
  const tree = { 'Home.md': page('v1'), 'notes.txt': page('raw'), 'Guides': { 'Basics.md': page('b1'), 'Deep': { 'In.md': page('d1') } }, 'Empty': {} }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  const bad = [];
  check(bad, w.app.dirs.indexOf('Guides') !== -1 && w.app.dirs.indexOf('Guides/Deep') !== -1 && w.app.dirs.indexOf('Empty') !== -1, 'the scan missed a folder, empty ones included: ' + w.app.dirs.join(','));
  check(bad, /Could not delete/.test((await w.app.deleteEntry(f.root, 'page', 'Nope')).error || ''), 'deleting a missing page was reported as success');
  check(bad, /Invalid name/.test((await w.app.deleteEntry(f.root, 'page', 'a:b')).error || ''), 'an invalid name was accepted for deletion');
  let r = await w.app.deleteEntry(f.root, 'file', 'notes.txt');
  check(bad, r.ok === true && !tree['notes.txt'] && textOf(tree['Home.md']) === 'v1', 'text file: ' + JSON.stringify(r));
  r = await w.app.deleteEntry(f.root, 'page', 'Home');
  check(bad, r.ok === true && !tree['Home.md'], 'page: ' + JSON.stringify(r));
  r = await w.app.deleteEntry(f.root, 'folder', 'Guides'); // with Basics.md and Deep/In.md inside
  check(bad, r.ok === true && !tree.Guides, 'folder with contents: ' + JSON.stringify(r));
  r = await w.app.deleteEntry(f.root, 'folder', 'Empty');
  check(bad, r.ok === true && !tree.Empty, 'empty folder: ' + JSON.stringify(r));
  await w.app.forceRefresh();
  check(bad, Object.keys(w.app.pages).length === 0 && w.app.dirs.length === 0, 'deleted entries still around: pages=' + Object.keys(w.app.pages).join(',') + ' dirs=' + w.app.dirs.join(','));
  return bad;
});

t('live mode moves pages and whole folders between folders: copy then delete, nothing lost', async function () {
  const tree = { 'Home.md': page('v1'), 'Guides': { 'Basics.md': page('b1'), 'notes.txt': page('raw'), 'data.csv': page('1,2'), 'Deep': {} }, 'Other': { 'Keep.md': page('k') } };
  const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  const bad = [];
  let r = await w.app.moveEntry(f.root, 'page', 'Home', 'Other');
  check(bad, r.ok === true && !tree['Home.md'] && textOf(tree.Other['Home.md']) === 'v1', 'page into a folder: ' + JSON.stringify(r));
  r = await w.app.moveEntry(f.root, 'page', 'Other/Home', '');
  check(bad, r.ok === true && !tree.Other['Home.md'] && textOf(tree['Home.md']) === 'v1', 'page back to the top level: ' + JSON.stringify(r));
  r = await w.app.moveEntry(f.root, 'file', 'Guides/data.csv', 'Other');
  check(bad, r.ok === true && !tree.Guides['data.csv'] && textOf(tree.Other['data.csv']) === '1,2', 'text file into a folder: ' + JSON.stringify(r));
  r = await w.app.moveEntry(f.root, 'page', 'Guides/Basics', 'Guides');
  check(bad, /already exists/.test(r.error || ''), 'name clash at the destination was accepted: ' + JSON.stringify(r));
  r = await w.app.moveEntry(f.root, 'folder', 'Guides', 'Guides/Deep');
  check(bad, /itself/.test(r.error || '') && tree.Guides, 'folder into its own subtree: ' + JSON.stringify(r));
  r = await w.app.moveEntry(f.root, 'page', 'Nope', '');
  check(bad, /Could not move/.test(r.error || ''), 'moving a missing page was reported as success');
  r = await w.app.moveEntry(f.root, 'folder', 'Guides', 'Other'); // Basics.md + notes.txt + empty Deep inside
  check(bad, r.ok === true && !tree.Guides &&
    textOf(tree.Other.Guides['Basics.md']) === 'b1' && textOf(tree.Other.Guides['notes.txt']) === 'raw' &&
    Object.keys(tree.Other.Guides.Deep).length === 0, 'folder with contents: ' + JSON.stringify(r));
  await w.app.forceRefresh();
  check(bad, w.app.pages['Other/Guides/Basics'] && w.app.pages['Other/Keep'] && w.app.pages.Home && !w.app.pages['Guides/Basics'] &&
    w.app.dirs.indexOf('Guides') === -1 && w.app.dirs.indexOf('Other/Guides') !== -1, 'index or scan never caught the move: ' + Object.keys(w.app.pages).join(',') + ' | ' + w.app.dirs.join(','));
  return bad;
});

t('renames ride the same move: new name in place, contents intact, clashes and bad names refused', async function () {
  const tree = { 'Home.md': page('v1'), 'Other.md': page('o'), 'notes.txt': page('raw'), 'Guides': { 'Basics.md': page('b1'), 'img.png': page('idata') } };
  const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  const bad = [];
  let r = await w.app.moveEntry(f.root, 'page', 'Home', '', 'Renamed');
  check(bad, r.ok === true && !tree['Home.md'] && textOf(tree['Renamed.md']) === 'v1', 'page rename: ' + JSON.stringify(r));
  r = await w.app.moveEntry(f.root, 'file', 'notes.txt', '', 'todo.txt');
  check(bad, r.ok === true && !tree['notes.txt'] && textOf(tree['todo.txt']) === 'raw', 'text file rename: ' + JSON.stringify(r));
  r = await w.app.moveEntry(f.root, 'file', 'todo.txt', '', 'Other.md');
  check(bad, /already exists/.test(r.error || '') && textOf(tree['todo.txt']) === 'raw' && textOf(tree['Other.md']) === 'o', 'text file rename onto a taken name: ' + JSON.stringify(r));
  r = await w.app.moveEntry(f.root, 'folder', 'Guides', '', 'Docs');
  check(bad, r.ok === true && !tree.Guides && textOf(tree.Docs['Basics.md']) === 'b1' && textOf(tree.Docs['img.png']) === 'idata', 'folder rename keeps every file: ' + JSON.stringify(r));
  r = await w.app.moveEntry(f.root, 'page', 'Renamed', '', 'Other');
  check(bad, /already exists/.test(r.error || '') && tree['Renamed.md'], 'rename onto a taken name: ' + JSON.stringify(r));
  r = await w.app.moveEntry(f.root, 'page', 'Renamed', '', 'a/b');
  check(bad, /Invalid name/.test(r.error || ''), 'rename name with a slash accepted: ' + JSON.stringify(r));
  await w.app.forceRefresh();
  check(bad, w.app.pages.Renamed && w.app.pages['Docs/Basics'] && !w.app.pages.Home && !w.app.pages['Guides/Basics'], 'index after renames: ' + Object.keys(w.app.pages).join(','));
  return bad;
});

t('a scan picks up exactly the md and image files nested, and skips everything else', async function () {
  const tree = { 'Home.md': page('h'), 'skip.txt': page('no'), 'Guides': { 'Basics.md': page('b'), 'pic.png': page('pdata'), 'Deeper': { 'x.png': page('xd'), 'note.txt': page('no2') } } };
  const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  const bad = [];
  check(bad, w.app.pages['Home'] && w.app.pages['Guides/Basics'], 'md pages indexed: ' + Object.keys(w.app.pages).join(','));
  check(bad, !w.app.pages['skip'] && !w.app.pages['Guides/note'] && !w.app.pages['Guides/pic'] && !w.app.pages['Guides/Deeper/x'], 'txt skipped, pngs not pages: ' + Object.keys(w.app.pages).join(','));
  check(bad, Object.keys(w.app.pages).sort().join(',') === 'Guides/Basics,Home', 'pages: ' + Object.keys(w.app.pages).sort().join(','));
  check(bad, Object.keys(w.app.images).sort().join(',') === 'Guides/Deeper/x.png,Guides/pic.png', 'images: ' + Object.keys(w.app.images).sort().join(','));
  return bad;
});

t('a malformed hand-typed hash like #a% does not kill the router: the not-found view shows', async function () {
  const f = fakeFolder('A', { 'Home.md': page('h') });
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  const bad = [];
  w.go('#a%'); // decodeURIComponent would throw on this and leave the view stuck on Home
  check(bad, /^NOTFOUND a%/.test(w.screen()), 'not-found view after #a%: ' + w.screen().slice(0, 120));
  await w.go('#Home'); // awaited: the lazy read paints Home, and the bad hash never left a read in flight
  check(bad, w.screen() === 'PAGE Home | title=Home | tags= | h', 'navigation still works afterwards: ' + w.screen().slice(0, 120));
  return bad;
});

t('an empty folder appearing or vanishing outside changes the folder stamp, so the poll notices it', async function () {
  const tree = { 'Home.md': page('v1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  const bad = [];
  const before = await w.app.folderStamp(f.root);
  tree.Fresh = {};
  const grew = await w.app.folderStamp(f.root);
  check(bad, grew !== before, 'the stamp ignores an appearing empty folder');
  delete tree.Fresh;
  check(bad, (await w.app.folderStamp(f.root)) === before, 'the stamp ignores a vanishing empty folder');
  return bad;
});

const wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

t('the scan reads several files at once, never more than its share budget, and keeps their contents straight', async function () {
  const tree = {}, want = {}; // files at the root and nested, so the budget is proved over the whole walk, not just one folder
  for (let i = 0; i < 20; i++) { tree['P' + i + '.md'] = page('body ' + i); want['P' + i] = 'body ' + i; }
  for (let d = 0; d < 4; d++) { tree['D' + d] = {}; for (let i = 0; i < 5; i++) { tree['D' + d]['Q' + i + '.md'] = page('in ' + d + ' body ' + i); want['D' + d + '/Q' + i] = 'in ' + d + ' body ' + i; } }
  const f = fakeFolder('A', tree);
  let live = 0, peak = 0;
  f.ctl.slowStat = async function () { live++; peak = Math.max(peak, live); await wait(3); live--; }; // every stat costs 3 ms, like a share round-trip
  const w = makeApp({ hash: '#P0' }); w.env.bundled = Object.keys(want).map(function (s) { return { slug: s, mtime: 1, src: want[s] }; }); // bodies ride the last build now: the walk only names the files and stats them
  await w.app.start(f.root);
  const bad = [];
  check(bad, peak > 1, 'no two stats were ever in flight: peak ' + peak);
  check(bad, peak <= 4, 'the walk left its budget and hammered the share with ' + peak + ' stats at once');
  let wrong = 0;
  for (const s in want) if (!w.app.pages[s] || w.app.pages[s].content !== want[s]) wrong++;
  check(bad, wrong === 0, 'pages whose body came out wrong after the concurrent walk: ' + wrong);
  check(bad, Object.keys(w.app.pages).join(',') + ',' === Object.keys(want).sort().join(',') + ',', 'the index came out in the order the share answered, not a stable one: ' + Object.keys(w.app.pages).join(','));
  return bad;
});

t('the scan never reads image bytes, one view reads them once, and the next view notices a changed file', async function () {
  const tree = { 'Home.md': page('h'), Guides: { 'pic.png': page('pdata') } }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  const bad = [];
  check(bad, !f.ctl.reads['Guides/pic.png'], 'the scan read the image bytes: ' + f.ctl.reads['Guides/pic.png']);
  const e = w.app.images['Guides/pic.png'];
  check(bad, e && e.ms === undefined && !e.src, 'the scan left more than a name for the image: ' + JSON.stringify(e));
  const uri = await w.app.imageBytes('Guides/pic.png', e);
  const again = await w.app.imageBytes('Guides/pic.png', e);
  check(bad, uri === 'data:pdata' && again === uri, 'bytes handed to the page: ' + uri);
  check(bad, f.ctl.reads['Guides/pic.png'] === 1, 'image reads for two views: ' + f.ctl.reads['Guides/pic.png']);
  tree.Guides['pic.png'] = page('pdata2'); // someone swaps the picture on the share
  const third = await w.app.imageBytes('Guides/pic.png', e);
  check(bad, third === 'data:pdata2', 'a changed image after a third view: ' + third);
  check(bad, f.ctl.reads['Guides/pic.png'] === 2, 'the swapped image was not re-read: ' + f.ctl.reads['Guides/pic.png']);
  await w.app.forceRefresh(); // a rescan must not lose the bytes already read
  const fourth = await w.app.imageBytes('Guides/pic.png', e);
  check(bad, fourth === 'data:pdata2' && f.ctl.reads['Guides/pic.png'] === 2, 'the rescan lost the image bytes already read: ' + f.ctl.reads['Guides/pic.png']);
  return bad;
});

t('no walk ever stats an image, but image names do move the stamp and image bytes never do', async function () {
  const tree = { 'Home.md': page('h'), Guides: { 'pic.png': page('pdata'), 'sub.png': page('sdata') } }; const f = fakeFolder('A', tree);
  const statted = [];
  f.ctl.slowStat = async function (p) { statted.push(p); };
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  const bad = [];
  const before = await w.app.folderStamp(f.root);
  check(bad, !statted.some(function (p) { return /\.png$/.test(p); }), 'a walk statted an image: ' + statted.join(','));
  check(bad, Object.keys(w.app.images).sort().join(',') === 'Guides/pic.png,Guides/sub.png', 'the scan did not name the images it listed: ' + Object.keys(w.app.images).join(',')); // the editor completes from this list, names only
  tree.Guides['pic.png'] = page('swapped');
  check(bad, (await w.app.folderStamp(f.root)) === before, 'an in-place image swap moved the stamp: bytes must stay invisible to the poll');
  delete tree.Guides['sub.png']; tree.Guides['new.png'] = page('new');
  check(bad, (await w.app.folderStamp(f.root)) !== before, 'an image deleted or added did not move the stamp: the poll would never learn it and the editor could not complete it');
  return bad;
});

t('a live page asks the folder for an image only as it shows it, blank while waiting, and never twice', async function () {
  const tree = { Guides: { 'pic.png': page('pdata'), 'deep space.png': page('spaced') } };
  const f = fakeFolder('KB', tree);
  const IMAGES = { 'Guides/pic.png': {}, 'Guides/deep space.png': {} }; // what the scan leaves behind now: the name, nothing else
  let reads = 0;
  const api = (0, eval)('(function (IMAGES, mode, liveHandle, fileToDataURI) { let loadLog = [], looseSteps = [], loadLogOpen = false, rereadLoad = null, loading = null, openAsk = null;' + ['fixMdLinks', 'absPath', 'normalizeParts', 'decodeLinkRef', 'imageBytes', 'fileAt', 'looseStepsMax', 'logStep', 'keepStep', 'dropFromLoadLog', 'endStep', 'stepText', 'logged', 'bytesNote'].map(grab).join('\n') + '; return { fixMdLinks: fixMdLinks }; })')(
    IMAGES, 'live', f.root, async function (file, name) { reads++; return 'data:' + file.bytes.toString('utf8'); }); // the real fileToDataURI needs a FileReader; the stub stands in with the same signature
  const mk = function (s) { const im = { src: s, getAttribute: function (k) { return k === 'src' ? im.src : null; }, removeAttribute: function (k) { if (k === 'src') im.src = ''; } }; return im; };
  const a = mk('pic.png'), b = mk('deep%20space.png'), gone = mk('elsewhere.png'); // a page in Guides/ showing a plain name, a spaced name, and an image the folder does not even have
  const view = { querySelectorAll: function (sel) { return sel === 'a[href]' ? [] : [a, b, gone]; } };
  const bad = [];
  api.fixMdLinks(view, 'Guides');
  check(bad, a.src === '' && b.src === '' && gone.src === '', 'a live image kept a half-resolved src while the share is still reading: ' + JSON.stringify([a.src, b.src, gone.src]));
  await settle();
  check(bad, a.src === 'data:pdata', 'no bytes after the read: ' + JSON.stringify(a.src));
  check(bad, b.src === 'data:spaced', 'the spaced name did not resolve: ' + JSON.stringify(b.src));
  check(bad, gone.src === '', 'the missing image ended up with: ' + JSON.stringify(gone.src)); // the read rejects quietly and the alt text just stays: retried at the next render, like a missing page link
  check(bad, reads === 2, 'reads for the first view: ' + reads);
  const c = mk('pic.png');
  api.fixMdLinks({ querySelectorAll: function (sel) { return sel === 'a[href]' ? [] : [c]; } }, 'Guides');
  check(bad, c.src === 'data:pdata' && reads === 2, 'a second view went back to the folder: ' + JSON.stringify([c.src, reads]));
  const bundled = (0, eval)('(function (IMAGES, mode) {' + ['fixMdLinks', 'absPath', 'normalizeParts', 'decodeLinkRef'].map(grab).join('\n') + '; return { fixMdLinks: fixMdLinks }; })')({}, 'bundled');
  const d = mk('pic.png');
  bundled.fixMdLinks({ querySelectorAll: function (sel) { return sel === 'a[href]' ? [] : [d]; } }, 'Guides');
  check(bad, d.src === 'articles/Guides/pic.png', 'bundled mode points an image at: ' + d.src);
  return bad;
});

t('a link into attachments/ is a file link whatever its extension, while page, whitelisted and external links keep their own branch', function () {
  const PAGES = { 'Guides/Basics': { folder: 'Guides', title: 'Basics', tags: [] } };
  const api = (0, eval)('(function (PAGES, mode, IMAGES) { let loadLog = [], looseSteps = [], loadLogOpen = false;' + ['fixMdLinks', 'absPath', 'normalizeParts', 'decodeLinkRef', 'resolveMdPath', 'extRe'].map(grab).join('\n') + '; const fileExtRe = extRe(null, "zip|tar|gz|tgz|bz2|xz|7z|rar|msg|eml|xls|xlsx|doc|docx|csv|pdf"); return { fixMdLinks: fixMdLinks }; })')(PAGES, 'live', {});
  const mkA = function (href) { const a = { href: href, attrs: {}, classes: [], getAttribute: function (k) { return k === 'href' ? a.href : (k in a.attrs ? a.attrs[k] : null); }, setAttribute: function (k, v) { if (k === 'href') a.href = v; else a.attrs[k] = v; }, classList: { add: function (c) { if (a.classes.indexOf(c) === -1) a.classes.push(c); } } }; return a; };
  const epub = mkA('attachments/book.epub'), txt = mkA('attachments/notes.txt'), csv = mkA('files/data.csv'), md = mkA('Basics.md'), ext = mkA('https://example.com/x.pdf');
  const bad = [];
  api.fixMdLinks({ querySelectorAll: function (sel) { return sel === 'a[href]' ? [epub, txt, csv, md, ext] : []; } }, 'Guides');
  check(bad, epub.classes.indexOf('file-link') !== -1 && epub.href === 'articles/Guides/attachments/book.epub', 'the epub deposit link: ' + JSON.stringify([epub.classes, epub.href]));
  check(bad, txt.classes.indexOf('file-link') !== -1 && txt.href === 'articles/Guides/attachments/notes.txt', 'the txt deposit link: ' + JSON.stringify([txt.classes, txt.href]));
  check(bad, csv.classes.indexOf('file-link') !== -1 && csv.href === 'articles/Guides/files/data.csv', 'a hand-linked whitelisted file: ' + JSON.stringify([csv.classes, csv.href]));
  check(bad, md.classes.length === 0 && md.href === '#Guides%2FBasics', 'the page link moved: ' + JSON.stringify([md.classes, md.href]));
  check(bad, ext.classes.indexOf('ext-link') !== -1 && ext.href === 'https://example.com/x.pdf', 'the external link: ' + JSON.stringify([ext.classes, ext.href]));
  return bad;
});

t('a rescan reads nothing at all, and the view of a changed page reads it fresh', async function () {
  const tree = { 'A.md': page('a1'), 'B.md': page('b1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#A' }); await w.app.start(f.root);
  const bad = [];
  check(bad, f.ctl.reads['A.md'] === 1 && !f.ctl.reads['B.md'], 'reads on activation: ' + JSON.stringify(f.ctl.reads)); // only the page on screen is ever read
  tree['B.md'] = page('b2');
  await w.app.forceRefresh();
  check(bad, f.ctl.reads['A.md'] === 1 && !f.ctl.reads['B.md'], 'a rescan went reading: ' + JSON.stringify(f.ctl.reads));
  check(bad, w.app.pages['A'].content === 'a1' && w.app.pages['B'].content === '', 'what the index holds after the rescan: ' + JSON.stringify([w.app.pages['A'].content, w.app.pages['B'].content])); // B has no text until someone opens it
  await w.go('#B');
  check(bad, f.ctl.reads['B.md'] === 1 && w.app.pages['B'].content === 'b2', 'opening B: reads ' + f.ctl.reads['B.md'] + ', index ' + JSON.stringify(w.app.pages['B'].content));
  f.ctl.hold.add('B.md');
  const p = w.app.pages['B']; p.src = undefined; delete p.read; // pretend the rescan busted it again, then look at it twice at once
  const r1 = w.app.pageText(p), r2 = w.app.pageText(p);
  f.releaseAll(); await r1; await r2;
  check(bad, f.ctl.reads['B.md'] === 2, 'two views during one in-flight read cost ' + (f.ctl.reads['B.md'] - 1) + ' reads, want 1');
  return bad;
});

t('a rewrite that keeps the size still busts the cache, and our own save always does', async function () {
  const tree = { 'A.md': page('one'), 'B.md': page('six') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#A' }); await w.app.start(f.root);
  const bad = [];
  await w.go('#B'); // the cache only hides text that was read: open B first
  tree['B.md'] = { bytes: Buffer.from('seven', 'utf8'), modified: tree['A.md'].modified }; // same length as before on some shares, and an old-looking timestamp
  await w.app.forceRefresh(); // the rescan busts B's entry, and the shown-page re-view reads the new text
  check(bad, w.app.pages['B'].content === 'seven' && f.ctl.reads['B.md'] === 2, 'size matched so the rewrite was skipped: ' + w.app.pages['B'].content);
  await w.go('#A');
  tree['A.md'].modified = 1; // coarse timestamps: a share that rounds them to the second
  await w.app.openEditor(); w.editor().value = 'mine'; await w.app.saveEditor(); await settle();
  check(bad, textOf(tree['A.md']) === 'mine', 'disk after the save: ' + textOf(tree['A.md']));
  tree['A.md'].modified = 1;
  await w.app.forceRefresh(); // A is on screen: the re-read after the bust shows the saved text, not the pre-save one
  check(bad, w.app.pages['A'].content === 'mine', 'the index resurrected the pre-save text: ' + w.app.pages['A'].content);
  return bad;
});

t('the scan cache cannot hide what someone else saved while you edit', async function () {
  const tree = { 'A.md': page('mine\n') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#A' }); await w.app.start(f.root);
  const bad = [];
  await w.app.openEditor();
  tree['A.md'] = page('theirs\n');
  await w.app.pollLive();
  check(bad, /^Someone else saved this page while you were editing\./.test(w.alert() || ''), 'no warning about their save: ' + JSON.stringify(w.alert()));
  w.app.mergeIncoming();
  check(bad, w.editor().value === 'theirs\n', 'the merge worked from the cache instead of the disk: ' + JSON.stringify(w.editor().value));
  return bad;
});

t('the poll stamp and the scan stamp are the same stamp, whatever order the folder lists its files in', async function () {
  const pic = page('p'), basics = page('b'), home = page('h'); // the very same file nodes in both trees: same size, same timestamp
  const w1 = makeApp({ hash: '#Home' }); await w1.app.start(fakeFolder('A', { 'Home.md': home, Guides: { 'Basics.md': basics, 'pic.png': pic } }).root);
  const f2 = fakeFolder('A', { Guides: { 'pic.png': pic, 'Basics.md': basics }, 'Home.md': home }); // same folder, same files, listed the other way round
  const w2 = makeApp({ hash: '#Home' }); await w2.app.start(f2.root);
  const bad = [];
  check(bad, w2.app.stamp === w1.app.stamp, 'the same folder scanned in another order looks like a change:\n  ' + w1.app.stamp + '\n  ' + w2.app.stamp);
  check(bad, (await w2.app.folderStamp(f2.root)) === w1.app.stamp, 'the poll stamp drifted from the scan stamp');
  return bad;
});

t('the poll waits longer after a stamp walk that took longer, and never less than 5 s', async function () {
  const tree = { 'Home.md': page('v1'), 'B.md': page('b') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  const bad = [];
  await w.app.pollLive();
  check(bad, w.app.pollEvery >= 5000 && w.app.pollEvery < 5100, 'poll gap after an instant walk: ' + w.app.pollEvery);
  f.ctl.slowStat = async function () { await wait(20); }; // a share where one stat costs 20 ms
  await w.app.pollLive();
  check(bad, w.app.pollEvery > 5020 && w.app.pollEvery < 60000, 'poll gap after a slow walk: ' + w.app.pollEvery);
  return bad;
});

t('the WYSIWYG toolbar carries the wiki-only buttons and each one inserts its snippet with the caret inside', async function () {
  const env = { EasyMDE: function (o) { env.opts = o; return {}; }, MditExtras: { badgeColors: function () { return { mauve: ['plum'] }; }, buttonColors: ['red'] } };
  const api = (0, eval)('(function (window, wrapLines) { ' + ['wikiSnippets', 'insertSnip', 'wikiButtons', 'makeEditor', 'translateToolbar', 'uiDict', 'tr'].map(grab).join('\n') + '; return { makeEditor: makeEditor }; })')(env, false); // wrapLines is the editor bar's switch; off here to see the option reach CodeMirror
  api.makeEditor({});
  const wiki = ((env.opts || {}).toolbar || []).filter(function (b) { return typeof b === 'object' && b.name !== 'wiki-break'; }); // wiki-break is the invisible row break, not a button
  const bad = [];
  check(bad, (env.opts || {}).lineWrapping === false, 'the editor did not take the long-line switch as CodeMirror lineWrapping');
  check(bad, wiki.map(function (b) { return b.name; }).join(',') === 'ins-link,ins-image,alert,fold,block,tabs,badges,button', 'wiki buttons: ' + wiki.map(function (b) { return b.name; }).join(','));
  check(bad, !(env.opts.toolbar || []).includes('link'), 'EasyMDE\'s own prompt-for-a-URL link button is back next to ins-link');
  const badge = wiki.filter(function (b) { return b.name === 'badges'; })[0];
  check(bad, badge.children.map(function (b) { return b.title; }).join(',') === 'plain,mauve', 'the badge menu ignores the user badgeColors config: ' + badge.children.map(function (b) { return b.title; }).join(','));
  check(bad, badge.children[1].className === 'badge--mauve', 'the badge entry does not carry the renderer class that colours it: ' + badge.children[1].className);
  const btn = wiki.filter(function (b) { return b.name === 'button'; })[0];
  check(bad, btn.children.length === 2, 'the button menu has no colour entries');
  check(bad, btn.children[1].className === 'btn--red', 'the button entry does not carry the renderer class that colours it: ' + btn.children[1].className);
  check(bad, wiki.filter(function (b) { return b.name === 'fold'; })[0].children.length === 2, 'fold menu lost an entry: only closed+open belong there now');
  for (const g of wiki) {
    const items = g.children || [g];
    check(bad, items.length > 1 || !g.children, g.name + ': a one-item dropdown renders as a plain button, got both');
    for (const it of items) {
      let written = null, caret = null;
      const cm = { getSelection: function () { return 'MINE'; }, getCursor: function () { return 4; }, indexFromPos: function (p) { return p; }, posFromIndex: function (i) { return i; }, setCursor: function (i) { caret = i; }, replaceSelection: function (s) { written = s; }, focus: function () {} };
      it.action({ codemirror: cm });
      check(bad, written && written.indexOf('MINE') > 0, g.name + '/' + it.name + ' did not wrap the selection: ' + JSON.stringify(written));
      check(bad, caret === 4 + (written || '').indexOf('MINE') + 4, g.name + '/' + it.name + ' left the caret at ' + caret);
    }
  }
  return bad;
});

t('a user badge colour from config.js gets pill CSS injected so it really shows', function () {
  const bad = [];
  const added = [];
  const env = {
    MditExtras: { badgeCustomColors: function () { return { mauve: '#a371f7' }; } },
    document: { createElement: function () { return { textContent: '' }; }, head: { appendChild: function (s) { added.push(s.textContent); } } }
  };
  (0, eval)('(function (window, document) { ' + grab('injectBadgeColors') + '; injectBadgeColors(); })')(env, env.document);
  check(bad, added.length === 1 && added[0].indexOf('.badge--mauve { color: #a371f7;') === 0, 'no pill CSS injected for the user colour: ' + JSON.stringify(added));
  check(bad, (added[0] || '').indexOf('color-mix(in srgb, #a371f7 12%') > 0, 'the injected background does not follow the built-in badge formula: ' + added[0]);
  const quiet = [];
  const qdoc = { createElement: function () { quiet.push('style'); return { textContent: '' }; }, head: { appendChild: function () {} } };
  (0, eval)('(function (window, document) { ' + grab('injectBadgeColors') + '; injectBadgeColors(); })')({ MditExtras: { badgeCustomColors: function () { return {}; } } }, qdoc);
  (0, eval)('(function (window, document) { ' + grab('injectBadgeColors') + '; injectBadgeColors(); })')({}, qdoc);
  check(bad, quiet.length === 0, 'a style tag was injected even though there are no user colours (or no MditExtras at all)');
  return bad;
});

function logged(line) { const m = /^(.+?)  (.+?)  (\d+ ms|not finished)(?:  (.+))?$/.exec(line); return m ? { step: m[1] + ' ' + m[2], time: m[3], note: m[4] || '' } : { step: 'UNPARSED ' + line }; }
function ioSteps(w) { return w.logLines().map(logged).filter(function (l) { return /^(list|stat|read|UNPARSED)/.test(l.step); }); }
t('load log: opening a folder lists each folder listing, file stat and page read in the order they ran', async function () {
  const f = fakeFolder('A', { 'Home.md': page('v1'), notes: { 'a.md': page('four') } });
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  const bad = [];
  check(bad, w.hidden('loadLogBox'), 'the log panel is open before anyone asked for it');
  w.app.showLoadLog();
  check(bad, !w.hidden('loadLogBox'), 'the log panel did not open');
  const io = ioSteps(w), steps = io.map(function (l) { return l.step; });
  const want = ['list folder /', 'list folder notes', 'stat file Home.md', 'stat file notes/a.md', 'stat selected file Home.md', 'read page Home.md'];
  check(bad, JSON.stringify(steps) === JSON.stringify(want), 'logged steps: ' + JSON.stringify(steps));
  check(bad, io.every(function (l) { return / ms$/.test(l.time); }), 'a finished step shows no duration: ' + JSON.stringify(io));
  check(bad, io.length === 6 && io[3].note === '4 bytes' && io[4].note === '2 bytes' && io[5].note === '2 bytes', 'sizes: ' + JSON.stringify(io));
  w.app.hideLoadLog();
  check(bad, w.hidden('loadLogBox'), 'the log panel did not close');
  return bad;
});

t('load log: a read that has not come back shows as not finished, and gets its duration once it lands', async function () {
  const f = fakeFolder('A', { 'Home.md': page('v1') }); f.ctl.hold.add('Home.md');
  const w = makeApp({ hash: '#Home' }); const started = w.app.start(f.root); await settle();
  const bad = [];
  w.app.showLoadLog();
  const stuck = ioSteps(w).pop();
  check(bad, stuck.step === 'read page Home.md' && stuck.time === 'not finished', 'while the read hangs: ' + JSON.stringify(stuck));
  f.releaseAll(); await started;
  const landed = ioSteps(w).pop();
  check(bad, landed.step === 'read page Home.md' && / ms$/.test(landed.time), 'after the read landed, with the panel left open: ' + JSON.stringify(landed));
  return bad;
});

t('load log: with All text files on, the scan logs the 4 KB sample it takes of each other file, and the full read when one is opened', async function () {
  const f = fakeFolder('A', { 'Home.md': page('v1'), 'notes.memo': page('hello'), 'blob.opaque': page(Buffer.from([0, 1, 2])) });
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  const bad = [];
  w.app.showLoadLog();
  const lines = w.logLines();
  check(bad, lines.some(function (l) { return /^read first 4 KB  notes\.memo  \d+ ms  text$/.test(withoutTiming(l)); }), 'no sample line for notes.memo: ' + JSON.stringify(lines));
  check(bad, lines.some(function (l) { return /^read first 4 KB  blob\.opaque  \d+ ms  not text$/.test(withoutTiming(l)); }), 'no sample line for blob.opaque: ' + JSON.stringify(lines));
  check(bad, lines.some(function (l) { return /^read text for search  notes\.memo  \d+ ms  5 bytes$/.test(withoutTiming(l)); }), 'the search read of the folder on screen is not logged: ' + JSON.stringify(lines));
  await w.go('#/notes.memo'); await settle();
  check(bad, w.logLines().some(function (l) { return /^read text file  notes\.memo  \d+ ms  5 bytes$/.test(withoutTiming(l)); }), 'opening the text file logged no read: ' + JSON.stringify(w.logLines()));
  return bad;
});

t('load log: opening a folder from the picker logs the whole walk, the index build and the page render, and the 5 s poll adds nothing', async function () {
  const f = fakeFolder('A', { 'Home.md': page('v1') });
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; };
  w.app.loadBundled(); await w.go('#Home'); await w.app.chooseFolder(); await settle();
  const bad = [];
  w.app.showLoadLog();
  const steps = w.logLines().map(logged).map(function (l) { return l.step; });
  check(bad, steps.indexOf('open folder A') === steps.indexOf('list folder /') - 1, 'the walk is not announced before its first listing: ' + JSON.stringify(steps));
  check(bad, steps.lastIndexOf('index pages 1 page') > steps.indexOf('stat file Home.md'), 'no index step after the stat: ' + JSON.stringify(steps));
  check(bad, steps.lastIndexOf('render page Home') > steps.indexOf('read page Home.md') && steps.indexOf('read page Home.md') > 0, 'no render step after the page read: ' + JSON.stringify(steps));
  check(bad, w.logLines().every(function (l) { return / ms(  |$)/.test(l); }), 'a step is still open after the load: ' + JSON.stringify(w.logLines()));
  const before = w.logLines().length;
  await w.app.pollLive(); await settle();
  check(bad, w.logLines().length === before, 'a poll that found nothing changed wrote ' + (w.logLines().length - before) + ' log lines');
  return bad;
});

t('a page over 1 MB is read and shown only up to the first 1 MB, and cannot be opened in the editor', async function () {
  const big = Buffer.concat([Buffer.from('# Big\n\n'), Buffer.alloc(1500000, 'a'), Buffer.from('THE END')]);
  const f = fakeFolder('A', { 'Big.md': page(big), 'Small.md': page('small') });
  const w = makeApp({ hash: '#Big' }); await w.app.start(f.root);
  const bad = [];
  check(bad, w.screen().length > 900000 && w.screen().length < 1001000, 'characters on screen: ' + w.screen().length);
  check(bad, !/THE END/.test(w.screen()), 'the end of the file, past the first 1 MB, is on screen');
  check(bad, !f.ctl.reads['Big.md'], 'the whole file was read ' + f.ctl.reads['Big.md'] + ' time(s)');
  w.app.showLoadLog();
  check(bad, w.logLines().some(function (l) { return /^read page  Big\.md  \d+ ms  first 1,000,000 of 1,500,014 bytes$/.test(withoutTiming(l)); }), 'log: ' + JSON.stringify(w.logLines()));
  await w.app.openEditor();
  check(bad, !w.app.editing, 'the editor opened on a page that is only partly loaded');
  await w.go('#Small'); await w.app.openEditor();
  check(bad, !!w.app.editing, 'a small page next to it can no longer be edited');
  return bad;
});

t('a freshly picked folder is walked one folder at a time: a folder is on screen from its listing before its files are statted, and its subfolders are listed without waiting for those stats', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), Sub: { 'c.md': page('c'), Deep: { 'd.md': page('d') } }, Other: { 'o.md': page('o') } });
  const w = makeApp({ hash: '#Missing' }); w.env.pick = async function () { return f.root; }; w.go('#Missing');
  const releaseHome = holdStat(f, 'Home.md'), releaseDeep = holdList(f, ['Sub/Deep']);
  const opening = w.app.chooseFolder(); await settle();
  const bad = [];
  w.app.showLoadLog();
  check(bad, pagesOf(w) === 'Home,Other/o,Sub/c' && w.app.dirs.slice().sort().join() === 'Other,Sub,Sub/Deep', 'on screen while the stat of Home.md and the listing of Sub/Deep hang: pages ' + pagesOf(w) + ', folders ' + w.app.dirs.join());
  check(bad, !w.app.stamp, 'a walk still reading already left a stamp: ' + JSON.stringify(w.app.stamp));
  releaseDeep(); await settle();
  check(bad, pagesOf(w) === 'Home,Other/o,Sub/Deep/d,Sub/c', 'on screen once Sub/Deep is listed, while the stat of Home.md still hangs: ' + pagesOf(w));
  check(bad, ioSteps(w).some(function (l) { return l.step === 'stat file Home.md' && l.time === 'not finished'; }), 'setup: the stat of Home.md should still hang: ' + JSON.stringify(ioSteps(w)));
  releaseHome(); await opening; await settle();
  const walk = ioSteps(w).map(function (l) { return l.step; });
  [['list folder /', 'stat file Home.md'], ['list folder Sub', 'stat file Sub/c.md'], ['list folder Other', 'stat file Other/o.md'], ['list folder Sub/Deep', 'stat file Sub/Deep/d.md']].forEach(function (pair) {
    check(bad, walk.indexOf(pair[0]) !== -1 && walk.indexOf(pair[0]) < walk.indexOf(pair[1]), pair[1] + ' did not come after ' + pair[0] + ': ' + JSON.stringify(walk));
  });
  check(bad, pagesOf(w) === 'Home,Other/o,Sub/Deep/d,Sub/c' && !!w.app.stamp, 'after the walk: ' + pagesOf(w) + ', stamp ' + JSON.stringify(w.app.stamp));
  return bad;
});

t('a page read from the listing, then rewritten on the share before its stat lands, is shown with the new text once the walk ends', async function () {
  const tree = { 'Home.md': page('old text') }; const f = fakeFolder('A', tree);
  let calls = 0, releaseStat;
  f.ctl.slowStat = function (p) { calls++; return calls === 2 ? new Promise(function (r) { releaseStat = r; }) : null; };
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const opening = w.app.chooseFolder(); await settle();
  const bad = [];
  check(bad, /old text/.test(w.screen()), 'setup: the page should be on screen from the listing while its stat hangs: ' + w.screen());
  tree['Home.md'].bytes = Buffer.from('new text'); tree['Home.md'].modified = ++clock;
  releaseStat(); await opening; await settle();
  check(bad, /new text/.test(w.screen()), 'the old text stayed as the page\'s text under the new file\'s date: ' + w.screen());
  return bad;
});

function rowsOf(w, step) { return w.logLines().filter(function (l) { return l.indexOf(step + '  ') === 0; }); }
function fakeClock(at) { const realNow = Date.now; const clock = { now: at, restore() { Date.now = realNow; } }; Date.now = function () { return clock.now; }; return clock; }
t('opening a text preview pauses new scan and search calls until its text is shown', async function () {
  const tree = { 'Home.md': page('home'), 'memo.txt': page('preview'), Bulk: {} };
  for (let i = 0; i < 24; i++) tree.Bulk['p' + i + '.md'] = page('bulk');
  const f = fakeFolder('A', tree), w = makeApp({ hash: '#Home', showAllText: true }), held = [], bad = [];
  w.env.pick = async function () { return f.root; }; w.env.timers = [];
  f.ctl.slowStat = function (path) { if (path.indexOf('Bulk/') === 0) return new Promise(function (done) { held.push(done); }); };
  const opening = w.app.chooseFolder(); await settle();
  w.app.showLoadLog();
  const beforeClick = w.traceLines().length;
  f.ctl.hold.add('memo.txt'); w.click('#/memo.txt'); await settle();
  w.app.pause(); await settle();
  const before = { ...f.ctl.stats };
  held.splice(0).forEach(function (done) { done(); }); await settle();
  w.app.showLoadLog();
  check(bad, f.ctl.pending.some(function (read) { return read.path === 'memo.txt'; }) && !w.screen().includes('preview'), 'setup: selected preview is not waiting for its content');
  check(bad, JSON.stringify(f.ctl.stats) === JSON.stringify(before), 'new scan or search metadata started while the preview was waiting');
  check(bad, !w.traceLines().slice(beforeClick).some(function (row) { return /read text for search  memo\.txt/.test(row); }), 'search read the selected file before its preview was shown');
  f.ctl.slowStat = null; f.releaseAll(); held.splice(0).forEach(function (done) { done(); }); await opening; await settle();
  check(bad, w.screen().includes('preview') && !!w.app.stamp, 'preview or scan failed to resume');
  return bad;
});
t('switching away from a pending preview resumes the scan before the old preview finishes', async function () {
  const tree = { 'Home.md': page('home'), 'memo.txt': page('old preview'), Bulk: {} };
  for (let i = 0; i < 24; i++) tree.Bulk['p' + i + '.md'] = page('bulk');
  const f = fakeFolder('A', tree), w = makeApp({ showAllText: true }), held = [], bad = [];
  w.env.pick = async function () { return f.root; }; w.env.timers = [];
  f.ctl.slowStat = function (path) { if (path.indexOf('Bulk/') === 0) return new Promise(function (done) { held.push(done); }); };
  const opening = w.app.chooseFolder(); await settle();
  f.ctl.hold.add('memo.txt'); w.click('#/memo.txt'); await settle(); w.app.pause(); await settle();
  const before = Object.keys(f.ctl.stats).filter(function (path) { return path.indexOf('Bulk/') === 0; }).length;
  held.splice(0).forEach(function (done) { done(); }); await settle();
  await w.click('#Home'); await settle();
  const after = Object.keys(f.ctl.stats).filter(function (path) { return path.indexOf('Bulk/') === 0; }).length;
  check(bad, after > before && f.ctl.pending.some(function (read) { return read.path === 'memo.txt'; }), 'the old preview still holds up the scan after navigation');
  f.ctl.slowStat = null; f.releaseAll(); held.splice(0).forEach(function (done) { done(); }); await opening; await settle();
  check(bad, w.screen().includes('PAGE Home') && !w.screen().includes('old preview'), 'the old preview took over after navigation');
  return bad;
});
t('a running poll pauses metadata for a selected preview without charging that wait to storage', async function () {
  const tree = { 'Home.md': page('home'), 'memo.txt': page('preview'), Bulk: {} };
  for (let i = 0; i < 24; i++) tree.Bulk['p' + i + '.md'] = page('bulk');
  const f = fakeFolder('A', tree), w = makeApp({ hash: '#Home', showAllText: true }), held = [], bad = [];
  await w.app.start(f.root); await settle(); w.env.timers = [];
  f.ctl.slowStat = function (path) { if (path.indexOf('Bulk/') === 0) return new Promise(function (done) { held.push(done); }); };
  const clock = fakeClock(Date.now());
  try {
  const polling = w.app.pollLive(); await settle();
  f.ctl.hold.add('memo.txt'); w.click('#/memo.txt'); await settle(); w.app.pause(); await settle();
  const before = { ...f.ctl.stats };
  held.splice(0).forEach(function (done) { done(); }); await settle();
  check(bad, JSON.stringify(f.ctl.stats) === JSON.stringify(before), 'queued poll metadata started while the preview was pending');
  clock.now += 30000;
  f.ctl.slowStat = null; f.releaseAll(); held.splice(0).forEach(function (done) { done(); }); await polling; await settle();
  check(bad, w.screen().includes('preview') && !w.env.el('refresh').classList.has('scanning'), 'the preview or poll failed to finish');
  check(bad, w.app.pollEvery === 5000, 'the foreground wait was charged to storage latency: ' + w.app.pollEvery);
  } finally { clock.restore(); }
  return bad;
});
t('directory listings queued by a new folder recheck the foreground before starting', async function () {
  const oldTree = { 'Home.md': page('home'), Bulk: {} }, newTree = { 'memo.txt': page('preview') };
  for (let i = 0; i < 16; i++) oldTree.Bulk['p' + i + '.md'] = page('old');
  for (let i = 0; i < 8; i++) newTree['Sub' + i] = { 'p.md': page('new') };
  const a = fakeFolder('A', oldTree), b = fakeFolder('B', newTree), w = makeApp({ hash: '#Home', showAllText: true }), held = [], listed = [], bad = [];
  await w.app.start(a.root); await settle(); w.env.timers = [];
  a.ctl.slowStat = function (path) { if (path.indexOf('Bulk/') === 0) return new Promise(function (done) { held.push(done); }); };
  b.ctl.slowList = function (prefix) { listed.push(prefix); };
  const polling = w.app.pollLive(); await settle();
  w.env.pick = async function () { return b.root; }; const opening = w.app.chooseFolder(); await settle();
  b.ctl.hold.add('memo.txt'); w.click('#/memo.txt'); await settle(); w.app.pause(); await settle();
  a.ctl.slowStat = null; held.splice(0).forEach(function (done) { done(); }); await settle();
  check(bad, b.ctl.pending.some(function (read) { return read.path === 'memo.txt'; }), 'setup: preview is not pending');
  check(bad, listed.join() === '', 'queued directories started during the preview: ' + listed.join());
  b.releaseAll(); await polling; await opening; await settle();
  check(bad, !!w.app.stamp && listed.length === 9, 'the new folder scan did not resume');
  return bad;
});
t('unknown-file samples queued for a share slot recheck the foreground before reading bytes', async function () {
  const oldTree = { 'Home.md': page('home') }, newTree = { 'memo.txt': page('preview') };
  for (let i = 0; i < 5; i++) oldTree['P' + i + '.md'] = page('old');
  for (let i = 0; i < 8; i++) newTree['u' + i + '.opaque' + i] = page('unknown text');
  const a = fakeFolder('A', oldTree), b = fakeFolder('B', newTree), w = makeApp({ hash: '#Home', showAllText: true }), views = [], bad = [];
  await w.app.start(a.root); await settle();
  let opening;
  try {
    for (let i = 0; i < 5; i++) { a.ctl.hold.add('P' + i + '.md'); views.push(w.click('#P' + i)); await settle(); }
    await w.click('#Home'); await settle();
    b.ctl.holdSamples = true; w.env.pick = async function () { return b.root; };
    opening = w.app.chooseFolder(); await settle();
    a.releaseOne('P0.md'); await settle(); a.releaseOne('P1.md'); await settle();
    check(bad, b.ctl.heldSamples.length === 1, 'setup: samples are not queued behind the old reads: ' + b.ctl.heldSamples.length);
    b.ctl.hold.add('memo.txt'); w.click('#/memo.txt'); await settle();
    b.ctl.heldSamples.splice(0).forEach(function (done) { done(); }); await settle();
    check(bad, Object.values(b.ctl.samples).reduce(function (sum, count) { return sum + count; }, 0) === 1, 'a queued sample began reading while the preview was pending');
  } finally {
    b.ctl.holdSamples = false; b.ctl.heldSamples.splice(0).forEach(function (done) { done(); });
    a.releaseAll(); b.releaseAll(); await Promise.all(views); if (opening) await opening; await settle();
  }
  check(bad, w.app.files.length === 9 && !!w.app.stamp, 'sampling did not resume after the preview');
  return bad;
});
t('search reuses the displayed text after another file changes and reloads it when its own version changes', async function () {
  const tree = { 'Home.md': page('home'), 'Other.md': page('other'), 'memo.txt': page('preview needle') };
  const f = fakeFolder('A', tree), w = makeApp({ hash: '#Home', showAllText: true }), bad = [];
  await w.app.start(f.root); await settle();
  await w.go('#/memo.txt'); await settle();
  w.app.showLoadLog();
  const reads = rowsOf(w, 'read text for search').length;
  tree['Other.md'] = page('changed elsewhere'); await w.app.pollLive(); await settle();
  check(bad, rowsOf(w, 'read text for search').length === reads, 'search reread an unchanged preview');
  check(bad, w.app.folderTexts.items.some(function (item) { return item.key === '/memo.txt' && item.haystack.includes('preview needle'); }), 'preview content is missing from search');
  tree['memo.txt'] = page('external replacement'); await w.app.pollLive(); await settle();
  check(bad, w.screen().includes('external replacement'), 'the old preview survived a changed file version');
  check(bad, w.app.folderTexts.items.some(function (item) { return item.key === '/memo.txt' && item.haystack.includes('external replacement') && !item.haystack.includes('preview needle'); }), 'search reused text from the old version');
  return bad;
});
t('load log: separates file handle lookup, metadata and content reads with start times and active storage calls', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'Other.md': page('other') });
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root); await settle();
  const clock = fakeClock(new Date(2026, 11, 3, 14, 0, 0, 0).getTime()), bad = [];
  const getHandle = f.root.getFileHandle;
  try {
    f.root.getFileHandle = async function (name) { clock.now += 20; return getHandle.call(this, name); };
    f.ctl.slowStat = function () { clock.now += 70; };
    f.ctl.hold.add('Other.md');
    const opening = w.click('#Other'); await settle();
    w.app.showLoadLog();
    check(bad, w.traceLines().some(function (l) { return /read page  Other\.md  not finished.*timing: start 14:00:00\.090; io 1/.test(l); }), 'pending storage call has no start time and active count');
    clock.now += 30; f.releaseAll(); await opening; await settle();
    const rows = w.traceLines();
    check(bad, rows.some(function (l) { return /get file handle  Other\.md  20 ms.*timing: start 14:00:00\.000; io 1/.test(l); }), 'file handle lookup was not timed separately');
    check(bad, rows.some(function (l) { return /stat selected file  Other\.md  70 ms.*timing: start 14:00:00\.020; io 1/.test(l); }), 'metadata lookup was not timed separately');
    check(bad, rows.some(function (l) { return /read page  Other\.md  30 ms.*timing: start 14:00:00\.090; io 1/.test(l); }), 'content read absorbed another stage');
    w.app.copyLoadLog(); await settle();
    check(bad, w.env.clipboard === rows.join('\n'), 'copied diagnostics differ from the displayed trace');
  } finally { clock.restore(); }
  return bad;
});
t('load log: separates a saturated share queue from the selected file read', async function () {
  const tree = { 'Home.md': page('home') };
  for (let i = 0; i < 6; i++) tree['P' + i + '.md'] = page('text');
  const f = fakeFolder('A', tree), w = makeApp({ hash: '#Home' }), bad = [], openings = [];
  await w.app.start(f.root); await settle();
  const clock = fakeClock(new Date(2026, 11, 3, 14, 0, 0, 0).getTime());
  try {
    for (let i = 0; i < 6; i++) {
      f.ctl.hold.add('P' + i + '.md');
      openings.push(w.click('#P' + i)); await settle();
    }
    w.app.showLoadLog();
    check(bad, w.traceLines().some(function (l) { return /wait for share  P5\.md  not finished.*rank user; share active 5; waiting 1\/0\/0/.test(l); }), 'the pending wait has no share saturation, queued request or priority information');
    clock.now += 40; f.releaseOne('P0.md'); await settle();
    clock.now += 10; f.releaseAll(); await Promise.all(openings); await settle();
    const row = w.traceLines().find(function (l) { return /read page  P5\.md/.test(l); }) || '';
    check(bad, /read page  P5\.md  10 ms/.test(row) && /share queue 40 ms/.test(row), 'queue and read time were not separated: ' + row);
    check(bad, /io 5; rank user; share active 5; waiting 0\/0\/0/.test(row), 'the read has no accurate concurrency and priority snapshot: ' + row);
    await w.click('#Home'); await settle();
    check(bad, w.traceLines().some(function (l) { return /render page  Home.*; io 0/.test(l); }), 'completed reads leaked into the active count');
  } finally { f.releaseAll(); await Promise.all(openings); clock.restore(); }
  return bad;
});
t('load log: shows intentional activity pauses and how long metadata was queued before it started', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home') }), w = makeApp({ hash: '#Missing' }), bad = [];
  const clock = fakeClock(new Date(2026, 11, 3, 14, 0, 0, 0).getTime());
  w.env.pick = async function () { return f.root; }; w.env.timers = [];
  try {
    w.app.act(); const opening = w.app.chooseFolder(); await settle();
    w.app.showLoadLog();
    check(bad, w.traceLines().some(function (l) { return /wait for idle  A  not finished.*start 14:00:00\.000/.test(l); }), 'the intentional pause is invisible while metadata is waiting');
    clock.now += 1000; w.app.pause(); await opening; await settle();
    check(bad, w.traceLines().some(function (l) { return /wait for idle  A  1000 ms/.test(l); }), 'the pause duration is missing');
    check(bad, w.traceLines().some(function (l) { return /stat file  Home\.md  0 ms.*scheduler queue 1000 ms; share queue 0 ms/.test(l); }), 'metadata queue age was charged to the storage call');
  } finally { w.app.pause(); clock.restore(); }
  return bad;
});
t('load log: failed storage calls identify the error and release their active count', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'Other.md': page('other'), 'Third.md': page('third') });
  const w = makeApp({ hash: '#Home' }), bad = [];
  await w.app.start(f.root); await settle();
  f.ctl.failStat.add('Other.md'); await w.click('#Other'); await settle();
  w.app.showLoadLog();
  check(bad, w.traceLines().some(function (l) { return /stat selected file  Other\.md  \d+ ms  failed.*error Error: NotReadableError/.test(l); }), 'the failed operation has no error detail');
  await w.click('#Third'); await settle();
  check(bad, w.traceLines().some(function (l) { return /stat selected file  Third\.md.*; io 1; ungated/.test(l); }), 'the failed operation leaked its active count');
  return bad;
});
t('load log: search indexing exposes its activity wait, directory traversal and metadata read', async function () {
  const f = fakeFolder('A', { Notes: { 'memo.txt': page('hello'), 'sibling.txt': page('other') } }), w = makeApp({ hash: '#/Notes/memo.txt', showAllText: true }), bad = [];
  w.env.pick = async function () { return f.root; }; w.env.timers = [];
  await w.go('#/Notes/memo.txt');
  const clock = fakeClock(new Date(2026, 11, 3, 14, 0, 0, 0).getTime());
  try {
    w.app.act(); const opening = w.app.chooseFolder(); await settle();
    w.app.showLoadLog();
    check(bad, w.traceLines().some(function (l) { return /wait for idle  Notes\/memo\.txt  not finished/.test(l); }), 'search indexing is waiting without a trace');
    clock.now += 1000; w.app.pause(); await opening; await settle();
    const rows = w.traceLines();
    check(bad, rows.some(function (l) { return /get directory handle  Notes.*; ungated/.test(l); }), 'search directory traversal is invisible');
    check(bad, rows.some(function (l) { return /stat search file  Notes\/sibling\.txt.*; ungated/.test(l); }), 'search metadata access is invisible');
  } finally { w.app.pause(); clock.restore(); }
  return bad;
});
t('load log: text preview rendering is separate from the content read', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'memo.txt': page('hello') }), w = makeApp({ hash: '#Home', showAllText: true }), bad = [];
  await w.app.start(f.root); await settle();
  const clock = fakeClock(new Date(2026, 11, 3, 14, 0, 0, 0).getTime());
  try {
    f.ctl.hold.add('memo.txt'); w.click('#/memo.txt'); await settle();
    clock.now += 25; f.releaseAll(); await settle();
    w.app.showLoadLog();
    const rows = w.traceLines();
    check(bad, rows.some(function (l) { return /read text file  memo\.txt  25 ms/.test(l); }), 'preview read duration is missing');
    const render = rows.findIndex(function (l) { return /render text file  memo\.txt  0 ms.*start 14:00:00\.025/.test(l); });
    check(bad, render >= 0 && stripClock(rows[render + 1]) === 'shown  memo.txt  25 ms after click', 'preview rendering has no separate duration before shown');
  } finally { f.releaseAll(); clock.restore(); }
  return bad;
});
t('load log: opening a page logs the click with its clock time, each step toward it with when it was done, and when the page was shown', async function () {
  const f = fakeFolder('A', { 'Home.md': page('v1'), 'Other.md': page('two') });
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root); await settle();
  w.app.showLoadLog();
  const before = w.traceLines().length, bad = [];
  const clock = fakeClock(new Date(2026, 11, 3, 14, 2, 7, 512).getTime());
  try {
    f.ctl.hold.add('Other.md');
    const opening = w.click('#Other'); await settle();
    clock.now += 40; f.releaseAll(); await opening; await settle();
  } finally { clock.restore(); }
  const rows = w.traceLines().slice(before).map(withoutTiming).map(stripClock);
  const want = [
    'click  Other',
    '  find page  Other.md  0 ms  3 bytes  done +0 ms',
    '  get file handle  Other.md  0 ms  done +0 ms',
    '  stat selected file  Other.md  0 ms  3 bytes  done +0 ms',
    '  wait for share  Other.md  0 ms  done +0 ms',
    '  read page  Other.md  40 ms  3 bytes  done +40 ms',
    '  index pages  2 pages  0 ms  done +40 ms',
    '  render page  Other  0 ms  done +40 ms',
    'shown  Other  40 ms after click'
  ];
  check(bad, JSON.stringify(rows) === JSON.stringify(want), 'rows after the click:\n    ' + rows.join('\n    '));
  return bad;
});
t('load log: a click replaced by a newer one before its page arrived says so, and only the newer page is logged as shown', async function () {
  const f = fakeFolder('A', { 'Home.md': page('v1'), 'Other.md': page('two'), 'Third.md': page('three') });
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root); await settle();
  w.app.showLoadLog();
  const before = w.traceLines().length, bad = [];
  const clock = fakeClock(new Date(2026, 11, 3, 14, 0, 0, 0).getTime());
  try {
    f.ctl.hold.add('Other.md');
    const first = w.click('#Other'); await settle();
    clock.now += 30; const second = w.click('#Third'); await second; await settle();
    clock.now += 10; f.releaseAll(); await first; await settle();
  } finally { clock.restore(); }
  const rows = w.traceLines().slice(before).map(withoutTiming).map(stripClock);
  check(bad, rows.indexOf('replaced  Other  by a newer request after 30 ms') !== -1, 'no replaced row for Other:\n    ' + rows.join('\n    '));
  check(bad, rows.indexOf('shown  Third  0 ms after click') !== -1, 'Third was not logged as shown:\n    ' + rows.join('\n    '));
  check(bad, !rows.some(function (l) { return /^shown  Other/.test(withoutTiming(l)); }), 'Other was logged as shown although it was never painted:\n    ' + rows.join('\n    '));
  check(bad, rows.indexOf('  read page  Other.md  40 ms  3 bytes  done +40 ms') !== -1, 'the replaced read is not traced to its own click:\n    ' + rows.join('\n    '));
  check(bad, /PAGE Third/.test(w.screen()), 'screen: ' + w.screen());
  return bad;
});
t('load log: picking a folder logs the pick with its clock time, the walk steps up to the first page under it, and when that page was shown', async function () {
  const f = fakeFolder('A', { 'Home.md': page('v1'), notes: { 'a.md': page('four') } });
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; };
  w.app.loadBundled(); await w.go('#Home');
  const bad = [];
  const clock = fakeClock(new Date(2026, 11, 3, 8, 30, 15, 250).getTime());
  try { await w.app.chooseFolder(); await settle(); } finally { clock.restore(); }
  w.app.showLoadLog();
  const rows = w.traceLines().map(withoutTiming).map(stripClock), shown = rows.indexOf('shown  A  0 ms after pick folder');
  check(bad, rows[0] === 'pick folder  A', 'first row: ' + rows[0]);
  check(bad, shown > 0, 'no shown row for the folder:\n    ' + rows.join('\n    '));
  const toward = rows.slice(1, shown);
  ['  list folder  /  ', '  stat selected file  Home.md  ', '  read page  Home.md  ', '  render page  Home  '].forEach(function (start) {
    check(bad, toward.some(function (l) { return l.indexOf(start) === 0 && / done \+0 ms$/.test(l); }), 'no "' + start.trim() + '" step under the pick:\n    ' + rows.join('\n    '));
  });
  check(bad, rows.filter(function (l) { return /^shown  /.test(withoutTiming(l)); }).length === 1, 'shown more than once:\n    ' + rows.join('\n    '));
  const g = fakeFolder('B', { 'Home.md': page('v2') }); g.root.queryPermission = async function () { return 'denied'; };
  w.env.pick = async function () { return g.root; };
  await w.app.chooseFolder(); await settle();
  check(bad, w.traceLines().some(function (l) { return /^not shown  B  no permission after \d+ ms$/.test(stripClock(withoutTiming(l))); }), 'a pick that could not be read is not logged as not shown:\n    ' + w.traceLines().join('\n    '));
  return bad;
});
t('load log: a search logs when it was typed and when its results were shown, without cutting short the trace of a page still loading', async function () {
  const f = fakeFolder('A', { 'Home.md': page('v1'), 'Other.md': page('two') });
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root); await settle();
  w.app.showLoadLog();
  const before = w.traceLines().length, bad = [];
  const clock = fakeClock(new Date(2026, 11, 3, 16, 45, 9, 90).getTime());
  try {
    f.ctl.hold.add('Other.md');
    const opening = w.click('#Other'); await settle();
    clock.now += 5; w.app.searchTyped('  v1 ');
    clock.now += 15; f.releaseAll(); await opening; await settle();
  } finally { clock.restore(); }
  const rows = w.traceLines().slice(before).map(withoutTiming).map(stripClock);
  const typed = rows.indexOf('search  "v1"');
  check(bad, typed !== -1 && rows[typed + 1] === 'shown  "v1"  0 ms after search', 'no search rows:\n    ' + rows.join('\n    '));
  check(bad, rows.indexOf('shown  Other  20 ms after click') !== -1, 'the page still loading lost its shown row:\n    ' + rows.join('\n    '));
  check(bad, /Home/.test(w.env.el('searchResults').innerHTML), 'results: ' + w.env.el('searchResults').innerHTML);
  const quiet = w.traceLines().length; w.app.searchTyped('   ');
  check(bad, w.traceLines().length === quiet, 'clearing the search box logged rows: ' + JSON.stringify(w.traceLines().slice(quiet)));
  return bad;
});
t('load log: a click whose page another view takes over before it arrives is closed as not shown, naming what took over, and is not later reported as replaced', async function () {
  const f = fakeFolder('A', { 'Home.md': page('v1'), 'Other.md': page('two'), 'notes.memo': page('hello') });
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  w.app.showLoadLog();
  const before = w.traceLines().length, bad = [];
  const clock = fakeClock(new Date(2026, 11, 3, 10, 0, 0, 0).getTime());
  try {
    f.ctl.hold.add('notes.memo');
    w.click('#/notes.memo'); await settle();
    clock.now += 30; await w.go('#Home'); await settle();
    clock.now += 10; f.releaseAll(); await settle();
    await w.click('#Other'); await settle();
  } finally { clock.restore(); }
  const rows = w.traceLines().slice(before).map(withoutTiming).map(stripClock);
  check(bad, rows.indexOf('not shown  notes.memo  page changed to Home after 30 ms') !== -1, 'the click on notes.memo was not closed when Home took the screen:\n    ' + rows.join('\n    '));
  check(bad, !rows.some(function (l) { return /^(replaced|shown)  notes\.memo/.test(withoutTiming(l)); }), 'notes.memo got a second outcome:\n    ' + rows.join('\n    '));
  check(bad, rows.indexOf('shown  Other  0 ms after click') !== -1, 'the next click was not traced:\n    ' + rows.join('\n    '));
  return bad;
});
t('load log: a click whose page read is still out when the editor opens is closed as not shown, and the late read does not log it as shown', async function () {
  const f = fakeFolder('A', { 'Home.md': page('v1'), 'Other.md': page('two') });
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root); await settle();
  w.app.showLoadLog();
  const before = w.traceLines().length, bad = [];
  const clock = fakeClock(new Date(2026, 11, 3, 10, 0, 0, 0).getTime());
  try {
    f.ctl.hold.add('Other.md');
    const opening = w.click('#Other'); await settle();
    f.ctl.hold.delete('Other.md');
    clock.now += 50; await w.app.openEditor(); await settle();
    check(bad, !!w.app.editing, 'setup: the editor did not open');
    clock.now += 10; f.releaseAll(); await opening; await settle();
  } finally { clock.restore(); }
  const rows = w.traceLines().slice(before).map(withoutTiming).map(stripClock);
  check(bad, rows.indexOf('not shown  Other  editor opened after 50 ms') !== -1, 'the click was not closed when the editor opened:\n    ' + rows.join('\n    '));
  check(bad, !rows.some(function (l) { return /^(replaced|shown)  Other/.test(withoutTiming(l)); }), 'the click got a second outcome:\n    ' + rows.join('\n    '));
  return bad;
});
t('load log: leaving live render while a click is still loading closes it as not shown, not as shown on the bundled view', async function () {
  const f = fakeFolder('A', { 'Home.md': page('v1'), 'notes.memo': page('hello') });
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  w.app.showLoadLog();
  const before = w.traceLines().length, bad = [];
  const clock = fakeClock(new Date(2026, 11, 3, 10, 0, 0, 0).getTime());
  try {
    f.ctl.hold.add('notes.memo');
    w.click('#/notes.memo'); await settle();
    clock.now += 20; w.app.leaveLive(); await settle();
    f.releaseAll(); await settle();
  } finally { clock.restore(); }
  const rows = w.traceLines().slice(before).map(withoutTiming).map(stripClock);
  check(bad, rows.indexOf('not shown  notes.memo  back to bundled after 20 ms') !== -1, 'leaving live did not close the click:\n    ' + rows.join('\n    '));
  check(bad, !rows.some(function (l) { return /^shown  notes\.memo/.test(withoutTiming(l)); }), 'the click was logged as shown:\n    ' + rows.join('\n    '));
  return bad;
});
t('load log: a click on a page a first walk has not reached yet stays open past the not-found screen and is shown once the walk draws the page', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), Sub: { 'c.md': page('c') } });
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const releaseSub = holdList(f, ['Sub']);
  const opening = w.app.chooseFolder(); await settle();
  const bad = [];
  const clock = fakeClock(new Date(2026, 11, 3, 10, 0, 0, 0).getTime());
  try {
    w.click('#Sub/c'); await settle();
    check(bad, /NOTFOUND Sub\/c/.test(w.screen()), 'setup: the page should not be found yet: ' + w.screen());
    clock.now += 70; releaseSub(); await opening; await settle();
  } finally { clock.restore(); }
  check(bad, /PAGE Sub\/c/.test(w.screen()), 'the page never reached the screen: ' + w.screen());
  w.app.showLoadLog();
  const rows = w.traceLines().map(withoutTiming).map(stripClock), shown = rows.filter(function (l) { return /^shown  Sub\/c  /.test(l); });
  check(bad, shown.length === 1 && shown[0] === 'shown  Sub/c  70 ms after click', 'shown rows for Sub/c: ' + JSON.stringify(shown) + '\n    ' + rows.join('\n    '));
  return bad;
});
t('load log: steps a replaced click starts after it was replaced are background rows, not indented under the newer click', async function () {
  const f = fakeFolder('A', { 'Home.md': page('v1'), 'Other.md': page('two'), 'Third.md': page('three') });
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root); await settle();
  w.app.showLoadLog();
  const before = w.traceLines().length, bad = [];
  const releaseOther = holdStat(f, 'Other.md');
  const first = w.click('#Other'); await settle();
  await w.click('#Third'); await settle();
  releaseOther(); await first; await settle();
  const rows = w.traceLines().slice(before).map(withoutTiming).map(stripClock);
  check(bad, rows.some(function (l) { return /^read page  Other\.md  \d+ ms  3 bytes$/.test(withoutTiming(l)); }), 'the late read of Other.md is not a background row:\n    ' + rows.join('\n    '));
  check(bad, !rows.some(function (l) { return /^  (wait for share|read page)  Other\.md/.test(stripClock(withoutTiming(l))); }), 'a late step of the replaced click is indented:\n    ' + rows.join('\n    '));
  return bad;
});
async function clickDuringFirstWalk(opts, hash, finish) {
  const f = fakeFolder('A', { 'Home.md': page('home'), Sub: { 'c.md': page('c') } });
  const w = makeApp(Object.assign({ hash: '#Home' }, opts)); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const release = finish(f);
  const opening = w.app.chooseFolder(); await settle();
  const clock = fakeClock(new Date(2026, 11, 3, 10, 0, 0, 0).getTime());
  let early;
  try {
    w.click(hash); await settle(); w.app.showLoadLog(); early = w.traceLines().slice(); w.app.hideLoadLog();
    clock.now += 70; release(); await opening; await settle();
  } finally { clock.restore(); }
  w.app.showLoadLog();
  return { w: w, early: early, rows: w.traceLines().map(withoutTiming) };
}
function outcomesOf(rows, path) { return rows.map(stripClock).filter(function (l) { return /^(shown|replaced|not shown)  /.test(l) && l.split('  ')[1] === path; }); } // rows arrive already withoutTiming; the clock comes off here so callers can compare plain text
t('load log: a click on the empty address while a first walk has not reached the landing page stays open and is shown once the walk draws it', async function () {
  const r = await clickDuringFirstWalk({ landingPage: 'Sub/c' }, '#', function (f) { return holdList(f, ['Sub']); });
  const bad = [];
  check(bad, !outcomesOf(r.early, 'Sub/c').length, 'closed while the generated home stood in for the landing page: ' + JSON.stringify(outcomesOf(r.early, 'Sub/c')));
  check(bad, JSON.stringify(outcomesOf(r.rows, 'Sub/c')) === JSON.stringify(['shown  Sub/c  70 ms after click']), 'outcomes: ' + JSON.stringify(outcomesOf(r.rows, 'Sub/c')) + '\n    ' + r.rows.join('\n    '));
  return bad;
});
t('load log: a click on a page a first walk never finds closes as not shown once the walk ends, with the walk steps under it', async function () {
  const r = await clickDuringFirstWalk({}, '#Ghost', function (f) { return holdList(f, ['Sub']); });
  const bad = [];
  check(bad, JSON.stringify(outcomesOf(r.rows, 'Ghost')) === JSON.stringify(['not shown  Ghost  page not found after 70 ms']), 'outcomes: ' + JSON.stringify(outcomesOf(r.rows, 'Ghost')) + '\n    ' + r.rows.join('\n    '));
  check(bad, r.rows.some(function (l) { return /^  stat file  Sub\/c\.md  \d+ ms  1 bytes  done \+70 ms$/.test(stripClock(withoutTiming(l))); }), 'the walk step the click waited on is not under it:\n    ' + r.rows.join('\n    '));
  return bad;
});
t('load log: a click waiting on a first walk whose folder permission is refused closes as not shown with that reason', async function () {
  const r = await clickDuringFirstWalk({}, '#Ghost', function (f) {
    let answer; f.root.queryPermission = function () { return new Promise(function (res) { answer = res; }); };
    return function () { answer('denied'); };
  });
  const bad = [];
  check(bad, JSON.stringify(outcomesOf(r.rows, 'Ghost')) === JSON.stringify(['not shown  Ghost  no permission after 70 ms']), 'outcomes: ' + JSON.stringify(outcomesOf(r.rows, 'Ghost')) + '\n    ' + r.rows.join('\n    '));
  return bad;
});
t('load log: picking a folder that does not hold the page on screen is still logged as shown once the folder is read', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home') });
  const w = makeApp({ hash: '#Gone' }); w.env.pick = async function () { return f.root; }; w.go('#Gone');
  await w.app.chooseFolder(); await settle();
  w.app.showLoadLog();
  const bad = [], rows = w.traceLines(), outcomes = outcomesOf(rows, 'A');
  check(bad, outcomes.length === 1 && /^shown  A  \d+ ms after pick folder$/.test(outcomes[0]), 'outcomes for the pick: ' + JSON.stringify(outcomes) + '\n    ' + rows.join('\n    '));
  return bad;
});
function askRows(rows) { return rows.map(withoutTiming).map(stripClock).filter(function (l) { return isAskRow(l) || /^  /.test(l); }); }
t('load log: opening a text file logs finding the file and reading it under the click, and shown once its text is on screen', async function () {
  const f = fakeFolder('A', { 'Home.md': page('v1'), 'notes.memo': page('hello') });
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  w.app.showLoadLog();
  const before = w.traceLines().length, bad = [];
  const clock = fakeClock(new Date(2026, 11, 3, 9, 5, 0, 7).getTime());
  try {
    f.ctl.hold.add('notes.memo');
    w.click('#/notes.memo'); await settle();
    check(bad, !/hello/.test(w.screen()), 'setup: the text is on screen while its read hangs');
    clock.now += 25; f.releaseAll(); await settle();
  } finally { clock.restore(); }
  check(bad, /hello/.test(w.screen()), 'the text never reached the screen: ' + w.screen());
  const rows = askRows(w.traceLines().slice(before));
  const want = [
    'click  notes.memo',
    '  find file  notes.memo  0 ms  5 bytes  done +0 ms',
    '  stat selected file  notes.memo  0 ms  5 bytes  done +0 ms',
    '  read text file  notes.memo  25 ms  5 bytes  done +25 ms',
    '  render text file  notes.memo  0 ms  done +25 ms',
    'shown  notes.memo  25 ms after click'
  ];
  check(bad, JSON.stringify(rows) === JSON.stringify(want), 'rows after the click:\n    ' + rows.join('\n    '));
  return bad;
});
t('load log: the load that opened the folder stays in the log however often the folder is re-read, and only the latest re-read is kept beside it', async function () {
  const f = fakeFolder('A', { 'Home.md': page('v1') });
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; };
  w.app.loadBundled(); await w.go('#Home'); await w.app.chooseFolder(); await settle();
  w.app.showLoadLog();
  await w.app.forceRefresh(); await w.app.forceRefresh(); await w.app.forceRefresh(); await settle();
  const bad = [];
  check(bad, rowsOf(w, 'open folder').length === 1 && rowsOf(w, 'reread folder').length === 1, 'whole-load rows after three re-reads: ' + JSON.stringify(rowsOf(w, 'open folder').concat(rowsOf(w, 'reread folder'))));
  check(bad, rowsOf(w, 'list folder').length === 2, 'root listings kept, one for the opening load and one for the latest re-read: ' + rowsOf(w, 'list folder').length);
  check(bad, w.logLines().indexOf(rowsOf(w, 'open folder')[0]) < w.logLines().indexOf(rowsOf(w, 'reread folder')[0]), 'the opening load is no longer first: ' + JSON.stringify(w.logLines()));
  const g = fakeFolder('B', { 'Other.md': page('o') }); w.env.pick = async function () { return g.root; };
  await w.app.chooseFolder(); await settle();
  check(bad, rowsOf(w, 'open folder').length === 1 && / B /.test(rowsOf(w, 'open folder')[0]) && !rowsOf(w, 'reread folder').length && !w.logLines().some(function (l) { return /Home\.md/.test(l); }), 'after opening another folder the log still holds the old one: ' + JSON.stringify(w.logLines()));
  return bad;
});

t('load log: a load that dies and a render that throws are both marked failed, not left unfinished', async function () {
  const f = fakeFolder('B', { 'Home.md': page('h'), 'Bad.md': page('x') }); f.ctl.failStat.add('Bad.md');
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; };
  w.app.loadBundled(); await w.go('#Home'); await w.app.chooseFolder(); await settle();
  w.app.showLoadLog();
  const bad = [];
  check(bad, /^open folder  B  \d+ ms  failed$/.test(rowsOf(w, 'open folder')[0] || ''), 'the dead load: ' + JSON.stringify(rowsOf(w, 'open folder')));
  Object.defineProperty(w.env, 'pageRenders', { get() { return 0; }, set() { throw new Error('render broke'); } });
  let thrown = false; try { await w.go('#Elsewhere'); } catch (e) { thrown = true; }
  const last = rowsOf(w, 'render page').pop() || '';
  check(bad, thrown && /^render page  Elsewhere  \d+ ms  failed$/.test(last), 'the render that threw (thrown: ' + thrown + '): ' + JSON.stringify(last));
  return bad;
});

t('a page that grew past 1 MB on the share since it was shown does not open in the editor, and is not read whole to find out', async function () {
  const tree = { 'Home.md': page('small') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  tree['Home.md'].bytes = Buffer.alloc(1200000, 'a'); tree['Home.md'].modified = ++clock;
  const readsBefore = f.ctl.reads['Home.md'];
  await w.app.openEditor();
  const bad = [];
  check(bad, !w.app.editing, 'the editor opened on a file of 1,200,000 bytes');
  check(bad, f.ctl.reads['Home.md'] === readsBefore, 'whole-file reads to find that out: ' + (f.ctl.reads['Home.md'] - readsBefore));
  check(bad, w.env.el('editNote').textContent.indexOf((1000000).toLocaleString()) !== -1, 'no note telling why Edit did nothing: ' + JSON.stringify(w.env.el('editNote').textContent));
  return bad;
});

t('a folder whose first walk ended under an open editor is still remembered, whole and stamped once the editor closes', async function () {
  const f = fakeFolder('B', { 'Home.md': page('home'), Sub: { 'c.md': page('c'), Deep: { 'd.md': page('d') } } });
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const releaseC = holdStat(f, 'Sub/c.md');
  const opening = w.app.chooseFolder(); await settle();
  await w.app.openEditor(); // allowed to refuse: a fix may keep the editor shut until the walk ends
  const edited = !!w.app.editing;
  releaseC(); await opening; await settle();
  const bad = [];
  if (edited) {
    check(bad, !!w.app.editing, 'the editor was closed by the walk');
    check(bad, w.noteMsg() === null && !w.env.el('refresh').classList.has('scanning'), 'walk over, yet the note or the spinning refresh is still up: note ' + JSON.stringify(w.noteMsg()));
    w.app.cancelEditor(); await settle();
  }
  check(bad, Object.keys(w.app.pages).sort().join() === 'Home,Sub/Deep/d,Sub/c', 'pages once the editor is closed: ' + Object.keys(w.app.pages).sort().join());
  check(bad, !!w.app.stamp, 'no stamp for the poll to compare');
  check(bad, w.env.savedHandle === f.root, 'the folder was never remembered: a reload reopens the folder picked before this one');
  return bad;
});

t('a folder saved into during its first walk ends up whole and remembered', async function () {
  const tree = { 'Home.md': page('home'), Sub: { 'c.md': page('c'), Deep: { 'd.md': page('d') } } };
  const f = fakeFolder('B', tree);
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const releaseC = holdStat(f, 'Sub/c.md');
  const opening = w.app.chooseFolder(); await settle();
  await w.app.openEditor();
  const bad = [];
  if (w.app.editing) {
    w.editor().value = 'home v2'; await w.app.saveEditor(); await settle();
    check(bad, textOf(tree['Home.md']) === 'home v2', 'the save did not reach the disk');
  }
  releaseC(); await opening; await settle();
  await w.app.pollLive(); await settle();
  check(bad, Object.keys(w.app.pages).sort().join() === 'Home,Sub/Deep/d,Sub/c', 'pages after the next poll: ' + Object.keys(w.app.pages).sort().join());
  check(bad, w.env.savedHandle === f.root, 'the folder was never remembered');
  return bad;
});

t('a deep-linked page is never called not found while its folder is still to be listed', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), Sub: { Deep: { 'd.md': page('deep text') } } });
  const w = makeApp({ hash: '#Sub/Deep/d' }); w.env.remembered = f.root;
  w.env.bundled = [{ slug: 'Sub/Deep/d', mtime: 1, src: 'bundled deep' }];
  const releaseSub = holdList(f, ['Sub']);
  const booting = w.app.boot(); await settle();
  const bad = [];
  check(bad, w.app.mode === 'live' && Object.keys(w.app.pages).join() === 'Home', 'setup: only the top folder should be on screen: mode ' + w.app.mode + ', pages ' + Object.keys(w.app.pages).join());
  check(bad, !/NOTFOUND/.test(w.screen()), 'screen while the walk has not reached Sub/Deep: ' + w.screen());
  releaseSub(); await booting; await settle();
  check(bad, /deep text/.test(w.screen()), 'screen after the walk: ' + w.screen());
  return bad;
});

function stressTree() {
  const tree = { 'Home.md': page('home'), 'readme.txt': page('r'), 'huge-page.md': page('h'), 'huge-text.txt': page('h'), 'huge-table.csv': page('h'), 'huge-binary.bin': page(Buffer.from([0, 1])) };
  const names = ['page-1.md', 'page-2.md', 'page-3.md', 'page-4.md', 'page-5.md', 'page-6.md', 'page-7.md', 'notes.txt', 'events.log', 'table.csv'];
  for (let d = 1; d <= 100; d++) {
    const folder = tree['folder-' + d] = {};
    for (let s = 1; s <= 10; s++) { const sub = folder['sub-' + s] = {}; names.forEach(function (n) { sub[n] = page('x'); }); }
  }
  return tree;
}
t('on a folder the size make-stress-folder.js writes, with All text files on, the opening load is still whole in the log after one re-read', async function () {
  const f = fakeFolder('S', stressTree());
  const w = makeApp({ hash: '#Home', showAllText: true }); w.env.pick = async function () { return f.root; };
  w.app.loadBundled(); await w.go('#Home'); await w.app.chooseFolder(); await settle();
  w.app.showLoadLog();
  const bad = [], opening = w.logLines().length, listed = rowsOf(w, 'list folder').length;
  check(bad, listed === 1101, 'setup: listings in the opening load: ' + listed);
  await w.app.forceRefresh(); await settle();
  const lines = w.logLines();
  check(bad, rowsOf(w, 'open folder').length === 1, 'opening load of ' + opening + ' rows, ' + lines.length + ' rows after the re-read: the "open folder" row is gone; the log now starts at ' + JSON.stringify(lines[0]));
  check(bad, rowsOf(w, 'list folder').length === 2202, 'listings kept (1,101 per load, 2,202 wanted): ' + rowsOf(w, 'list folder').length);
  return bad;
});

t('the log of a folder opened while another folder\'s first walk was still statting holds no row of that other folder', async function () {
  const treeA = {}; for (let i = 10; i < 40; i++) treeA['a' + i + '.md'] = page('a' + i);
  const a = fakeFolder('A', treeA), b = fakeFolder('B', { 'Home.md': page('home') });
  const held = []; let holding = true;
  a.ctl.slowStat = function () { return holding ? new Promise(function (r) { held.push(r); }) : null; };
  const w = makeApp({ hash: '#Home' }); w.go('#Home');
  w.env.pick = async function () { return a.root; }; const openingA = w.app.chooseFolder(); await settle();
  w.env.pick = async function () { return b.root; }; const openingB = w.app.chooseFolder(); await settle();
  holding = false; held.splice(0).forEach(function (r) { r(); });
  await openingA; await openingB; await settle();
  w.app.showLoadLog();
  const bad = [], stray = w.logLines().filter(function (l) { return /a\d\d\.md/.test(l); });
  check(bad, w.app.handle === 'B', 'setup: B should be the folder on screen: ' + w.app.handle);
  check(bad, rowsOf(w, 'open folder').length === 1 && / B /.test(rowsOf(w, 'open folder')[0]), 'open folder rows: ' + JSON.stringify(rowsOf(w, 'open folder')));
  check(bad, !stray.length, stray.length + ' rows of folder A in the log of folder B, the first: ' + JSON.stringify(stray[0]));
  return bad;
});

t('a page saved from the editor at over 1 MB is shown capped like any other page over 1 MB', async function () {
  const tree = { 'Home.md': page('small') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.openEditor(); w.editor().value = '# Big\n\n' + 'a'.repeat(1500000) + 'THE END'; await w.app.saveEditor(); await settle();
  const bad = [];
  check(bad, tree['Home.md'].bytes.length === 1500014, 'setup: bytes on disk ' + tree['Home.md'].bytes.length);
  check(bad, !/THE END/.test(w.screen()) && w.screen().length < 1001000, 'right after the save, characters on screen: ' + w.screen().length + ', end of file shown: ' + /THE END/.test(w.screen()));
  await w.app.pollLive(); await settle();
  check(bad, !/THE END/.test(w.screen()) && w.screen().length < 1001000, 'after the next poll, characters on screen: ' + w.screen().length);
  await w.app.openEditor();
  check(bad, !w.app.editing, 'the editor reopened on the 1.5 MB page');
  return bad;
});

t('a first walk that read the whole folder stays live when only the last page render throws', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), Sub: { 'c.md': page('c') } });
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const releaseC = holdStat(f, 'Sub/c.md');
  const opening = w.app.chooseFolder(); await settle();
  let renders = 0, broke = false;
  Object.defineProperty(w.env, 'pageRenders', { get() { return renders; }, set(n) { if (!broke) { broke = true; throw new Error('render broke'); } renders = n; } }); // the next render throws, once
  releaseC(); await opening; await settle();
  const bad = [];
  check(bad, broke, 'setup: no render ran after the walk');
  check(bad, w.app.mode === 'live' && w.app.handle === 'A', 'after a complete walk whose last render threw: mode ' + w.app.mode + ', folder ' + w.app.handle);
  check(bad, Object.keys(w.app.pages).sort().join() === 'Home,Sub/c' && !!w.app.stamp, 'pages ' + Object.keys(w.app.pages).sort().join() + ', stamp ' + JSON.stringify(w.app.stamp));
  return bad;
});

t('a folder whose last page read lands after another folder was opened does not get remembered over that one', async function () {
  const a = fakeFolder('A', { 'Home.md': page('a home') }), b = fakeFolder('B', { 'Home.md': page('b home') });
  const w = makeApp({ hash: '#Home' }); w.go('#Home');
  const saves = []; Object.defineProperty(w.env, 'savedKey', { get() { return saves.length; }, set() { saves.push(w.app.handle); } });
  a.ctl.hold.add('Home.md');
  w.env.pick = async function () { return a.root; }; const openingA = w.app.chooseFolder(); await settle();
  w.env.pick = async function () { return b.root; }; await w.app.chooseFolder(); await settle();
  const bad = [];
  check(bad, w.app.handle === 'B' && saves.length === 1, 'setup: B on screen and remembered once: handle ' + w.app.handle + ', saves ' + saves.length);
  a.releaseAll(); await openingA; await settle();
  check(bad, saves.length === 1, 'A\'s pick wrote the remembered folder again after B had it (' + saves.length + ' writes): A is what a reload opens, B is on screen');
  check(bad, /b home/.test(w.screen()), 'screen: ' + w.screen());
  return bad;
});

t('a page rewritten between its first read and its stat is on screen with the new text while the walk is still running', async function () {
  const tree = { 'Home.md': page('old text'), Sub: { 'c.md': page('c') } }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); w.env.remembered = f.root;
  w.env.bundled = [{ slug: 'Home', mtime: 1, src: 'bundled home' }];
  let homeCalls = 0, releaseHome = null;
  f.ctl.slowStat = function (p) { return p === 'Home.md' && ++homeCalls === 2 ? new Promise(function (r) { releaseHome = r; }) : null; }; // the page read asks for Home.md first and passes; the walk's stat of it is the second getFile and hangs
  const releaseC = holdStat(f, 'Sub/c.md'); f.ctl.hold.add('Home.md');
  const opening = w.app.boot(); await settle();
  const bad = [];
  check(bad, f.ctl.pending.length === 1 && !releaseHome, 'setup: the foreground read should precede the background stat: reads pending ' + f.ctl.pending.length + ', getFile calls ' + homeCalls);
  tree['Home.md'].bytes = Buffer.from('new text'); tree['Home.md'].modified = ++clock;
  f.releaseAll(); await settle();
  check(bad, !!releaseHome, 'the background stat did not resume after the foreground read');
  releaseHome(); await settle();
  check(bad, Object.keys(w.app.pages).sort().join() === 'Home,Sub/c', 'setup: the walk should have listed Sub: ' + Object.keys(w.app.pages).sort().join());
  check(bad, /new text/.test(w.screen()), 'screen while Sub/c.md is still being statted: ' + w.screen());
  releaseC(); await opening; await settle();
  check(bad, /new text/.test(w.screen()), 'screen after the walk: ' + w.screen());
  return bad;
});

t('load log: the opening load\'s own "show folder list" rows are still in the log after many page views', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'Other.md': page('other'), Sub: { 'c.md': page('c') } });
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; };
  w.app.loadBundled(); await w.go('#Home'); await w.app.chooseFolder(); await settle();
  w.app.showLoadLog();
  const bad = [], showsWas = rowsOf(w, 'show folder list').length, walkWas = rowsOf(w, 'list folder').length + rowsOf(w, 'stat file').length, firstWas = w.logLines().slice(0, 4);
  check(bad, showsWas >= 2, 'setup: show rows in the opening load: ' + showsWas);
  for (let i = 0; i < 2100; i++) await w.go(i % 2 ? '#Home' : '#Other');
  await settle();
  check(bad, rowsOf(w, 'open folder').length === 1 && rowsOf(w, 'list folder').length + rowsOf(w, 'stat file').length === walkWas, 'walk rows lost');
  check(bad, rowsOf(w, 'show folder list').length === showsWas, 'after 2,100 page views: "show folder list" rows of the opening load ' + showsWas + ' -> ' + rowsOf(w, 'show folder list').length + '; log starts ' + JSON.stringify(firstWas) + ' -> ' + JSON.stringify(w.logLines().slice(0, 4)) + '; rows ' + w.logLines().length);
  return bad;
});

t('load log: after three re-reads that each found a change, no row of the first two re-reads is left', async function () {
  const tree = { 'Home.md': page('v1') }; const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; };
  w.app.loadBundled(); await w.go('#Home'); await w.app.chooseFolder(); await settle();
  w.app.showLoadLog();
  const bad = [], counts = [];
  for (let i = 2; i <= 4; i++) {
    tree['Home.md'].bytes = Buffer.from('v' + i); tree['Home.md'].modified = ++clock;
    await w.app.forceRefresh(); await settle();
    counts.push(w.logLines().length);
  }
  check(bad, /v4/.test(w.screen()), 'setup: screen ' + w.screen());
  check(bad, rowsOf(w, 'reread folder').length === 1, 'reread rows: ' + rowsOf(w, 'reread folder').length);
  check(bad, counts[0] === counts[1] && counts[1] === counts[2], 'log length after re-read 1, 2, 3: ' + counts.join(', ') + '; log: ' + JSON.stringify(w.logLines()));
  return bad;
});

t('load log: a page read of folder A that lands after folder B was opened writes no row into B\'s log', async function () {
  const a = fakeFolder('A', { 'Home.md': page('a home'), 'Other.md': page('a other') }), b = fakeFolder('B', { 'Home.md': page('b home') });
  const w = makeApp({ hash: '#Home' }); w.go('#Home');
  w.env.pick = async function () { return a.root; }; await w.app.chooseFolder(); await settle();
  const release = holdStat(a, 'Other.md');
  const viewing = w.go('#Other'); await settle(); // the page view's getFile of Other.md hangs
  w.env.pick = async function () { return b.root; }; await w.app.chooseFolder(); await settle();
  release(); await viewing; await settle();
  w.app.showLoadLog();
  const bad = [], stray = w.logLines().filter(function (l) { return /Other\.md/.test(l); });
  check(bad, w.app.handle === 'B', 'setup: handle ' + w.app.handle);
  check(bad, rowsOf(w, 'open folder').length === 1 && / B /.test(rowsOf(w, 'open folder')[0]), 'open folder rows: ' + JSON.stringify(rowsOf(w, 'open folder')));
  check(bad, !stray.length, 'rows of folder A in the log of folder B: ' + JSON.stringify(stray) + '; screen: ' + w.screen());
  return bad;
});

t('a save made during a first walk does not cut the walk short', async function () {
  const tree = { 'Home.md': page('home'), Sub: { 'c.md': page('c'), Deep: { 'd.md': page('d'), Deeper: { 'e.md': page('e') } } } };
  const f = fakeFolder('B', tree);
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const releaseC = holdStat(f, 'Sub/c.md');
  const opening = w.app.chooseFolder(); await settle();
  await w.app.openEditor();
  const bad = [];
  check(bad, !!w.app.editing, 'setup: the editor did not open during the first walk');
  w.editor().value = 'home v2'; await w.app.saveEditor(); await settle();
  check(bad, !w.app.editing && textOf(tree['Home.md']) === 'home v2', 'setup: the save did not land');
  releaseC(); await opening; await settle();
  w.app.showLoadLog();
  check(bad, Object.keys(w.app.pages).sort().join() === 'Home,Sub/Deep/Deeper/e,Sub/Deep/d,Sub/c', 'pages once the walk\'s held stat is released, before any poll: ' + Object.keys(w.app.pages).sort().join());
  check(bad, w.noteMsg() === null && !w.env.el('refresh').classList.has('scanning'), 'nothing is reading, yet: note ' + JSON.stringify(w.noteMsg()) + ', refresh spinning ' + w.env.el('refresh').classList.has('scanning'));
  check(bad, !/abandoned/.test(rowsOf(w, 'open folder')[0]), 'opening load row: ' + JSON.stringify(rowsOf(w, 'open folder')) + '; list rows ' + JSON.stringify(rowsOf(w, 'list folder')));
  await w.app.pollLive(); await settle();
  check(bad, Object.keys(w.app.pages).sort().join() === 'Home,Sub/Deep/Deeper/e,Sub/Deep/d,Sub/c' && !!w.app.stamp && w.noteMsg() === null, 'after the next poll: pages ' + Object.keys(w.app.pages).sort().join() + ', stamp ' + !!w.app.stamp + ', note ' + JSON.stringify(w.noteMsg()));
  check(bad, /home v2/.test(w.screen()), 'screen after the poll: ' + w.screen());
  return bad;
});

async function clickOrder(landing) {
  const tree = { 'Home.md': page('home') };
  for (let i = 1; i <= 12; i++) tree['F' + (i < 10 ? '0' : '') + i] = { 'p.md': page('p'), S: { 'q.md': page('q') } };
  const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '', landingPage: landing }); w.env.pick = async function () { return f.root; }; w.go('');
  const releaseFirst = holdList(f, ['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08']);
  const opening = w.app.chooseFolder(); await settle();
  const shown = w.app.dirs.length;
  w.app.clickFolderRow('F12', false);
  releaseFirst(); await opening; await settle();
  w.app.showLoadLog();
  return { shown: shown, screen: w.screen().slice(0, 40), order: rowsOf(w, 'list folder').map(function (l) { return l.split('  ')[1]; }) };
}
t('with a landing page on screen, the folder clicked open in the sidebar is listed before the folders still waiting their turn', async function () {
  const r = await clickOrder('Home'), bad = [];
  check(bad, r.shown === 12, 'setup: folders on screen at the click: ' + r.shown);
  check(bad, r.order[5] === 'F12', 'listing order: ' + r.order.join(' '));
  return bad;
});
t('on the generated home (landingPage \'\'), the folder clicked open in the sidebar is listed before the folders still waiting their turn', async function () {
  const r = await clickOrder(''), bad = [];
  check(bad, r.shown === 12, 'setup: folders on screen at the click: ' + r.shown + ', screen ' + r.screen);
  check(bad, r.order[5] === 'F12', 'listing order: ' + r.order.join(' '));
  return bad;
});

function deepTree() { return { 'Home.md': page('home'), Sub: { 'c.md': page('c'), Deep: { 'd.md': page('d'), Deeper: { 'e.md': page('e') } } } }; }
const WHOLE = 'Home,Sub/Deep/Deeper/e,Sub/Deep/d,Sub/c';
function pagesOf(w) { return Object.keys(w.app.pages).sort().join(); }
t('a first walk that ended under an open editor leaves the folder whole after Save, without waiting for a poll', async function () {
  const tree = deepTree(), f = fakeFolder('B', tree);
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const releaseC = holdStat(f, 'Sub/c.md');
  const opening = w.app.chooseFolder(); await settle();
  await w.app.openEditor();
  const bad = [];
  check(bad, !!w.app.editing, 'setup: the editor did not open during the first walk');
  releaseC(); await opening; await settle(); // the walk ends while the editor is open
  check(bad, !!w.app.editing, 'setup: the walk closed the editor');
  w.editor().value = 'home v2'; await w.app.saveEditor(); await settle();
  check(bad, !w.app.editing && textOf(tree['Home.md']) === 'home v2', 'setup: the save did not land');
  w.app.showLoadLog();
  check(bad, pagesOf(w) === WHOLE, 'pages after Save, before any poll: ' + pagesOf(w) + '; stamp ' + JSON.stringify(w.app.stamp) + '; note ' + JSON.stringify(w.noteMsg()) + '; refresh spinning ' + w.env.el('refresh').classList.has('scanning') + '; load rows ' + JSON.stringify(rowsOf(w, 'open folder').concat(rowsOf(w, 'reread folder'))));
  check(bad, /home v2/.test(w.screen()), 'screen after Save: ' + w.screen());
  await w.app.pollLive(); await settle();
  check(bad, pagesOf(w) === WHOLE && !!w.app.stamp && w.noteMsg() === null && !w.env.el('refresh').classList.has('scanning'), 'after the next poll: pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp + ', note ' + JSON.stringify(w.noteMsg()));
  check(bad, /home v2/.test(w.screen()), 'screen after the poll: ' + w.screen());
  return bad;
});
t('a first walk that ends while the Save write is still held leaves the folder whole once the write lands, without waiting for a poll', async function () {
  const tree = deepTree(), f = fakeFolder('B', tree);
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const releaseC = holdStat(f, 'Sub/c.md');
  const opening = w.app.chooseFolder(); await settle();
  await w.app.openEditor();
  const bad = [];
  check(bad, !!w.app.editing, 'setup: the editor did not open during the first walk');
  f.ctl.holdWrite.add('Home.md');
  w.editor().value = 'home v2'; const saving = w.app.saveEditor(); await settle();
  check(bad, f.ctl.pendingWrites.length === 1, 'setup: the write is not held: ' + f.ctl.pendingWrites.length);
  releaseC(); await opening; await settle(); // the walk ends while the write is in flight
  f.ctl.holdWrite.clear(); f.ctl.pendingWrites.splice(0).forEach(function (r) { r(); }); await saving; await settle();
  check(bad, !w.app.editing && textOf(tree['Home.md']) === 'home v2', 'setup: the save did not land');
  w.app.showLoadLog();
  check(bad, pagesOf(w) === WHOLE, 'pages after Save, before any poll: ' + pagesOf(w) + '; load rows ' + JSON.stringify(rowsOf(w, 'open folder').concat(rowsOf(w, 'reread folder'))));
  await w.app.pollLive(); await settle();
  check(bad, pagesOf(w) === WHOLE && !!w.app.stamp && w.noteMsg() === null, 'after the next poll: pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp + ', note ' + JSON.stringify(w.noteMsg()));
  check(bad, /home v2/.test(w.screen()), 'screen after the poll: ' + w.screen());
  return bad;
});
t('a second edit, opened and saved after a first walk ended under the first one, still leaves the folder whole without a poll', async function () {
  const tree = deepTree(), f = fakeFolder('B', tree);
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  let releaseC = holdStat(f, 'Sub/c.md');
  const opening = w.app.chooseFolder(); await settle();
  await w.app.openEditor();
  const bad = [];
  releaseC(); await opening; await settle(); // the first walk ends under the editor
  releaseC = holdStat(f, 'Sub/c.md'); // whatever reads the folder next hangs on the same stat
  w.editor().value = 'home v2'; await w.app.saveEditor(); await settle();
  await w.app.openEditor();
  check(bad, !!w.app.editing, 'setup: the second editor did not open');
  releaseC(); await settle(); // a re-read started by the save, if any, ends under the second editor
  w.editor().value = 'home v3'; await w.app.saveEditor(); await settle();
  check(bad, !w.app.editing && textOf(tree['Home.md']) === 'home v3', 'setup: the second save did not land');
  check(bad, pagesOf(w) === WHOLE && /home v3/.test(w.screen()), 'pages after the second Save, before any poll: ' + pagesOf(w) + '; screen ' + w.screen());
  await w.app.pollLive(); await settle();
  check(bad, pagesOf(w) === WHOLE && !!w.app.stamp && w.noteMsg() === null && !w.env.el('refresh').classList.has('scanning') && /home v3/.test(w.screen()), 'after the poll: pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp + ', note ' + JSON.stringify(w.noteMsg()) + ', screen ' + w.screen());
  return bad;
});
async function focusOrder(how) {
  const tree = { 'Home.md': page('home'), 'Zed.md': page('z') };
  for (let i = 1; i <= 12; i++) tree['F' + (i < 10 ? '0' : '') + i] = { 'p.md': page('p'), S: { 'q.md': page('q') } };
  const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  let release, opening, shown, note = '';
  if (how === 'before arrival') {
    const g = holdFirstWalk(f); release = g.release; // the root listing itself hangs: nothing of the folder is on screen yet
    opening = w.app.chooseFolder(); await settle();
    shown = w.app.dirs.length;
    w.app.clickFolderRow('F12', false);
  } else {
    release = holdList(f, ['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08']);
    opening = w.app.chooseFolder(); await settle();
    shown = w.app.dirs.length;
    if (how === 'click') w.app.clickFolderRow('F12', false);
    else {
      await w.app.openEditor(); note = 'editor ' + !!w.app.editing;
      w.app.clickFolderRow('F12', false);
      if (how === 'save') { w.editor().value = 'home v2'; await w.app.saveEditor(); } else w.app.cancelEditor();
      await settle(); note += ', closed ' + !w.app.editing;
    }
  }
  release(); await opening; await settle();
  w.app.showLoadLog();
  return { shown: shown, note: note, order: rowsOf(w, 'list folder').map(function (l) { return l.split('  ')[1]; }) };
}
t('a folder clicked open while editing stays first in line after Save', async function () {
  const r = await focusOrder('save'), bad = [];
  check(bad, r.shown === 12 && r.note === 'editor true, closed true', 'setup: shown ' + r.shown + ', ' + r.note);
  check(bad, r.order[5] === 'F12', 'listing order: ' + r.order.join(' '));
  return bad;
});
t('a folder clicked open before the root listing arrives is the first folder listed after it', async function () {
  const r = await focusOrder('before arrival'), bad = [];
  check(bad, r.shown === 0, 'setup: folders on screen at the click: ' + r.shown);
  check(bad, r.order[1] === 'F12', 'listing order: ' + r.order.join(' '));
  return bad;
});

async function walkEndsUnderEditor() { // deepTree, opened on Home; Edit is clicked while a stat one folder down is still out; the walk then ends with the editor still open
  const tree = deepTree(), f = fakeFolder('B', tree);
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const releaseC = holdStat(f, 'Sub/c.md');
  const opening = w.app.chooseFolder(); await settle();
  await w.app.openEditor();
  const opened = !!w.app.editing;
  w.editor().value = 'my draft';
  releaseC(); await opening; await settle();
  return { w: w, f: f, tree: tree, opened: opened };
}
t('a first walk that ends under an open editor puts the whole folder behind the editor without a second read, and leaves the draft alone', async function () {
  const s = await walkEndsUnderEditor(), w = s.w, bad = [];
  check(bad, s.opened && !!w.app.editing, 'setup: editor opened ' + s.opened + ', still open after the walk ' + !!w.app.editing);
  check(bad, !!w.editor() && w.editor().value === 'my draft', 'the draft after the walk: ' + (w.editor() ? JSON.stringify(w.editor().value) : 'no editor; screen ' + w.screen()));
  check(bad, pagesOf(w) === WHOLE, 'pages behind the open editor: ' + pagesOf(w));
  check(bad, w.app.dirs.join() === 'Sub,Sub/Deep,Sub/Deep/Deeper', 'folders behind the open editor: ' + w.app.dirs.join());
  check(bad, !!w.app.stamp, 'stamp behind the open editor: ' + JSON.stringify(w.app.stamp));
  check(bad, w.env.savedHandle === s.f.root, 'the folder was not remembered');
  check(bad, w.noteMsg() === null && !w.env.el('refresh').classList.has('scanning'), 'walk over, yet the note or the spinning refresh is still up: note ' + JSON.stringify(w.noteMsg()));
  w.app.showLoadLog();
  const open = rowsOf(w, 'open folder');
  check(bad, open.length === 1 && !/not finished|failed|abandoned/.test(open[0]), 'open folder rows: ' + JSON.stringify(open));
  check(bad, rowsOf(w, 'reread folder').length === 0, 'the folder was read a second time: ' + JSON.stringify(rowsOf(w, 'reread folder')));
  await w.app.saveEditor(); await settle();
  check(bad, !w.app.editing && textOf(s.tree['Home.md']) === 'my draft' && /my draft/.test(w.screen()), 'after Save: editing ' + !!w.app.editing + ', disk ' + JSON.stringify(textOf(s.tree['Home.md'])) + ', screen ' + w.screen());
  check(bad, pagesOf(w) === WHOLE && rowsOf(w, 'reread folder').length === 0, 'after Save, before any poll: pages ' + pagesOf(w) + ', re-reads ' + rowsOf(w, 'reread folder').length);
  await w.app.pollLive(); await settle();
  check(bad, pagesOf(w) === WHOLE && !!w.app.stamp && /my draft/.test(w.screen()), 'after the poll: pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp + ', screen ' + w.screen());
  return bad;
});
t('after a first walk ended under the editor, search still covers the text files beside the page being edited', async function () {
  const f = fakeFolder('B', { 'Home.md': page('home'), 'notes.txt': page('needle'), Sub: { 'c.md': page('c') } });
  const w = makeApp({ hash: '#Home', showAllText: true }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const releaseC = holdStat(f, 'Sub/c.md');
  const opening = w.app.chooseFolder(); await settle();
  await w.app.openEditor();
  const bad = [], before = w.app.folderTexts.items.length;
  check(bad, !!w.app.editing, 'setup: the editor did not open during the first walk');
  releaseC(); await opening; await settle();
  check(bad, !!w.app.editing && pagesOf(w) === 'Home,Sub/c', 'setup: editing ' + !!w.app.editing + ', pages ' + pagesOf(w));
  check(bad, w.app.folderTexts.items.map(function (i) { return i.key; }).join() === '/notes.txt', 'searchable text files behind the editor: ' + JSON.stringify(w.app.folderTexts.items.map(function (i) { return i.key; })) + ' (' + before + ' before the walk ended)');
  return bad;
});
t('Cancel after a first walk that ended under the editor shows the page from disk, with the folder whole', async function () {
  const s = await walkEndsUnderEditor(), w = s.w, bad = [];
  w.app.cancelEditor(); await settle();
  check(bad, !w.app.editing && /^PAGE Home /.test(w.screen()) && /\| home$/.test(w.screen()), 'screen after Cancel: ' + w.screen());
  check(bad, textOf(s.tree['Home.md']) === 'home', 'disk after Cancel: ' + textOf(s.tree['Home.md']));
  check(bad, pagesOf(w) === WHOLE && !!w.app.stamp, 'pages ' + pagesOf(w) + ', stamp ' + JSON.stringify(w.app.stamp));
  return bad;
});
t('a folder picked just before Edit is clicked on the old folder\'s page does not replace that folder under the editor', async function () {
  const treeA = { 'Home.md': page('A home') }, a = fakeFolder('A', treeA);
  const treeB = { 'Home.md': page('B home'), 'Only.md': page('only in B') }, b = fakeFolder('B', treeB);
  const w = makeApp({ hash: '#Home' }); await w.app.start(a.root);
  const g = holdFirstWalk(b); w.env.pick = async function () { return b.root; };
  const opening = w.app.chooseFolder(); await settle(); // B's root listing hangs: A is still the folder on screen
  await w.app.openEditor();
  const bad = [];
  check(bad, !!w.app.editing && w.app.handle === 'A', 'setup: editing ' + !!w.app.editing + ', folder ' + w.app.handle);
  w.editor().value = 'draft for A';
  g.release(); await opening; await settle(); // B's first walk ends under A's editor
  check(bad, w.app.handle === 'A' && pagesOf(w) === 'Home', 'folder behind the editor: ' + w.app.handle + ', pages ' + pagesOf(w));
  check(bad, !!w.app.editing && !!w.editor() && w.editor().value === 'draft for A', 'the draft: ' + (w.editor() ? JSON.stringify(w.editor().value) : 'no editor; screen ' + w.screen()));
  await w.app.saveEditor(); await settle();
  check(bad, textOf(treeA['Home.md']) === 'draft for A' && textOf(treeB['Home.md']) === 'B home', 'disk: A ' + JSON.stringify(textOf(treeA['Home.md'])) + ', B ' + JSON.stringify(textOf(treeB['Home.md'])));
  return bad;
});
t('a rescan that ends under an open editor is still dropped, and the change is picked up once the editor closes', async function () {
  const tree = { 'Home.md': page('home'), 'Slow.md': page('s') }, f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  tree['New.md'] = page('new');
  const releaseSlow = holdStat(f, 'Slow.md');
  const r = w.app.forceRefresh(); await settle(); // a rescan hangs on one stat
  await w.app.openEditor(); w.editor().value = 'my draft';
  const bad = [];
  check(bad, !!w.app.editing, 'setup: the editor did not open during the rescan');
  releaseSlow(); await r; await settle(); // the rescan ends under the editor
  check(bad, !!w.app.editing && w.editor().value === 'my draft', 'the draft: ' + (w.editor() ? JSON.stringify(w.editor().value) : 'no editor'));
  check(bad, pagesOf(w) === 'Home,Slow', 'pages behind the editor after the rescan: ' + pagesOf(w));
  w.app.cancelEditor(); await settle();
  check(bad, pagesOf(w) === 'Home,New,Slow', 'pages after Cancel: ' + pagesOf(w));
  return bad;
});
t('a first walk that dies under an open editor leaves the draft alone, and the folder is whole after the next poll however the editor was left', async function () {
  const bad = [];
  for (const exit of ['save', 'link', 'cancel']) {
    const tree = { 'Home.md': page('home'), 'Zed.md': page('z'), Sub: { 'c.md': page('c'), Deep: { 'd.md': page('d') } } }, f = fakeFolder('B', tree);
    const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
    const releaseSub = holdList(f, ['Sub']); f.ctl.failStat.add('Sub/c.md');
    const opening = w.app.chooseFolder(); await settle();
    await w.app.openEditor();
    check(bad, !!w.app.editing, exit + ': setup: the editor did not open during the first walk');
    if (!w.app.editing) continue;
    w.editor().value = 'my draft';
    releaseSub(); await opening; await settle(); // the walk dies under the editor
    check(bad, !!w.app.editing && w.editor().value === 'my draft' && w.app.mode === 'live', exit + ': after the dead walk: editing ' + !!w.app.editing + ', mode ' + w.app.mode);
    check(bad, w.noteMsg() === null && !w.env.el('refresh').classList.has('scanning'), exit + ': walk dead, yet the note or the spinning refresh is still up');
    f.ctl.failStat.clear(); // the share answers again
    if (exit === 'save') await w.app.saveEditor(); else if (exit === 'link') await w.go('#Zed'); else w.app.cancelEditor();
    await settle();
    check(bad, !w.app.editing, exit + ': the editor is still open');
    await w.app.pollLive(); await settle();
    check(bad, pagesOf(w) === 'Home,Sub/Deep/d,Sub/c,Zed' && !!w.app.stamp, exit + ': after the next poll: pages ' + pagesOf(w) + ', stamp ' + JSON.stringify(w.app.stamp));
  }
  return bad;
});
t('a first walk that ended under an open editor leaves the folder whole when the editor is left by a link, without waiting for a poll', async function () {
  const s = await walkEndsUnderEditor(), w = s.w, bad = [];
  check(bad, s.opened && !!w.app.editing, 'setup: editor opened ' + s.opened + ', still open after the walk ' + !!w.app.editing);
  await w.go('#Sub/c'); await settle(); // a sidebar link or Back: hashchange -> route
  check(bad, !w.app.editing, 'setup: the link did not close the editor');
  check(bad, pagesOf(w) === WHOLE, 'pages after leaving by a link, before any poll: ' + pagesOf(w) + '; stamp ' + JSON.stringify(w.app.stamp));
  await w.go('#Sub/Deep/Deeper/e'); await settle();
  check(bad, /^PAGE Sub\/Deep\/Deeper\/e /.test(w.screen()), 'a page of the deepest folder, before any poll: ' + w.screen());
  return bad;
});
t('a first walk that ended under an open editor leaves the folder whole when a link is followed while the Save write is held, without waiting for a poll', async function () {
  const s = await walkEndsUnderEditor(), w = s.w, f = s.f, bad = [];
  check(bad, s.opened && !!w.app.editing, 'setup: editor opened ' + s.opened + ', still open after the walk ' + !!w.app.editing);
  f.ctl.holdWrite.add('Home.md');
  w.editor().value = 'home v2'; const saving = w.app.saveEditor(); await settle();
  check(bad, f.ctl.pendingWrites.length === 1, 'setup: the write is not held: ' + f.ctl.pendingWrites.length);
  await w.go('#Sub/c'); await settle(); // navigation while the write is pending
  check(bad, !w.app.editing, 'setup: the link did not close the editor');
  f.ctl.holdWrite.clear(); f.ctl.pendingWrites.splice(0).forEach(function (r) { r(); }); await saving; await settle();
  check(bad, textOf(s.tree['Home.md']) === 'home v2', 'setup: the save did not land');
  check(bad, pagesOf(w) === WHOLE, 'pages after the write landed, before any poll: ' + pagesOf(w) + '; stamp ' + JSON.stringify(w.app.stamp));
  await w.app.pollLive(); await settle();
  await w.go('#Home'); await settle();
  check(bad, pagesOf(w) === WHOLE && /home v2/.test(w.screen()), 'after the next poll: pages ' + pagesOf(w) + ', Home on screen: ' + w.screen());
  return bad;
});
t('a first walk that ended under an open editor leaves the folder whole when a link is followed while the Save write is held on a share that answers slowly, without waiting for a poll', async function () {
  const s = await walkEndsUnderEditor(), w = s.w, f = s.f, bad = [];
  const releaseC = holdStat(f, 'Sub/c.md'); // whatever reads the folder next hangs on this stat
  f.ctl.holdWrite.add('Home.md');
  w.editor().value = 'home v2'; const saving = w.app.saveEditor(); await settle();
  check(bad, f.ctl.pendingWrites.length === 1, 'setup: the write is not held: ' + f.ctl.pendingWrites.length);
  w.go('#Sub/c'); await settle(); // navigation while the write is pending
  check(bad, !w.app.editing, 'setup: the link did not close the editor');
  f.ctl.holdWrite.clear(); f.ctl.pendingWrites.splice(0).forEach(function (r) { r(); }); await saving; await settle();
  check(bad, textOf(s.tree['Home.md']) === 'home v2', 'setup: the save did not land');
  releaseC(); await settle();
  check(bad, pagesOf(w) === WHOLE, 'pages after the write landed, before any poll: ' + pagesOf(w) + '; stamp ' + JSON.stringify(w.app.stamp));
  check(bad, w.noteMsg() === null && !w.env.el('refresh').classList.has('scanning'), 'nothing is reading, yet the note or the spinning refresh is up: note ' + JSON.stringify(w.noteMsg()));
  return bad;
});

t('load log: the copy button puts every row of the log on the clipboard, one per line, and shows that it did', async function () {
  const f = fakeFolder('A', { 'Home.md': page('v1'), notes: { 'a.md': page('four') } });
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; };
  w.app.loadBundled(); await w.go('#Home'); await w.app.chooseFolder(); await settle();
  const bad = [];
  w.app.copyLoadLog(); await settle();
  check(bad, typeof w.env.clipboard === 'string' && /^\S+  pick folder  A.*\n\S+    open folder  A  \d+ ms  done \+\d+ ms.*\n\S+    list folder  \/  \d+ ms  2 entries  done \+\d+ ms.*\n/.test(w.env.clipboard || ''), 'copied with the panel closed: ' + JSON.stringify((w.env.clipboard || '').slice(0, 120)));
  w.app.showLoadLog();
  check(bad, w.env.clipboard === w.traceLines().join('\n'), 'the clipboard and the panel differ: ' + (w.env.clipboard || '').split('\n').length + ' lines copied, ' + w.traceLines().length + ' rows shown');
  check(bad, w.env.el('loadLogCopy').classList.has('copied'), 'the button does not show that the log was copied');
  return bad;
});

t('known page and text names appear while metadata waits for idle, and opening a page still works', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'notes.txt': page('text'), Sub: { 'code.js': page('source') } });
  const w = makeApp({ hash: '#Missing', showAllText: true }); w.env.pick = async function () { return f.root; }; w.env.timers = [];
  w.app.act(); const opening = w.app.chooseFolder(); await settle();
  w.app.showLoadLog();
  const bad = [];
  check(bad, pagesOf(w) === 'Home' && w.app.files.slice().sort().join() === '/Sub/code.js,/notes.txt', 'names unavailable before metadata: ' + pagesOf(w) + ' ' + w.app.files);
  check(bad, rowsOf(w, 'stat file').length === 0 && !w.app.stamp, 'metadata started while active');
  check(bad, Object.keys(f.ctl.stats).length === 0 && Object.keys(f.ctl.reads).length === 0, 'background search read files while active: ' + JSON.stringify(f.ctl.stats));
  await w.go('#Home'); await settle();
  check(bad, /home/.test(w.screen()), 'opening a page waited for idle: ' + w.screen());
  await w.go('#/notes.txt'); await settle();
  check(bad, /text/.test(w.screen()) && !f.ctl.stats['Sub/code.js'], 'opening selected text waited for idle or read sibling metadata');
  w.app.pause(); await opening; await settle();
  check(bad, !!w.app.stamp && rowsOf(w, 'stat file').length === 3, 'idle metadata did not finish');
  return bad;
});

t('refreshes and polls defer metadata while active and detect external changes after idle', async function () {
  const tree = { 'Home.md': page('before'), 'notes.txt': page('text') }, f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home', showAllText: true }); w.env.timers = []; await w.app.start(f.root); await settle();
  const before = { ...f.ctl.stats };
  tree['Home.md'] = page('after');
  w.app.act(); let finished = false;
  const refresh = Promise.resolve(w.app.forceRefresh()).then(function () { finished = true; }); await settle();
  const bad = [];
  check(bad, !finished && JSON.stringify(f.ctl.stats) === JSON.stringify(before), 'refresh checked metadata while active: ' + JSON.stringify(f.ctl.stats));
  w.app.pause(); await refresh; await settle();
  check(bad, /after/.test(w.screen()), 'idle refresh missed external edit: ' + w.screen());
  tree['Home.md'] = page('latest');
  const next = JSON.stringify(f.ctl.stats);
  w.app.act(); await w.app.pollLive(); await settle();
  check(bad, JSON.stringify(f.ctl.stats) === next && /after/.test(w.screen()), 'poll checked metadata while active');
  w.app.pause(); await w.app.pollLive(); await settle();
  check(bad, /latest/.test(w.screen()), 'idle poll missed external edit: ' + w.screen());
  return bad;
});

t('a poll already running stops starting metadata requests when activity resumes', async function () {
  const tree = { 'Home.md': page('home') };
  for (let i = 0; i < 20; i++) tree['page' + i + '.md'] = page('text');
  const f = fakeFolder('A', tree), w = makeApp({ hash: '#Home' }); w.env.timers = [];
  await w.app.start(f.root); await settle();
  const held = []; f.ctl.slowStat = function () { return new Promise(function (done) { held.push(done); }); };
  const polling = w.app.pollLive(); await settle();
  const count = function () { return Object.values(f.ctl.stats).reduce(function (sum, n) { return sum + n; }, 0); };
  const before = count(), bad = [];
  check(bad, held.length === 4, 'setup: metadata calls in flight ' + held.length);
  w.app.act(); f.ctl.slowStat = null; held.splice(0).forEach(function (done) { done(); }); await settle();
  check(bad, count() === before, 'poll started more metadata requests during activity: ' + before + ' -> ' + count());
  await w.go('#page0'); await settle();
  check(bad, /text/.test(w.screen()), 'background metadata blocked an explicit page read');
  const afterUserRead = count();
  w.app.pause(); await polling; await settle();
  check(bad, count() > afterUserRead, 'poll did not resume on idle');
  return bad;
});

t('editor background polls wait for idle but opening and saving remain immediate', async function () {
  const tree = { 'Home.md': page('before') }, f = fakeFolder('A', tree), w = makeApp({ hash: '#Home' });
  w.env.timers = []; await w.app.start(f.root); await settle();
  w.app.act(); await w.app.openEditor();
  const before = f.ctl.stats['Home.md'], bad = [];
  check(bad, !!w.app.editing, 'opening editor waited for idle');
  await w.app.pollLive();
  check(bad, f.ctl.stats['Home.md'] === before, 'editor background poll checked metadata while typing');
  w.app.pause(); await w.app.pollLive();
  check(bad, f.ctl.stats['Home.md'] > before, 'editor poll did not resume when idle');
  w.app.act(); w.editor().value = 'saved while active'; await w.app.saveEditor();
  check(bad, textOf(tree['Home.md']) === 'saved while active', 'save waited for idle');
  return bad;
});

t('leaving live mode cancels search and metadata work waiting for idle', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'notes.txt': page('text') });
  const w = makeApp({ hash: '#Missing', showAllText: true }); w.env.timers = []; w.env.pick = async function () { return f.root; };
  w.app.act(); const opening = w.app.chooseFolder(); await settle();
  const bad = [];
  check(bad, w.app.files.indexOf('/notes.txt') !== -1, 'setup: known file not listed');
  w.app.leaveLive(); w.app.pause(); await opening; await settle();
  check(bad, w.app.mode === 'bundled' && Object.keys(f.ctl.stats).length === 0 && Object.keys(f.ctl.reads).length === 0, 'cancelled work read old files: ' + JSON.stringify(f.ctl.stats));
  return bad;
});

t('unknown extensions share one in-flight content verdict across case and folders', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'first.memo': page('text'), Sub: { 'second.MEMO': page(Buffer.from([0, 1])) }, 'first.opaque': page(Buffer.from([0, 1])), 'second.OPAQUE': page('text'), README: page('text'), LICENSE: page(Buffer.from([0, 1])), 'trailing.': page('text'), 'another.': page(Buffer.from([0, 1])) });
  f.ctl.holdSamples = true;
  const w = makeApp({ hash: '#Home', showAllText: true }); w.env.pick = async function () { return f.root; };
  const opening = w.app.chooseFolder(); await settle();
  const bad = [];
  check(bad, f.ctl.heldSamples.length > 0 && f.ctl.heldSamples.length <= 4, 'sample reads exceeded the four-call budget: ' + f.ctl.heldSamples.length);
  f.ctl.holdSamples = false; f.ctl.heldSamples.splice(0).forEach(function (done) { done(); }); await opening; await settle();
  check(bad, w.app.files.slice().sort().join() === '/README,/Sub/second.MEMO,/first.memo,/trailing.', 'shared verdicts or extensionless results: ' + w.app.files.slice().sort().join());
  check(bad, !f.ctl.samples['Sub/second.MEMO'] && !f.ctl.samples['second.OPAQUE'], 'duplicate extension reads: ' + JSON.stringify(f.ctl.samples));
  check(bad, Object.values(f.ctl.samples).reduce(function (sum, count) { return sum + count; }, 0) === 6, 'expected one read per extension plus four extensionless files: ' + JSON.stringify(f.ctl.samples));
  return bad;
});

t('extension verdicts survive refreshes and additions but reset when the same folder is picked again', async function () {
  const tree = { 'Home.md': page('home'), 'first.memo': page('text') }, f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home', showAllText: true }); w.env.pick = async function () { return f.root; };
  await w.app.chooseFolder(); await settle();
  tree['first.memo'] = page(Buffer.from([0, 1])); tree['new.MEMO'] = page(Buffer.from([0, 1]));
  await w.app.forceRefresh(); await settle();
  const bad = [];
  check(bad, w.app.files.slice().sort().join() === '/first.memo,/new.MEMO', 'refresh lost the extension verdict: ' + w.app.files);
  check(bad, f.ctl.samples['first.memo'] === 1 && !f.ctl.samples['new.MEMO'], 'refresh read content again: ' + JSON.stringify(f.ctl.samples));
  await w.app.chooseFolder(); await settle();
  check(bad, w.app.files.length === 0 && f.ctl.samples['first.memo'] === 2, 'reopening the same handle kept its old verdict: ' + w.app.files + ' ' + JSON.stringify(f.ctl.samples));
  tree['first.memo'] = page('text again');
  w.app.leaveLive(); await w.app.chooseFolder(); await settle();
  check(bad, w.app.files.slice().sort().join() === '/first.memo,/new.MEMO' && f.ctl.samples['first.memo'] === 3, 'leaving and reopening retained the binary verdict: ' + w.app.files);
  const other = fakeFolder('B', { 'Home.md': page('other'), 'other.memo': page(Buffer.from([0, 1])) });
  w.env.pick = async function () { return other.root; }; await w.app.chooseFolder(); await settle();
  check(bad, w.app.files.length === 0 && other.ctl.samples['other.memo'] === 1, 'another folder inherited the verdict: ' + w.app.files);
  return bad;
});

t('reopening an unchanged folder keeps its new per-file cache for later refreshes', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), README: page('text'), 'one.memo': page('text') });
  const w = makeApp({ hash: '#Home', showAllText: true }); w.env.pick = async function () { return f.root; };
  await w.app.chooseFolder(); await settle();
  await w.app.chooseFolder(); await settle();
  const before = f.ctl.samples.README;
  await w.app.forceRefresh(); await settle();
  const bad = [];
  check(bad, before === 2 && f.ctl.samples.README === before, 'refresh lost the reopened folder cache: ' + JSON.stringify(f.ctl.samples));
  return bad;
});

t('a failed shared sample is not kept as a verdict, and a file that joined it samples itself', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'first.memo': page('text'), 'second.memo': page('text') });
  f.ctl.failSampleOnce.add('first.memo');
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  const bad = [];
  check(bad, w.app.files.join() === '/second.memo' && f.ctl.samples['first.memo'] === 1 && f.ctl.samples['second.memo'] === 1, 'after the failed sample: ' + w.app.files + ' ' + JSON.stringify(f.ctl.samples));
  await w.app.forceRefresh(); await settle();
  check(bad, w.app.files.slice().sort().join() === '/first.memo,/second.memo' && f.ctl.samples['first.memo'] === 1 && f.ctl.samples['second.memo'] === 1, 'after a refresh: ' + w.app.files + ' ' + JSON.stringify(f.ctl.samples));
  return bad;
});

t('one hundred files of one unknown extension cost one sample read', async function () {
  const tree = { 'Home.md': page('home') };
  for (let i = 0; i < 100; i++) tree['file' + i + '.memo'] = page('text');
  const f = fakeFolder('A', tree), w = makeApp({ hash: '#Home', showAllText: true });
  await w.app.start(f.root); await settle();
  const bad = [];
  check(bad, w.app.files.length === 100, 'files listed: ' + w.app.files.length);
  check(bad, Object.values(f.ctl.samples).reduce(function (sum, count) { return sum + count; }, 0) === 1, 'content reads: ' + JSON.stringify(f.ctl.samples));
  return bad;
});

t('with All text files on, the file name decides first: images and known binary files cost nothing, known text files cost one stat, and only a file whose extension says nothing is sampled', async function () {
  const binary = page(Buffer.from([0, 1, 2]));
  const f = fakeFolder('A', { 'Home.md': page('home'), 'pic.png': binary, 'pack.zip': binary, 'manual.pdf': binary, 'notes.txt': page('n'), 'query.sql': page('select 1'), 'data.csv': page('a,b'), 'memo.xyz': page('plain words'), 'blob.opaque': binary, 'README': page('read me') });
  const w = makeApp({ hash: '#Home', showAllText: true }); w.env.pick = async function () { return f.root; };
  w.app.loadBundled(); await w.go('#Home'); await w.app.chooseFolder(); await settle();
  w.app.showLoadLog();
  const bad = [], named = function (step) { return rowsOf(w, step).map(function (l) { return l.split('  ')[1]; }).sort().join(); };
  check(bad, named('stat file') === 'Home.md,README,blob.opaque,data.csv,memo.xyz,notes.txt,query.sql', 'files statted: ' + named('stat file'));
  check(bad, named('read first 4 KB') === 'README,blob.opaque,memo.xyz', 'files sampled: ' + named('read first 4 KB'));
  check(bad, w.app.files.slice().sort().join() === '/README,/data.csv,/memo.xyz,/notes.txt,/query.sql', 'text files listed: ' + w.app.files.slice().sort().join());
  check(bad, !!w.app.images['pic.png'], 'the image is no longer known to pages');
  const stamp = await w.app.folderStamp(f.root);
  check(bad, /pic\.png:0/.test(stamp) && /pack\.zip:0/.test(stamp) && /manual\.pdf:0/.test(stamp) && /\npic\.png\n/.test(stamp) && /notes\.txt/.test(stamp), 'the poll\'s stamp: ' + JSON.stringify(stamp));
  return bad;
});

t('with All text files on, no file is sampled before every folder is listed and every file statted, and the pages are whole on screen while the samples run', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'top.xyz': page('t'), Sub: { 'c.md': page('c'), 'mid.xyz': page('m'), Deep: { 'd.md': page('d'), 'low.xyz': page('l') } } });
  f.ctl.holdSamples = true;
  const w = makeApp({ hash: '#Home', showAllText: true }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const opening = w.app.chooseFolder(); await settle();
  w.app.showLoadLog();
  const bad = [], kinds = w.logLines().map(function (l) { return l.split('  ')[0]; });
  const firstSample = kinds.indexOf('read first 4 KB'), lastWalk = Math.max(kinds.lastIndexOf('list folder'), kinds.lastIndexOf('stat file'));
  check(bad, f.ctl.heldSamples.length === 1, 'setup: samples in flight: ' + f.ctl.heldSamples.length);
  check(bad, rowsOf(w, 'list folder').length === 3 && rowsOf(w, 'stat file').length === 6, 'listings ' + rowsOf(w, 'list folder').length + ', stats ' + rowsOf(w, 'stat file').length + ' before the first sample landed');
  check(bad, firstSample > lastWalk, 'a sample started at row ' + firstSample + ', before the last listing or stat at row ' + lastWalk);
  check(bad, Object.keys(w.app.pages).sort().join() === 'Home,Sub/Deep/d,Sub/c', 'pages on screen while the samples hang: ' + Object.keys(w.app.pages).sort().join());
  f.ctl.holdSamples = false; f.ctl.heldSamples.splice(0).forEach(function (r) { r(); }); await opening; await settle();
  check(bad, w.app.files.slice().sort().join() === '/Sub/Deep/low.xyz,/Sub/mid.xyz,/top.xyz' && !!w.app.stamp, 'after the samples: files ' + w.app.files.slice().sort().join() + ', stamp ' + !!w.app.stamp);
  return bad;
});

t('a page opened while the walk has stats queued is read before the stats still waiting their turn', async function () {
  const tree = { 'Home.md': page('home'), 'Other.md': page('other text'), big: {} };
  for (let i = 10; i < 30; i++) tree.big['p' + i + '.md'] = page('x');
  const f = fakeFolder('A', tree), held = [];
  f.ctl.slowStat = function (p) { return /^big\//.test(p) ? new Promise(function (r) { held.push(r); }) : null; };
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const opening = w.app.chooseFolder(); await settle();
  const bad = [];
  check(bad, held.length === 4, 'setup: stats in flight: ' + held.length);
  w.go('#Other'); await settle();
  held.splice(0, 1).forEach(function (r) { r(); }); await settle();
  w.app.showLoadLog();
  const started = w.logLines().map(function (l) { return l.split('  ').slice(0, 2).join(' '); }).filter(function (step) { return /^(stat file big\/|read page Other)/.test(step); });
  check(bad, started[4] === 'read page Other.md', 'what took the first free slot after 4 stats: ' + started[4]);
  f.ctl.slowStat = null; held.splice(0).forEach(function (r) { r(); }); await opening; await settle();
  check(bad, /other text/.test(w.screen()) && Object.keys(w.app.pages).length === 22, 'screen: ' + w.screen().slice(0, 60) + ', pages ' + Object.keys(w.app.pages).length);
  return bad;
});

t('a page three folders down shows while a file of a folder higher up is still being statted', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), Other: { 'o.md': page('o') }, Sub: { Deep: { 'd.md': page('deep text') } } });
  const w = makeApp({ hash: '#Sub/Deep/d' }); w.env.pick = async function () { return f.root; }; w.go('#Sub/Deep/d');
  const releaseO = holdStat(f, 'Other/o.md');
  const opening = w.app.chooseFolder(); await settle();
  const bad = [];
  check(bad, /deep text/.test(w.screen()), 'screen while Other/o.md is still being statted: ' + w.screen());
  releaseO(); await opening; await settle();
  check(bad, pagesOf(w) === 'Home,Other/o,Sub/Deep/d' && !!w.app.stamp, 'after the walk: ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  return bad;
});

t('the folder of the page you are on is listed before the stats of other folders still waiting their turn', async function () {
  const tree = { 'Home.md': page('home'), big: {}, Up: { Wanted: { 'w.md': page('wanted text') } } };
  for (let i = 10; i < 50; i++) tree.big['p' + i + '.md'] = page('x');
  const f = fakeFolder('A', tree), held = [];
  f.ctl.slowStat = function (p) { return /^big\//.test(p) ? new Promise(function (r) { held.push(r); }) : null; };
  const w = makeApp({ hash: '#Up/Wanted/w' }); w.env.pick = async function () { return f.root; }; w.go('#Up/Wanted/w');
  const releaseUp = holdList(f, ['Up']);
  const opening = w.app.chooseFolder(); await settle();
  const bad = [];
  w.app.showLoadLog();
  check(bad, held.length === 3 && rowsOf(w, 'list folder').length === 3, 'setup: the listing of Up and 3 stats of big should hold the share: stats held ' + held.length + ', listings ' + JSON.stringify(rowsOf(w, 'list folder')));
  releaseUp(); await settle();
  const started = w.logLines().map(function (l) { return l.split('  ').slice(0, 2).join(' '); }).filter(function (step) { return /^(stat file big\/|list folder Up\/Wanted)/.test(step); });
  check(bad, started[3] === 'list folder Up/Wanted', 'what took the slot the listing of Up gave back, after 3 stats: ' + started[3]);
  f.ctl.slowStat = null; held.splice(0).forEach(function (r) { r(); }); await opening; await settle();
  check(bad, /wanted text/.test(w.screen()) && Object.keys(w.app.pages).length === 42, 'screen: ' + w.screen().slice(0, 60) + ', pages ' + Object.keys(w.app.pages).length);
  return bad;
});

async function openHeldWalk(tree, held) {
  const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const release = holdList(f, [held]);
  const opening = w.app.chooseFolder(); await settle();
  return { f: f, w: w, release: release, opening: opening };
}
t('a page created while the folder is still being read is listed and opens at once', async function () {
  const o = await openHeldWalk({ 'Home.md': page('home'), Slow: { 's.md': page('s') } }, 'Slow'), w = o.w, bad = [];
  const made = await w.app.createEntry(o.f.root, true, '', 'New');
  await w.app.showChange(['']); await w.go('#' + made.slug); await settle();
  check(bad, pagesOf(w) === 'Home,New' && !w.app.stamp, 'while Slow is still being listed: pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  check(bad, /^PAGE New/.test(w.screen()), 'screen: ' + w.screen());
  o.release(); await o.opening; await settle();
  check(bad, pagesOf(w) === 'Home,New,Slow/s' && !!w.app.stamp, 'after the walk: pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  return bad;
});

t('a folder deleted while its subfolder is still being listed is gone at once and stays gone, whether that listing then answers or fails', async function () {
  const bad = [];
  for (const listing of ['answers', 'fails']) {
    const o = await openHeldWalk({ 'Home.md': page('home'), Keep: { 'k.md': page('k') }, Gone: { 'g.md': page('g'), 'pic.png': page('p'), Inner: { 'i.md': page('i') } } }, 'Gone/Inner'), w = o.w;
    check(bad, pagesOf(w) === 'Gone/g,Home,Keep/k' && !!w.app.images['Gone/pic.png'], listing + ': setup: pages ' + pagesOf(w) + ', images ' + Object.keys(w.app.images).join());
    await w.app.deleteEntry(o.f.root, 'folder', 'Gone');
    await w.app.showChange(['']); await settle();
    check(bad, pagesOf(w) === 'Home,Keep/k' && w.app.dirs.join() === 'Keep' && !Object.keys(w.app.images).length, listing + ': right after the delete: pages ' + pagesOf(w) + ', folders ' + w.app.dirs.join() + ', images ' + Object.keys(w.app.images).join());
    o.release(listing === 'fails'); await o.opening; await settle();
    check(bad, w.app.mode === 'live' && pagesOf(w) === 'Home,Keep/k' && w.app.dirs.join() === 'Keep' && !!w.app.stamp, listing + ': after the walk: mode ' + w.app.mode + ', pages ' + pagesOf(w) + ', folders ' + w.app.dirs.join() + ', stamp ' + !!w.app.stamp);
  }
  return bad;
});

t('a page deleted while its stat is still out does not end the walk when that stat then fails', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), Sub: { 'c.md': page('c'), 'd.md': page('d') } });
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const releaseC = holdStat(f, 'Sub/c.md');
  const opening = w.app.chooseFolder(); await settle();
  const bad = [];
  check(bad, pagesOf(w) === 'Home,Sub/c,Sub/d' && !w.app.stamp, 'setup: pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  await w.app.deleteEntry(f.root, 'page', 'Sub/c');
  await w.app.showChange(['Sub']); await settle();
  check(bad, pagesOf(w) === 'Home,Sub/d' && !w.app.stamp, 'right after the delete: pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  releaseC(true); await opening; await settle();
  check(bad, w.app.mode === 'live' && pagesOf(w) === 'Home,Sub/d' && !!w.app.stamp, 'after the walk: mode ' + w.app.mode + ', pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  return bad;
});

t('a folder renamed while the folder is still being read shows under its new name with its pages', async function () {
  const o = await openHeldWalk({ 'Home.md': page('home'), Slow: { 's.md': page('s') }, Sub: { 'c.md': page('c'), Deep: { 'd.md': page('d') } } }, 'Slow'), w = o.w, bad = [];
  await w.app.moveEntry(o.f.root, 'folder', 'Sub', '', 'Renamed');
  await w.app.showChange(['']); await settle();
  check(bad, pagesOf(w) === 'Home,Renamed/Deep/d,Renamed/c' && w.app.dirs.join() === 'Renamed,Renamed/Deep,Slow' && !w.app.stamp, 'while Slow is still being listed: pages ' + pagesOf(w) + ', folders ' + w.app.dirs.join() + ', stamp ' + !!w.app.stamp);
  o.release(); await o.opening; await settle();
  check(bad, pagesOf(w) === 'Home,Renamed/Deep/d,Renamed/c,Slow/s' && !!w.app.stamp, 'after the walk: pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  return bad;
});

t('a page created while the walk is showing its last page is listed without waiting for a poll', async function () {
  const tree = { 'Home.md': page('home') }, f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  f.ctl.hold.add('Home.md');
  const opening = w.app.chooseFolder(); await settle();
  await w.app.createEntry(f.root, true, '', 'New');
  const shown = w.app.showChange(['']); await settle();
  f.releaseAll(); await opening; await shown; await settle();
  const bad = [];
  check(bad, pagesOf(w) === 'Home,New' && !!w.app.stamp, 'pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  return bad;
});

t('two pages created one right after the other are both listed without waiting for a poll', async function () {
  const tree = { 'Home.md': page('home') }, f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); await w.app.start(f.root);
  await w.app.createEntry(f.root, true, '', 'One'); await w.app.showChange(['']);
  await w.app.createEntry(f.root, true, '', 'Two'); await w.app.showChange(['']);
  await settle();
  const bad = [];
  check(bad, pagesOf(w) === 'Home,One,Two', 'pages ' + pagesOf(w));
  return bad;
});

t('a change made while the folder is still being read leaves the page and image names completion draws on whole, and an image already read is not read again', async function () {
  const o = await openHeldWalk({ 'Home.md': page('home'), 'pic.png': page('pdata'), Slow: { 's.md': page('s') }, Sub: { 'c.md': page('c'), 'shot.png': page('sdata') } }, 'Slow'), w = o.w, bad = [];
  const before = w.app.images['pic.png'];
  await w.app.imageBytes('pic.png', before);
  await w.app.createEntry(o.f.root, true, '', 'New');
  await w.app.showChange(['']); await settle();
  check(bad, pagesOf(w) === 'Home,New,Sub/c' && Object.keys(w.app.images).sort().join() === 'Sub/shot.png,pic.png', 'names after the change: pages ' + pagesOf(w) + ', images ' + Object.keys(w.app.images).sort().join());
  const after = w.app.images['pic.png'];
  check(bad, after === before && await w.app.imageBytes('pic.png', after) === 'data:pdata' && o.f.ctl.reads['pic.png'] === 1, 'the image read before the change: same entry ' + (after === before) + ', reads ' + o.f.ctl.reads['pic.png']);
  o.release(); await o.opening; await settle();
  check(bad, Object.keys(w.app.images).sort().join() === 'Sub/shot.png,pic.png' && w.app.images['pic.png'] === before && o.f.ctl.reads['pic.png'] === 1 && !o.f.ctl.reads['Sub/shot.png'], 'after the walk: images ' + Object.keys(w.app.images).sort().join() + ', reads of pic.png ' + o.f.ctl.reads['pic.png'] + ', of Sub/shot.png ' + o.f.ctl.reads['Sub/shot.png']);
  return bad;
});

function nestedTree() { return { 'Home.md': page('home'), A: { 'a.md': page('a'), A2: { 'a2.md': page('a2'), A3: { 'a3.md': page('a3') } } }, B: { 'b.md': page('b'), B2: { 'b2.md': page('text of b2') } } }; }
async function openWhileBusy(tree) {
  const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.env.timers = []; w.go('#Home');
  w.app.act();
  const opening = w.app.chooseFolder(); await settle();
  return { f: f, w: w, opening: opening };
}
t('while you are busy a freshly picked folder reads only its top folder and the folders in it; the rest is read once you pause', async function () {
  const o = await openWhileBusy(nestedTree()), w = o.w, bad = [];
  check(bad, pagesOf(w) === 'A/a,B/b,Home' && w.app.dirs.join() === 'A,A/A2,B,B/B2' && !w.app.stamp, 'while busy: pages ' + pagesOf(w) + ', folders ' + w.app.dirs.join() + ', stamp ' + !!w.app.stamp);
  w.app.pause(); await o.opening; await settle();
  check(bad, pagesOf(w) === 'A/A2/A3/a3,A/A2/a2,A/a,B/B2/b2,B/b,Home' && !!w.app.stamp, 'after the pause: pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  return bad;
});

t('while you are busy the folder of the page you open is read at once, with the folders in it, and nothing else', async function () {
  const o = await openWhileBusy(nestedTree()), w = o.w, bad = [];
  w.app.act(); w.go('#A/A2/a2'); await settle();
  check(bad, /^PAGE A\/A2\/a2/.test(w.screen()), 'screen: ' + w.screen());
  check(bad, pagesOf(w) === 'A/A2/A3/a3,A/A2/a2,A/a,B/b,Home' && !w.app.stamp, 'while busy: pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  w.app.pause(); await o.opening; await settle();
  check(bad, pagesOf(w) === 'A/A2/A3/a3,A/A2/a2,A/a,B/B2/b2,B/b,Home' && !!w.app.stamp, 'after the pause: pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  return bad;
});

t('while you are busy a folder unfolded in the sidebar is read at once', async function () {
  const o = await openWhileBusy(nestedTree()), w = o.w, bad = [];
  w.app.act(); w.app.clickFolderRow('B/B2', false); await settle();
  check(bad, pagesOf(w) === 'A/a,B/B2/b2,B/b,Home' && !w.app.stamp, 'while busy: pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  w.app.pause(); await o.opening; await settle();
  return bad;
});

t('a re-read of a folder already open waits for idle before applying metadata changes', async function () {
  const tree = nestedTree(), f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); w.env.timers = []; await w.app.start(f.root);
  tree.A.A2.A3['new.md'] = page('n');
  w.app.act(); const refreshing = w.app.forceRefresh(); await settle();
  const bad = [];
  check(bad, !w.app.pages['A/A2/A3/new'], 'refresh applied before idle');
  w.app.pause(); await refreshing; await settle();
  check(bad, !!w.app.pages['A/A2/A3/new'], 'pages after the re-read, with no pause: ' + pagesOf(w));
  return bad;
});

t('a folder is marked not read yet until its own files are in, whatever the state of the folders inside it', async function () {
  const o = await openWhileBusy(nestedTree()), w = o.w, bad = [];
  check(bad, w.app.unread === 'A,A/A2,B,B/B2', 'while busy, top folders read: not read yet ' + w.app.unread);
  const releaseA2 = holdStat(o.f, 'A/A2/a2.md');
  w.app.act(); w.app.clickFolderRow('A/A2', false); await settle();
  check(bad, w.app.unread === 'A,A/A2,A/A2/A3,B,B/B2' && !!w.app.pages['A/A2/a2'], 'A/A2 listed, one of its files still being statted: not read yet ' + w.app.unread + ', pages ' + pagesOf(w));
  releaseA2(); await settle();
  check(bad, w.app.unread === 'A,A/A2,A/A2/A3,B,B/B2', 'A/A2 and the folder in it read: not read yet ' + w.app.unread);
  w.app.pause(); await o.opening; await settle();
  check(bad, w.app.unread === '' && !!w.app.stamp, 'after the walk: not read yet ' + JSON.stringify(w.app.unread) + ', stamp ' + !!w.app.stamp);
  w.app.leaveLive();
  check(bad, w.app.unread === '', 'back on the bundled snapshot: not read yet ' + JSON.stringify(w.app.unread));
  return bad;
});

t('a folder deleted before it was read leaves no not-read-yet mark behind', async function () {
  const o = await openWhileBusy(nestedTree()), w = o.w, bad = [];
  await w.app.deleteEntry(o.f.root, 'folder', 'B/B2');
  await w.app.showChange(['B']); await settle();
  check(bad, w.app.unread === 'A,A/A2,B' && w.app.dirs.join() === 'A,A/A2,B', 'after the delete: not read yet ' + w.app.unread + ', folders ' + w.app.dirs.join());
  w.app.pause(); await o.opening; await settle();
  return bad;
});

function busyOpen(tree) {
  const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.env.bundled = [{ slug: 'Home', mtime: 1, src: 'bundled home' }]; w.go('#Home');
  return { f: f, w: w };
}
t('a page deleted while its stat is still out, and that stat failing before the folder is listed again, does not end the walk', async function () {
  const o = busyOpen({ 'Home.md': page('home'), Sub: { 'a.md': page('a'), 'b.md': page('b') }, Slow: { 's.md': page('s') } }), w = o.w, f = o.f, bad = [];
  const releaseA = holdStat(f, 'Sub/a.md');
  const opening = w.app.chooseFolder(); await settle();
  await w.app.deleteEntry(f.root, 'page', 'Sub/a');
  const releaseList = holdList(f, ['Sub']);
  const shown = w.app.showChange(['Sub']); await settle();
  releaseA(true); await settle();
  releaseList(); await shown; await opening; await settle();
  check(bad, w.app.mode === 'live' && pagesOf(w) === 'Home,Slow/s,Sub/b' && !!w.app.stamp, 'after the walk: mode ' + w.app.mode + ', pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  return bad;
});

t('a folder deleted while a stat inside it is still out does not end the walk when that stat fails', async function () {
  const o = busyOpen({ 'Home.md': page('home'), Sub: { 'a.md': page('a') }, Other: { 'o.md': page('o') } }), w = o.w, f = o.f, bad = [];
  const releaseA = holdStat(f, 'Sub/a.md');
  const opening = w.app.chooseFolder(); await settle();
  await w.app.deleteEntry(f.root, 'folder', 'Sub');
  const shown = w.app.showChange(['']);
  releaseA(true); await settle();
  await shown; await opening; await settle();
  check(bad, w.app.mode === 'live' && pagesOf(w) === 'Home,Other/o' && w.app.dirs.join() === 'Other' && !!w.app.stamp, 'after the walk: mode ' + w.app.mode + ', pages ' + pagesOf(w) + ', folders ' + w.app.dirs.join() + ', stamp ' + !!w.app.stamp);
  return bad;
});

t('a page opened while four other folders are being statted has its folder listed at the first answer from the share, however many stats are still out', async function () {
  const tree = { 'Home.md': page('home') };
  for (let i = 1; i <= 8; i++) tree['F' + i] = { 'p.md': page('p'), 'q.md': page('q') };
  tree.Z = { 'z.md': page('z'), Deep: { 'd.md': page('deep text') } };
  const o = busyOpen(tree), w = o.w, f = o.f, bad = [], held = [];
  let holding = true;
  f.ctl.slowStat = function (p) { return holding && /^F\d\//.test(p) ? new Promise(function (r) { held.push(r); }) : null; };
  const opening = w.app.chooseFolder(); await settle();
  check(bad, held.length === 4 && !w.app.stamp, 'setup: 4 stats of the F folders should hold the share: ' + held.length);
  w.go('#Z/Deep/d'); await settle();
  held.splice(0, 1).forEach(function (r) { r(); }); await settle();
  check(bad, /deep text/.test(w.screen()) && !w.app.stamp, 'screen after one stat came back, the walk still running (stamp ' + !!w.app.stamp + '): ' + w.screen());
  holding = false; held.splice(0).forEach(function (r) { r(); }); await opening; await settle();
  return bad;
});

t('a page created in a folder is listed as soon as that folder is listed again, before its other files are statted again', async function () {
  const o = busyOpen({ 'Home.md': page('home'), Slow: { 's.md': page('s') }, Sub: { 'old.md': page('old') } }), w = o.w, f = o.f, bad = [];
  const releaseSlow = holdList(f, ['Slow']);
  const opening = w.app.chooseFolder(); await settle();
  const releaseOld = holdStat(f, 'Sub/old.md');
  await w.app.createEntry(f.root, true, 'Sub', 'New');
  let shown = false; w.app.showChange(['Sub']).then(function () { shown = true; }); await settle();
  check(bad, shown && !!w.app.pages['Sub/New'], 'while the stat of Sub/old.md is still out: change shown ' + shown + ', pages ' + pagesOf(w));
  releaseOld(); releaseSlow(); await opening; await settle();
  check(bad, pagesOf(w) === 'Home,Slow/s,Sub/New,Sub/old' && !!w.app.stamp, 'after the walk: pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  return bad;
});

t('a folder inside the one you unfolded keeps its pending mark until idle metadata finishes, even in a big walk', async function () {
  const tree = { 'Home.md': page('home') };
  for (let i = 100; i < 140; i++) tree['F' + i] = { 'p.md': page('p'), S: { 's.md': page('s'), T: { 't.md': page('t') } } };
  const o = await openWhileBusy(tree), w = o.w, bad = [];
  w.app.act(); w.app.clickFolderRow('F100', false); await settle();
  check(bad, !!w.app.pages['F100/S/s'] && w.app.unread.split(',').indexOf('F100/S') !== -1, 'F100/S read: its page listed ' + !!w.app.pages['F100/S/s'] + ', still marked ' + (w.app.unread.split(',').indexOf('F100/S') !== -1));
  check(bad, w.app.unread.split(',').indexOf('F100/S/T') !== -1, 'F100/S/T, two folders below the one unfolded, should still be marked: ' + w.app.unread.split(',').slice(0, 6).join());
  w.app.pause(); await o.opening; await settle();
  check(bad, w.app.unread === '', 'metadata pending after idle: ' + w.app.unread);
  return bad;
});

t('a folder listed again twice keeps the newer answer when the older one comes back last', async function () {
  const o = busyOpen({ 'Home.md': page('home'), Sub: { 'a.md': page('a'), 'b.md': page('b') }, Slow: { 's.md': page('s') } }), w = o.w, f = o.f, bad = [];
  const releaseSlow = holdList(f, ['Slow']);
  const opening = w.app.chooseFolder(); await settle();
  const before = []; for await (const e of (await f.root.getDirectoryHandle('Sub')).values()) before.push(e);
  let asked = 0, answerOlder; const olderAnswers = new Promise(function (r) { answerOlder = r; });
  const getDir = f.root.getDirectoryHandle.bind(f.root);
  f.root.getDirectoryHandle = async function (name, opts) { const dir = await getDir(name, opts); if (name === 'Sub' && asked++ === 0) dir.values = async function* () { await olderAnswers; yield* before; }; return dir; };
  const older = w.app.showChange(['Sub']); await settle();
  await w.app.deleteEntry(f.root, 'page', 'Sub/a');
  const newer = w.app.showChange(['Sub']); await settle();
  check(bad, pagesOf(w) === 'Home,Sub/b', 'after the newer answer: ' + pagesOf(w));
  answerOlder(); await older; await newer; await settle();
  check(bad, pagesOf(w) === 'Home,Sub/b', 'after the older answer came back last: ' + pagesOf(w));
  releaseSlow(); await opening; await settle();
  check(bad, pagesOf(w) === 'Home,Slow/s,Sub/b' && !!w.app.stamp, 'after the walk: pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  return bad;
});

t('a folder that cannot be listed again after a change ends the walk like any other unreadable folder, instead of passing as unchanged', async function () {
  const o = busyOpen({ 'Home.md': page('home'), Sub: { 'a.md': page('a') }, Slow: { 's.md': page('s') } }), w = o.w, f = o.f, bad = [];
  const releaseSlow = holdList(f, ['Slow']);
  const opening = w.app.chooseFolder(); await settle();
  await w.app.createEntry(f.root, true, 'Sub', 'New');
  const releaseSub = holdList(f, ['Sub']);
  const shown = w.app.showChange(['Sub']); await settle();
  releaseSub('NotReadableError'); await shown; releaseSlow(); await opening; await settle();
  check(bad, w.app.mode === 'bundled' && /bundled home/.test(w.screen()), 'after the failed listing: mode ' + w.app.mode + ', screen ' + w.screen());
  return bad;
});

function manyFolders(count) {
  const tree = { 'Home.md': page('home') };
  for (let i = 100; i < 100 + count; i++) tree['F' + i] = { 'p.md': page('text of F' + i) };
  return tree;
}
t('opening a folder of 300 subfolders redraws the sidebar fewer than 100 times', async function () {
  const f = fakeFolder('A', manyFolders(300));
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  w.env.sidebarRenders = 0;
  await w.app.chooseFolder(); await settle();
  const bad = [];
  check(bad, Object.keys(w.app.pages).length === 301 && !!w.app.stamp, 'setup: pages after the walk: ' + Object.keys(w.app.pages).length + ', stamp ' + !!w.app.stamp);
  check(bad, w.env.sidebarRenders >= 1 && w.env.sidebarRenders < 100, 'sidebar redraws: ' + w.env.sidebarRenders);
  return bad;
});

t('a page opened late in a big walk shows as soon as its folder is listed, without waiting for the next redraw of the rest', async function () {
  const f = fakeFolder('A', manyFolders(300));
  const w = makeApp({ hash: '#Missing' }); w.env.pick = async function () { return f.root; }; w.go('#Missing');
  const releaseHome = holdStat(f, 'Home.md'), releaseLast = holdList(f, ['F399']);
  const opening = w.app.chooseFolder(); await settle();
  const bad = [];
  check(bad, Object.keys(w.app.pages).length === 300 && !w.app.stamp, 'setup: every folder but F399 should be listed and the walk still running: pages ' + Object.keys(w.app.pages).length + ', stamp ' + !!w.app.stamp);
  w.go('#F399/p'); await settle();
  releaseLast(); await settle();
  check(bad, /text of F399/.test(w.screen()) && !w.app.stamp, 'screen once F399 is listed, the walk still running (stamp ' + !!w.app.stamp + '): ' + w.screen());
  releaseHome(); await opening; await settle();
  return bad;
});

t('a page whose folder a big walk listed but has not drawn yet shows at the next answer from the share once it is opened', async function () {
  const f = fakeFolder('A', manyFolders(260));
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const releaseLast = holdList(f, ['F359']), heldStats = []; let opened = '', homeCalls = 0;
  f.ctl.slowStat = function (p) { return (p === 'Home.md' && ++homeCalls === 2) || (/^F/.test(p) && p !== opened) ? new Promise(function (r) { heldStats.push(r); }) : null; };
  const releaseHome = function () { f.ctl.slowStat = null; heldStats.splice(0).forEach(function (r) { r(); }); };
  const opening = w.app.chooseFolder(); await settle();
  const bad = [];
  w.app.showLoadLog();
  const listed = rowsOf(w, 'list folder').map(function (l) { return l.split('  ')[1]; }), notDrawn = listed.filter(function (folder) { return folder !== '/' && folder !== 'F359' && !w.app.pages[folder + '/p']; });
  check(bad, listed.length === 261 && notDrawn.length > 0 && !w.app.stamp, 'setup: some listed folder should not be drawn yet: listed ' + listed.length + ', not drawn ' + notDrawn.length + ', stamp ' + !!w.app.stamp);
  if (bad.length) { releaseLast(); releaseHome(); await opening; return bad; }
  opened = notDrawn[0] + '/p.md';
  w.go('#' + notDrawn[0] + '/p'); await settle();
  releaseLast(); await settle();
  check(bad, new RegExp('text of ' + notDrawn[0]).test(w.screen()) && !w.app.stamp, 'screen after the next answer, the walk still running (stamp ' + !!w.app.stamp + '): ' + w.screen());
  releaseHome(); await opening; await settle();
  return bad;
});

t('opening the editor during a big walk first brings in every page the walk has listed so far', async function () {
  const f = fakeFolder('A', manyFolders(260));
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const releaseLast = holdList(f, ['F359']), heldStats = []; let homeCalls = 0;
  f.ctl.slowStat = function (p) { return (p === 'Home.md' && ++homeCalls === 2) || /^F/.test(p) ? new Promise(function (r) { heldStats.push(r); }) : null; };
  const opening = w.app.chooseFolder(); await settle();
  const bad = [];
  check(bad, Object.keys(w.app.pages).length < 260 && !w.app.stamp, 'setup: some listed page should not be drawn yet: pages ' + Object.keys(w.app.pages).length + ', stamp ' + !!w.app.stamp);
  await w.app.openEditor();
  check(bad, !!w.app.editing && Object.keys(w.app.pages).length === 260, 'with the editor open: editing ' + !!w.app.editing + ', pages ' + Object.keys(w.app.pages).length);
  w.app.cancelEditor(); releaseLast(); f.ctl.slowStat = null; heldStats.splice(0).forEach(function (r) { r(); }); await opening; await settle();
  check(bad, Object.keys(w.app.pages).length === 261 && !!w.app.stamp, 'after the walk: pages ' + Object.keys(w.app.pages).length + ', stamp ' + !!w.app.stamp);
  return bad;
});

t('a folder read in the background loses its not-read-yet mark even when you start working again before the next redraw of the rest', async function () {
  const tree = { 'Home.md': page('home'), Top: {} };
  for (let i = 10; i < 50; i++) tree.Top['D' + i] = { 'p.md': page('p' + i) };
  const f = fakeFolder('A', tree), held = [];
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.env.timers = []; w.go('#Home');
  f.ctl.slowStat = function (p) { return /^Top\/D/.test(p) ? new Promise(function (r) { held.push({ folder: p.replace('/p.md', ''), release: r }); }) : null; };
  w.app.act();
  const opening = w.app.chooseFolder(); await settle();
  w.app.pause(); await settle();
  const bad = [], read = [];
  check(bad, held.length === 4, 'setup: stats out while you pause: ' + held.length);
  for (let k = 0; k < 3; k++) { const call = held.shift(); read.push(call.folder); call.release(); await settle(); }
  w.app.act();
  while (held.length) { const call = held.shift(); read.push(call.folder); call.release(); await settle(); }
  const marked = w.app.unread.split(',');
  const stillMarked = read.filter(function (folder) { return marked.indexOf(folder) !== -1; });
  check(bad, read.length === 7 && !w.app.stamp, 'setup: folders read with the walk parked: ' + read.length + ', stamp ' + !!w.app.stamp);
  check(bad, stillMarked.length === 0, 'read but still marked not read yet: ' + stillMarked.join());
  check(bad, w.app.unread === Array.from({ length: 33 }, function (_, i) { return 'Top/D' + (17 + i); }).join(), 'marked not read yet: ' + w.app.unread);
  f.ctl.slowStat = null; w.app.pause(); await opening; await settle();
  return bad;
});

t('a folder renamed while you work elsewhere keeps showing its pages, without waiting for you to pause', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), Z: { 'z.md': page('z') }, P: { X: { 'a.md': page('a'), In: { 'b.md': page('b') } } }, Far: { F1: { F2: { 'f.md': page('f') } } } });
  const w = makeApp({ hash: '#Z/z' }); w.env.pick = async function () { return f.root; }; w.env.timers = []; w.go('#Z/z');
  w.app.act();
  const opening = w.app.chooseFolder(); await settle();
  w.app.act(); w.go('#P/X/In/b'); await settle();
  w.app.act(); w.go('#Z/z'); await settle();
  const bad = [];
  check(bad, pagesOf(w) === 'Home,P/X/In/b,P/X/a,Z/z' && !w.app.stamp, 'setup: pages before the rename ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  w.app.act();
  await w.app.moveEntry(f.root, 'folder', 'P/X', 'P', 'Y');
  await w.app.showChange(['P'], 'P/Y'); await settle();
  check(bad, pagesOf(w) === 'Home,P/Y/In/b,P/Y/a,Z/z' && w.app.unread === 'Far,P/Y,P/Y/In,Z' && !w.app.stamp, 'after the rename, still working: pages ' + pagesOf(w) + ', not read yet ' + w.app.unread + ', stamp ' + !!w.app.stamp);
  w.app.pause(); await opening; await settle();
  check(bad, pagesOf(w) === 'Far/F1/F2/f,Home,P/Y/In/b,P/Y/a,Z/z' && !!w.app.stamp, 'after the walk: pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  return bad;
});

t('a folder moved while you work elsewhere keeps showing its pages, without waiting for you to pause', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), Z: { 'z.md': page('z') }, P: { X: { 'a.md': page('a') } }, Q: {}, Far: { F1: { F2: { 'f.md': page('f') } } } });
  const w = makeApp({ hash: '#Z/z' }); w.env.pick = async function () { return f.root; }; w.env.timers = []; w.go('#Z/z');
  w.app.act();
  const opening = w.app.chooseFolder(); await settle();
  w.app.act(); w.go('#P/X/a'); await settle();
  w.app.act(); w.go('#Z/z'); await settle();
  await w.app.moveEntry(f.root, 'folder', 'P/X', 'Q');
  await w.app.showChange(['P', 'Q'], 'Q/X'); await settle();
  const bad = [];
  check(bad, pagesOf(w) === 'Home,Q/X/a,Z/z' && !w.app.stamp, 'after the move, still working: pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  w.app.pause(); await opening; await settle();
  return bad;
});

t('a page deleted at the very moment the first walk ends is gone from the list, whichever of the two finishes first', async function () {
  const stillListed = [];
  for (let ticks = 0; ticks < 40; ticks++) {
    const tree = { 'Home.md': page('home'), 'Gone.md': page('gone'), 'Last.md': page('last') }, f = fakeFolder('A', tree);
    const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.go('#Home');
    const releaseLast = holdStat(f, 'Last.md');
    const opening = w.app.chooseFolder(); await settle();
    delete tree['Gone.md'];
    releaseLast();
    for (let i = 0; i < ticks; i++) await Promise.resolve();
    await w.app.showChange(['']); await opening; await settle();
    if (pagesOf(w) !== 'Home,Last') stillListed.push(ticks + ' ticks after the last stat: ' + pagesOf(w));
  }
  return stillListed;
});

t('a text file whose stat answers after its folder was deleted is not listed', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'keep.txt': page('keep'), Sub: { 'notes.txt': page('notes') } });
  const w = makeApp({ hash: '#Home', showAllText: true }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const releaseNotes = holdStat(f, 'Sub/notes.txt');
  const opening = w.app.chooseFolder(); await settle();
  await w.app.deleteEntry(f.root, 'folder', 'Sub');
  await w.app.showChange(['']); await settle();
  releaseNotes(); await opening; await settle();
  const bad = [];
  check(bad, w.app.files.join() === '/keep.txt' && !w.app.cache['Sub/notes.txt'] && !!w.app.stamp, 'after the walk: text files ' + JSON.stringify(w.app.files) + ', cached ' + !!w.app.cache['Sub/notes.txt'] + ', stamp ' + !!w.app.stamp);
  return bad;
});

function busyFolder(tree, opts) {
  const f = fakeFolder('A', tree);
  const w = makeApp(Object.assign({ hash: '#Home' }, opts)); w.env.pick = async function () { return f.root; }; w.env.timers = []; w.go(opts && opts.hash || '#Home');
  w.app.act();
  return { f: f, w: w };
}

t('a folder unfolded while the big folder above it is still being statted shows the pages its listing already brought', async function () {
  const tree = { 'Home.md': page('home'), Top: { X: { C: { 'c.md': page('c') } } } };
  for (let i = 100; i < 360; i++) tree['F' + i] = { 'p.md': page('p') };
  for (let i = 10; i < 60; i++) tree.Top.X['x' + i + '.md'] = page('x');
  const o = busyFolder(tree), w = o.w, f = o.f, held = [], bad = [];
  const opening = w.app.chooseFolder(); await settle();
  f.ctl.slowStat = function (p) { return /^Top\/X\/x/.test(p) ? new Promise(function (r) { held.push(r); }) : null; };
  w.app.act(); w.app.clickFolderRow('Top/X', false); await settle();
  w.app.showLoadLog();
  const listedC = rowsOf(w, 'list folder').some(function (l) { return /  Top\/X\/C  \d+ ms/.test(l); });
  w.app.pause(); await settle(); w.app.act();
  check(bad, held.length === 4 && listedC && w.app.dirs.indexOf('Top/X/C') !== -1, 'setup: 4 stats of Top/X out (' + held.length + '), Top/X/C listed (' + listedC + ') and its row in the sidebar');
  w.app.act(); w.app.clickFolderRow('Top/X/C', false); await settle();
  check(bad, !!w.app.pages['Top/X/C/c'], 'right after unfolding Top/X/C, its page (already listed) is not in the sidebar');
  let answered = 0;
  while (held.length > 1 && !w.app.pages['Top/X/C/c']) { held.shift()(); answered++; await settle(); }
  check(bad, answered === 0, 'the page showed only after ' + answered + ' of the 50 stats of Top/X had answered');
  f.ctl.slowStat = null; held.splice(0).forEach(function (r) { r(); }); w.app.pause(); await opening; await settle();
  check(bad, !!w.app.stamp, 'cleanup: the walk did not end');
  return bad;
});

t('folders read while the editor was open show once the editor is closed, without waiting for a pause', async function () {
  const tree = { 'Home.md': page('home'), Top: {} };
  for (let i = 100; i < 140; i++) tree['F' + i] = { 'p.md': page('p') };
  for (let i = 10; i < 50; i++) tree.Top['D' + i] = { 'p.md': page('p' + i) };
  const o = busyFolder(tree), w = o.w, f = o.f, bad = [];
  const releaseLast = holdList(f, ['Top/D49']);
  const opening = w.app.chooseFolder(); await settle();
  check(bad, !w.app.pages['Top/D10/p'] && !w.app.stamp, 'setup: Top/D10 should not be read while busy');
  await w.app.openEditor();
  check(bad, !!w.app.editing, 'setup: the editor did not open');
  w.app.pause(); await settle(); // you stop typing: the walk reads Top/D10..D48 under the open editor
  w.app.act(); w.app.cancelEditor(); await settle();
  check(bad, !w.app.editing && !w.app.stamp, 'setup: editor closed, walk still running: editing ' + !!w.app.editing + ', stamp ' + !!w.app.stamp);
  const marked = w.app.unread.split(',').filter(function (x) { return /^Top\/D/.test(x) && x !== 'Top/D49'; });
  check(bad, !!w.app.pages['Top/D10/p'], 'after the editor closed: the page of Top/D10, read during the edit, is not listed');
  check(bad, marked.length === 0, 'after the editor closed: read but still marked not read yet: ' + marked.length + ' folders (' + marked.slice(0, 3).join() + '…)');
  w.app.act(); await w.go('#F100/p'); await settle(); // keeps working: opens another page
  check(bad, !!w.app.pages['Top/D10/p'], 'after opening another page: the page of Top/D10 is still not listed');
  releaseLast(); w.app.pause(); await opening; await settle();
  check(bad, !!w.app.stamp && !!w.app.pages['Top/D10/p'], 'cleanup: the walk did not end whole');
  return bad;
});

t('a page created in a folder not read yet lists that folder only; the folders below it wait for a pause', async function () {
  const tree = { 'Home.md': page('home'), Top: { Big: { 'b.md': page('b'), S: { 's.md': page('s'), T: { 't.md': page('t'), U: { 'u.md': page('u') } } } } } };
  const o = busyFolder(tree), w = o.w, f = o.f, bad = [];
  const opening = w.app.chooseFolder(); await settle();
  check(bad, pagesOf(w) === 'Home' && w.app.dirs.join() === 'Top,Top/Big', 'setup: while busy: pages ' + pagesOf(w) + ', folders ' + w.app.dirs.join());
  w.app.act();
  await w.app.createEntry(f.root, true, 'Top/Big', 'New');
  await w.app.showChange(['Top/Big']); await settle();
  check(bad, !!w.app.pages['Top/Big/New'] && !!w.app.pages['Top/Big/b'], 'the new page is not listed: ' + pagesOf(w));
  const deep = ['Top/Big/S/s', 'Top/Big/S/T/t', 'Top/Big/S/T/U/u'].filter(function (p) { return !!w.app.pages[p]; });
  check(bad, deep.length === 0, 'read while still busy, though only Top/Big was touched: ' + deep.join());
  w.app.pause(); await opening; await settle();
  check(bad, !!w.app.stamp && Object.keys(w.app.pages).length === 6, 'cleanup: after the walk: ' + pagesOf(w));
  return bad;
});

t('a folder you unfold is listed immediately while a renamed folder holds every background scan slot', async function () {
  const tree = { 'Home.md': page('home'), Top: { Big: {} }, X: { C: { D: { 'd.md': page('d') } } } };
  for (let i = 100; i < 160; i++) tree.Top.Big['S' + i] = { 'p.md': page('p') };
  const o = busyFolder(tree), w = o.w, f = o.f, bad = [], heldLists = [];
  const opening = w.app.chooseFolder(); await settle();
  w.app.act();
  await w.app.moveEntry(f.root, 'folder', 'Top/Big', 'Top', 'Wide'); // a rename: by design the folder is read again at its new place with everything in it
  f.ctl.slowList = function (prefix) { return /^Top\/Wide\/S/.test(prefix) ? new Promise(function (r) { heldLists.push(r); }) : null; };
  await w.app.showChange(['Top'], 'Top/Wide'); await settle();
  check(bad, heldLists.length === 4 && w.app.dirs.indexOf('Top/Wide/S100') !== -1, 'setup: listings of the folders in Top/Wide holding the share: ' + heldLists.length);
  w.app.act(); w.app.clickFolderRow('X/C', false); await settle();
  check(bad, w.app.dirs.indexOf('X/C/D') !== -1, 'X/C was not listed before background calls answered: ' + w.app.dirs.filter(function (d) { return /^X/.test(d); }).join());
  w.app.act(); w.app.clickFolderRow('X/C/D', false); await settle();
  let answers = 0;
  while (heldLists.length && !w.app.pages['X/C/D/d']) { heldLists.shift()(); answers++; await settle(); }
  check(bad, answers === 0, 'X/C/D, the folder just unfolded, was listed only after ' + answers + ' answers from the share (listings of Top/Wide/S*, the folder renamed elsewhere)');
  f.ctl.slowList = null; heldLists.splice(0).forEach(function (r) { r(); }); w.app.pause(); await opening; await settle();
  check(bad, !!w.app.stamp && !!w.app.pages['Top/Wide/S159/p'], 'cleanup: the walk did not end whole');
  return bad;
});

t('with All text files on, no file is sampled while you are working', async function () {
  const tree = { 'Home.md': page('home'), 'top.xyz': page('t'), Sub: { 'c.md': page('c'), 'mid.xyz': page('m'), Deep: { 'd.md': page('d'), 'low.xyz': page('l') } } };
  const o = busyFolder(tree, { showAllText: true }), w = o.w, f = o.f, bad = [];
  const releaseD = holdStat(f, 'Sub/Deep/d.md');
  const opening = w.app.chooseFolder(); await settle();
  w.app.pause(); await settle(); // the walk runs on, down to the held stat
  w.app.act(); // working again just before the last stat answers
  releaseD(); await settle();
  const sampled = Object.keys(f.ctl.samples);
  check(bad, sampled.length === 0, 'sampled while busy: ' + sampled.join());
  w.app.pause(); await opening; await settle();
  check(bad, !!w.app.stamp && w.app.files.length === 3, 'cleanup: after the walk: files ' + w.app.files.join() + ', stamp ' + !!w.app.stamp);
  return bad;
});

t('the page you open is asked for before the folders that opening it brings to the front', async function () {
  const tree = { 'Home.md': page('home'), A: { 'Home.md': page('text of A home') } };
  for (let i = 10; i < 22; i++) tree.A['K' + i] = { 'k.md': page('k') };
  const o = busyFolder(tree), w = o.w, f = o.f, bad = [], heldLists = [];
  const opening = w.app.chooseFolder(); await settle();
  check(bad, !!w.app.pages['A/Home'] && w.app.dirs.indexOf('A/K10') !== -1 && !w.app.pages['A/K10/k'], 'setup: A read, the folders in it parked: ' + pagesOf(w));
  f.ctl.slowList = function (prefix) { return /^A\/K/.test(prefix) ? new Promise(function (r) { heldLists.push(r); }) : null; };
  w.app.act(); w.go('#A/Home'); await settle();
  check(bad, /text of A home/.test(w.screen()), 'with ' + heldLists.length + ' listings of the folders in A out and none answered, the page is not on screen: ' + w.screen().slice(0, 40));
  let answers = 0;
  while (heldLists.length && !/text of A home/.test(w.screen())) { heldLists.shift()(); answers++; await settle(); }
  check(bad, answers === 0, 'the page showed after ' + answers + ' listing(s) answered');
  f.ctl.slowList = null; heldLists.splice(0).forEach(function (r) { r(); }); w.app.pause(); await opening; await settle();
  return bad;
});

t('a change is only reported shown once its page is listed, also when a second change to the same folder overtakes it', async function () {
  const o = busyOpen({ 'Home.md': page('home'), Sub: { 'a.md': page('a') }, Slow: { 's.md': page('s') } }), w = o.w, f = o.f, bad = [], calls = [], slow = [];
  let holdSub = false;
  f.ctl.slowList = function (prefix) { return prefix === 'Slow/' ? new Promise(function (r) { slow.push(r); }) : prefix === 'Sub/' && holdSub ? new Promise(function (r) { calls.push(r); }) : null; };
  const opening = w.app.chooseFolder(); await settle(); // the listing of Slow keeps the first walk running
  holdSub = true;
  await w.app.createEntry(f.root, true, 'Sub', 'One');
  let firstShown = false; const first = w.app.showChange(['Sub']).then(function () { firstShown = true; }); await settle();
  await w.app.createEntry(f.root, true, 'Sub', 'Two');
  const second = w.app.showChange(['Sub']); await settle();
  check(bad, calls.length === 2 && !firstShown, 'setup: two listings of Sub out: ' + calls.length + ', first reported shown ' + firstShown);
  calls[0](); await settle(); // the older listing answers first; the newer is still out
  check(bad, !firstShown || !!w.app.pages['Sub/One'], 'the first create was reported shown, but Sub/One is not listed: ' + pagesOf(w));
  if (firstShown) { await w.go('#Sub/One'); check(bad, !/^NOTFOUND/.test(w.screen()), 'the page just created opens as: ' + w.screen()); }
  calls[1](); await second; await first; await settle();
  check(bad, !!w.app.pages['Sub/One'] && !!w.app.pages['Sub/Two'], 'after both answers: ' + pagesOf(w));
  f.ctl.slowList = null; slow.splice(0).forEach(function (r) { r(); }); await opening; await settle();
  return bad;
});

t('a folder moved into a folder that the walk reads during the copy shows all its pages once the move is done', async function () {
  const tree = { 'Home.md': page('home'), P: { X: { 'a.md': page('a'), 'b.md': page('b') } }, Top: { Q: {} }, Far: { F1: { F2: { 'f.md': page('f') } } } };
  const o = busyFolder(tree), w = o.w, f = o.f, bad = [];
  const opening = w.app.chooseFolder(); await settle();
  check(bad, w.app.dirs.join() === 'Far,Far/F1,P,P/X,Top,Top/Q' && w.app.unread.split(',').indexOf('Top/Q') !== -1, 'setup: Top/Q in the sidebar, not read yet: folders ' + w.app.dirs.join() + ', not read ' + w.app.unread);
  f.ctl.holdWrite.add('Top/Q/X/a.md'); // the copy of the first file is slow
  w.app.act();
  const moving = w.app.moveEntry(f.root, 'folder', 'P/X', 'Top/Q'); await settle();
  check(bad, f.ctl.pendingWrites.length === 1, 'setup: the copy should be waiting on its first file: ' + f.ctl.pendingWrites.length);
  w.app.act(); w.app.clickFolderRow('Top/Q', false); await settle(); // you unfold the destination to watch the folder arrive
  f.releaseAll(); const moved = await moving;
  await w.app.showChange(['P', 'Top/Q'], 'Top/Q/X'); await settle();
  check(bad, moved.ok && !tree.P.X && !!tree.Top.Q.X['b.md'], 'setup: the move did not complete on disk');
  check(bad, pagesOf(w) === 'Home,Top/Q/X/a,Top/Q/X/b', 'after the move, still working: pages ' + pagesOf(w));
  w.app.pause(); await opening; await settle();
  check(bad, pagesOf(w) === 'Far/F1/F2/f,Home,Top/Q/X/a,Top/Q/X/b' && !!w.app.stamp, 'after the walk ended: pages ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  return bad;
});

t('deleting the page on screen takes the article off the screen at once', async function () {
  const o = await openHeldWalk({ 'Home.md': page('home'), Slow: { 's.md': page('s') }, Sub: { 'c.md': page('text of c'), 'd.md': page('d') } }, 'Slow'), w = o.w, bad = [];
  await w.go('#Sub/c'); await settle();
  check(bad, /text of c/.test(w.screen()), 'setup: Sub/c on screen: ' + w.screen());
  await w.app.deleteEntry(o.f.root, 'page', 'Sub/c');
  await w.app.showChange(['Sub']); await settle();
  check(bad, pagesOf(w) === 'Home,Sub/d' && !w.app.stamp, 'setup: row gone, walk still running: ' + pagesOf(w) + ', stamp ' + !!w.app.stamp);
  check(bad, !/text of c/.test(w.screen()), 'the deleted page is still on screen while the walk runs: ' + w.screen());
  o.release(); await o.opening; await settle();
  check(bad, !/text of c/.test(w.screen()), 'the deleted page is still on screen after the walk: ' + w.screen());
  return bad;
});

t('a folder lookup that answers "not found" after a newer listing of the same folder landed does not take the folder away', async function () {
  const o = busyOpen({ 'Home.md': page('home'), Sub: { 'a.md': page('a') }, Slow: { 's.md': page('s') } }), w = o.w, f = o.f, bad = [];
  const releaseSlow = holdList(f, ['Slow']);
  const opening = w.app.chooseFolder(); await settle();
  let asked = 0, failOlder; const olderFails = new Promise(function (r, rej) { failOlder = rej; });
  const getDir = f.root.getDirectoryHandle.bind(f.root);
  f.root.getDirectoryHandle = async function (name, opts) { if (name === 'Sub' && asked++ === 0) await olderFails; return getDir(name, opts); };
  const older = w.app.showChange(['Sub']); await settle();
  await w.app.createEntry(f.root, true, 'Sub', 'New');
  const newer = w.app.showChange(['Sub']); await newer; await settle();
  check(bad, pagesOf(w) === 'Home,Sub/New,Sub/a', 'setup: after the newer listing: ' + pagesOf(w));
  failOlder(new Error('NotFoundError')); await older; await settle();
  check(bad, pagesOf(w) === 'Home,Sub/New,Sub/a' && w.app.mode === 'live', 'after the older lookup failed late: mode ' + w.app.mode + ', pages ' + pagesOf(w));
  releaseSlow(); await opening; await settle();
  return bad;
});

t('a stat asked before a folder was listed again, failing after, does not end the walk', async function () {
  const o = busyOpen({ 'Home.md': page('home'), Sub: { 'a.md': page('a') }, Slow: { 's.md': page('s') } }), w = o.w, f = o.f, bad = [];
  const releaseSlow = holdList(f, ['Slow']);
  let asked = 0, failOlder; // only the first stat of Sub/a.md is held, and it fails; the stat the re-list asks for answers at once
  f.ctl.slowStat = function (p) { return p === 'Sub/a.md' && asked++ === 0 ? new Promise(function (r, rej) { failOlder = rej; }) : null; };
  const opening = w.app.chooseFolder(); await settle();
  await w.app.createEntry(f.root, true, 'Sub', 'New');
  await w.app.showChange(['Sub']); await settle();
  check(bad, asked === 2 && pagesOf(w) === 'Home,Sub/New,Sub/a' && w.app.mode === 'live', 'setup: Sub listed again and statted again: stats of a.md ' + asked + ', pages ' + pagesOf(w));
  failOlder(new Error('NotReadableError')); await settle();
  releaseSlow(); await opening; await settle();
  check(bad, w.app.mode === 'live' && pagesOf(w) === 'Home,Slow/s,Sub/New,Sub/a', 'after the stale stat failed: mode ' + w.app.mode + ', pages ' + pagesOf(w));
  return bad;
});

t('a text file that vanishes between a re-list and its stat is not left in the index', async function () {
  const tree = { 'Home.md': page('home'), Sub: { 'notes.txt': page('notes'), 'a.md': page('a') }, Slow: { 's.md': page('s') } };
  const f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home', showAllText: true }); w.env.pick = async function () { return f.root; }; w.go('#Home');
  const releaseSlow = holdList(f, ['Slow']);
  const opening = w.app.chooseFolder(); await settle();
  const bad = [];
  check(bad, w.app.files.join() === '/Sub/notes.txt', 'setup: the text file listed by the first pass: ' + JSON.stringify(w.app.files));
  const releaseNotes = holdStat(f, 'Sub/notes.txt');
  const shown = w.app.showChange(['Sub']); await settle(); // listed again: notes.txt still there, its stat now out
  delete tree.Sub['notes.txt'];
  releaseNotes(true); await shown; releaseSlow(); await opening; await settle();
  check(bad, w.app.files.join() === '' && !w.app.cache['Sub/notes.txt'], 'after the walk: text files ' + JSON.stringify(w.app.files) + ', cached ' + !!w.app.cache['Sub/notes.txt']);
  return bad;
});

t('a redraw that throws in the walk\'s last pump still ends the walk', async function () {
  const tree = { 'Home.md': page('home') };
  for (let i = 10; i < 30; i++) tree['F' + i] = { 'p.md': page('p') };
  const f = fakeFolder('A', tree), bad = [];
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.env.bundled = [{ slug: 'Home', mtime: 1, src: 'bundled home' }]; w.go('#Home');
  let renders = 0, threw = null;
  Object.defineProperty(w.env, 'sidebarRenders', { get() { return renders; }, set(v) { const stack = new Error().stack; if (!threw && /at pump/.test(stack) && !/at showLanded/.test(stack)) { threw = 'pump'; throw new Error('render broke'); } renders = v; } });
  const unhandled = []; const onUnhandled = function (e) { unhandled.push(e.message); }; process.on('unhandledRejection', onUnhandled);
  let ended = false; w.app.chooseFolder().then(function () { ended = true; }); await settle(); await settle();
  process.removeListener('unhandledRejection', onUnhandled);
  check(bad, threw !== null, 'setup: no redraw started by pump itself');
  check(bad, ended, 'the walk never ended: unhandled rejections [' + unhandled.join() + '], refresh still spinning ' + w.env.el('refresh').classList.has('scanning') + ', note up ' + !!w.noteMsg() + ', stamp ' + !!w.app.stamp);
  check(bad, w.app.mode === 'bundled' && !w.env.el('refresh').classList.has('scanning') && !w.noteMsg(), 'after the failed load: mode ' + w.app.mode + ', refresh still spinning ' + w.env.el('refresh').classList.has('scanning') + ', note up ' + !!w.noteMsg());
  return bad;
});

t('a change in a folder the walk meets while the change is being looked up is reported shown without waiting for a pause', async function () {
  const tree = { 'Home.md': page('home'), Top: { Big: { S: { 's.md': page('s') } } } };
  const o = busyFolder(tree), w = o.w, f = o.f, bad = [];
  const opening = w.app.chooseFolder(); await settle();
  check(bad, w.app.dirs.join() === 'Top,Top/Big', 'setup: folders while busy: ' + w.app.dirs.join());
  let releaseLookup; const lookupHeld = new Promise(function (r) { releaseLookup = r; });
  const getDir = f.root.getDirectoryHandle.bind(f.root);
  f.root.getDirectoryHandle = async function (name, opts) { await lookupHeld; return getDir(name, opts); };
  await w.app.createEntry({ getDirectoryHandle: getDir, getFileHandle: f.root.getFileHandle }, true, 'Top/Big/S', 'New');
  let shown = false; w.app.act(); const change = w.app.showChange(['Top/Big/S']).then(function () { shown = true; }); await settle();
  w.app.act(); w.app.clickFolderRow('Top', false); await settle();
  check(bad, w.app.dirs.indexOf('Top/Big/S') !== -1, 'setup: the walk listed Top/Big: ' + w.app.dirs.join());
  releaseLookup(); await settle();
  check(bad, shown, 'the change was not reported shown while you keep working (pages ' + pagesOf(w) + ')');
  check(bad, !!w.app.pages['Top/Big/S/New'], 'the new page is not listed while you keep working: ' + pagesOf(w));
  w.app.pause(); await opening; await change; await settle();
  check(bad, !!w.app.stamp && !!w.app.pages['Top/Big/S/New'], 'cleanup: ' + pagesOf(w));
  return bad;
});

t('a renamed folder is read again while the folder you are in still has stats waiting', async function () {
  const tree = { 'Home.md': page('home'), P: { X: { 'a.md': page('a') } }, Deep: { Here: {} } };
  for (let i = 100; i < 160; i++) tree.Deep.Here['h' + i + '.md'] = page('h');
  const o = busyFolder(tree), w = o.w, f = o.f, bad = [], held = [];
  const opening = w.app.chooseFolder(); await settle();
  w.app.act(); w.app.clickFolderRow('P', false); await settle();
  w.app.act(); w.app.clickFolderRow('P/X', false); await settle();
  check(bad, !!w.app.pages['P/X/a'], 'setup: P/X/a listed: ' + pagesOf(w));
  f.ctl.slowStat = function (p) { return /^Deep\/Here\//.test(p) ? new Promise(function (r) { held.push(r); }) : null; };
  w.app.act(); w.app.clickFolderRow('Deep', false); await settle();
  w.app.pause(); await settle(); w.app.act();
  check(bad, held.length === 4, 'setup: stats of Here out: ' + held.length);
  w.app.act();
  await w.app.moveEntry(f.root, 'folder', 'P/X', 'P', 'Y');
  const change = w.app.showChange(['P'], 'P/Y'); await settle();
  let answers = 0;
  while (held.length && !w.app.pages['P/Y/a']) { held.shift()(); answers++; await settle(); }
  check(bad, answers <= 1, 'P/Y/a came back only after ' + answers + ' of the 60 stats of the folder you are in had answered');
  f.ctl.slowStat = null; held.splice(0).forEach(function (r) { r(); }); w.app.pause(); await opening; await change; await settle();
  return bad;
});

t('a folder unfolded while the walk has folders not drawn yet is still open after the redraw the click causes', async function () {
  const f = fakeFolder('A', manyFolders(260));
  const w = makeApp({ hash: '#Home' }); w.env.pick = async function () { return f.root; }; w.env.timers = []; w.go('#Home');
  const releaseLast = holdList(f, ['F359']), heldStats = []; let homeCalls = 0;
  f.ctl.slowStat = function (p) { return (p === 'Home.md' && ++homeCalls === 2) || /^F/.test(p) ? new Promise(function (r) { heldStats.push(r); }) : null; };
  const opening = w.app.chooseFolder(); await settle(); // nobody is clicking yet: the walk reads in the background
  const bad = [];
  check(bad, Object.keys(w.app.pages).length < 260 && !w.app.stamp, 'setup: some listed page should not be drawn yet: pages ' + Object.keys(w.app.pages).length);
  const before = w.env.sidebarRenders;
  w.app.act(); w.app.clickFolderRow('F200', false); // synchronous, like the click's listeners
  const redrawnInsideTheClick = w.env.sidebarRenders - before;
  const rowStaysOpen = redrawnInsideTheClick === 0 || !!(w.app.treeOpen && w.app.treeOpen.F200 === true); // not rebuilt: the browser's own toggle opens the row that was clicked
  check(bad, rowStaysOpen, 'the sidebar was rebuilt ' + redrawnInsideTheClick + ' time(s) inside the click and nothing recorded F200 as open (treeOpen ' + JSON.stringify(w.app.treeOpen) + '): the new row is drawn closed');
  releaseLast(); f.ctl.slowStat = null; heldStats.splice(0).forEach(function (r) { r(); }); w.app.pause(); await opening; await settle();
  check(bad, !!w.app.stamp, 'cleanup: the walk did not end');
  return bad;
});

t('a folder you create away from where you are is read at once, not left marked not-read-yet until you pause', async function () {
  const tree = { 'Home.md': page('home'), Z: { 'z.md': page('z') }, Top: { 'a.md': page('a') } };
  for (let i = 100; i < 140; i++) tree['F' + i] = { S: { 'p.md': page('p') } };
  const o = busyFolder(tree, { hash: '#Z/z' }), w = o.w, f = o.f, bad = [];
  const opening = w.app.chooseFolder(); await settle();
  check(bad, w.app.dirs.indexOf('Top') !== -1 && !w.app.stamp, 'setup: Top in the sidebar, walk running: ' + w.app.dirs.slice(0, 5).join());
  check(bad, w.app.unread.split(',').indexOf('Top') !== -1, 'Top, not read yet, is not marked: ' + w.app.unread);
  w.app.act();
  const made = await w.app.createEntry(f.root, false, 'Top', 'Made');
  await w.app.showChange(['Top'], made.slug); await settle(); // what the + button's click handler passes for a new folder
  check(bad, made.slug === 'Top/Made' && !made.error && w.app.dirs.indexOf('Top/Made') !== -1, 'setup: the new folder is not in the sidebar: ' + JSON.stringify(made));
  check(bad, w.app.unread.split(',').indexOf('Top/Made') === -1, 'the folder just created (empty) is still marked not read yet while you keep working');
  check(bad, w.app.unread === Array.from({ length: 40 }, function (_, i) { return 'F' + (100 + i); }).concat(['Top', 'Z']).join(), 'marked not read yet after the create: ' + w.app.unread);
  w.app.pause(); await opening; await settle();
  check(bad, !!w.app.stamp && w.app.unread === '', 'cleanup: after the walk: stamp ' + !!w.app.stamp + ', not read ' + w.app.unread);
  return bad;
});

t('with All text files on, folders read under an open editor in the last tenth of the walk show once the editor is closed', async function () {
  const tree = { 'Home.md': page('home'), 'odd.xyz': page('odd'), Top: {} };
  for (let i = 100; i < 200; i++) tree.Top['D' + i] = { 'p.md': page('p') }; // not beside the page on screen: the walk treats them as background
  const f = fakeFolder('A', tree), bad = [];
  const w = makeApp({ hash: '#Home', showAllText: true }); w.env.pick = async function () { return f.root; }; w.env.timers = []; w.go('#Home');
  const releaseLast = holdList(f, ['Top/D198', 'Top/D199']);
  const opening = w.app.chooseFolder(); await settle(); // nobody is clicking: the walk reads everything but the two held folders
  await w.app.openEditor();
  check(bad, !!w.app.editing && !!w.app.pages['Top/D197/p'] && !w.app.pages['Top/D198/p'], 'setup: editor open with all but the last two folders drawn: editing ' + !!w.app.editing + ', pages ' + Object.keys(w.app.pages).length);
  f.ctl.holdSamples = true; // the sample of odd.xyz stays out: the walk is in its sampling phase, not ended
  releaseLast(); await settle();
  check(bad, f.ctl.heldSamples.length === 1 && !w.app.stamp, 'setup: the walk should be sampling: samples out ' + f.ctl.heldSamples.length + ', stamp ' + !!w.app.stamp);
  w.app.act(); w.app.cancelEditor(); await settle();
  check(bad, !w.app.editing && !w.app.stamp, 'setup: editor closed, walk not ended: editing ' + !!w.app.editing + ', stamp ' + !!w.app.stamp);
  check(bad, !!w.app.pages['Top/D198/p'] && !!w.app.pages['Top/D199/p'], 'after the editor closed: the pages of Top/D198 and Top/D199, read during the edit, are not listed');
  check(bad, w.app.unread === '', 'after the editor closed: read but still marked not read yet: ' + w.app.unread);
  f.ctl.holdSamples = false; f.ctl.heldSamples.splice(0).forEach(function (r) { r(); }); w.app.pause(); await opening; await settle();
  check(bad, !!w.app.stamp && !!w.app.pages['Top/D199/p'], 'cleanup: the walk did not end whole');
  return bad;
});

t('in a big tree a renamed folder\'s page is on screen as soon as its listing is back, not behind the stats of the folder you are in', async function () {
  const tree = { 'Home.md': page('home'), P: { X: { 'a.md': page('a') } }, Deep: { Here: {} } };
  for (let i = 100; i < 160; i++) tree.Deep.Here['h' + i + '.md'] = page('h');
  for (let i = 100; i < 250; i++) tree['F' + i] = { 'p.md': page('p') };
  const o = busyFolder(tree), w = o.w, f = o.f, bad = [], held = [];
  const releaseDeep = holdList(f, ['Deep']);
  const opening = w.app.chooseFolder(); await settle();
  w.app.pause(); await settle(); // a pause: the walk reads every F folder; the listing of Deep stays out
  w.app.act(); releaseDeep(); await settle();
  w.app.act(); w.app.clickFolderRow('P', false); await settle();
  w.app.act(); w.app.clickFolderRow('P/X', false); await settle();
  check(bad, !!w.app.pages['P/X/a'] && !!w.app.pages['F249/p'], 'setup: P/X/a and the F folders listed: ' + Object.keys(w.app.pages).length + ' pages');
  f.ctl.slowStat = function (p) { return /^Deep\/Here\//.test(p) ? new Promise(function (r) { held.push(r); }) : null; };
  w.app.act(); w.app.clickFolderRow('Deep', false); await settle();
  w.app.pause(); await settle(); w.app.act();
  check(bad, held.length === 4, 'setup: stats of Here out: ' + held.length);
  w.app.act();
  await w.app.moveEntry(f.root, 'folder', 'P/X', 'P', 'Y');
  const change = w.app.showChange(['P'], 'P/Y'); await settle();
  let answers = 0;
  while (held.length && !w.app.pages['P/Y/a']) { held.shift()(); answers++; await settle(); }
  check(bad, answers <= 1, 'P/Y/a came back only after ' + answers + ' of the 60 stats of the folder you are in had answered');
  f.ctl.slowStat = null; held.splice(0).forEach(function (r) { r(); }); w.app.pause(); await opening; await change; await settle();
  check(bad, !!w.app.stamp, 'cleanup: the walk did not end');
  return bad;
});

t('a requested page in an unlisted directory opens while every background scan slot is blocked', async function () {
  const tree = { 'Home.md': page('home'), Top: { Big: {} }, X: { C: { D: { 'd.md': page('requested page') } } } };
  for (let i = 100; i < 160; i++) tree.Top.Big['S' + i] = { 'p.md': page('p') };
  const o = busyFolder(tree), w = o.w, f = o.f, held = [], bad = [];
  const opening = w.app.chooseFolder(); await settle();
  await w.app.moveEntry(f.root, 'folder', 'Top/Big', 'Top', 'Wide');
  f.ctl.slowList = function (prefix) { return prefix.startsWith('Top/Wide/S') ? new Promise(function (done) { held.push(done); }) : null; };
  await w.app.showChange(['Top'], 'Top/Wide'); await settle();
  check(bad, held.length === 4 && !w.app.pages['X/C/D/d'], 'setup: held ' + held.length + ', requested page listed ' + !!w.app.pages['X/C/D/d']);
  w.app.act(); w.go('#X/C/D/d'); await settle();
  check(bad, /requested page/.test(w.screen()), 'the requested page waited behind blocked background listings: ' + w.screen());
  check(bad, held.length === 4 && !w.app.stamp, 'background scanning advanced during the page request');
  f.ctl.slowList = null; held.splice(0).forEach(function (done) { done(); }); w.app.pause(); await opening; await settle();
  check(bad, !!w.app.stamp && !!w.app.pages['Top/Wide/S159/p'], 'the scan did not finish whole');
  return bad;
});

t('a page created in a folder already open is listed and opens while you are still active', async function () {
  const tree = { 'Home.md': page('home') }, f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); w.env.timers = []; await w.app.start(f.root); await settle();
  const bad = [];
  w.app.act(); // the click on the modal's Create button
  const made = await w.app.createEntry(f.root, true, '', 'New');
  let shown = false; const showing = Promise.resolve(w.app.showChange([''])).then(function () { shown = true; }); await settle();
  check(bad, shown, 'showChange is still waiting, so the sidebar handler has not reached location.hash = #New');
  check(bad, pagesOf(w) === 'Home,New', 'pages while still active: ' + pagesOf(w));
  w.app.act(); await settle(); // the user scrolls: still nothing
  check(bad, pagesOf(w) === 'Home,New', 'pages after more activity: ' + pagesOf(w));
  w.app.pause(); await showing; await settle();
  check(bad, pagesOf(w) === 'Home,New', 'cleanup, after the pause: ' + pagesOf(w));
  return bad;
});

t('a page deleted in a folder already open leaves the sidebar while you are still active', async function () {
  const tree = { 'Home.md': page('home'), 'Old.md': page('old') }, f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); w.env.timers = []; await w.app.start(f.root); await settle();
  const bad = [];
  w.app.act(); // the click on the confirm button
  await w.app.deleteEntry(f.root, 'page', 'Old');
  const showing = w.app.showChange(['']); await settle();
  check(bad, pagesOf(w) === 'Home', 'the deleted page is still listed and clickable: ' + pagesOf(w));
  w.app.pause(); await showing; await settle();
  check(bad, pagesOf(w) === 'Home', 'cleanup, after the pause: ' + pagesOf(w));
  return bad;
});

t('a page renamed in a folder already open shows under its new name while you are still active', async function () {
  const tree = { 'Home.md': page('home'), 'Old.md': page('old') }, f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); w.env.timers = []; await w.app.start(f.root); await settle();
  const bad = [];
  w.app.act(); // Enter in the rename box
  const moved = await w.app.moveEntry(f.root, 'page', 'Old', '', 'Fresh');
  check(bad, !moved.error, 'setup: the rename failed: ' + moved.error);
  const showing = w.app.showChange(['']); await settle();
  check(bad, pagesOf(w) === 'Fresh,Home', 'pages while still active: ' + pagesOf(w));
  w.app.pause(); await showing; await settle();
  check(bad, pagesOf(w) === 'Fresh,Home', 'cleanup, after the pause: ' + pagesOf(w));
  return bad;
});

t('time spent waiting for you to pause is not counted as share latency by the poll', async function () {
  const tree = { 'Home.md': page('home') };
  for (let i = 0; i < 20; i++) tree['page' + i + '.md'] = page('text');
  const f = fakeFolder('A', tree), w = makeApp({ hash: '#Home' }); w.env.timers = [];
  await w.app.start(f.root); await settle();
  const realNow = Date.now; let skew = 0; Date.now = function () { return realNow() + skew; };
  const bad = [];
  try {
    const held = []; f.ctl.slowStat = function () { return new Promise(function (done) { held.push(done); }); };
    const polling = w.app.pollLive(); await settle();
    check(bad, held.length === 4, 'setup: metadata calls in flight ' + held.length);
    w.app.act(); f.ctl.slowStat = null; held.splice(0).forEach(function (done) { done(); }); await settle(); // the share answers at once from here on
    skew += 30000; // the user stays active for 30 s, then pauses
    w.app.pause(); await polling; await settle();
    check(bad, w.app.pollEvery < 6000, 'the next poll is due in ' + w.app.pollEvery + ' ms although every share call answered at once');
  } finally { Date.now = realNow; }
  return bad;
});

t('a file whose content cannot be read does not hide a readable file with the same extension', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'first.memo': page('text'), 'second.memo': page('text') });
  f.ctl.failSampleOnce.add('first.memo'); // first.memo stays unreadable: re-armed before every scan
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  const bad = [];
  check(bad, w.app.files.indexOf('/second.memo') !== -1, 'after the first scan: ' + JSON.stringify(w.app.files) + ', samples ' + JSON.stringify(f.ctl.samples));
  for (let scan = 2; scan <= 3; scan++) {
    f.ctl.failSampleOnce.add('first.memo');
    await w.app.forceRefresh(); await settle();
    check(bad, w.app.files.indexOf('/second.memo') !== -1, 'after scan ' + scan + ': ' + JSON.stringify(w.app.files) + ', samples ' + JSON.stringify(f.ctl.samples));
  }
  return bad;
});

t('a content sample that never answers does not stall every later refresh of the folder', async function () {
  const tree = { 'Home.md': page('home') }, f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  const bad = [];
  tree['a.memo'] = page('text');
  f.ctl.holdSamples = true; // this one read hangs for good
  let first = false; Promise.resolve(w.app.forceRefresh()).then(function () { first = true; }); await settle();
  check(bad, !first && f.ctl.heldSamples.length === 1, 'setup: the first refresh should hang on its sample: done ' + first + ', held ' + f.ctl.heldSamples.length);
  f.ctl.holdSamples = false; // the share is fine again; the user clicks the refresh button
  let second = false; Promise.resolve(w.app.forceRefresh()).then(function () { second = true; }); await settle();
  check(bad, second, 'the second refresh hangs too');
  check(bad, f.ctl.samples['a.memo'] === 2, 'the second refresh asked the share nothing: reads of a.memo ' + f.ctl.samples['a.memo']);
  check(bad, w.app.files.join() === '/a.memo', 'a.memo is not listed: ' + JSON.stringify(w.app.files));
  check(bad, !w.env.el('refresh').classList.has('scanning'), 'the refresh button is still spinning: the hung scan owns the loading slot, so no poll can run');
  return bad;
});

t('an editor check already under way does not start reading the page once you type again', async function () {
  const tree = { 'Home.md': page('before') }, f = fakeFolder('A', tree), w = makeApp({ hash: '#Home' });
  w.env.timers = []; await w.app.start(f.root); await settle();
  await w.app.openEditor();
  const bad = [];
  check(bad, !!w.app.editing, 'setup: the editor did not open');
  tree['Home.md'] = page('their save');
  const reads = f.ctl.reads['Home.md'] || 0;
  const release = holdStat(f, 'Home.md');
  const polling = w.app.pollLive(); await settle(); // idle: the check starts and its stat is out
  w.app.act(); // typing again
  release(); await polling; await settle();
  check(bad, (f.ctl.reads['Home.md'] || 0) === reads, 'the check read the page while you were typing: text reads ' + reads + ' -> ' + f.ctl.reads['Home.md']);
  w.app.pause(); await w.app.pollLive(); await settle();
  check(bad, (f.ctl.reads['Home.md'] || 0) === reads + 1 && /^Someone else saved this page while you were editing\./.test(w.alert() || ''), 'the check after you paused: text reads ' + reads + ' -> ' + f.ctl.reads['Home.md'] + ', warning ' + JSON.stringify(w.alert()));
  return bad;
});

t('a page created while a deferred rescan is waiting for idle is listed while you are still active', async function () {
  const tree = { 'Home.md': page('home'), 'Other.md': page('other') }, f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); w.env.timers = []; await w.app.start(f.root); await settle();
  const bad = [];
  tree['Other.md'] = page('changed outside');
  w.app.act(); // the click on the refresh button
  const refreshing = w.app.forceRefresh(true); await settle();
  w.app.act(); // the click on Create
  await w.app.createEntry(f.root, true, '', 'New');
  let shown = false; const showing = Promise.resolve(w.app.showChange([''])).then(function () { shown = true; }); await settle();
  check(bad, shown, 'showChange is still waiting behind the deferred rescan');
  check(bad, pagesOf(w) === 'Home,New,Other', 'pages while still active: ' + pagesOf(w));
  w.app.pause(); await showing; await refreshing; await settle();
  check(bad, pagesOf(w) === 'Home,New,Other', 'after the pause: ' + pagesOf(w));
  check(bad, !w.env.el('refresh').classList.has('scanning'), 'the refresh button is still spinning');
  return bad;
});

t('several files that joined a failed sample share one retry between them', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'a.memo': page('text'), 'b.memo': page('text'), 'c.memo': page('text'), 'd.memo': page('text') });
  f.ctl.failSampleOnce.add('a.memo');
  const w = makeApp({ hash: '#Home', showAllText: true }); await w.app.start(f.root); await settle();
  const bad = [], total = Object.keys(f.ctl.samples).reduce(function (n, k) { return n + f.ctl.samples[k]; }, 0);
  check(bad, w.app.files.slice().sort().join() === '/b.memo,/c.memo,/d.memo', 'listed after the failed sample: ' + w.app.files);
  check(bad, total === 2, 'content reads ' + total + ': ' + JSON.stringify(f.ctl.samples));
  return bad;
});

t('a page created while its rescan is slow is still listed at once when the refresh button replaces that rescan', async function () {
  const tree = { 'Home.md': page('home'), 'Other.md': page('other') }, f = fakeFolder('A', tree);
  const w = makeApp({ hash: '#Home' }); w.env.timers = []; await w.app.start(f.root); await settle();
  const realNow = Date.now; let skew = 0; Date.now = function () { return realNow() + skew; };
  const bad = [];
  try {
    w.app.act(); await w.app.createEntry(f.root, true, '', 'New');
    const release = holdStat(f, 'Other.md');
    w.app.showChange(['']); await settle();
    skew += 2000; w.app.act(); w.app.refreshLive(true); await settle(); // the click on the refresh button, past the 1.5 s throttle
    release(); await settle();
    check(bad, pagesOf(w) === 'Home,New,Other', 'pages while still active: ' + pagesOf(w));
    w.app.pause(); await settle();
  } finally { Date.now = realNow; }
  return bad;
});

t('finishing the first scan reuses the pending text viewer read and the listed handle', async function () {
  const path = 'sub/test11.json', f = fakeFolder('A', { sub: { 'test11.json': page('selected') }, 'odd.xyz': page('other') });
  const w = makeApp({ showAllText: true }), bad = [];
  w.env.pick = async function () { return f.root; };
  w.env.timers = [];
  f.ctl.holdSamples = true;
  const opening = w.app.chooseFolder(); await settle();
  const resolveDir = f.root.getDirectoryHandle;
  let lookups = 0;
  f.root.getDirectoryHandle = function (name) { lookups++; return resolveDir(name); };
  f.ctl.hold.add(path);
  w.app.act();
  await w.click('#/' + path); await settle();
  f.ctl.holdSamples = false; f.ctl.heldSamples.splice(0).forEach(function (release) { release(); });
  await opening; await settle();
  check(bad, lookups === 0, 'directory lookups: ' + lookups);
  check(bad, f.ctl.pending.length === 1, 'pending reads: ' + f.ctl.pending.length);
  f.releaseAll(); await settle();
  check(bad, w.screen().includes('selected'), 'selected text missing');
  return bad;
});

t('finishing a scan keeps the already displayed version of a text file', async function () {
  const f = fakeFolder('A', { sub: { 'file.txt': page('displayed') }, 'odd.xyz': page('other') });
  const w = makeApp({ showAllText: true }), bad = [];
  w.env.pick = async function () { return f.root; };
  w.env.timers = []; f.ctl.holdSamples = true;
  const opening = w.app.chooseFolder(); await settle();
  w.app.act(); await w.click('#/sub/file.txt'); await settle();
  f.ctl.holdSamples = false; f.ctl.heldSamples.splice(0).forEach(function (release) { release(); });
  await opening; await settle();
  check(bad, f.ctl.reads['sub/file.txt'] === 1 && w.screen().includes('displayed'), 'reads: ' + f.ctl.reads['sub/file.txt']);
  return bad;
});

t('a missing scanned text handle retries the path for a replacement', async function () {
  const tree = { sub: { 'file.txt': page('old') } }, f = fakeFolder('A', tree);
  const w = makeApp({ showAllText: true }), bad = [];
  await w.app.start(f.root); await settle();
  tree.sub['file.txt'] = page('replacement');
  w.env.timers = []; w.app.act();
  let calls = 0;
  f.ctl.slowStat = async function () { if (++calls === 1) throw new Error('NotFoundError'); };
  await w.click('#/sub/file.txt'); await settle();
  check(bad, calls === 2 && w.screen().includes('replacement'), 'calls: ' + calls + ', screen: ' + w.screen());
  return bad;
});

t('opening another root while a text read is pending displays the new root at the same path', async function () {
  const a = fakeFolder('A', { 'same.txt': page('first root') }), b = fakeFolder('B', { 'same.txt': page('second root') });
  const w = makeApp({ hash: '#/same.txt', showAllText: true }), bad = [];
  a.ctl.hold.add('same.txt');
  await w.app.start(a.root); await settle();
  await w.app.start(b.root); await settle();
  a.releaseAll(); await settle();
  check(bad, w.screen().includes('second root'), 'screen: ' + w.screen());
  return bad;
});

t('library filename detection accepts known legacy source without a content probe', async function () {
  const f = fakeFolder('A', { 'legacy.bas': page(Buffer.from('REM Grüße', 'latin1')), 'unknown.memo': page('plain text'), 'binary.opaque': page(Buffer.from([0, 1])) });
  const w = makeApp({ showAllText: true }), bad = [];
  await w.app.start(f.root); await settle();
  check(bad, w.app.files.includes('/legacy.bas'), 'legacy source missing');
  check(bad, !f.ctl.samples['legacy.bas'], 'known source was sampled');
  check(bad, w.app.files.includes('/unknown.memo') && !w.app.files.includes('/binary.opaque'), 'content classification: ' + w.app.files);
  return bad;
});

t('identified text and binary extensions require no classification reads', async function () {
  const text = ['bsh', 'cae', 'ccp', 'dat', 'dsn', 'kmp', 'new', 'ows', 'rdp', 'rpgle', 'sam', 'tto', 'ws', 'wsp'];
  const binary = ['accdb', 'bar', 'crd', 'crl', 'dcf', 'flt', 'jck', 'kdb', 'mbr', 'mdb', 'rdb', 'rep', 'ret', 'savf', 'ser', 'snag', 'sth', 'sys', 'tbl', 'uec', 'xlsm'];
  const tree = {};
  text.concat(binary).forEach(function (ext) { tree['sample.' + ext.toUpperCase()] = page('sample'); });
  const f = fakeFolder('A', tree), w = makeApp({ showAllText: true }), bad = [];
  await w.app.start(f.root); await settle();
  check(bad, text.every(function (ext) { return w.app.files.includes('/sample.' + ext.toUpperCase()); }), 'known text missing: ' + w.app.files);
  check(bad, binary.every(function (ext) { return !w.app.files.includes('/sample.' + ext.toUpperCase()); }), 'binary in text index');
  check(bad, Object.keys(f.ctl.samples).length === 0, 'sampled: ' + Object.keys(f.ctl.samples));
  return bad;
});

t('not text files are retained without content reads and follow additions and deletions', async function () {
  const tree = { 'Home.md': page('home'), Sub: { 'archive.mdb': page(Buffer.from([0, 1])), 'unknown.opaque': page(Buffer.from([0, 1])) } };
  const f = fakeFolder('A', tree), w = makeApp({ hash: '#Home', showAllText: true }), bad = [];
  await w.app.start(f.root); await settle();
  check(bad, w.app.notTextFiles.sort().join() === '/Sub/archive.mdb,/Sub/unknown.opaque', 'not text files: ' + w.app.notTextFiles);
  check(bad, !f.ctl.stats['Sub/archive.mdb'] && !f.ctl.samples['Sub/archive.mdb'], 'known binary caused storage work');
  await w.go('#/Sub/archive.mdb'); await settle();
  check(bad, !w.app.folderTexts.items.some(function (item) { return /archive|unknown/.test(item.key); }), 'binary entered search');
  tree.Sub['new.zip'] = page('archive'); delete tree.Sub['archive.mdb'];
  await w.app.pollLive(); await settle();
  check(bad, w.app.notTextFiles.sort().join() === '/Sub/new.zip,/Sub/unknown.opaque', 'updated list: ' + w.app.notTextFiles);
  return bad;
});

t('a large not text file is read only when selected and its preview is capped', async function () {
  const f = fakeFolder('A', { 'Home.md': page('home'), 'large.mdb': page(Buffer.alloc(3000000, 65)) });
  const w = makeApp({ hash: '#Home', showAllText: true }), bad = [];
  await w.app.start(f.root); await settle();
  check(bad, !f.ctl.stats['large.mdb'] && !f.ctl.reads['large.mdb'] && !f.ctl.samples['large.mdb'], 'binary read during scan or search');
  await w.click('#/large.mdb'); await settle();
  check(bad, w.screen().includes('only the first') && w.screen().length < 1100000, 'preview not capped');
  check(bad, f.ctl.samples['large.mdb'] === 1 && !f.ctl.reads['large.mdb'], 'whole file read');
  return bad;
});

t('finishing a scan keeps a pending not text preview', async function () {
  const f = fakeFolder('A', { 'archive.mdb': page('preview'), 'odd.xyz': page('other') });
  const w = makeApp({ showAllText: true }), bad = [];
  w.env.pick = async function () { return f.root; };
  w.env.timers = []; f.ctl.holdSamples = true;
  const opening = w.app.chooseFolder(); await settle();
  f.ctl.hold.add('archive.mdb'); w.app.act();
  await w.click('#/archive.mdb'); await settle();
  f.ctl.holdSamples = false; f.ctl.heldSamples.splice(0).forEach(function (release) { release(); });
  await opening; await settle();
  check(bad, f.ctl.pending.length === 1, 'duplicate preview reads: ' + f.ctl.pending.length);
  f.releaseAll(); await settle();
  check(bad, w.screen().includes('preview'), 'preview missing');
  return bad;
});

t('refresh and polling update the selected not text preview without reading other binaries', async function () {
  const tree = { 'Home.md': page('home'), 'archive.mdb': page('old-preview'), 'other.mdb': page('other') };
  const f = fakeFolder('A', tree), w = makeApp({ hash: '#Home', showAllText: true }), bad = [];
  await w.app.start(f.root); await w.click('#/archive.mdb'); await settle();
  tree['archive.mdb'] = page('refreshed-preview');
  await w.app.forceRefresh(); await settle();
  check(bad, w.screen().includes('refreshed-preview'), 'refresh left stale preview');
  tree['archive.mdb'] = page('polled-preview');
  await w.app.pollLive(); await settle();
  check(bad, w.screen().includes('polled-preview'), 'poll left stale preview');
  check(bad, !f.ctl.stats['other.mdb'] && !f.ctl.reads['other.mdb'], 'unselected binary read');
  return bad;
});

process.exitCode = 1;
t('a mermaid diagram in a hidden tab pane or a closed fold waits to be drawn, and is drawn when it opens', async function () {
  const mk = function (tag, cls, attrs, kids) { // the smallest node tree that speaks app.js's calls on it: 'pre code.language-mermaid' and '.mermaid[data-src]' below, 'pre' and '[hidden], details:not([open])' upward, and a replaceWith that really detaches the replaced node — that detachment is how the hidden guard once got fooled
    const n = { tagName: tag.toUpperCase(), className: cls || '', attrs: attrs || {}, dataset: {}, textContent: '', kids: kids || [], parent: null };
    n.hasAttribute = function (a) { return a in this.attrs || a === 'data-src' && 'src' in this.dataset; };
    n.closest = function (sel) { for (let c = this; c; c = c.parent) if (sel === 'pre' ? c.tagName === 'PRE' : c.hasAttribute('hidden') || (c.tagName === 'DETAILS' && !c.hasAttribute('open'))) return c; return null; };
    n.querySelectorAll = function (sel) { const all = []; (function add(x) { x.kids.forEach(function (k) { all.push(k); add(k); }); })(n); return all.filter(function (x) { return sel === 'pre code.language-mermaid' ? x.tagName === 'CODE' && /language-mermaid/.test(x.className) && x.closest('pre') : x.className === 'mermaid' && x.hasAttribute('data-src'); }); };
    n.replaceWith = function (other) { const p = this.parent; p.kids[p.kids.indexOf(this)] = other; other.parent = p; this.parent = null; };
    (kids || []).forEach(function (k) { k.parent = n; });
    return n;
  };
  const fence = function (src) { const code = mk('code', 'language-mermaid'); code.textContent = src; return mk('pre', '', {}, [code]); };
  const seen = [];
  const mm = { run: function (o) { o.nodes.forEach(function (n) { seen.push(n.dataset.src); n.attrs['data-processed'] = ''; }); } };
  const api = (0, eval)('(function (document, window, mermaid) { let mermaidQueue = Promise.resolve(); ' + ['queueMermaid', 'mermaidPending', 'runMermaid', 'runPendingMermaid'].map(grab).join('\n') + '; return { runMermaid: runMermaid, runPendingMermaid: runPendingMermaid }; })')({ createElement: function () { return mk('div'); } }, { mermaid: mm }, mm);
  const root = mk('div', '', {}, [
    mk('div', 'tab-pane', {}, [fence('shown')]),
    mk('div', 'tab-pane', { hidden: '' }, [fence('in hidden pane')]),
    mk('details', 'fold', {}, [fence('in closed fold')]),
  ]);
  const bad = [];
  api.runMermaid(root); await settle();
  check(bad, seen.join(',') === 'shown', 'the page draw ran diagrams it should have left waiting: ' + seen.join(',')); // hidden pane and closed fold wait
  api.runPendingMermaid(root); await settle();
  check(bad, seen.join(',') === 'shown', 'the still-hidden diagrams were drawn before their box opened: ' + seen.join(','));
  const pane = root.kids[1]; delete pane.attrs.hidden; // the tab click unhides its pane
  api.runPendingMermaid(root); await settle();
  check(bad, seen.join(',') === 'shown,in hidden pane', 'after opening the tab: ' + seen.join(',')); // the closed fold still waits
  root.kids[2].attrs.open = ''; // the fold toggle
  api.runPendingMermaid(root); await settle();
  check(bad, seen.join(',') === 'shown,in hidden pane,in closed fold', 'after opening the fold: ' + seen.join(','));
  check(bad, !root.querySelectorAll('.mermaid[data-src]').some(function (n) { return !('data-processed' in n.attrs); }), 'a diagram is still pending after every box was shown');
  return bad;
});

t('math spans are cut before markdown and keep their backslashes; a ````-wrapped example keeps its fence parity', async function () {
  const w = makeApp({});
  const bad = [];
  const src = 'stray $5 and $10 stays\n\n$$\n\\begin{aligned}\na &= b \\\\[6pt]\nc &= d\n\\end{aligned}\n$$\n\ninline \\(e^{i\\pi}\\) and `$not-math`\n\n````\n$$kept$$\n````\n';
  const spans = [];
  const out = w.app.protectMath(src, spans);
  check(bad, spans.length === 3, 'spans: ' + JSON.stringify(spans));
  check(bad, spans[0] === '$5 and $', 'money pair mirrors auto-render: ' + JSON.stringify(spans[0]));
  check(bad, spans[1].indexOf('\\\\[6pt]') > 0, 'the line break lost a backslash: ' + JSON.stringify(spans[1]));
  check(bad, spans[2] === '\\(e^{i\\pi}\\)', 'escaped-paren span: ' + JSON.stringify(spans[2]));
  check(bad, out.indexOf('$$kept$$') > 0, 'the ```` example lost its parity: ' + JSON.stringify(out));
  check(bad, out.indexOf('`$not-math`') > 0, 'a `span` was extracted: ' + JSON.stringify(out));
  const linked = w.app.outsideCode('a [[One]]\n\n````\n[[Two]]\n````\n\n[[Three]]\n', function (s) { return s.replace(/\[\[One\]\]|\[\[Three\]\]/g, 'L'); });
  check(bad, linked === 'a L\n\n````\n[[Two]]\n````\n\nL\n', 'fence parity: ' + JSON.stringify(linked));
  return bad;
});

(async function () {
  let bad = 0;
  for (const [name, fn] of tests) {
    try { await fn(); } catch (e) { bad++; console.log('FAIL: ' + name + '\n  ' + e.message); }
  }
  console.log('test-live: ' + (tests.length - bad) + '/' + tests.length + ' passed');
  process.exit(bad ? 1 : 0);
})();
