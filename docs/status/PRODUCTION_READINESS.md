# Undoom production readiness

**Local suite passed. Public release on hold.** Local run on macOS arm64, 30 December 2026. Tested commit `2f0fd4b5ea939194c4c2420fd4a0a7a5b1df6b73`.

The homepage returned HTTP 402 with DEPLOYMENT_DISABLED. Verify the project restriction with the hosting provider before promotion.

[Feature matrix](FEATURE_TEST_MATRIX.md) · [Performance](PERFORMANCE_REPORT.md) · [Release checklist](RELEASE_CHECKLIST.md) · [Machine-readable evidence](release-readiness.json)

## Scope

The matrix covers 10 historical features and 10 implementation tasks. 8 rows have local evidence, 0 need additional review and 2 need external verification.

46 tests per interpreter on Python 3.11 and 3.12 with PostgreSQL and SQLite. The viewer ran in demo, connected and offline modes.

## Reproduce locally

uv with Python 3.11 and 3.12, Node 24, npm, Docker with PostgreSQL 16 and Chromium. Reserve ports 18305 and 18306. Install Git, Bash, Python 3 and actionlint. Ensure the required loopback ports are free and provision disposable services only.

Run `scripts/verify-release.sh all` from the repository root at the intended commit. The runner uses committed sources. Check the printed result location, confirm the commit, require a zero exit and inspect each step for skipped cases. Keep raw logs private and redact credentials before sharing evidence.

Run `python3 scripts/check-release-evidence.py` to check references and summary counts. The workflow runs this consistency check after checkout. It does not retest the product or authorize publication.

Use `quick` for rapid feedback, `full` for integration, `release` for packaging or publication checks, `performance` for measurements and `all` for the combined run. See [`scripts/verify-release.sh`](../../scripts/verify-release.sh) for the exact selection. Keep toolchain caches separate from test data and avoid overlapping runs sharing fixed ports.

## Recorded results

Lines 82.27%. Branches 61.4%. coverage.py on Python 3.12 with PostgreSQL. All 46 tests passed. 1,341 of 1,630 executable statements and 307 of 500 branches in src/undoom.

Full coverage targets, the 60-minute workload and the complete platform matrix remain unproven. Timings below are individual step durations. Zero seconds can mean a sub-second command.

| Step | Seconds | Exit |
| --- | --- | --- |
| `workflows` | 0 | 0 |
| `ready` | 0 | 0 |
| `install` | 1 | 0 |
| `lint` | 0 | 0 |
| `format` | 0 | 0 |
| `types` | 6 | 0 |
| `py312` | 4 | 0 |
| `install311` | 0 | 0 |
| `py311` | 4 | 0 |
| `web-install` | 7 | 0 |
| `lint-ui` | 2 | 0 |
| `types-ui` | 3 | 0 |
| `chromium` | 1 | 0 |
| `demo-build` | 4 | 0 |
| `demo` | 4 | 0 |
| `viewer-build` | 3 | 0 |
| `viewer` | 4 | 0 |
| `offline` | 3 | 0 |
| `ui-audit` | 1 | 0 |
| `distribution` | 1 | 0 |
| `consumer` | 0 | 0 |
| `install-wheel` | 0 | 0 |
| `entrypoint` | 2 | 0 |
| `checksums` | 0 | 0 |
| `replay-1` | 1 | 0 |
| `replay-2` | 1 | 0 |
| `replay-3` | 2 | 0 |

## Local artifact identity

| Local file | SHA-256 |
| --- | --- |
| `undoom-1.0.2-py3-none-any.whl` | `f9df189ac2255daa1ac102fffd4da8c46613117897d79b03a97edc6c756d7145` |
| `undoom-1.0.2.tar.gz` | `fa39c56105e1199d8d914867277c53d47567db1d756807bb8552df61792a8f4f` |

## External checks

| UTC | Read-only GET | HTTP | Provider response |
| --- | --- | --- | --- |
| 2026-12-30T13:21:59+00:00 | https://undoom.rejisterjack.com/ | 402 | x-vercel-error: DEPLOYMENT_DISABLED |

Install the published wheel in a fresh environment. Verify the public viewer uses synthetic read-only fixtures, and exercise real model adapters only with approved inputs.

## Recovery

Keep the last working wheel and viewer together. Restore the SQLite backup or PostgreSQL dump and compare recorded steps, replay outcomes and promoted cases.

For earlier results and environment-specific limits see [release verification](RELEASE_VERIFICATION.md). The read-only checks above reflect the last observed public deployment. No publication, migration of live data or release approval follows from a local run.
