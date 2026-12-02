# Extension shortcut scan benchmark

The extension shortcut made the scanner approximately 2.8–3.0 times faster for 1,000 files sharing two or twenty unknown extensions in this local run. Unique extensions and extensionless files do not benefit. With an added five-millisecond delay per storage operation, the repeated-extension scan was about twice as fast because every file still requires metadata.

## Recorded results

Measured 2026-12-02T20:02:11.078Z on Apple M3 Max, headless Chromium 159.0.8154.6. Each time is a median of five full scan-engine runs, in milliseconds.

| Scenario | Before (ms) | Shortcut (ms) | Before / shortcut | Content reads before → after |
| --- | ---: | ---: | ---: | ---: |
| 100 files, 2 unknown extensions | 9.2 | 4.3 | 2.14× | 100 → 2 |
| 1000 files, 2 unknown extensions | 82.6 | 30.0 | 2.75× | 1000 → 2 |
| 1000 files, 20 unknown extensions | 91.8 | 30.6 | 3.00× | 1000 → 20 |
| 1000 files, unique unknown extensions | 95.3 | 105.1 | 0.91× | 1000 → 1000 |
| 1000 files, no extensions | 95.1 | 92.6 | 1.03× | 1000 → 1000 |
| 1000 files, half known extensions | 64.5 | 25.8 | 2.50× | 500 → 2 |
| 1000 files, 2 unknown extensions, simulated 5 ms operations | 1714.6 | 844.4 | 2.03× | 1000 → 2 |
| 1000 files, unique extensions, simulated 5 ms operations | 1733.0 | 1725.5 | 1.00× | 1000 → 1000 |

The unique-extension and extensionless controls have no reads to save and were within about 11% of the baseline in this run (unique extensions 0.91×, no extensions 1.03×). These are single-machine measurements with five observations per cell, not confidence intervals or guarantees. Raw times remain available for judging variation.

## What was measured

The runner extracts the actual `loadLive` scan engine and its helpers from the pre-change commit `f524aad940283aeb9966243155371a34995ebd7d` (pinned in `scan.js`) and the working copy's `app.js`, without changing either implementation. The working copy's scan runs with no user activity, so its idle waits never apply. It runs them in the same Chromium page on the same file handles. The current application SHA-256 (Secure Hash Algorithm, 256-bit) digest is `cbbf322e15bdeb8471307667add075adfdb818941b157c0fbca351641cda6615`. Every timed scan starts with empty per-file and extension caches. Thus the result measures the first scan after opening a folder, not an unchanged-file refresh.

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
