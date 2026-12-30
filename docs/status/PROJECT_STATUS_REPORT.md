# Undoom project status

2026-12-30 · dev · baseline `a74ca22`

## 1. Project overview

| Area | Implementation |
| --- | --- |
| Product | Capture, replay, diff and promote tool-calling agent failures into executable regression cases |
| Runtime and dependencies | Python ≥3.11, Typer CLI, Pydantic schemas, optional psycopg, model adapters and FastAPI/Uvicorn. Node 24, Next 16.5.3 and React 19 for the viewer. |
| Entry points | src/undoom/cli.py, src/undoom/api.py and apps/ui/app/page.tsx |

## 2. Folder map

- src/undoom/capture and otel record calls or import traces. store persists schema-versioned runs and replays.
- src/undoom/replay compares trajectories and serves cassette results. suite promotes, validates, runs and reports regression cases.
- apps/ui contains the local viewer, synthetic fixtures and Chromium tests. docker and examples run the offline order scenario.
- tests covers CLI, API, capture, storage and suite behavior. .github/workflows contains CI and publishing.

## 3. Product phases

### Core

- Capture and import versioned trajectories
- Check SQLite and PostgreSQL round trips

### Workflow

- Distinguish new tool errors from fixes
- Publish atomic regression cases with real assertions
- Fail invalid suites with machine-readable output
- Constrain the local viewer and demo
- Open exact records and recover from unavailable API

### Release

- Verify read-only demo and local promotion
- Exercise the wheel and disconnected container
- Restore the public site

## 4. Verification results

- `uv sync --frozen --all-extras --group dev` with Python 3.11 and 3.12 in separate environments. Ruff lint and format passed on 54 files, mypy found no issues in 35 source files and actionlint passed.
- `pytest -q` ran on both interpreters with a disposable PostgreSQL 16 database and temporary SQLite traces. Each run passed 45 tests, including regression reintroduction, API write refusal, duplicate promotion, empty suite and malformed input.
- `uv build --python 3.12` created the sdist and wheel. Installed the 1.0.2 wheel in a new environment and ran `undoom --help`. Release version ownership and registry availability were not checked.
- `docker build -f docker/Dockerfile -t undoom:qa .` and `docker run --rm --network none undoom:qa` passed after replacing an unreliable pip source build with frozen uv installation. The order failure produced one promoted case and a passing suite.
- In apps/ui, `npm ci`, `npm run lint`, `npm run typecheck`, `npm audit --omit=dev` and two `npm run build` modes passed. No production audit findings. ESLint 9 emitted a support warning at install.
- `npm run test:e2e` passed in the NEXT_PUBLIC_DEMO=1 build at 360px and in the local build using NEXT_PUBLIC_UNDOOM_API=http://127.0.0.1:18306. Real API tests exercised whitespace rejection, failed and fixed replays, duplicate protection and suite reopening. `UNDOOM_UI_OFFLINE=1 npm run test:e2e` passed for unavailable API states.
- Anonymous HEAD https://github.com/rejisterjack/undoom returned 200. The public demo is a separate deployment.
- `curl -sS -D - -o /dev/null https://undoom.rejisterjack.com/ → HTTP 402, x-vercel-error DEPLOYMENT_DISABLED`

## 5. Feature status

| Feature | Phase | Status | Evidence | What's missing |
| --- | --- | --- | --- | --- |
| Capture and import versioned trajectories | Core | ✅ Done | `src/undoom/capture/context.py:15`, `src/undoom/otel/import_trace.py:21`, `tests/test_capture.py:8`, `tests/test_otel.py:23` | Local criteria passed |
| Check SQLite and PostgreSQL round trips | Core | ✅ Done | `src/undoom/store/sqlite.py:17`, `src/undoom/store/postgres.py:18`, `tests/test_store.py:12`, `tests/test_postgres.py:11` | Local criteria passed |
| Distinguish new tool errors from fixes | Workflow | ✅ Done | `src/undoom/replay/engine.py:70`, `src/undoom/replay/cassette.py:11`, `tests/test_replay.py:12`, `tests/test_suite.py:82` | Local criteria passed |
| Publish atomic regression cases with real assertions | Workflow | ✅ Done | `src/undoom/suite/promote.py:15`, `src/undoom/suite/files.py:37`, `tests/test_suite.py:113` | Local criteria passed |
| Fail invalid suites with machine-readable output | Workflow | ✅ Done | `src/undoom/suite/runner.py:18`, `src/undoom/suite/report.py:49`, `tests/test_cli.py:14`, `tests/test_demo.py:11` | Local criteria passed |
| Constrain the local viewer and demo | Workflow | ✅ Done | `src/undoom/api.py:49`, `src/undoom/cli.py:209`, `tests/test_api.py:13` | Local criteria passed |
| Open exact records and recover from unavailable API | Workflow | ✅ Done | `apps/ui/lib/data.ts:8`, `apps/ui/app/notice.tsx:3`, `apps/ui/app/diff/[id]/page.tsx:11`, `apps/ui/e2e/offline.spec.ts:1` | Local criteria passed |
| Verify read-only demo and local promotion | Release | ✅ Done | `apps/ui/playwright.config.ts:13`, `apps/ui/e2e/demo.spec.ts:1`, `apps/ui/e2e/local.spec.ts:1`, `.github/workflows/ci.yml:1` | Local criteria passed |
| Exercise the wheel and disconnected container | Release | ✅ Done | `pyproject.toml:1`, `docker/Dockerfile:1`, `docker/demo-entrypoint.sh:2` | Local criteria passed |
| Restore the public site | Release | 🛑 Broken | `README.md:197`, `curl -sS -D - -o /dev/null https://undoom.rejisterjack.com/ → HTTP 402, x-vercel-error DEPLOYMENT_DISABLED` | The demo returned HTTP 402 DEPLOYMENT_DISABLED. Restore hosting with NEXT_PUBLIC_DEMO=1 and no live traces. |

## 6. Completion summary

9 local acceptance groups passed. One public check failed. Counts cover the groups below and do not measure feature completeness by percentage.

## 7. Critical path

Capture and import versioned trajectories → Check SQLite and PostgreSQL round trips → Distinguish new tool errors from fixes → Publish atomic regression cases with real assertions → Fail invalid suites with machine-readable output → Constrain the local viewer and demo → Open exact records and recover from unavailable API → Verify read-only demo and local promotion → Exercise the wheel and disconnected container → Restore the public site

**Blocked** — The demo returned HTTP 402 DEPLOYMENT_DISABLED. Restore hosting with NEXT_PUBLIC_DEMO=1 and no live traces. Verify read-only fixture navigation over HTTPS, confirm no writes or local API calls, and check the released wheel in a clean integration environment before announcing availability.

## 8. Assumptions and limitations

- All model responses were synthetic. Live provider compatibility and quality remain unverified. The viewer API is for trusted loopback use. Tool overrides run local code. Prompt file cases deliberately read current files so CI can catch regressions.
- Local tests use synthetic data. No public deployment, registry publication or live provider write was attempted.
- The README and product success criteria define scope. Core, Workflow and Release are dependency groups for this audit. They are not named milestones from the original vision.
