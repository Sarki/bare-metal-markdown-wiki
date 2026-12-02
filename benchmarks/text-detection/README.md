# Text detection experiment

Keep the current detector for now. `istextorbinary` 9.5.0 classifies an already loaded 4 KiB sample about 3.6 times faster in this run, but that saves only about 0.044 milliseconds over the 51-file corpus. Browser file reads dominate. The measured file-reading totals are close and overlap across rounds; this does not establish a practical speed gain from replacing our detector.

Branch: `experiment/text-detection-benchmark`, based on `f524aad940283aeb9966243155371a34995ebd7d`. Production files are unchanged. Dependencies, runner, validation, and recorded results live only in this folder. No commit, push, or deployment was performed.

## Results

Measured December 2, 2026, on an Apple M3 Max using headless Chromium 159.0.8154.6. Times below are medians of nine corpus totals, in milliseconds. Every corpus pass classifies 51 actual local files.

| File-reading method | Median corpus time | Fixture expectation mismatches |
| --- | ---: | ---: |
| Ours, first 4 KiB | 8.6 | 13 |
| Library, same first 4 KiB | 9.0 | 18 |
| Library, full file | 75.4 | 9 |
| Ours, extension shortcut then first 4 KiB | 7.2 | 18 |
| Library, extension shortcut then first 4 KiB | 7.9 | 23 |

For classification alone, with the first 4 KiB already loaded, median corpus times are 0.0613 milliseconds for ours and 0.0170 milliseconds for the library. Each recorded per-file timing averages 1,000 calls to reduce timer noise; totals sum one average call per file. These measurements include normal allocations inside the detectors. They exclude file reads and the library's buffer wrapping, which the file-reading measurements include.

| Individual file size | Number of files | Ours, 4 KiB read | Library, 4 KiB read | Library, full read |
| --- | ---: | ---: | ---: | ---: |
| Empty | 1 | 0.10 | 0.10 | 0.10 |
| 128 bytes | 10 | 1.50 | 1.60 | 1.30 |
| 4 KiB | 10 | 1.60 | 1.80 | 1.50 |
| 64 KiB | 10 | 1.30 | 1.30 | 1.30 |
| 1 MiB | 10 | 1.70 | 2.00 | 5.50 |
| 16 MiB | 10 | 2.70 | 2.00 | 66.00 |

Each row gives the median total for that size group. Group medians need not add to the overall median. KiB means kibibytes (1,024 bytes); MiB means mebibytes (1,048,576 bytes).

## Detection differences

Fixtures deliberately stress the detectors rather than representing the frequency of ordinary wiki files. Mismatch counts must not be interpreted as general accuracy percentages.

- Both reject the five files containing Unicode Transformation Format, 16-bit (UTF-16), little-endian text with a byte-order mark, because content checks target Unicode Transformation Format, 8-bit (UTF-8).
- Both extension shortcuts accept all five binary files deliberately named `.txt`.
- Ours misses binary suffixes beyond the first 4 KiB. Its streaming decoder also accepts an unfinished UTF-8 sequence at the end of a small file. These were observed; production code was not changed.
- The library misses a zero byte between its start, middle, and end sample locations in four fixtures, even when given the full file.
- The library rejects three valid Unicode text samples when the 4 KiB cut splits a multibyte character. Giving it the full file avoids those mismatches here.

The ten fixtures per nonempty size are ASCII text with known and unknown extensions, multilingual UTF-8 text, UTF-16 text, deterministic random binary with known and unknown extensions, binary disguised as `.txt`, an ASCII prefix with a final zero byte, ASCII with an interior zero byte, and deliberately malformed UTF-8 with an incomplete final sequence. The last fixture is expected to be excluded as malformed UTF-8; calling arbitrary such bytes binary is not a universal text/encoding rule. File sizes are exact, valid UTF-8 fixtures end on character boundaries, and binary-tail fixtures contain exactly one final zero byte.

## Method and limits

`run.js` writes deterministic fixtures into a temporary directory, passes their paths to a browser file input, and measures Chromium `File.slice().arrayBuffer()` and `File.arrayBuffer()`. It deletes the temporary files and closes Chromium on completion or failure. Fixtures and bundling happen before timers start. File metadata acquisition, directory enumeration, the application's logging/scheduling wrappers, rendering, and its unchanged-file cache are excluded.

The runner extracts `isTextSample`, `extRe`, `textExtRe`, and `binaryExtRe` from the working copy using the existing `test-grab.js`. The image expression uses the same `extRe(WIKI.imageExts)` initializer and the actual `config.js`. The automatic variants reproduce extension decisions for these controlled filenames; they are not full application scan benchmarks. The library uses its published browser edition bundled with `buffer` and `path-browserify`; the unminified benchmark bundle is 91,012 bytes, not a production asset-size estimate.

Both capped variants receive identical first-4-KiB content. The library's default start/middle/end sampling applies to the supplied buffer. The full-file variant therefore reads the whole file before letting the library sample it. It is a separate read policy, not an optimized three-range-read integration.

There are 100 warmup calls per in-memory detector per file, then nine timing batches of 1,000 calls with alternating detector order. Each file-reading method is warmed once, followed by nine rounds with rotating execution order. Files are processed serially, in the same deterministic order. Reads are warmed and likely served by operating-system caches. Small timings are affected by browser timer quantization, scheduling, garbage collection, and allocations; sub-millisecond differences should not guide implementation changes. Local files, one browser, synthetic fixtures, and one machine do not establish network-share or cold-storage performance.

`results.json` contains every timing, classification, file size, fixture SHA-256 (Secure Hash Algorithm, 256-bit) digest, application digest, source commit, and environment metadata. It records 2,295 measured file classifications and 918 in-memory timing batches.

## Reproduce and verify

Install the project's existing development dependencies first if needed, then:

```sh
npm ci --prefix benchmarks/text-detection --ignore-scripts
node benchmarks/text-detection/test.js
node benchmarks/text-detection/run.js
node benchmarks/text-detection/test.js --results
node --check benchmarks/text-detection/run.js
```

The runner uses the project's existing Playwright installation and its Chromium browser. The benchmark replaces `results.json` on each run. Validation checks fixture sizes, names, valid UTF-8, binary suffix placement, recorded digests, sample counts, finite timings, stable classifications, mismatch lists, corpus totals, medians, and the application digest. The runner itself checks classification stability across rounds.

Completed: benchmark implemented and run; fixture and recorded-result validation passed; JavaScript syntax checks passed. Uncommitted files are confined to `benchmarks/text-detection/`. No remaining implementation work. Next action if pursuing an integration: measure the actual application's scan on a representative folder, including the target storage device.

References: [library behavior and browser support](https://github.com/bevry/istextorbinary), [library sampling implementation](https://github.com/bevry/istextorbinary/blob/master/source/index.ts).
