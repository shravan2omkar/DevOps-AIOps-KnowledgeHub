---
name: troubleshoot
description: "Run an evidence-led GOAT troubleshooting investigation and produce a closure-ready plan."
disable-model-invocation: true
argument-hint: "Describe the affected service, symptoms, time range, and available evidence"
---
# Troubleshooting Investigation

Investigate the supplied problem using GOAT.

Return:

1. Problem statement and desired outcome
2. Known evidence and evidence gaps
3. Impact, scope, timeline, and baseline
4. Architecture or request-path diagram
5. Ranked hypotheses with confidence
6. Safest next read-only test
7. Immediate mitigation candidate
8. Permanent fix candidate
9. Validation and rollback plan
10. Prevention controls and owners
11. Residual risk and unknowns
12. Closure readiness

Use `REAL`, `RECONSTRUCTED`, `SYNTHETIC`, `KNOWN_FACT`, or `UNVERIFIED` exactly when evidence provenance matters.

Do not claim collected evidence, root cause, restoration, or outcome unless it is present in the workspace or provided in the prompt.
