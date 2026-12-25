---
name: new-incident
description: "Create or update an incident record using the repository incident template and evidence rules."
disable-model-invocation: true
argument-hint: "Provide incident title, scenario label, symptoms, time range, and evidence"
---
# Create Incident Record

Create or update an incident record under `incidents/`.

Before writing:

- Read `templates/incident-template.md`.
- Read `docs/standards/EVIDENCE_AND_SCENARIO_STANDARD.md`.
- Read `docs/standards/INCIDENT_CLOSURE_CHECKLIST.md`.
- Check whether a similar incident already exists.

The record must include:

- metadata and scenario classification
- context and stakeholders
- business, customer, and technical impact
- timeline
- evidence inventory
- GOAT investigation
- hypothesis table
- technical, process, and human causes only when supported
- immediate and permanent fixes
- validation evidence
- prevention controls
- residual risk
- lessons learned
- screenshot and diagram requirements

Do not invent timestamps, impact, owners, metrics, or root cause.
