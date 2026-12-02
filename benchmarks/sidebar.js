'use strict';
const host = document.getElementById('host');
const status = document.getElementById('status');
const frame = function () { return new Promise(requestAnimationFrame); };
function originalFactory(data) {
  let PAGES = data, FILES = {}, activeTag = '', liveDirs = [], treeOpen = null;
  let shownPage = '', landingPage = '', foldersOpen = false, sidebarOrder = 'folders', sidebarSort = 'title';
  let mode = 'bundled', showAllText = false, liveHandle = null, editButton = false, liveListed = null, liveUnread = {};
  let tocHtml = '', tocSide = 'right', narrowMq = { matches: false };
  function el(id) { return document.getElementById(id); }
  function tr(k) { return k; }
  function markTocPosition() {}
  ORIGINAL_FUNCTIONS
  return {
    render: renderSidebar,
    navigate(key) { shownPage = key; renderSidebar(); },
    expand(folder, on) {
      treeOpen = treeOpen || {};
      treeOpen[folder] = on;
      document.querySelector('[data-path="' + folder + '"]').open = on;
    },
    update(data) { PAGES = data; renderSidebar(); }
  };
}

function fixture(count) {
  const pages = {};
  for (let i = 0; i < count; i++) {
    const folder = 'Folder' + String(Math.floor(i / 100)).padStart(4, '0');
    const title = 'Page' + String(i).padStart(6, '0');
    const slug = folder + '/' + title;
    pages[slug] = { title: title, folder: folder, tags: [] };
  }
  return pages;
}

function sourceOf(pages, expanded = new Set(), active = '') {
  const folders = new Map();
  Object.keys(pages).forEach(function (key) {
    const page = pages[key];
    if (!folders.has(page.folder)) folders.set(page.folder, { key: page.folder, title: page.folder, folder: true, icon: false, expanded: expanded.has(page.folder), children: [] });
    folders.get(page.folder).children.push({ key: key, title: page.title, icon: false, active: key === active });
  });
  return Array.from(folders.values());
}

async function measure(operation) {
  await frame();
  const start = performance.now();
  let timerMs;
  const timer = new Promise(function (resolve) {
    setTimeout(function () { timerMs = performance.now() - start; resolve(); }, 0);
  });
  await operation();
  host.getBoundingClientRect();
  document.getElementById('tree').getBoundingClientRect();
  const workMs = performance.now() - start;
  await frame();
  await frame();
  await timer;
  return { workMs: workMs, frameMs: performance.now() - start, timerMs: timerMs, elements: host.querySelectorAll('*').length };
}

async function runOne(kind, count, trial) {
  host.innerHTML = '<div id="tree" class="' + (kind === 'current' ? 'tree' : '') + '"></div>';
  const pages = fixture(count);
  let adapter, tree;
  const rows = [];
  async function record(action, operation) {
    rows.push(Object.assign({ kind: kind, count: count, trial: trial, action: action }, await measure(operation)));
  }
  await record('initial', async function () {
    if (kind === 'current') { adapter = originalFactory(pages); adapter.render(); }
    else {
      tree = new mar10.Wunderbaum({
        element: document.getElementById('tree'), source: sourceOf(pages), rowHeightPx: 34, debugLevel: 0,
        iconMap: Object.assign({}, mar10.Wunderbaum.iconMaps.bootstrap, { expanderCollapsed: 'bench-collapsed', expanderExpanded: 'bench-expanded', expanderLazy: 'bench-collapsed' })
      });
      await tree.ready;
      adapter = {
        async navigate(key) {
          const node = tree.findKey(key);
          await node.parent.setExpanded(true, { noAnimation: true });
          await node.setActive(true, { noEvents: true, scrollIntoView: false });
          tree.update('structure', { immediate: true });
        },
        async expand(folder, on) {
          await tree.findKey(folder).setExpanded(on, { noAnimation: true });
          tree.update('structure', { immediate: true });
        },
        async update(data) {
          const expanded = new Set();
          tree.visit(function (node) { if (node.expanded) expanded.add(node.key); });
          const active = tree.activeNode ? tree.activeNode.key : '';
          await tree.load(sourceOf(data, expanded, active));
          tree.update('structure', { immediate: true });
        }
      };
      tree.update('structure', { immediate: true });
    }
  });
  if (!host.textContent.includes('Folder0000')) throw new Error(kind + ': initial tree is blank');
  if (tree && !tree.findKey(Object.keys(pages).pop())) throw new Error('Wunderbaum did not load all pages');
  for (let i = 0; i < 8; i++) {
    const index = (i * 137) % count;
    const folder = 'Folder' + String(Math.floor(index / 100)).padStart(4, '0');
    const key = folder + '/Page' + String(index).padStart(6, '0');
    await record('navigate', function () { return adapter.navigate(key); });
    if (tree ? tree.getActiveNode().key !== key : !host.querySelector('a.active')) throw new Error(kind + ': navigation did not activate a page');
    await record('collapse', function () { return adapter.expand(folder, false); });
    await record('expand', function () { return adapter.expand(folder, true); });
    if (tree ? !tree.findKey(folder).expanded : !host.querySelector('[data-path="' + folder + '"]').open) throw new Error(kind + ': folder did not expand');
  }
  for (let fraction = 0.2; fraction <= 1; fraction += 0.2) {
    const partial = Object.fromEntries(Object.entries(pages).slice(0, Math.round(count * fraction)));
    await record('scan-redraw', function () { return adapter.update(partial); });
  }
  if (tree) tree.destroy();
  return rows;
}

function median(values) {
  values.sort(function (a, b) { return a - b; });
  const mid = Math.floor(values.length / 2);
  return values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
}

window.runBenchmark = async function () {
  document.getElementById('run').disabled = true;
  try {
    const raw = [];
    await runOne('current', 100, -1);
    await runOne('wunderbaum', 100, -1);
    for (const count of [1000, 10000]) {
      for (let trial = 0; trial < 3; trial++) {
        for (const kind of trial % 2 ? ['wunderbaum', 'current'] : ['current', 'wunderbaum']) {
          status.textContent = kind + ': ' + count + ' pages, trial ' + (trial + 1);
          raw.push(...await runOne(kind, count, trial));
        }
      }
    }
    const summary = [];
    for (const count of [1000, 10000]) for (const kind of ['current', 'wunderbaum']) for (const action of ['initial', 'navigate', 'collapse', 'expand', 'scan-redraw']) {
      const group = raw.filter(function (row) { return row.count === count && row.kind === kind && row.action === action; });
      const row = { count: count, kind: kind, action: action, samples: group.length };
      for (const metric of ['workMs', 'frameMs', 'timerMs', 'elements']) row[metric] = Math.round(median(group.map(function (r) { return r[metric]; })) * 100) / 100;
      summary.push(row);
    }
    window.benchmarkResults = { date: new Date().toISOString(), userAgent: navigator.userAgent, protocol: location.protocol, viewport: [innerWidth, innerHeight], wunderbaum: '0.15.0', summary: summary, raw: raw, resources: performance.getEntriesByType('resource').map(function (r) { return r.name; }) };
    document.getElementById('results').textContent = JSON.stringify(window.benchmarkResults, null, 2);
    status.textContent = 'Complete';
    return window.benchmarkResults;
  } catch (e) { status.textContent = 'Failed: ' + e.stack; throw e; }
  finally { document.getElementById('run').disabled = false; }
};
document.getElementById('run').onclick = function () { window.runBenchmark(); };
