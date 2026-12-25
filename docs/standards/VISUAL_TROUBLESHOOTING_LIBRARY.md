# Visual Troubleshooting Library

Use these diagrams to make evidence and decisions easier to review.

## HTTP 502 decision path

```mermaid
flowchart TD
    A[HTTP 502 observed] --> B[Check public endpoint and status]
    B --> C{User impact and scope?}
    C -->|Global| D[Check gateway and upstream service]
    C -->|Local| E[Check specific route region or backend]
    D --> F{Gateway can reach backend?}
    F -->|No| G[Check DNS service discovery firewall and ports]
    F -->|Yes| H[Check application readiness and logs]
    E --> G
    G --> I[Apply minimal fix]
    H --> I
    I --> J[Validate status 200 plus user journey]
```

## Kubernetes request path

```mermaid
flowchart LR
    U[User] --> I[Ingress]
    I --> S[Service]
    S --> E[(Endpoints)]
    E --> P[Application Pods]
    P --> D[Database or Dependency]

    I -. logs .-> LI[Ingress Logs]
    P -. logs .-> LP[Pod Logs]
    P -. metrics .-> MP[Metrics]
```

## DNS failure branches

```mermaid
flowchart TD
    A[DNS or name resolution issue] --> B[Confirm resolver and record]
    B --> C{Record exists and is correct?}
    C -->|No| D[Correct DNS record through change process]
    C -->|Yes| E[Check TTL propagation cache and split DNS]
    E --> F[Validate A AAAA CNAME and application endpoint]
```

## Closure infographic

```mermaid
flowchart LR
    S[Symptom] --> G[Gather evidence]
    G --> O[Observe impact]
    O --> A[Analyze hypotheses]
    A --> R[Confirm evidence-backed root cause]
    R --> T[Take safe action]
    T --> V[Validate restoration]
    V --> P[Implement prevention]
    P --> C[Close with residual risk]
```

## Evidence callout format

```text
┌──────────────────────────────────────────────┐
│ Evidence 01  |  UTC 2026-12-11 10:32        │
│ Source: Load balancer access logs            │
│ Callout 1: 502 starts after deployment       │
│ Callout 2: Backend response time rises       │
│ Claim: Supports correlation, not yet root cause │
└──────────────────────────────────────────────┘
```
