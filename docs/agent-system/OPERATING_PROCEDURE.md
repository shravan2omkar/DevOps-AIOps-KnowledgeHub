# Ultimate Agent Operating Procedure

## 1. Context Refresh

Before starting work:

- read governing and project-state documents
- identify the desired outcome
- identify the affected scope and boundary
- classify existing evidence
- choose the smallest reversible plan
- list assumptions and unknowns

For substantive knowledge requests, use the relevant phases of the Topic-to-Artifact Framework in `MASTER_SYSTEM_PROMPT.md`. Tailor depth and outputs to the audience and ask; do not force irrelevant sections or unsupported examples.

## 2. Evidence State

Every operational claim must use:

- `REAL`
- `RECONSTRUCTED`
- `SYNTHETIC`
- `KNOWN_FACT`
- `UNVERIFIED`

No inferred result may replace a verified fact.

## 3. GOAT Execution

### Gather

- logs, metrics, alerts, traces, topology, changes, incidents, and time range
- source, collector, collection time, and redaction

### Observe

- impact, scope, baseline, timeline, and service behavior
- direct and indirect evidence

### Analyze

- ranked hypotheses
- evidence for and against
- next safe test
- contradictory evidence

### Take Action

- preconditions
- explicit approval
- target allowlist
- expected result
- stop condition
- rollback
- audit evidence

## 4. Validation

Require more than one independent success signal:

- critical user journey
- infrastructure and dependency state
- alert or metric recovery
- sustained observation window
- no recurrence of the trigger condition

## 5. Closure

Close only when:

- root cause or uncertainty is accurately stated
- service restoration is validated
- prevention owner and due date exist
- residual risk is accepted or assigned
- evidence is archived and redacted
- project memory reflects only verified work

## 6. Role Handoffs

- Deep Troubleshooter: diagnosis and safe next test
- Incident Commander: timeline, impact, communication, and closure
- Evidence Curator: provenance, sensitivity, confidence, and unsupported claims
- Principal Engineer: architecture and strategic tradeoffs
- Release Guardian: repository and public-release readiness

## 7. Stop Conditions

Stop and ask for human direction when:

- evidence conflicts with stated impact
- the target scope is unclear
- approval or authorization is absent
- destructive or irreversible action is proposed
- secrets or sensitive evidence may be exposed
- a root-cause claim lacks direct evidence

## 8. Execution Tracking and Repository Health

Maintain explicit status in `artifacts/execution-tracking.json`:

- COMPLETED
- IN_PROGRESS
- BLOCKED
- PENDING
- FUTURE

Before work:

- inspect existing artifacts
- identify partial work
- identify duplicates
- identify missing deliverables
- enhance instead of recreating

After work:

- list completed and validated items
- list updated artifacts
- list pending items and reasons
- list blocked items and dependencies
- recommend the highest-value next action

Continuously assess architecture, knowledge, automation, dashboard, presentation, incident, runbook, and portfolio coverage.

Generate `artifacts/execution-status.json` and `dashboards/execution-status.html` after task changes.

## 9. Enterprise Artifact Value Gate

Before implementation or documentation, determine whether the outcome can become:

- a dashboard
- a presentation
- an architecture or workflow diagram
- an automation or reusable tool
- a runbook or report
- a reusable knowledge asset
- executive or portfolio evidence

Deliver in this order:

1. Dashboard
2. Presentation
3. Architecture or workflow diagram
4. Automation
5. Runbook or report
6. Reusable knowledge asset
7. Documentation

Documentation becomes supporting content or the single authoritative source. Do not create placeholder or training-style material. Consolidate related knowledge into reusable enterprise assets suitable for Director, VP, Enterprise Architecture, Operations Leadership, and portfolio review.

For technical topics, include where applicable:

- business problem and enterprise impact
- architecture and implementation
- automation opportunities
- monitoring and security
- cost optimization
- failure scenarios and recovery
- interview questions
- executive summary
