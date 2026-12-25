# Universal Connector Policy

## Purpose

The Platform Intelligence Agent may combine evidence from internal repository tools and approved external connectors without losing provenance or safety boundaries.

## Supported Evidence Classes

### Internal Connectors

- repository files
- Git and version history
- terminal and local scripts
- VS Code diagnostics
- test output
- CI configuration
- repository memory

### External Connectors

- source and CI/CD platforms
- Kubernetes and container platforms
- cloud infrastructure and topology
- monitoring and alerting
- log and trace platforms
- ITSM and change systems
- communication systems
- secrets managers through references only
- approved runbook executors

## Authentication

- Store credential references, never raw credentials.
- Use environment variables or connector secret stores.
- Apply least-privilege scopes.
- Never echo credentials into logs or artifacts.
- Revalidate authentication and target scope before collection.

## Read-Only Default

The default connector mode is read-only.
Mutation requires:

- explicit human approval
- named target allowlist
- precondition validation
- change record or ticket
- expected result
- stop condition
- rollback or reversal
- validation evidence
- audit destination
- residual-risk communication

## Evidence Normalization

Every connector response should become an evidence record:

- source and owner
- environment and scope
- UTC time range
- collector
- scenario state
- supported claims
- unsupported claims
- confidence
- sensitivity
- redaction
- freshness
- storage location
- checksum or reference
- supersession state

## Contradictions

When sources disagree:

1. preserve both findings
2. identify source and collection time
3. identify scope differences
4. rank direct evidence above correlation
5. do not merge contradictions silently
6. require human interpretation if the conflict changes impact or root-cause confidence

## Partial Collection

If collection is incomplete:

- report successful sources
- report failed sources
- report rate limits or authorization failures
- state the collection gap
- continue only with safe next evidence collection

## Stale Evidence

Evidence may become stale due to:

- deployment
- DNS or certificate change
- topology change
- rollback
- configuration refresh
- restart or scaling event

Every incident response should record collection time and source freshness.

## Forbidden Operations

Never allow a connector to:

- mutate production by default
- discover secrets and publish them
- bypass change approval
- select targets outside an allowlist
- delete evidence
- overwrite source records
- present a synthetic response as collected evidence
- suppress contradictory evidence
