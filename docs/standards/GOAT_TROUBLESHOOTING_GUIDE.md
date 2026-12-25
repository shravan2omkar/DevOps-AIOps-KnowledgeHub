# GOAT Troubleshooting Guide

## Method

GOAT is a closed-loop troubleshooting method:

1. **Gather** evidence.
2. **Observe** impact and behavior.
3. **Analyze** hypotheses against evidence.
4. **Take Action** safely, then validate and prevent.

## Visual workflow

```mermaid
flowchart TD
    A[Problem reported or alert raised] --> B[Create timeline and incident scope]
    B --> C[Gather logs metrics changes and topology]
    C --> D[Observe normal versus abnormal behavior]
    D --> E[Form hypotheses]
    E --> F[Test one hypothesis at a time]
    F --> G{Confirmed?}
    G -->|Yes| H[Select minimal safe action]
    G -->|No| E
    H --> I[Take action with approval and rollback]
    I --> J[Validate service and evidence]
    J --> K{Restored?}
    K -->|Yes| L[Capture prevention actions]
    K -->|No| M[Rollback and escalate]
```

## Gather

Collect:

- Current alert and timestamp
- User symptoms
- Logs from the entry, application, and dependency layers
- Metrics and dashboards
- Deployment, configuration, certificate, DNS, and infrastructure changes
- Topology and ownership
- Previous incidents and patterns

Do not stop at one layer. A healthy load balancer does not prove an application is healthy.

## Observe

Answer:

- Who is affected?
- Which transactions are failing?
- Which region, endpoint, or tenant is affected?
- When did the condition begin?
- What changed first?
- Is the failure continuous or intermittent?
- What is the baseline for normal behavior?

## Analyze

Keep a hypothesis table:

| Hypothesis | Evidence | Confidence | Test |
|---|---|---|---|

Rules:

- A hypothesis is not a root cause.
- Correlation does not prove causation.
- The simplest evidence-backed explanation should be tested first.
- Record findings and ruled-out hypotheses.

## Take Action

Before changing production:

- Confirm preconditions.
- Confirm authorization.
- Record expected result.
- Define the rollback trigger.
- Notify the incident lead or on-call owner.

After action:

- Observe immediately.
- Validate user journeys, not only infrastructure health.
- Preserve logs and screenshots.
- Record the exact action and outcome.

## Closure gate

```text
Gathered evidence -> Impact measured -> Finding supported
          -> Safe action -> Restoration validated
          -> Prevention owned -> Residual risk documented
```

Closure requires evidence. Time alone never proves restoration.
