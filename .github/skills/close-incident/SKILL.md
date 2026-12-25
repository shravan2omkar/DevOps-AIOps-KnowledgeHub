---
name: close-incident
description: "Evaluate whether an incident is supported enough to close and list every missing closure requirement."
disable-model-invocation: true
argument-hint: "Provide the incident file path or paste the incident summary"
---
# Incident Closure Review

Review the supplied incident against `docs/standards/INCIDENT_CLOSURE_CHECKLIST.md`.

Return:

- closure decision: CLOSED / NOT READY / EVIDENCE INCOMPLETE
- confirmed findings
- missing evidence
- unsupported claims
- validation gaps
- prevention gaps
- communication gaps
- owner and due-date gaps
- residual risk
- exact next actions

Do not close on a single successful HTTP request or infrastructure check. Require sustained and relevant service validation.
