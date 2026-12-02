# Extension shortcut scan benchmark

The extension shortcut made the scanner approximately 2.9–3.0 times faster for 1,000 files sharing two or twenty unknown extensions in this local run. Unique extensions and extensionless files do not benefit. With an added five-millisecond delay per storage operation, the repeated-extension scan was about twice as fast because every file still requires metadata.

## Recorded results

Measured 2026-12-02T17:07:38.410Z on Apple M3 Max, headless Chromium 159.0.8154.6. Each time is a median of five full scan-engine runs, in milliseconds.

| Scenario | Before (ms) | Shortcut (ms) | Before / shortcut | Content reads before → after |
| --- | ---: | ---: | ---: | ---: |
| 100 files, 2 unknown extensions | 8.7 | 4.0 | 2.17× | 100 → 2 |
| 1000 files, 2 unknown extensions | 97.3 | 33.9 | 2.87× | 1000 → 2 |
| 1000 files, 20 unknown extensions | 105.0 | 34.6 | 3.03× | 1000 → 20 |
| 1000 files, unique unknown extensions | 108.4 | 110.9 | 0.98× | 1000 → 1000 |
| 1000 files, no extensions | 95.3 | 109.7 | 0.87× | 1000 → 1000 |
| 1000 files, half known extensions | 66.5 | 25.0 | 2.66× | 500 → 2 |
| 1000 files, 2 unknown extensions, simulated 5 ms operations | 1673.2 | 819.0 | 2.04× | 1000 → 2 |
| 1000 files, unique extensions, simulated 5 ms operations | 1671.2 | 1670.4 | 1.00× | 1000 → 1000 |

The extensionless control was slower with the shortcut in this run (95.3 versus 109.7 milliseconds); it has no reads to save. The unique-extension control was approximately unchanged. These are single-machine measurements with five observations per cell, not confidence intervals or guarantees. Raw times remain available for judging variation.

## What was measured

The runner extracts the actual `loadLive` scan engine and its helpers from the pre-change commit `f524aad940283aeb9966243155371a34995ebd7d` and the current working copy, without changing either implementation. It runs them in the same Chromium page on the same file handles. The current application SHA-256 (Secure Hash Algorithm, 256-bit) digest is `59cacf597eb3e1cb02610fddb8e4df28f40912c3abd1661d96c408aa733757d7`. Every timed scan starts with empty per-file and extension caches. Thus the result measures the first scan after opening a folder, not an unchanged-file refresh.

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

Every trial verifies identical complete text-file lists, all expected metadata reads and folder listings, exact content-read and byte counts, and finite timings. All 80 recorded scans and 16 warmups passed those assertions. Saved results were also checked independently for five trials per variant, consistent operation counts, exact medians and speedup calculations.

Completed: benchmark implemented, all scenarios run, assertions passed, report and raw results saved. This task added `scan.js`, `scan-results.json` and `SCAN.md` within `benchmarks/text-detection/`; production code was unchanged. Existing uncommitted shortcut files remain `app.js`, `test-live.js`, `README.md` and `index-all.html`; the earlier benchmark folder is also uncommitted. No remaining work for this benchmark. No commit, push or deployment was performed.
