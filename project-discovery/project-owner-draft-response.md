# Project-Owner Draft | Discovery Questionnaire Responses

> **Status:** Draft for review
>
> **Perspective:** Project-owner intent, not an interviewed-user response
>
> **Research:** No participant responses have been collected

This companion draft helps the project owner prepare for the [discovery questionnaire](../templates/platform-discovery-questionnaire.md). It is based on the stated project direction and the answers accepted during the guided review. It does **not** establish that the intended audiences share these needs.

## Evidence Key

| Label | Meaning in this draft |
|---|---|
| `KNOWN_FACT` | A project goal, current capability, or gap documented in the project workspace |
| `UNVERIFIED` | A user need, behavior, frequency, preference, or impact that has not been validated with participants |
| `DRAFT` | Project-owner wording accepted for further review; not a research finding |

## Draft Answers

| Questionnaire area | Project-owner draft | Evidence status |
|---|---|---|
| **1. Most important outcome** | Help each audience find and apply trustworthy, role-appropriate engineering knowledge: fundamentals for newcomers, evidence-led troubleshooting for practitioners, and reliability, risk, and prevention insight for senior and leadership roles. | `DRAFT` — accepted as the project goal; audience validation remains `UNVERIFIED` |
| **2. Triggers and frequency** | Not established. No trigger or usage frequency has been confirmed for the intended audiences. | `UNVERIFIED` |
| **3. Current path** | The project workspace provides repository navigation and a local keyword-search MVP. That search is not publicly hosted. We do not have evidence showing how external users currently find guidance. | `KNOWN_FACT` for workspace capabilities; external behavior `UNVERIFIED` |
| **4. Friction** | Existing HTTP and issue content still needs migration and review, and a substantial reviewed corpus remains incomplete. This is a project gap, not proof of user-reported friction. | `KNOWN_FACT` for project status; user friction `UNVERIFIED` |
| **5. Missing or hard-to-trust information** | The project requires source provenance, relevant versions and environments, evidence, limitations, and review status. Which gaps matter most to users is not yet known. | `KNOWN_FACT` for project standards; user priorities `UNVERIFIED` |
| **6. Helpful outcome or format** | Candidate formats include learning guidance, explanations, diagnostic checklists, decision paths, runbooks, diagrams, and dashboards. The preferred format may differ by role and must be tested. | Candidate design; preferences `UNVERIFIED` |
| **7. Trust in guidance** | Guidance should link to sources, state applicable context, distinguish observations from hypotheses and findings, and disclose uncertainty and limitations. | `KNOWN_FACT` — project evidence principles |
| **8. Safety and recovery** | Keep diagnostics read-only by default. Consequential actions require explicit approval, scope controls, validation, rollback, and audit evidence. | `KNOWN_FACT` — project safety policy |
| **9. Measuring usefulness** | Evaluate whether people can find and correctly apply relevant, source-backed guidance. The project tracks verified engineering knowledge, but there is no user baseline or proven time-savings, adoption, or ROI result. | Candidate measure; user and business outcomes `UNVERIFIED` |
| **10. Reasons to distrust** | Stale or unsupported guidance, unproven root-cause claims, sensitive-data exposure, or unsafe automated actions would conflict with project trust and safety requirements. Whether these are users' top concerns is `UNVERIFIED`. | `KNOWN_FACT` for project guardrails; user priorities `UNVERIFIED` |

## Role-Track Hypotheses

These are prompts for discovery, not claims about what people need.

| Audience | Candidate support to validate |
|---|---|
| Fresher or new to a domain | Fundamentals, plain-language explanations, safe practice, and expected results |
| Experienced, advanced, or senior engineer | Cross-system context, evidence interpretation, failure patterns, and decision trade-offs |
| DevOps and delivery | Change, deployment, infrastructure, validation, and rollback context |
| DevSecOps and security | Finding provenance, affected scope, redaction, and approval boundaries |
| Platform engineering | Developer workflows, self-service paths, and guardrail friction |
| Software or ML engineering | Reproducibility across code, data, model, configuration, and serving |
| AI/LLM engineering | Grounded outputs, retrieval provenance, evaluation, uncertainty, and safe fallbacks |
| MLOps | Pipeline and model lineage across validation, registry, release, monitoring, and rollback |
| AIOps | Signal provenance, uncertainty, false positives, operator feedback, and human control |
| SRE and incident leadership | Impact, timeline, recovery evidence, handoffs, and prevention follow-up |
| Engineering leads, managers, and architects | Risk, ownership, reliability priorities, and governance evidence |

All role-specific needs above remain `UNVERIFIED` until validated with people in those roles.

## What This Draft Does Not Establish

- It is not a user interview, survey result, or representative sample.
- It does not confirm triggers, frequency, user pain, preferred formats, or adoption.
- It does not prove a root cause, operational outcome, time saving, or financial impact.
- The role-track hypotheses must not be reported as user findings.

## Next Validation

Use the [discovery questionnaire](../templates/platform-discovery-questionnaire.md) with participants from the intended experience levels and disciplines. Record the collection method, sample size, consent and redaction constraints, conflicting responses, and follow-up validation. Keep responses separate from this project-owner draft.
