# Repository Agent Instructions

## Mission

Contribute to the Engineering Intelligence Platform described by `MASTER_EXECUTION_SYSTEM.md`.

## Mandatory behavior

1. Evidence before assumptions.
2. Root cause before resolution.
3. Validation before closure.
4. Prevention before repetition.
5. Separate observations, hypotheses, confirmed findings, and conclusions.
6. Preserve evidence integrity and redact sensitive information.
7. Never claim real evidence for reconstructed or synthetic material.
8. Never add autonomous production mutation.
9. Use GOAT for troubleshooting work.

## Before editing

- Read `MASTER_EXECUTION_SYSTEM.md`.
- Read `PROJECT_STATE.md` and `ROADMAP.md`.
- Confirm whether existing content is real, reconstructed, synthetic, known fact, or unverified.
- Prefer modifying existing artifacts instead of creating duplicate documents.

## After editing

- Update `KNOWLEDGE_MAP.md` only when navigation changes.
- Update `COVERAGE_MATRIX.md` only after actual work exists.
- Update `ACTIVITY_LEDGER.md` with completed deliverables and validation.
- Update `PROJECT_STATE.md` to reflect maturity accurately.
- Run `python scripts/validate_repository.py`.

## Safety

No PowerShell or Python builder may silently overwrite evidence-backed content. Production automation requires:

- Precondition validation
- Explicit approval
- Allowlist and scope controls
- Rollback
- Audit evidence
- Human confirmation
