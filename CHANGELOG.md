# Changelog

## Unreleased

- Gate PyPI publication on the package version and the Python and viewer suites.
- Added structured issue forms and a private security reporting route.

- Duplicate protection, explicit assertion checks, CLI error reporting and browser coverage for demo, local and offline modes.
- Updated the viewer to Next.js 16.5.3 and added production tests for demo, local and offline operation.

## 1.0.2

- A tool override or model provider that cannot be loaded is stored as verdict `error` instead of aborting the command.
- The public UI sends nosniff, a referrer policy, framing denial, and a content security policy. A missing page stays in the library layout, and the tab has an icon.

## 1.0.1

- Capture Anthropic `messages.create` traffic via `undoom.wrap_anthropic`.
- Local UI can replay with a prompt file path (read by `undoom serve`), list every replay for a run, and promote a fixed replay to a case.
- `undoom import` turns an OTLP/JSON GenAI export into a stored run when tool spans include arguments and a result or error.
- Store migration stub for future schema work.

## 1.0.0

First production release.

- Capture tool-calling runs with a manual API and an OpenAI chat-completions wrapper.
- Replay a failure with one change (prompt, model, or a single tool implementation) against a tool cassette.
- Promote a fixed replay to a JSON case file and run it with `undoom test`, including JSON and JUnit output.
- SQLite by default, Postgres via `UNDOOM_STORE`.
- Local diff API (`undoom serve`) and a synthetic-only web UI.
