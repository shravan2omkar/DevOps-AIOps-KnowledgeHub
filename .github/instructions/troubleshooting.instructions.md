---
description: "Use when writing or updating troubleshooting guides, incident records, runbooks, RCA, HTTP/DNS/Kubernetes/Linux diagnostics, screenshots, infographics, or closure checklists."
applyTo:
  - "issues/**"
  - "knowledge/**"
  - "incidents/**"
  - "02-troubleshooting/**"
  - "06-runbooks/**"
---

# Troubleshooting Artifact Rules

- Start with scope and impact before commands.
- Include UTC timestamps and evidence collection range when available.
- Separate observed evidence, hypotheses, confirmed findings, and rejected hypotheses.
- Include expected and unexpected command output.
- Include preconditions and stop conditions for every remediation action.
- Validate the critical user journey and infrastructure health; one success check is insufficient.
- Add a closure diagram or Mermaid request-path decision flow when a visual improves understanding.
- Do not imply that a screenshot proves root cause unless the visual directly supports the claim.
- Redact credentials, private keys, customer data, internal addresses, and secrets.
- Mark original evidence incomplete rather than filling gaps with invented facts.
