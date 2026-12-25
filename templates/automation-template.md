# [Automation Name]

## Metadata

- Scenario:
- Owner:
- Status:
- Runtime:
- Test Status:
- Mutates Production: YES / NO

## Business and Operational Purpose

## Source Runbook

## Preconditions

- Approval:
- Access:
- Backup:
- Target allowlist:
- Stop conditions:

## Inputs

| Input | Type | Required | Validation |
|---|---|---|---|

## Execution Flow

```mermaid
flowchart TD
    A[Validate inputs] --> B[Pre-check]
    B --> C[Collect evidence]
    C --> D{Guardrails pass?}
    D -->|Yes| E[Execute approved action]
    D -->|No| F[Stop safely]
    E --> G[Validate]
    G --> H[Publish evidence]
```

## Code or Configuration Location

## Dry Run

## Validation

## Rollback

## Audit and Evidence

## Failure Handling

## Security Review

## Test Evidence
