# Undoom feature verification

Local run on macOS arm64, 30 December 2026. Tested commit `2f0fd4b5ea939194c4c2420fd4a0a7a5b1df6b73`.

The matrix covers 10 historical features and 10 implementation tasks. 8 rows have local evidence, 0 need additional review and 2 need external verification.

Use the row IDs with [the JSON index](feature-test-matrix.json). Source pointers are zero-based JSON indices in [the audit](project-status.json). Each row links to a relevant suite, implementation check or manual inspection target. A shared suite can cover several rows. Passing it does not establish all feature acceptance criteria.

## Feature index

| ID | Feature | Task IDs | Implementation sample | Test or inspection | Review |
| --- | --- | --- | --- | --- | --- |
| undoom-001 | Capture and import versioned trajectories | undoom-01 | [`src/undoom/capture/context.py`](../../src/undoom/capture/context.py), [`src/undoom/otel/import_trace.py`](../../src/undoom/otel/import_trace.py) | [`tests/test_capture.py`](../../tests/test_capture.py), [`tests/test_otel.py`](../../tests/test_otel.py), [`tests/test_redact.py`](../../tests/test_redact.py) | local evidence |
| undoom-002 | Check SQLite and PostgreSQL round trips | undoom-02 | [`src/undoom/store/sqlite.py`](../../src/undoom/store/sqlite.py), [`src/undoom/store/postgres.py`](../../src/undoom/store/postgres.py) | [`tests/test_store.py`](../../tests/test_store.py), [`tests/test_backup.py`](../../tests/test_backup.py), [`tests/test_postgres.py`](../../tests/test_postgres.py) | local evidence |
| undoom-003 | Distinguish new tool errors from fixes | undoom-03 | [`src/undoom/replay/engine.py`](../../src/undoom/replay/engine.py), [`src/undoom/replay/cassette.py`](../../src/undoom/replay/cassette.py) | [`tests/test_replay.py`](../../tests/test_replay.py) | local evidence |
| undoom-004 | Publish atomic regression cases with real assertions | undoom-04 | [`src/undoom/suite/promote.py`](../../src/undoom/suite/promote.py), [`src/undoom/suite/files.py`](../../src/undoom/suite/files.py) | [`tests/test_suite.py`](../../tests/test_suite.py), [`tests/test_demo.py`](../../tests/test_demo.py), [`tests/test_cli.py`](../../tests/test_cli.py) | local evidence |
| undoom-005 | Fail invalid suites with machine-readable output | undoom-05 | [`src/undoom/suite/runner.py`](../../src/undoom/suite/runner.py), [`src/undoom/suite/report.py`](../../src/undoom/suite/report.py) | [`tests/test_suite.py`](../../tests/test_suite.py), [`tests/test_demo.py`](../../tests/test_demo.py), [`tests/test_cli.py`](../../tests/test_cli.py) | local evidence |
| undoom-006 | Constrain the local viewer and demo | undoom-06 | [`src/undoom/api.py`](../../src/undoom/api.py), [`src/undoom/cli.py`](../../src/undoom/cli.py) | [`tests/test_api.py`](../../tests/test_api.py) | local evidence |
| undoom-007 | Open exact records and recover from unavailable API | undoom-07 | [`apps/ui/lib/data.ts`](../../apps/ui/lib/data.ts), [`apps/ui/app/notice.tsx`](../../apps/ui/app/notice.tsx) | [`apps/ui/e2e/demo.spec.ts`](../../apps/ui/e2e/demo.spec.ts), [`apps/ui/e2e/local.spec.ts`](../../apps/ui/e2e/local.spec.ts), [`apps/ui/e2e/offline.spec.ts`](../../apps/ui/e2e/offline.spec.ts) | local evidence |
| undoom-008 | Verify read-only demo and local promotion | undoom-08 | [`apps/ui/playwright.config.ts`](../../apps/ui/playwright.config.ts), [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) | [`apps/ui/e2e/demo.spec.ts`](../../apps/ui/e2e/demo.spec.ts), [`apps/ui/e2e/local.spec.ts`](../../apps/ui/e2e/local.spec.ts), [`apps/ui/e2e/offline.spec.ts`](../../apps/ui/e2e/offline.spec.ts) | local evidence |
| undoom-009 | Exercise the wheel and disconnected container | undoom-09 | [`pyproject.toml`](../../pyproject.toml), [`docker/Dockerfile`](../../docker/Dockerfile) | [`scripts/verify-release.sh`](../../scripts/verify-release.sh) | external required |
| undoom-010 | Restore the public site | undoom-10 | [`README.md`](../../README.md) | [`scripts/verify-release.sh`](../../scripts/verify-release.sh) | external required |

## Task cross-reference

Use [the plan](IMPLEMENTATION_PLAN.md) for ordering and acceptance criteria. Inferred work is mapped to its affected features. For results, read [the verification notes](RELEASE_VERIFICATION.md) and [Production readiness](PRODUCTION_READINESS.md).

| Task | Deliverable | Related features |
| --- | --- | --- |
| undoom-01 | Capture and import versioned trajectories | undoom-001 |
| undoom-02 | Check SQLite and PostgreSQL round trips | undoom-002 |
| undoom-03 | Distinguish new tool errors from fixes | undoom-003 |
| undoom-04 | Publish atomic regression cases with real assertions | undoom-004 |
| undoom-05 | Fail invalid suites with machine-readable output | undoom-005 |
| undoom-06 | Constrain the local viewer and demo | undoom-006 |
| undoom-07 | Open exact records and recover from unavailable API | undoom-007 |
| undoom-08 | Verify read-only demo and local promotion | undoom-008 |
| undoom-09 | Exercise the wheel and disconnected container | undoom-009 |
| undoom-10 | Restore the public site | undoom-010 |
