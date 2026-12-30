#!/usr/bin/env bash
# Execute exactly the checked-in candidate. Never source a developer .env.
set -euo pipefail
cd "$(dirname "$0")/.."
if (( $# > 1 )); then echo "Expected one mode" >&2; exit 2; fi
mode=${1:-quick}
case "$mode" in
  quick|full|release|performance|all) ;;
  *) echo "usage: $0 [quick|full|release|performance|all]" >&2; exit 2 ;;
esac
if [[ -n "$(git status --porcelain)" ]]; then
  echo "Commit or set aside changes before verifying HEAD." >&2
  exit 2
fi
sha=$(git rev-parse HEAD)
umask 077
report=$(mktemp -d "${TMPDIR:-/tmp}/undoom-verification.XXXXXXXX")
echo "Verification results in $report"
git clone --quiet --local . "$report/source"
cd "$report/source"
git checkout -q --detach "$sha"
git remote set-url origin https://github.com/rejisterjack/undoom.git
# Pass only toolchain configuration. Do not inherit service or database secrets.
exec env -i PATH="$PATH" HOME="$HOME" TMPDIR="${TMPDIR:-/tmp}" \
  LANG="${LANG:-C.UTF-8}" CI=1 NEXT_TELEMETRY_DISABLED=1 GOMAXPROCS=4 \
  bash -s "$mode" "$sha" "$report" <<'VERIFY'
set -euo pipefail
mode=$1 sha=$2 report=$3
touch "$report/steps.tsv"
finish() {
  rc=$?
  trap - EXIT
  set +e
  if [[ -n "${db:-}" ]]; then docker stop "$db" >/dev/null || rc=1; fi
  python3 - "$mode" "$sha" "$report" "$rc" <<'RESULT'
import json, pathlib, sys
mode, commit, directory, code = sys.argv[1:]
root = pathlib.Path(directory)
steps = []
for line in (root / "steps.tsv").read_text().splitlines():
    name, elapsed, status = line.split("\t")
    steps.append(dict(name=name, seconds=int(elapsed), exit_code=int(status)))
if code == "0":
    import shutil
    try:
        shutil.rmtree(root / "source")
    except OSError as error:
        print(f"Could not clean temporary checkout: {error}", file=sys.stderr)
        code = "1"
        steps.append(dict(name="cleanup", seconds=0, exit_code=1))
result = dict(mode=mode, commit=commit, exit_code=int(code), steps=steps)
(root / "result.json").write_text(json.dumps(result, indent=2) + "\n")
print(root / "result.json")
sys.exit(int(code))
RESULT
  exit "$?"
}
trap finish EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
run() {
  local name=$1 start=$SECONDS rc=0
  shift
  echo "Running $name"
  "$@" </dev/null >"$report/$name.log" 2>&1 || rc=$?
  printf '%s\t%s\t%s\n' "$name" "$((SECONDS-start))" "$rc" >> "$report/steps.tsv"
  if ((rc != 0)); then tail -40 "$report/$name.log" >&2; exit "$rc"; fi
}
run workflows actionlint
# A fresh, loopback-only database. Never attach to a pre-existing cluster.
db=$(docker run -d --rm -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=undoom \
  -p 127.0.0.1::5432 postgres:16)
for _ in {1..60}; do
  if docker exec "$db" pg_isready -h 127.0.0.1 -U postgres -d undoom >/dev/null; then break; fi
  sleep 1
done
run ready docker exec "$db" pg_isready -h 127.0.0.1 -U postgres -d undoom
DATABASE_URL="postgresql://postgres:postgres@$(docker port "$db" 5432/tcp)/undoom"
export DATABASE_URL
export UNDOOM_TEST_POSTGRES="$DATABASE_URL"
run install uv sync --frozen --all-extras --group dev --python 3.12
if [[ "$mode" != performance ]]; then
  run lint .venv/bin/ruff check src tests examples
  run format .venv/bin/ruff format --check src tests examples
  run types .venv/bin/mypy src
  run py312 .venv/bin/python -m pytest -q -rs
fi
if [[ "$mode" = full || "$mode" = all || "$mode" = release ]]; then
  run install311 env UV_PROJECT_ENVIRONMENT="$report/env311" uv sync --frozen --all-extras --group dev --python 3.11
  run py311 "$report/env311/bin/python" -m pytest -q -rs
  (
    cd apps/ui
    run web-install npm ci
    run lint-ui npm run lint
    run types-ui npm run typecheck
    run chromium npx --no-install playwright install chromium
    run demo-build env NEXT_PUBLIC_DEMO=1 npm run build
    run demo env NEXT_PUBLIC_DEMO=1 npm run test:e2e
    export NEXT_PUBLIC_UNDOOM_API=http://127.0.0.1:18306
    run viewer-build npm run build
    run viewer npm run test:e2e
    run offline env UNDOOM_UI_OFFLINE=1 npm run test:e2e
  )
fi
if [[ "$mode" = release || "$mode" = all ]]; then
  run ui-audit npm audit --omit=dev --prefix apps/ui
  run distribution uv build --python 3.12 --out-dir "$report/artifacts"
  run consumer uv venv --python 3.12 "$report/consumer"
  run install-wheel uv pip install --python "$report/consumer/bin/python" "$report"/artifacts/*.whl
  (cd "$report" && run entrypoint ./consumer/bin/undoom --help)
  (cd "$report/artifacts" && run checksums shasum -a 256 ./*)
fi
if [[ "$mode" = performance || "$mode" = all ]]; then
  for n in 1 2 3; do
    run "replay-$n" .venv/bin/python -m pytest -q --durations=0 tests/test_demo.py tests/test_backup.py
  done
fi
VERIFY
