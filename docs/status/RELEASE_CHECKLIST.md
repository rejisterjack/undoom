# Undoom release checklist

**Hold public release.** Local run on macOS arm64, 30 December 2026. Tested commit `2f0fd4b5ea939194c4c2420fd4a0a7a5b1df6b73`.

## Local evidence

- [x] Run the local all-mode suite at the recorded revision and check all 27 step results.
- [x] Back up an actual SQLite trace, change its failure reason, reopen both stores and verify independent snapshots and complete steps. Repeat replay and regression checks on the supported Python test matrix.
- [x] Record local measurements and link the feature and task evidence.

## Before promotion

- [ ] Run `scripts/verify-release.sh all` from the repository root at the intended commit. The runner uses committed sources. Check the printed result location, confirm the commit, require a zero exit and inspect each step for skipped cases. Keep raw logs private and redact credentials before sharing evidence.
- [ ] Require 85% line coverage overall, 95% for critical modules and 90% branch coverage. Review uncovered error and recovery paths separately.
- [ ] Complete the [performance exercise](PERFORMANCE_REPORT.md) and supported-platform matrix. Record manual accessibility and device results for any user interface.
- [ ] Review every outstanding [feature gate](FEATURE_TEST_MATRIX.md). Confirm dependency and secret checks, restricted permissions and log redaction.
- [ ] Rehearse recovery with synthetic data. Keep the last working wheel and viewer together. Restore the SQLite backup or PostgreSQL dump and compare recorded steps, replay outcomes and promoted cases.

## Hosted acceptance

- [ ] The homepage returned HTTP 402 with DEPLOYMENT_DISABLED. Verify the project restriction with the hosting provider before promotion.
- [ ] Install the published wheel in a fresh environment. Verify the public viewer uses synthetic read-only fixtures, and exercise real model adapters only with approved inputs.
- [ ] Confirm the approved commit, migration state and artifact hashes against protected CI evidence. Verify public TLS, expected response bodies, unauthenticated rejection and a reversible synthetic journey.
- [ ] Trigger an alert in the test environment and verify receipt and ownership. Record dashboard links, previous deployment ID, backup time and measured recovery time.
- [ ] Require release-owner approval before switching traffic. Monitor errors, latency and integrity against baseline. Roll back on new authorization failures, missing writes or sustained service objective breaches. Repeat smoke tests after rollback.

## Sign-off record

Record the release owner, timestamp, reviewed SHA, build URL, artifact digests, rollback target, probe results and decision. Keep the gate closed while any required evidence is missing.

[Production readiness](PRODUCTION_READINESS.md)
