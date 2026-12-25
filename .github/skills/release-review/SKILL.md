---
name: release-review
description: "Perform repository release-readiness review using the Release Guardian."
disable-model-invocation: true
argument-hint: "Optional target branch, pull request, or release scope"
---
# Release Readiness Review

Review the repository or supplied scope for Release 1 readiness.

Required actions:

1. Run repository QA.
2. Check broken links and secret patterns.
3. Check scenario classifications.
4. Check overwrite safety.
5. Check project-state consistency.
6. Check evidence gaps and redaction risks.
7. Check navigation and coverage updates.

Return:

- PASS
- PASS WITH RISKS
- BLOCKED

Include validation command output, findings, residual risk, and exact remediation.
