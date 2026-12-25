---
name: evidence-troubleshooting
description: "Evidence-led GOAT troubleshooting for incidents, logs, metrics, alerts, topology, runbooks, RCA, HTTP, DNS, Kubernetes, Linux, screenshots, diagrams, and closure. Use for operational failures or diagnosis."
argument-hint: "Problem, affected scope, time range, and available evidence"
user-invocable: true
---

# Evidence Troubleshooting Skill

## When to Use

Use this skill for troubleshooting operational failures, incidents, outages, degraded performance, configuration drift, and evidence-led RCA.

## Procedure

1. Read repository governance and the relevant existing issue or incident.
2. Classify scenario evidence as REAL, RECONSTRUCTED, SYNTHETIC, KNOWN_FACT, or UNVERIFIED.
3. Record user and business impact.
4. Gather evidence and preserve collection time and source.
5. Build a timeline and request or dependency path.
6. Observe normal versus abnormal behavior.
7. Create a hypothesis table with supporting and contradictory evidence.
8. Rank hypotheses only from evidence and explicitly state uncertainty.
9. Propose the safest next read-only test.
10. For remediation, require approval, preconditions, allowlist, expected result, stop condition, validation, rollback, and audit evidence.
11. Validate service restoration with infrastructure and critical user-journey evidence.
12. Assign prevention controls and residual risk.

## Required Output

- `Problem`
- `Evidence`
- `Impact and Scope`
- `Timeline`
- `Architecture or Request Path`
- `Hypotheses`
- `Confirmed Findings`
- `Rejected Hypotheses`
- `Safe Next Action`
- `Immediate Mitigation`
- `Permanent Fix`
- `Validation`
- `Rollback`
- `Prevention`
- `Confidence`
- `Unknowns`
- `Closure Status`

## Visual Requirements

Use Mermaid for source-controlled diagrams when it improves diagnosis. Use an evidence-callout format for screenshots and always state what the visual proves and what it does not prove.

Follow [Visual Troubleshooting Library](../../../docs/standards/VISUAL_TROUBLESHOOTING_LIBRARY.md) and [Screenshot and Infographic Standard](../../../docs/evidence/SCREENSHOT_AND_INFOGRAPHIC_STANDARD.md).
