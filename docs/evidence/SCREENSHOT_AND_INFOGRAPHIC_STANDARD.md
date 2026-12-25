# Screenshot and Infographic Standard

## Purpose

Visual evidence should reduce diagnosis ambiguity. It must supplement—not replace—logs, commands, metrics, and timelines.

## Screenshot capture checklist

- Capture UTC and local time when possible.
- Include the relevant page title or resource name.
- Include the affected service, pod, host, or endpoint.
- Use arrows or numbered callouts sparingly.
- Redact tokens, passwords, customer data, private names, and internal addresses.
- Record source and collection time in the document.
- State what the image proves and what it does not prove.

## Recommended visual types

### 1. Evidence screenshot

Use for:

- Alerts
- Dashboard panels
- Log errors
- Deployment changes
- Configuration diffs
- Command output

Structure:

```text
[EVIDENCE ID] [UTC TIME] [SOURCE]
Callout 1: Exact observed state
Callout 2: First divergence from baseline
Claim: Directly proves/suggests: ...
Limitation: ...
```

### 2. Architecture diagram

Use Mermaid for source-controlled diagrams:

```mermaid
flowchart LR
    U[User] --> LB[Load Balancer]
    LB --> APP[Application]
    APP --> DB[(Database)]
    APP --> DEP[Dependency]
```

### 3. Troubleshooting decision tree

Use Mermaid to show safe branches:

```mermaid
flowchart TD
    A[Alert received] --> B{Scope known?}
    B -->|No| C[Check logs and metrics]
    B -->|Yes| D[Check affected layer]
    C --> E{Impact established?}
    D --> E
```

### 4. Timeline

Use Mermaid or a table to show detection, escalation, decisions, fixes, and validation.

## Closure visual

A closure summary should show:

- Start state
- First evidence
- Chosen hypothesis
- Action taken
- Validation evidence
- Prevention owner
- Residual risk

```mermaid
flowchart LR
    S[Failure] --> G[Gather]
    G --> O[Observe]
    O --> A[Analyze]
    A --> T[Take Action]
    T --> V[Validate]
    V --> P[Prevent]
```
