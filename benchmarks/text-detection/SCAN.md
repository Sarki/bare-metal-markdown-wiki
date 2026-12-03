# Extension shortcut scan benchmark

The extension shortcut made the scanner approximately 2.8–2.9 times faster for 1,000 files sharing two or twenty unknown extensions in this local run. Unique extensions and extensionless files do not benefit. With an added five-millisecond delay per storage operation, the repeated-extension scan was about twice as fast because every file still requires metadata.

## Recorded results

Measured 2026-12-03T07:31:59.736Z on Apple M3 Max, headless Chromium 159.0.8154.6. Each time is a median of five full scan-engine runs, in milliseconds.

| Scenario | Before (ms) | Shortcut (ms) | Before / shortcut | Content reads before → after |
| --- | ---: | ---: | ---: | ---: |
| 100 files, 2 unknown extensions | 8.9 | 4.0 | 2.23× | 100 → 2 |
| 1000 files, 2 unknown extensions | 83.4 | 30.1 | 2.77× | 1000 → 2 |
| 1000 files, 20 unknown extensions | 92.2 | 32.3 | 2.85× | 1000 → 20 |
| 1000 files, unique unknown extensions | 99.2 | 99.7 | 0.99× | 1000 → 1000 |
| 1000 files, no extensions | 95.8 | 96.9 | 0.99× | 1000 → 1000 |
| 1000 files, half known extensions | 63.1 | 25.7 | 2.46× | 500 → 2 |
| 1000 files, 2 unknown extensions, simulated 5 ms operations | 1606.2 | 797.1 | 2.02× | 1000 → 2 |
| 1000 files, unique extensions, simulated 5 ms operations | 1653.4 | 1670.7 | 0.99× | 1000 → 1000 |

The unique-extension and extensionless controls have no reads to save and were within about 2% of the baseline in this run (unique extensions 0.99×, no extensions 0.99×). These are single-machine measurements with five observations per cell, not confidence intervals or guarantees. Raw times remain available for judging variation.

## What was measured

The runner extracts the actual `loadLive` scan engine and its helpers from the pre-change commit `f524aad940283aeb9966243155371a34995ebd7d` (pinned in `scan.js`) and the working copy's `app.js`, without changing either implementation. The working copy's scan runs with no user activity, so its idle waits never apply. It runs them in the same Chromium page on the same file handles. The current application SHA-256 (Secure Hash Algorithm, 256-bit) digest is `2765b5112cf58c4c9e40a06e1e17a5ff4b4b50f6575e921c936d3f7cb2b5a17a`. Every timed scan starts with empty per-file and extension caches. Thus the result measures the first scan after opening a folder, not an unchanged-file refresh.

The fixture files are real files in Chromium origin-private filesystem storage, created outside the measured interval. Each file has 16,384 bytes. Half contain ASCII text and half contain binary zero bytes. Each extension has consistent contents so both classifiers must produce identical sorted text-file lists. Subfolders contain at most 100 files; root and subfolder listings are included. Unknown-extension content sampling reads 4,096 bytes. Markdown pages, rendering, search-index building, sidebar updates and physical picker interactions are excluded. The scanner's own concurrency limits, logging, traversal, metadata checks, classification scheduling and result assembly are included. Minimal handle wrappers count operations and delegate listings, metadata retrieval and bytes to the real browser filesystem.

Two controls assign every file a unique extension or no extension. A mixed fixture uses 250 known text files, 250 known binary files, and 500 files sharing two unknown extensions. Known binary files are excluded before metadata retrieval in both implementations.

Each scenario has one untimed warmup per implementation and five recorded runs per implementation, alternating which runs first. Fixture creation and handle-wrapper preparation are outside the scan timer. Reads are warmed, likely served from operating-system caches. Chromium private storage differs from a user-picked directory and is not a measurement of a physical network share.

The final two scenarios add a five-millisecond asynchronous delay before each real listing, metadata read and content read. This is explicitly a latency simulation, not a measured network connection. It affects both implementations equally and demonstrates why metadata limits total speedup.

## Reproduce and validation

```sh
node benchmarks/text-detection/scan.js
node --check benchmarks/text-detection/scan.js
```

Use the project's existing Playwright/Chromium installation. The runner imports the existing `test-grab.js` and Git baseline; it needs no new dependency. It starts an ephemeral loopback server to enable browser filesystem storage, creates fixtures in an isolated browser profile, and closes both on completion. Temporary extracted source files are deleted. Running it replaces `scan-results.json`; this report records the run above.

Every trial verifies identical complete text-file lists, all expected metadata reads and folder listings, exact content-read and byte counts, and finite timings. All 80 recorded scans and 16 warmups passed those assertions.
