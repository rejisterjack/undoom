# Undoom performance report

Local run on macOS arm64, 30 December 2026. Tested commit `2f0fd4b5ea939194c4c2420fd4a0a7a5b1df6b73`.

Three repeated offline demo and snapshot test runs, including process setup.

The paired offline demo and restore checks took 0.82, 0.87 and 0.70 seconds in three pytest runs.

## Repeat and extend

Run `scripts/verify-release.sh performance` from a clean checkout. Archive the machine details and raw output. Repeat three times on an otherwise idle host using the same inputs and a known good revision. These local measurements include shared-machine effects. They do not establish production capacity.

## Sustained workload still required

Capture deterministic tool traces, close and reopen both backends, replay promoted cases and browse long histories. Compare step ordering, redaction and outcomes after snapshot restoration. Track database growth, replay latency and open connections.

Use disposable data. Record a cold baseline, warm up for five minutes and run for 60 minutes at the expected peak rate. Then ramp to twice that rate in a controlled environment and drain. Capture throughput, error counts, p50, p95 and p99 latency, CPU, memory and queue depth where applicable every minute. Compare steady state and recovery with the baseline. Stop on an integrity failure, growing backlog that fails to drain or a breached service objective. Record the workload, threshold, decision and raw trace for each supported platform.

[Release checklist](RELEASE_CHECKLIST.md) · [Production readiness](PRODUCTION_READINESS.md)
