# File scan work record

Branch: `experiment/text-detection-benchmark`. Implementation and benchmark artifacts are committed. The branch was rebased onto origin/main at c30b06f, preserving the merged sidebar fixes. It is pull request #17.

## Completed

- Compared the original detector with istextorbinary, including categorization alone and file-reading time. Historical results and limitations remain in README.md and CONTENT.md in this directory.
- Implemented the approved folder-session extension shortcut: unknown extensions share one successful verdict across case and subfolders, including in-flight samples; failures retry; extensionless files are independent; explicit folder reopen clears the shortcut.
- Benchmarked scanner performance before and after the shortcut. SCAN.md and scan-results.json preserve that measurement; `scan.js` pins its baseline to `f524aad`.
- Known text filenames now appear from listings before metadata, as Markdown names already did. Unknown extensions with resolved text verdicts also appear from listings. Dates are absent until metadata arrives.
- Metadata waits for one second of inactivity on first open and on poll, ↻ and tab-focus refreshes. The refresh after a create, rename, delete or move does not wait. A waiting metadata request holds no share slot, and a running poll starts no further metadata requests during activity; existing requests may finish. Keyboard, pointer down, wheel and touch scrolling count as activity.
- Search indexing of sibling text files and periodic editor checks also wait for idle. Opening pages or text files, opening the editor, and saving remain immediate. Deferred search work cancels when its folder snapshot is replaced; metadata work checks scan ownership before resuming.
- Existing navigation priorities for directory listings remain. Later refreshes keep their atomic publication: the old sidebar remains until the scan completes. Metadata checks still run eventually to detect external edits.

## Verification

Fresh checks passed after the final implementation and again after rebasing onto current main:

- `node test-live.js`: 257/257.
- `node test-app.js`: 93/93.
- `node test-edit.js`: 24/24.
- `node test-bundle.js`: 18/18.
- `node test-sidebar.js`: browser checks for virtualization, navigation, contents, sorting, tags, folder state, mobile, editing, creation/rename/deletion, drag/drop and keyboard passed.
- `node --check app.js` and `node --check benchmarks/text-detection/scan.js` passed.
- `node bundle.js` regenerated index-all.html.
- `git diff --check` passed.

Independent code-review checks found no standards violations. The behavior review found two idle bypasses in sibling search indexing and editor polling; both were reproduced with failing tests, fixed, and reviewed again with no remaining findings.

## Working tree and next action

The commit includes app.js, test-app.js, test-live.js, README.md, generated index-all.html and benchmarks/text-detection/. Benchmark dependencies remain isolated to that directory; node_modules is ignored. Historical benchmark snapshots retain their original source hashes and recorded timing results. The scanner benchmark extractor also includes the new idle helpers for future runs.

## Load tracing follow-up — 2026-12-03

Added start times, traced storage concurrency, share priorities and queue snapshots, scheduler queue age, explicit activity pauses, separate directory/file handle and selected/search metadata timings, text-preview rendering and error details. README.md defines the fields and overlapping durations. index-all.html includes the updated application.

Fresh verification passed: test-live.js 297/297, test-app.js 93/93, test-edit.js 24/24, test-render.js 93/93, test-bundle.js 19/19, test-sidebar.js browser checks, JavaScript syntax and git diff whitespace checks. Six new live-mode tests cover stage attribution, saturated queues, activity pauses, failed-call accounting, search discovery and text rendering.

The running Docker share was checked through Chromium File.text() using six fresh 131,072-byte fixtures. Three concurrent baseline reads took 8 ms each; three with 100 ms added network delay took 453–454 ms each. Both queue timings remained zero and the active count returned to zero. This verifies content-read tracing; native directory and metadata calls were outside that check. Temporary fixtures were removed and network delay restored to zero. Raw observations are in the local temporary file wiki-load-tracing-check.json.

Files in this follow-up: app.js, test-live.js, README.md, index-all.html and this record. The user authorized committing and pushing the changes to main. The original Archive slowdown remains unattributed. Next action: reproduce it with the updated standalone file and copy Load log; use its stage and queue timings to locate the delay. Browser timings cannot distinguish network, server, operating-system or antivirus time inside a file call.
