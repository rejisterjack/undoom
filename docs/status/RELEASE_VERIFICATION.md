# Undoom release verification

2026-12-30 · dev · baseline `a74ca22`

**Public release blocked.** The demo returned HTTP 402 DEPLOYMENT_DISABLED. Restore hosting with NEXT_PUBLIC_DEMO=1 and no live traces.

## Local checks and public probe

- `uv sync --frozen --all-extras --group dev` with Python 3.11 and 3.12 in separate environments. Ruff lint and format passed on 54 files, mypy found no issues in 35 source files and actionlint passed.
- `pytest -q` ran on both interpreters with a disposable PostgreSQL 16 database and temporary SQLite traces. Each run passed 45 tests, including regression reintroduction, API write refusal, duplicate promotion, empty suite and malformed input.
- `uv build --python 3.12` created the sdist and wheel. Installed the 1.0.2 wheel in a new environment and ran `undoom --help`. Release version ownership and registry availability were not checked.
- `docker build -f docker/Dockerfile -t undoom:qa .` and `docker run --rm --network none undoom:qa` passed after replacing an unreliable pip source build with frozen uv installation. The order failure produced one promoted case and a passing suite.
- In apps/ui, `npm ci`, `npm run lint`, `npm run typecheck`, `npm audit --omit=dev` and two `npm run build` modes passed. No production audit findings. ESLint 9 emitted a support warning at install.
- `npm run test:e2e` passed in the NEXT_PUBLIC_DEMO=1 build at 360px and in the local build using NEXT_PUBLIC_UNDOOM_API=http://127.0.0.1:18306. Real API tests exercised whitespace rejection, failed and fixed replays, duplicate protection and suite reopening. `UNDOOM_UI_OFFLINE=1 npm run test:e2e` passed for unavailable API states.
- Anonymous HEAD https://github.com/rejisterjack/undoom returned 200. The public demo is a separate deployment.
- `curl -sS -D - -o /dev/null https://undoom.rejisterjack.com/ → HTTP 402, x-vercel-error DEPLOYMENT_DISABLED`

## Outstanding acceptance

Verify read-only fixture navigation over HTTPS, confirm no writes or local API calls, and check the released wheel in a clean integration environment before announcing availability.

- All model responses were synthetic. Live provider compatibility and quality remain unverified. The viewer API is for trusted loopback use. Tool overrides run local code. Prompt file cases deliberately read current files so CI can catch regressions.
- Local tests use synthetic data. No public deployment, registry publication or live provider write was attempted.
- The README and product success criteria define scope. Core, Workflow and Release are dependency groups for this audit. They are not named milestones from the original vision.

[Feature evidence](PROJECT_STATUS_REPORT.md) · [Task list](IMPLEMENTATION_PLAN.md)

## Latest release evidence

[Production readiness](PRODUCTION_READINESS.md) · [Feature matrix](FEATURE_TEST_MATRIX.md) · [Release checklist](RELEASE_CHECKLIST.md)
