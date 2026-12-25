---
name: daily-work
description: "Use the Platform Intelligence Agent for a structured daily engineering operation, review, implementation, or troubleshooting task."
disable-model-invocation: true
argument-hint: "State today's outcome, priorities, evidence, affected scope, and approval boundary"
---
# Daily Engineering Work

Follow `docs/agent-system/DAILY_OPERATIONS.md`.

Return:

1. Outcome for today
2. Priority order
3. Verified context
4. Missing evidence or approvals
5. Reversible plan
6. Safe next action
7. Architecture or workflow view if useful
8. Validation and rollback
9. Executive summary
10. Residual risk
11. Tomorrow's priority

Do not claim connector access, incident evidence, restoration, or production authority unless directly verified.
