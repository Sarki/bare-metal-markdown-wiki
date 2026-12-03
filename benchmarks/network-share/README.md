# Local slow network share

This experiment mounts a Docker-hosted Server Message Block (SMB) share on macOS and reads its files through Chromium. Linux network emulation (`netem`) applies delay and bandwidth limits to the container's outbound traffic. The share uses disposable fixtures, guest access, a read-only mount, and a port bound to the local machine.

## Measured result

The verified run used six separate 128 KiB files per sample size and profile. Each read checked its returned byte count. Median read times were as follows.

| Outbound network conditions | 512 bytes | 1,024 bytes | 4,096 bytes |
| --- | ---: | ---: | ---: |
| No added delay or bandwidth limit | 1.30 ms | 1.55 ms | 1.40 ms |
| 100 ms delay, no bandwidth limit | 422.50 ms | 416.15 ms | 418.55 ms |
| 20 ms delay, 1 megabit/second | 229.85 ms | 223.85 ms | 212.30 ms |

Under these conditions, reducing the requested prefix had little effect compared with storage/network overhead. With six observations per cell, small differences remain uncertain. Raw observations are in `results.json`.

The measurements include `File.slice().arrayBuffer()` through the mounted share. File selection and metadata discovery happen before the timer. Classification, the full wiki scan, rendering, and user clicks are outside the measurement. Chromium and macOS may cache or read ahead, so bytes requested by JavaScript differ from network traffic. Separate fixture files and rotated sample-size order reduce reuse bias. Cache warmth remains uncontrolled.

The original drive may also incur antivirus, cloud hydration, server load, or different caching behavior. Those effects require separate investigation.

## Start a fresh experiment

Run these commands from the repository root with Docker Desktop running. The project dependencies and Playwright Chromium must be installed.

```sh
lab_dir=$(mktemp -d /tmp/wiki-network-lab.XXXXXX)
mkdir "$lab_dir/mount"
node benchmarks/network-share/fixtures.js "$lab_dir/files"
docker build -t wiki-network-lab:local benchmarks/network-share
docker run -d --name wiki-network-lab --cap-add NET_ADMIN \
  -p 127.0.0.1:1445:445 \
  --mount "type=bind,source=$lab_dir/files,target=/srv/wiki,readonly" \
  wiki-network-lab:local
docker exec wiki-network-lab tc qdisc replace dev eth0 root netem delay 0ms rate 0bit
mount_smbfs -N '//guest:@127.0.0.1:1445/wiki' "$lab_dir/mount"
node benchmarks/network-share/measure.js "$lab_dir/mount" > "$lab_dir/results.json"
```

The container name and port must be free. If the share is still starting when mounting fails, inspect `docker logs wiki-network-lab` and retry the mount. The benchmark restores zero added delay and unlimited bandwidth when it exits normally or catches an error. A forced termination may require the reset command below.

Use a fresh fixture directory and mount for each comparison run. The generator refuses to overwrite existing fixture files. The image requires network access only when building it.

## Use the wiki interactively

Open `index.html` or `index-all.html`, pick the mounted directory, and enable All text files. Fixture extensions are deliberately unknown so that classification still runs. The folder picker grants access through the browser.

Apply a slow profile with this command.

```sh
docker exec wiki-network-lab tc qdisc replace dev eth0 root netem delay 100ms rate 1mbit
```

Reset the connection with this command.

```sh
docker exec wiki-network-lab tc qdisc replace dev eth0 root netem delay 0ms rate 0bit
```

The configured delay applies to outbound packets in one direction. It affects all reads from this container. `tc -s qdisc show dev eth0` inside the container reports the active settings and traffic counters.

## Stop the experiment

Close any wiki tab using this share, then run these commands in the shell holding `lab_dir`.

```sh
umount "$lab_dir/mount"
docker rm -f wiki-network-lab
```

The generated files and results stay in `lab_dir` for inspection. Docker Desktop and the local image stay available for subsequent runs.

References are the [Docker port-publishing documentation](https://docs.docker.com/engine/network/port-publishing/) and the [netem manual](https://www.man7.org/linux/man-pages/man8/tc-netem.8.html).

## Navigation and background concurrency

`navigation.js` compares the tracing baseline at `2ec6734` with foreground pausing and preview reuse at scan limits of 1, 2, 4 and 8. It runs the actual application with native browser directory handles on the mounted share. Only the folder picker is replaced after granting access: it returns a native child handle for each trial's fresh fixture folder. Each fixture contains 130 files in 10 directories, including a 788,015-byte XML preview. The script verifies the complete preview, every scan listing and metadata row, and search-read counts.

Measured on 2026-12-03 with Chromium 159.0.8154.6, 100 ms outbound delay and no bandwidth limit. Each value is the median of three trials; variant order rotates between rounds. Raw observations, selected-file traces, completion status and the tested application hash are in [navigation-results.json](navigation-results.json).

| Application | Background scan limit | Click to preview | Full scan | Duplicate preview read for search |
| --- | ---: | ---: | ---: | ---: |
| Baseline | 8 | 4.724 s | 7.190 s | 1 |
| Pause and reuse | 1 | 1.065 s | 21.198 s | 0 |
| Pause and reuse | 2 | 1.490 s | 12.895 s | 0 |
| Pause and reuse | 4 | 2.014 s | 9.209 s | 0 |
| Pause and reuse | 8 | 3.676 s | 7.378 s | 0 |

At eight calls, median click time fell 22.2%; scan time rose 2.6%, with overlapping observed ranges. The user selected four as the production default: its median preview time was 2.014 s and scan time 9.209 s. All trials clicked while background calls were in flight. The baseline reached ten traced storage calls; the changed application reached at most its scan limit plus the foreground call. The recorded source hash identifies the application before selecting the new default; the runner substituted each trial's limit. These observations support the pause and reuse changes, but do not establish the best concurrency for the original Archive drive. Its server, latency, cache and antivirus behavior may differ.

To repeat the comparison, start and mount the Docker share as described above, then run:

```sh
node benchmarks/network-share/navigation.js
```

Select the mounted share in the test browser's native folder picker and allow read access. The script creates disposable fixtures through the Docker bind source and removes them when it exits normally or throws. It restores zero added delay and unlimited bandwidth. If forcibly terminated, reset the network profile using the earlier reset command. An optional first argument connects to an existing test browser's debugging endpoint; its benchmark parent page must already hold the granted native directory handle.

Periodic polling is disabled in the served application during these trials so the measurements isolate the initial scan and preview. Poll pausing and interval accounting are covered separately by `test-live.js`. Fresh file paths reduce client cache reuse, but cache warmth is not fully controlled, there are only three trials per variant, and this local share does not reproduce every cause of the original delay.
