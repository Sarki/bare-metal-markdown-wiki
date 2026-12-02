# Standalone sidebar benchmark

Wunderbaum reduced sidebar navigation work substantially with 10,000 pages in this benchmark. It also reduced full snapshot redraw costs, but native folder expansion was faster in the current sidebar. This supports evaluating a sidebar integration; it does not establish the cause of the reported application slowdown.

Open [sidebar.html](sidebar.html) directly from disk and press **Run benchmark**. The page contains the current sidebar functions, both stylesheets, Wunderbaum 0.15.0, its license, fixtures and runner. No installation, server, external icon font or internet connection is needed to run it. The file is 211,328 bytes. Its Content Security Policy (CSP) blocks network connections and external scripts and styles. The measured run requested zero resources.

## Recorded results

Measured on December 2, 2026, on an Apple M3 Max in headless Chromium 158, with a 1280 × 633 viewport and a 340 × 600 sidebar container. These are medians of elapsed operation work including forced layout, in milliseconds; they are not complete page-load or physical input-to-paint times.

| Pages | Operation | Current | Wunderbaum | Interpretation |
| --- | --- | ---: | ---: | --- |
| 1,000 | Initial tree | 2.70 | 3.40 | Current faster |
| 1,000 | Navigate | 4.25 | 1.95 | 2.2× less work |
| 1,000 | Expand loaded folder | 0.30 | 1.50 | Current faster |
| 1,000 | Scan snapshot redraw | 3.30 | 2.10 | 1.6× less work |
| 10,000 | Initial tree | 19.00 | 11.10 | 1.7× less work |
| 10,000 | Navigate | 21.60 | 1.80 | 12× less work |
| 10,000 | Expand loaded folder | 0.60 | 1.65 | Current faster |
| 10,000 | Scan snapshot redraw | 14.90 | 5.60 | 2.7× less work |

At 10,000 pages, a timer queued immediately before navigation ran after a median 24.5 ms in the current implementation versus 2.8 ms with Wunderbaum. This is an event-loop delay proxy, not a measurement of keyboard latency. The 95th percentile navigation work was 23.9 ms versus 2.2 ms, from 24 samples per implementation.

The current sidebar retained 10,301 Document Object Model (DOM) elements during navigation, including collapsed contents. Wunderbaum retained a median 158 elements, rendering a viewport-sized set of rows. This is an element count, not a heap-memory measurement.

The two-animation-frame measurement in the raw results is around 33 ms for both implementations because the harness deliberately waits two frames. It does not show a 12× improvement in visible frame timing.

## Method and limits

- The original run extracted `renderSidebar`, `markActive` and their helpers directly from the baseline checkout using `test-grab.js`. The generator now uses frozen `baseline-sidebar.js` and `baseline-style.css` copies so integrating Wunderbaum into the application does not change the historical comparison.
- Both implementations receive the same generated titles and folder paths: 100 pages per folder, giving 10 or 100 folders. This does not cover deep trees or a single folder containing every page.
- Both start collapsed. Navigation activates a page and opens its parent. Explicit expansion state is retained. Wunderbaum uses its retained model for navigation; the current renderer follows its existing full rebuild path. The result measures those integration approaches, not the library independently of architecture. Avoiding full rebuilds in the current implementation could also improve navigation.
- After a 100-page warmup, there are three trials per size and implementation, alternating execution order. Each trial measures one initial render, eight navigations, eight collapses, eight expansions and five snapshot replacements. Snapshot sizes are 20%, 40%, 60%, 80% and 100% of the fixture. There are 360 recorded operations in total.
- Snapshot replacement uses the current renderer's full rebuild and Wunderbaum's full `load`, preserving expanded folders and the active item. It includes Wunderbaum source conversion. It does not give Wunderbaum an incremental append optimization.
- This is a read-only tree comparison. Live rename/delete/create controls, drag and drop, inline table of contents, tags, search, Markdown rendering, real directory enumeration, file reads and index rebuilding are excluded. Scan redraws are simulated snapshots, not a running drive scan. A production integration still needs behavior, accessibility and browser verification.
- The initial-render timer begins after the embedded libraries have loaded. It includes tree creation, but not library download or parsing. Wunderbaum's distributed script and stylesheet total approximately 131 KB uncompressed before stripping source-map references; that is an added standalone asset cost before accounting for any code it replaces.
- All results are local synthetic measurements on a fast machine. They do not demonstrate total application load time, performance on a network share, or cross-browser behavior.

Validation checked that both trees displayed data, Wunderbaum contained the final fixture page, navigation activated a page and expansion opened the intended folder. A separate browser preview contained all 10,100 nodes, displayed folder expanders without an icon font, expanded to show page labels, and made zero resource requests. Both benchmark scripts passed `node --check`. The saved sample count, finite timings, exact extracted sidebar functions, standalone protocol and absence of resource requests were checked separately.

The production application is unchanged. The next step, if integrating Wunderbaum, is to connect its retained tree to live scan updates and existing actions, then measure the complete application with a representative real folder.

## Reproduce

The checked-in HTML already runs offline. To regenerate it from the current checkout, download and unpack the pinned package once:

```sh
bench_tmp=$(mktemp -d)
curl -fL https://registry.npmjs.org/wunderbaum/-/wunderbaum-0.15.0.tgz -o "$bench_tmp/wunderbaum.tgz"
tar -xzf "$bench_tmp/wunderbaum.tgz" -C "$bench_tmp"
node benchmarks/build-sidebar.js "$bench_tmp/package"
```

Open `benchmarks/sidebar.html` in Chrome or Edge and run it. Results appear as JavaScript Object Notation (JSON) on the page and in `window.benchmarkResults`. The recorded [sidebar-results.json](sidebar-results.json) contains every sample and the browser metadata. Generation does not update that recorded results file.

Baseline commit: `50427d2b2266e2dd218517183a81bbdaffe1350e`.

SHA-256 hashes:

```text
app.js       0c50f438a4fcd1449b3e1dd853460e724f55cf80a50b4ded1cace33c1d7b1305
style.css    b43604146fa9c6b93f82fdd3d1d2ce52ede2e9030f446e15237514e1dbccc730
package tgz  bec21f0a188c11db22e53f6b06696ec82304a01aaab8910a8319d256017b99e6
```

Library references: [Wunderbaum source and license](https://github.com/mar10/wunderbaum), [tree concepts](https://mar10.github.io/wunderbaum/tutorial/concepts/), [initialization](https://mar10.github.io/wunderbaum/tutorial/tutorial_initialize/).

## Integrated application verification

Wunderbaum is now integrated into `app.js`, with local assets in `vendor/` and
the generated `index-all.html` rebuilt. `config.js`, `user.css`, `data.js` and
the articles were not changed. The historical isolated benchmark above remains
available and regenerates byte-for-byte from its frozen baseline files.

`node benchmarks/integration.js` measured actual hash navigation, article
rendering, inline contents and sidebar updates on the same 10,000-page local
fixture, comparing the baseline commit with the integrated working copy. The
final run used headless Chromium 159, three fresh pages per implementation,
two warmup navigations and 20 recorded navigations per page. Measurements begin
before changing the hash and finish after the hash event and forced layout.
They exclude initial loading, disk scanning, index building and physical
input-to-paint latency. Baseline trials run before integrated trials; this is
a local synthetic comparison, not a controlled cross-machine study.

| Navigation metric | Baseline | Integrated |
| --- | ---: | ---: |
| Samples | 60 | 60 |
| Median | 18.1 ms | 3.8 ms |
| 95th percentile | 22.1 ms | 4.1 ms |
| Sidebar elements after navigation | 10,302 | 163 |

Median navigation work was approximately 4.8 times faster. Neither
implementation made remote requests. Full samples and browser metadata are in
[integration-results.json](integration-results.json). This run was collected
after the other test and build processes had finished.

Fresh verification passed:

- `node test-app.js`: 93/93.
- `node test-live.js`: 247/247.
- `node test-edit.js`: 24/24.
- `node test-render.js`: 93/93.
- `node test-bundle.js`: 18/18, including embedded Wunderbaum/license.
- `node test-sidebar.js`: browser scenarios for virtualization, visible row
  geometry, retained navigation, back/forward, sorting, tags, manual folder
  states, mobile drawer, inline and right-side contents, editing, page/file/
  folder actions, canceled and confirmed moves, drops onto a file's parent
  folder, keyboard access, themes, resizing, read-only mode and the packed HTML.
  No remote requests or page errors were observed.
- `node bundle.js` and `git diff --check`.

Independent standards and feature reviews completed. The feature review
identified an offscreen heading scrollspy regression. An 80-heading browser
test reproduced it before the fix, then passed after the active heading was
retained independently of the rendered rows. The reviewer independently
confirmed the fix and reported no remaining findings.

Implementation and verification are complete. Performance on an actual network
share, cold startup including library parsing and bundle decompression, and
input latency during a real folder scan remain unmeasured. Review the integrated
sidebar in `index.html` or `index-all.html` with `data.js` beside it.
