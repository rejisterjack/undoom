# Undoom implementation plan

2026-12-30 · dev · baseline `a74ca22`

10 tasks · Core 2, Workflow 5, Release 3 · M 10

SDK 1, Storage 1, Replay 1, Suite 1, CLI 1, API 1, Viewer 2, Packaging 1, Hosting 1

Every local task shares this verification gate. Pass `ruff check src tests examples`, `ruff format --check src tests examples`, `mypy src`, `pytest -q`, `uv build` and the viewer checks in RELEASE_VERIFICATION.md.


## Core

### undoom-01 · Capture and import versioned trajectories

SDK · test · M · Dependencies none

`src/undoom/capture/context.py`, `src/undoom/otel/import_trace.py`, `tests/test_capture.py`, `tests/test_otel.py`

- [x] Record and import model calls, tool results and failure signatures using synthetic fixtures.

### undoom-02 · Check SQLite and PostgreSQL round trips

Storage · test · M · Dependencies undoom-01

`src/undoom/store/sqlite.py`, `src/undoom/store/postgres.py`, `tests/test_store.py`, `tests/test_postgres.py`

- [x] Read persisted steps and reject incompatible document versions. Exercise Postgres on a disposable database.

## Workflow

### undoom-03 · Distinguish new tool errors from fixes

Replay · fix · M · Dependencies undoom-02

`src/undoom/replay/engine.py`, `src/undoom/replay/cassette.py`, `tests/test_replay.py`, `tests/test_suite.py`

- [x] Replay one change without calling untouched tools. Fail on new execution errors and distinguish cassette divergence.

### undoom-04 · Publish atomic regression cases with real assertions

Suite · fix · M · Dependencies undoom-03

`src/undoom/suite/promote.py`, `src/undoom/suite/files.py`, `tests/test_suite.py`

- [x] Reject mismatched sources, duplicate promotions and unconstrained cases. Require the tool sequence for a reorder-only fix.

### undoom-05 · Fail invalid suites with machine-readable output

CLI · fix · M · Dependencies undoom-04

`src/undoom/suite/runner.py`, `src/undoom/suite/report.py`, `tests/test_cli.py`, `tests/test_demo.py`

- [x] Return nonzero for empty, malformed or regressing suites. Produce valid XML for diagnostic control characters.

### undoom-06 · Constrain the local viewer and demo

API · fix · M · Dependencies undoom-04

`src/undoom/api.py`, `src/undoom/cli.py`, `tests/test_api.py`

- [x] Reject public bind addresses, foreign origins and demo writes. Report malformed case files without printing captured content.

### undoom-07 · Open exact records and recover from unavailable API

Viewer · fix · M · Dependencies undoom-06

`apps/ui/lib/data.ts`, `apps/ui/app/notice.tsx`, `apps/ui/app/diff/[id]/page.tsx`, `apps/ui/e2e/offline.spec.ts`

- [x] Resolve old records by ID, preserve dynamic navigation and show an offline state without synthetic fallback.

## Release

### undoom-08 · Verify read-only demo and local promotion

Viewer · test · M · Dependencies undoom-07

`apps/ui/playwright.config.ts`, `apps/ui/e2e/demo.spec.ts`, `apps/ui/e2e/local.spec.ts`, `.github/workflows/ci.yml`

- [x] Build both modes and pass three Chromium journeys against fixtures, loopback API and stopped API.

### undoom-09 · Exercise the wheel and disconnected container

Packaging · infra · M · Dependencies undoom-05, undoom-08

`pyproject.toml`, `docker/Dockerfile`, `docker/demo-entrypoint.sh`

- [x] Install an isolated wheel and promote a failing order trace in the network-disabled image.

### undoom-10 · Restore the public site

Hosting · infra · M · Dependencies undoom-01, undoom-02, undoom-03, undoom-04, undoom-05, undoom-06, undoom-07, undoom-08, undoom-09

`README.md`

- [ ] Verify read-only fixture navigation over HTTPS, confirm no writes or local API calls, and check the released wheel in a clean integration environment before announcing availability.

## Master ordered task list

1. SDK · Capture and import versioned trajectories · `src/undoom/capture/context.py`, `src/undoom/otel/import_trace.py`, `tests/test_capture.py`, `tests/test_otel.py` · Depends on none · Record and import model calls, tool results and failure signatures using synthetic fixtures.
2. Storage · Check SQLite and PostgreSQL round trips · `src/undoom/store/sqlite.py`, `src/undoom/store/postgres.py`, `tests/test_store.py`, `tests/test_postgres.py` · Depends on undoom-01 · Read persisted steps and reject incompatible document versions. Exercise Postgres on a disposable database.
3. Replay · Distinguish new tool errors from fixes · `src/undoom/replay/engine.py`, `src/undoom/replay/cassette.py`, `tests/test_replay.py`, `tests/test_suite.py` · Depends on undoom-02 · Replay one change without calling untouched tools. Fail on new execution errors and distinguish cassette divergence.
4. Suite · Publish atomic regression cases with real assertions · `src/undoom/suite/promote.py`, `src/undoom/suite/files.py`, `tests/test_suite.py` · Depends on undoom-03 · Reject mismatched sources, duplicate promotions and unconstrained cases. Require the tool sequence for a reorder-only fix.
5. CLI · Fail invalid suites with machine-readable output · `src/undoom/suite/runner.py`, `src/undoom/suite/report.py`, `tests/test_cli.py`, `tests/test_demo.py` · Depends on undoom-04 · Return nonzero for empty, malformed or regressing suites. Produce valid XML for diagnostic control characters.
6. API · Constrain the local viewer and demo · `src/undoom/api.py`, `src/undoom/cli.py`, `tests/test_api.py` · Depends on undoom-04 · Reject public bind addresses, foreign origins and demo writes. Report malformed case files without printing captured content.
7. Viewer · Open exact records and recover from unavailable API · `apps/ui/lib/data.ts`, `apps/ui/app/notice.tsx`, `apps/ui/app/diff/[id]/page.tsx`, `apps/ui/e2e/offline.spec.ts` · Depends on undoom-06 · Resolve old records by ID, preserve dynamic navigation and show an offline state without synthetic fallback.
8. Viewer · Verify read-only demo and local promotion · `apps/ui/playwright.config.ts`, `apps/ui/e2e/demo.spec.ts`, `apps/ui/e2e/local.spec.ts`, `.github/workflows/ci.yml` · Depends on undoom-07 · Build both modes and pass three Chromium journeys against fixtures, loopback API and stopped API.
9. Packaging · Exercise the wheel and disconnected container · `pyproject.toml`, `docker/Dockerfile`, `docker/demo-entrypoint.sh` · Depends on undoom-05, undoom-08 · Install an isolated wheel and promote a failing order trace in the network-disabled image.
10. Hosting · Restore the public site · `README.md` · Depends on undoom-01, undoom-02, undoom-03, undoom-04, undoom-05, undoom-06, undoom-07, undoom-08, undoom-09 · Verify read-only fixture navigation over HTTPS, confirm no writes or local API calls, and check the released wheel in a clean integration environment before announcing availability.

## Parallel work

Capture and store testing can proceed separately from static viewer fixtures. API integration requires the replay and promotion paths.

## Assumptions and risks

- All model responses were synthetic. Live provider compatibility and quality remain unverified. The viewer API is for trusted loopback use. Tool overrides run local code. Prompt file cases deliberately read current files so CI can catch regressions.
- Local tests use synthetic data. No public deployment, registry publication or live provider write was attempted.
- The README and product success criteria define scope. Core, Workflow and Release are dependency groups for this audit. They are not named milestones from the original vision.
