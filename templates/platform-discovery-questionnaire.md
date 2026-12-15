# Engineering Intelligence Platform Discovery Questionnaire

## Purpose and Status

Use this questionnaire to learn how people in different engineering roles find knowledge, troubleshoot problems, and decide what support an Engineering Intelligence Platform should provide.

- Status: Ready for review
- Intended audience: Freshers through senior and leadership roles across engineering disciplines
- Research status: No responses collected; this document is a research instrument, not evidence of user needs or outcomes
- Example status: All example responses are `SYNTHETIC`

This is a discovery aid, not a skills test, performance assessment, incident report, or request for confidential operational evidence. Ask the shared questions first, then select only the relevant role tracks and experience lens. A 20-30 minute conversation can use a subset; a written survey can skip open-ended questions.

## Safe and Useful Responses

- Answer from your own experience where possible. Label estimates, opinions, and hypothetical situations clearly.
- Use `Unknown` or `Not applicable` rather than guessing.
- Do not include passwords, tokens, private URLs, customer or employee data, unapproved incident details, or other sensitive information.
- If an operational example helps, use a sanitized or hypothetical description. Do not present synthetic material as a real incident.
- Separate what you observed from what you think caused it. This questionnaire does not confirm root causes.
- Participation and demographic details should be optional and handled under the organization's applicable privacy and research practices.

## Part 1 - Participant Context

Share only what is useful for understanding the response. A name, employer, team, location, and years of experience are not required.

| Prompt | Response |
|---|---|
| Current role or roles | |
| Experience lens: learning / practitioner / advanced / senior or staff / leadership | |
| Relevant disciplines: DevOps, DevSecOps, platform engineering, software, ML engineering, MLOps, AIOps, SRE, security, architecture, operations, other | |
| Main systems or technologies (optional; versions only when relevant) | |
| Work context: learning, build, deploy, operate, secure, incident response, architecture, leadership, other | |

Use the experience lens that best matches the topic. A person may be a fresher in one domain and an advanced practitioner in another.

## Part 2 - Shared Discovery Questions

### A. Goals and Work

1. What engineering task or decision would you most like to make easier?
   - Response:
   - Example (`SYNTHETIC`): “I want to understand which checks to run when a service becomes unhealthy after a deployment.”
2. How often does this task come up, and what usually triggers it?
   - Response:
   - Example (`SYNTHETIC`): “It comes up during practice labs and occasionally during a release; the trigger is a failed health check.”
3. What would a useful outcome look like for you?
   - Response:
4. Which part is hardest, slowest, or most uncertain? Please distinguish your observation from your interpretation.
   - Response:

### B. Finding and Trusting Knowledge

5. Where do you look first today (documentation, runbooks, dashboards, source code, colleagues, tickets, search, or elsewhere)?
   - Response:
6. What makes guidance hard to find, understand, or apply?
   - Response:
7. What would help you judge whether guidance is trustworthy and relevant to your environment?
   - Consider source links, owner, review date, product version, environment, evidence, limitations, or confidence.
   - Response:
8. What output would help most: a short explanation, learning path, decision tree, diagnostic checklist, runbook, diagram, dashboard, or another format?
   - Response:

### C. Troubleshooting and Evidence

9. For a typical problem, what is the first signal you notice, and what evidence can you safely access?
   - Consider logs, metrics, traces, events, deployment/change history, configuration, and dependency health.
   - Response:
10. How do you currently separate a symptom, a possible cause, and a confirmed finding?
    - Response:
11. What evidence would you need before deciding that a service or workflow has recovered?
    - Response:
12. What actions require approval, and what checks or rollback would make a suggested action safer?
    - Response:
13. What evidence is unavailable, difficult to interpret, or too sensitive to share? Do not paste the evidence itself.
    - Response:

### D. Learning, Prevention, and Product Fit

14. What concept, workflow, or failure mode would you like to learn or practice next?
    - Response:
15. What should happen after a problem is resolved so that the same issue is less likely to recur?
    - Response:
16. What should an assistant or knowledge tool do when evidence is incomplete or contradictory?
    - Response:
17. What would make you stop trusting or using such a tool?
    - Response:
18. How could you tell whether the tool was useful? Name an observable signal, and explain how you would measure it without assuming a benefit in advance.
    - Response:

## Part 3 - Choose Relevant Experience Lenses

Use the lens that fits the respondent's experience with the subject, not a fixed job title.

### Fresher or New to the Domain

- Which terms, prerequisites, or system relationships are unclear?
- What safe lab or example would help you learn without touching production?
- How would you know that you understand the concept well enough to use it?

### Experienced Practitioner

- Which recurring task or handoff consumes effort or creates uncertainty?
- What do you already check, and what evidence changes your next decision?
- Which existing guide or tool helps, and where does it fall short?

### Advanced, Senior, Staff, or Principal Engineer

- Which cross-system dependencies, failure modes, or trade-offs are difficult to reason about?
- What evidence threshold do you expect before calling a cause confirmed or recommending action?
- Which local fix could become a reusable pattern, standard, or prevention control?

### Engineering Lead, Manager, or Architect

- Which reliability, security, delivery, or knowledge risks need better visibility?
- What decisions require an executive view, and what evidence would make that view actionable?
- What governance, ownership, approval, or audit constraints should the platform respect?

## Part 4 - Role-Specific Tracks

Select one or more tracks. Skip tracks that do not apply.

### DevOps and Delivery Engineering

- Where do build, release, infrastructure, or configuration workflows most often need investigation?
- Which deployment signals and change records should be connected to troubleshooting guidance?
- Which checks should be automated, and which actions must remain human-approved?

### DevSecOps and Security Engineering

- At which points in development or operations do security findings need better context or prioritization?
- What provenance and evidence are needed to distinguish a verified exposure from a possible finding?
- What data must be redacted, access-controlled, or excluded from collection?

### Platform Engineering

- Which developer or operator journeys should a platform make more consistent or self-service?
- Where do golden paths, templates, APIs, or platform guardrails fail to meet real needs?
- Which platform health, adoption, or reliability signals would be useful, and what are their limitations?

### Software or ML Engineering

- Which development, data, model, or serving workflow is hardest to debug?
- What lineage or context (code, data, configuration, model, experiment, dependency) is needed to reproduce an issue?
- How do you validate that a code, data, or model change behaves as intended?

### MLOps

- Where are model lifecycle workflows most difficult: data validation, training, registry, release, serving, monitoring, or rollback?
- Which metadata and lineage are needed to compare a deployed model with its approved version?
- How do you detect and investigate model quality changes, drift, or pipeline failures?

### AIOps

- Which signals or events should be correlated, and what context is needed to avoid misleading relationships?
- How should uncertainty, conflicting signals, false positives, and operator feedback be represented?
- Which recommendations may be read-only, and what must never execute without explicit human approval?

### SRE, Operations, or Incident Leadership

- Which signals establish impact, scope, timeline, and service health during an incident?
- Where do escalation, handoffs, or stakeholder updates lose important context?
- What independent checks, observation period, and prevention follow-up are needed for closure?

## Part 5 - Optional Example Responses

These are illustrative only. They are `SYNTHETIC`, do not describe a real person, company, system, or incident, and should not be used as evidence that users have these needs.

### `SYNTHETIC` - Fresher learning need

> “I can follow a Kubernetes tutorial, but I do not yet understand how a readiness probe differs from a process being alive. A small diagram and a safe lab with expected outputs would help. I would verify my understanding by explaining which signal removes a pod from service traffic.”

### `SYNTHETIC` - Senior DevOps workflow

> “When a release fails its health check, I need the deployed version, rollout events, application health signals, and recent configuration changes in one investigation path. A green pipeline alone is not proof of recovery. Any rollback should remain an approved operator action.”

### `SYNTHETIC` - DevSecOps evidence and privacy

> “A finding is more useful when it links to the affected component, scanner and rule version, timestamp, and validation status. The tool should mask credentials and avoid copying request payloads or personal data into shared knowledge.”

### `SYNTHETIC` - MLOps or AIOps uncertainty

> “If a model-quality alert coincides with a data-pipeline change, show both as possible leads with timestamps and source links. Do not claim the change caused the alert until a test or stronger evidence supports that conclusion.”

## Part 6 - Research Notes (Facilitator)

Use this section only to summarize responses after collection. Do not convert an individual opinion into a population-level finding.

| Field | Notes |
|---|---|
| Collection date range and method | |
| Participant count and role/experience coverage | |
| Consent/privacy constraints and redactions applied | |
| Recurring need or workflow (with response references) | |
| Conflicting responses or unanswered questions | |
| Evidence quality and limits | |
| Follow-up validation needed | |
| Decision made, owner, and review date | |

Report the sample size, collection method, and limitations alongside any summary. Treat responses as self-reported research input, not verified incident evidence, technical validation, or proof of product impact. Record themes and decisions separately from source responses, preserve privacy, and do not claim saturation or broad demand without a suitable research basis.

## Related Guidance

- [Repository overview](../README.md)
