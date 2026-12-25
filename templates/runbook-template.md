# [Runbook Title]

## Metadata

- Scenario:
- Status:
- Owner:
- Last Exercise Date:
- Test Environment:
- Production Approval:

## Purpose

## Preconditions

- Required access:
- Required change approval:
- Required backups or snapshots:
- Known risk:

## Trigger and Scope

## GOAT Runbook Flow

```mermaid
flowchart TD
    A[Alert or request] --> B[Verify scope]
    B --> C[Collect evidence]
    C --> D{Safe to continue?}
    D -->|Yes| E[Execute approved action]
    D -->|No| F[Escalate and stop]
    E --> G[Validate]
    G --> H{Restored?}
    H -->|Yes| I[Close and prevent]
    H -->|No| J[Rollback and escalate]
```

## Gather and Observe

| Check | Command/action | Expected result | Evidence |
|---|---|---|---|

## Execute

| Step | Type | Approval | Action | Risk | Expected result | Stop condition |
|---|---|---|---|---|---|---|

## Validation

| User journey or system check | Pass condition | Evidence |
|---|---|---|

## Rollback

## Escalation

- When to escalate:
- On-call route:
- Incident leader:
- Business stakeholders:

## Post-Action

- Evidence archive location:
- Change record:
- Follow-up owner:
- Residual risk:
