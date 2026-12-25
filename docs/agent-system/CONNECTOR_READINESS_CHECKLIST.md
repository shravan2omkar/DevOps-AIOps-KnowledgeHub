# Connector Readiness Checklist

## P0: Safety

- [ ] Read-only default
- [ ] Explicit target allowlist
- [ ] Least-privilege identity
- [ ] Secret reference, not secret storage
- [ ] Redaction policy
- [ ] Audit log destination
- [ ] Human approval for mutation
- [ ] Stop conditions and rollback
- [ ] Source and scope documentation

## P1: Evidence Quality

- [ ] UTC collection time
- [ ] source owner
- [ ] environment and scope
- [ ] relevant time range
- [ ] evidence record schema
- [ ] direct versus indirect evidence
- [ ] contradictions preserved
- [ ] partial collection surfaced
- [ ] freshness and expiry

## P2: Reliability

- [ ] retry and timeout policy
- [ ] rate-limit handling
- [ ] authentication renewal
- [ ] pagination handling
- [ ] degraded-source behavior
- [ ] test fixtures
- [ ] expected failure tests
- [ ] data-integrity validation

## P3: Human Operations

- [ ] runbook for setup
- [ ] test environment
- [ ] owner and escalation
- [ ] retention policy
- [ ] security review
- [ ] change review
- [ ] operator instructions
- [ ] disable or revoke procedure

## P4: Production Approval

- [ ] preconditions proven
- [ ] target allowlist approved
- [ ] rollback tested
- [ ] validation tested
- [ ] audit evidence tested
- [ ] residual risk accepted
- [ ] human confirmation recorded
