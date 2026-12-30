# Getting help with Undoom

Start with the [setup guide](README.md#install). [Architecture](ARCHITECTURE.md) · [Offline demo](README.md#offline-demo)

## Choose a channel

| Situation | Where to go |
| --- | --- |
| Setup question | Search [open and closed issues](https://github.com/rejisterjack/undoom/issues?q=is%3Aissue) or [ask a question](https://github.com/rejisterjack/undoom/issues/new?template=question.yml). |
| Missing instructions | [Report a documentation issue](https://github.com/rejisterjack/undoom/issues/new?template=documentation.yml) with the affected page and step. |
| Reproducible failure | [File a bug report](https://github.com/rejisterjack/undoom/issues/new?template=bug_report.yml) with a version and a small example. |
| Missing behavior | [Request a feature](https://github.com/rejisterjack/undoom/issues/new?template=feature_request.yml) and explain how to test it. |
| Possible security issue | [Report it privately](https://github.com/rejisterjack/undoom/security/advisories/new). See the [security policy](SECURITY.md). |

## Prepare an example

Include the Python version, store type, change kind, expected verdict and actual verdict. Reduce the run to fictional tool calls and a local provider.

Use separate test data. Remove trace payloads, prompts, tool arguments, customer data, authorization values and unreviewed case files. Review screenshots, terminal history and file names before posting.

The [verification record](docs/status/RELEASE_VERIFICATION.md) distinguishes local checks from hosted services. For a self-hosted outage, check the installed revision and deployment logs with your operator before sharing a sanitized reproduction.
