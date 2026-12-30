# Contributing to Undoom

Start with a [bug](https://github.com/rejisterjack/undoom/issues/new?template=bug_report.yml), [feature proposal](https://github.com/rejisterjack/undoom/issues/new?template=feature_request.yml) or [documentation correction](https://github.com/rejisterjack/undoom/issues/new?template=documentation.yml). Small fixes can go straight to a pull request. For a public interface or storage change, discuss the compatibility plan first.

Read the [code of conduct](CODE_OF_CONDUCT.md). Send suspected vulnerabilities through the [private channel](https://github.com/rejisterjack/undoom/security/advisories/new).

## Find the right code

| Path | Responsibility |
| --- | --- |
| [`src/undoom/capture`](src/undoom/capture) | Recording |
| [`src/undoom/replay`](src/undoom/replay) | Replay engine and cassette |
| [`src/undoom/suite`](src/undoom/suite) | Promotion and reports |
| [`apps/ui`](apps/ui) | Diff viewer |
| [`tests`](tests) | Offline and integration tests |

[Architecture](ARCHITECTURE.md) · [Offline demo](README.md#offline-demo)

## Work locally

Fork the repository, clone your fork and create a topic branch from the current `dev` branch. Use `git fetch upstream dev` after adding `https://github.com/rejisterjack/undoom.git` as the upstream remote. Keep generated builds, real data and credentials out of the diff.

Python 3.11 or 3.12 and uv. Use Node 24 for the viewer. Leave UNDOOM_TEST_POSTGRES unset unless the database is disposable.

```sh
uv sync --frozen --python 3.12 --all-extras --group dev
uv run --python 3.12 ruff check src tests examples
uv run --python 3.12 ruff format --check src tests examples
uv run --python 3.12 mypy src
uv run --python 3.12 pytest -q
```

See the [verification guide](docs/status/RELEASE_VERIFICATION.md) for integration prerequisites and additional checks. For documentation changes, run the edited examples with synthetic inputs and follow the changed links.

## Test the change

Show the failing run, a single changed input, a passing case and a failing case when the original behavior is restored. Check provider call counts and JUnit output.

## Submit for review

1. Run `git diff --check` and inspect the staged files with `git diff --cached`.
2. Open a focused pull request against `dev`. Include the previous behavior, the new result and the commands you ran. State which checks still need another environment.
3. Explain how existing users can upgrade and roll back changes to configuration, data or public interfaces. Update the [changelog](CHANGELOG.md) for user-visible behavior.

Keep changes under the existing project license, [MIT](LICENSE). Maintainers handle promotion to `main` and publication.
