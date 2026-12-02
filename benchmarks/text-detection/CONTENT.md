# Content-only detection timings

Fresh run: 2026-12-02T16:54:51.710Z. Branch: `experiment/text-detection-benchmark`. Apple M3 Max, headless Chromium 159.0.8154.6, `istextorbinary` 9.5.0.

These are per-file timings with no filename or extension supplied to either content detector. Our function is extracted from `app.js`; the library is its actual browser build. The 51 local fixture files range from empty to 16 MiB. MiB means mebibytes (1,048,576 bytes). µs means microseconds; ms means milliseconds.

Both classification columns use the same first 4,096 bytes, already loaded. Each timing averages 1,000 classifications, repeated over nine rounds. Read + classify columns include a browser file read of those first 4,096 bytes, wrapping the bytes, and classification, measured once per file per round. The final column instead reads the entire file for the library. All table cells are medians of the individual observations in that group, not corpus totals.

## By file size

| File group | Ours, classification (µs) | Library, classification (µs) | Ours, read + classify (ms) | Library, read + classify (ms) | Library, full read + classify (ms) |
| --- | ---: | ---: | ---: | ---: | ---: |
| 0 bytes | 0.20 | 0.10 | 0.10 | 0.00 | 0.10 |
| 128 bytes | 0.40 | 0.40 | 0.10 | 0.10 | 0.10 |
| 4096 bytes | 1.00 | 0.40 | 0.20 | 0.20 | 0.10 |
| 65536 bytes | 1.50 | 0.30 | 0.10 | 0.10 | 0.10 |
| 1048576 bytes | 1.50 | 0.40 | 0.20 | 0.20 | 0.40 |
| 16777216 bytes | 1.60 | 0.40 | 0.20 | 0.20 | 4.90 |

The first group has one file; every other size has ten files covering text, binary and edge cases. A displayed zero for the empty-file measurement means below timer resolution, not a free operation.

## By content

| File group | Ours, classification (µs) | Library, classification (µs) | Ours, read + classify (ms) | Library, read + classify (ms) | Library, full read + classify (ms) |
| --- | ---: | ---: | ---: | ---: | ---: |
| empty | 0.20 | 0.10 | 0.10 | 0.00 | 0.10 |
| ascii | 1.70 | 0.40 | 0.20 | 0.20 | 0.20 |
| ascii-unknown | 1.70 | 0.40 | 0.20 | 0.10 | 0.20 |
| unicode | 5.50 | 0.40 | 0.20 | 0.20 | 0.20 |
| utf16 | 0.00 | 0.10 | 0.10 | 0.10 | 0.20 |
| binary | 0.20 | 0.10 | 0.10 | 0.20 | 0.20 |
| binary-unknown | 0.10 | 0.20 | 0.20 | 0.10 | 0.20 |
| binary-disguised | 0.20 | 0.10 | 0.20 | 0.20 | 0.20 |
| binary-tail | 1.70 | 0.40 | 0.10 | 0.20 | 0.20 |
| binary-gap | 0.10 | 0.40 | 0.20 | 0.10 | 0.20 |
| invalid-utf8-tail | 1.70 | 0.40 | 0.10 | 0.10 | 0.20 |

The content groups combine five sizes each, apart from the single empty file. See [fixture definitions and correctness limitations](README.md#detection-differences). In particular, UTF-16 files are text fixtures both detectors reject; malformed UTF-8 is expected to be excluded. Faster classification does not establish better accuracy.

## Interpretation and verification

Classification of a loaded sample takes roughly 0.4–1.6 microseconds for ours versus 0.3–0.4 microseconds for the library on nonempty file groups. Including file reads, both usually take 0.1–0.2 milliseconds per file. For 16 MiB files the library full-read median rises to 4.9 milliseconds. These are warmed local reads; network shares and cold disk reads were not measured.

Browser timer granularity limits single-read precision to approximately 0.1 milliseconds here. Use the batched classification timings to compare small computation costs; do not infer a meaningful read-speed difference from small median changes. File size stops affecting the capped input after 4,096 bytes, though scheduling and file-reading overhead still vary.

Raw observations and fixture digests are in [content-results.json](content-results.json). The fresh run passed all fixture and recorded-result checks: 51 fixture digests, finite timings, nine samples per method, stable classifications, mismatch lists and aggregate medians. The original [results.json](results.json) and historical README measurements are preserved.

Completed: content-only benchmark rerun, per-file size/content report saved, validation passed. Uncommitted files remain confined to `benchmarks/text-detection/`; production code is unchanged. No remaining work for this measurement. To repeat, run `node benchmarks/text-detection/run.js` and `node benchmarks/text-detection/test.js --results`; this replaces `results.json` rather than this saved snapshot.
