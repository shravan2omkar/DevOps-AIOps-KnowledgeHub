# Contributing

## Required for every change

- Follow `MASTER_EXECUTION_SYSTEM.md`.
- Separate observations, hypotheses, confirmed findings, and conclusions.
- Never present reconstructed or synthetic material as a real incident.
- Add source and evidence metadata.
- Add rollback and validation for operational instructions.
- Redact secrets, credentials, private IPs, hostnames, customer data, and internal URLs.
- Update `KNOWLEDGE_MAP.md`, `COVERAGE_MATRIX.md`, `PROJECT_STATE.md`, and `ACTIVITY_LEDGER.md` when navigation or maturity changes.

## Evidence labels

Use exactly one of:

- `REAL`: Authorized evidence from an actual incident.
- `RECONSTRUCTED`: A technically faithful reconstruction from supplied facts, without claiming original evidence.
- `SYNTHETIC`: A training scenario created for learning and testing.
- `KNOWN_FACT`: A generally accepted technical fact without incident evidence.
- `UNVERIFIED`: Information requiring owner or technical validation.

## Change checklist

- [ ] Purpose and audience are clear.
- [ ] GOAT stages are separated.
- [ ] Commands are copy-safe and clearly marked destructive or non-destructive.
- [ ] Expected and unexpected outputs are described.
- [ ] Validation evidence is defined.
- [ ] Rollback or stop conditions are documented.
- [ ] Screenshots or diagrams omit sensitive details.
- [ ] Links resolve locally.
- [ ] No secret or sensitive pattern is present.

## Review

Markdown changes may be merged only after human technical review for:

- Accuracy
- Evidence integrity
- Safety
- Sensitivity
- Operational maturity
