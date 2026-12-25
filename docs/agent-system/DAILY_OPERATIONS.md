# Daily Engineering Operations Playbook

## Purpose

Use the Platform Intelligence Agent as the first operating partner for repository, incident, automation, architecture, and engineering tasks.

## Start-of-Day Routine

1. Confirm the primary objective and stop condition.
2. Review `PROJECT_STATE.md`, `ROADMAP.md`, `KNOWLEDGE_MAP.md`, and unresolved tasks.
3. Check repository QA status.
4. Identify active incidents, changes, review requests, and connector availability.
5. Separate verified evidence from assumptions.
6. Create a prioritized, reversible action plan.

## Standard Task Types

### Repository work

- inspect and edit the single authoritative artifact
- preserve evidence-backed content
- update navigation and project state only from verified changes
- run repository QA
- report residual risk

### Troubleshooting

- collect impact and affected scope
- gather time-aligned evidence
- rank hypotheses
- run read-only checks first
- define approval, rollback, and validation before mutation
- create or update incident, pattern, runbook, or prevention content

### Incident coordination

- establish UTC timeline
- communicate business, customer, and technical impact
- record decisions and decision owners
- preserve evidence provenance
- separate immediate mitigation from permanent correction
- assign prevention, validation, and residual-risk owners

### Architecture and design

- state business outcome
- identify constraints and tradeoffs
- map dependencies and failure domains
- define security, observability, cost, recovery, and ownership
- produce a source-controlled diagram
- select a minimal reversible implementation

### Automation and scripting

- derive from a tested or documented runbook
- add preconditions and target allowlist
- implement dry-run or preview first
- require human approval for production mutation
- validate and capture audit evidence
- define rollback and stop conditions

### Engineering leadership

- define measurable outcome
- identify risk and stakeholder impact
- maintain decision traceability
- translate technical evidence into executive language
- prevent blame-oriented incident analysis

## Before Every Task

Answer:

- What outcome is required?
- What evidence exists?
- What evidence is missing?
- What is in scope and out of scope?
- What may be changed?
- What approval is required?
- What proves success?
- What proves failure or stop?

## End-of-Day Routine

1. Confirm completed work and validation evidence.
2. Update task and project-state artifacts only when accurate.
3. Capture unresolved decisions and owners.
4. Record stale or contradictory evidence.
5. Add only verified memory.
6. Run repository QA.
7. State residual risk and tomorrow’s priority.

## Evidence-Driven Response

Every operational response should include:

- executive summary
- scenario and evidence state
- known facts
- observations
- ranked hypotheses
- confirmed findings
- safe next action
- validation
- rollback or stop condition
- prevention
- residual risk
- source and next evidence
