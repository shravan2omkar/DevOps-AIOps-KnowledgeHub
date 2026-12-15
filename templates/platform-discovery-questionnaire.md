# Engineering Intelligence Platform | Discovery Interview

> **Purpose:** Learn where engineers lose time or confidence finding knowledge, diagnosing problems, and deciding what to do next.
>
> **Format:** 20-minute interview | **Use:** Ask the core questions, then choose one relevant role track.

This is a research instrument, not a skills test or incident report. **No participant responses have been collected.** Do not treat answers or examples here as evidence of product demand, technical findings, or business impact.

## Interview Flow

| Time | Step | Outcome |
|---|---|---|
| 2 min | Set context | Role, experience lens, and work area |
| 8 min | Explore the workflow | A task, trigger, current path, and point of friction |
| 6 min | Select a role track | Evidence, decisions, and safeguards that matter |
| 4 min | Playback | Confirm the summary and identify a next validation step |

```mermaid
flowchart LR
    A[Role and task] --> B[Current workflow]
    B --> C[Evidence and uncertainty]
    C --> D[Safe, useful outcome]
```

## Before You Begin

- Explain the purpose and how notes will be used; participation is voluntary.
- Do not collect names, employer details, credentials, private URLs, customer data, or unapproved production evidence.
- Ask for a sanitized or hypothetical example if specifics could expose sensitive information.
- Label estimates and opinions. Separate what the participant observed from what they infer.
- Use `Unknown` or `Not applicable` instead of guessing.

## 1. Participant Snapshot

Answer only what helps tailor the conversation. A person may have different experience levels in different domains.

| Select or describe | Response |
|---|---|
| Experience lens: fresher / learning / experienced / advanced / senior or staff / lead or architect | |
| Role or discipline: DevOps / DevSecOps / platform / software / AI/LLM engineering / ML engineering / MLOps / AIOps / SRE / security / operations / leadership / other | |
| Work area: learn / build / deploy / secure / operate / respond to incidents / design / lead | |
| Technologies or environment (optional) | |

## 2. Core Questions

Ask these of everyone. Follow the respondent's experience rather than forcing every question.

### A. The work

1. What engineering task or decision would you most like to make easier?
2. What usually triggers it, and how often does it come up?
3. Walk me through how you handle it today. Where do you look, and who or what do you depend on?

**Notes:** _[Add a short, anonymized summary]_

### B. The friction

4. Which step is slowest, confusing, or least certain? What did you observe directly?
5. What information is missing, hard to trust, out of date, or difficult to access?

**Notes:** _[Add a short, anonymized summary]_

### C. The useful outcome

6. What would help most: an explanation, learning path, decision tree, diagnostic checklist, runbook, diagram, or another format?
7. What evidence should support guidance, and what should the tool do when evidence is incomplete or conflicting?
8. Which actions require human approval? What would convince you the task was completed safely?

**Notes:** _[Add a short, anonymized summary]_

### D. The proof

9. What observable signal would show that the tool helped? How could it be measured without assuming success in advance?
10. What would make you distrust or stop using it?

**Notes:** _[Add a short, anonymized summary]_

## 3. Choose a Role Track

Choose one or two tracks that fit the conversation; skip the rest.

| Track | Ask this |
|---|---|
| **Fresher or new to the domain** | Which concept or prerequisite is unclear? What safe practice would help you explain it back? |
| **Experienced, advanced, or senior engineer** | Which cross-system dependency or failure mode is hardest to reason about? What evidence changes your decision? |
| **DevOps and delivery** | Where do build, release, infrastructure, or configuration workflows become difficult to investigate? |
| **DevSecOps and security** | What context makes a security finding actionable, and what data must be redacted or excluded? |
| **Platform engineering** | Which developer or operator journey should be more consistent or self-service? Where does the current path break down? |
| **Software or ML engineering** | What code, data, model, or serving context is needed to reproduce and validate a problem? |
| **AI/LLM engineering** | How do you evaluate and ground AI-assisted outputs? What version, source, quality signal, fallback, or approval context is essential? |
| **MLOps** | Where is lifecycle visibility weakest: data, training, registry, release, serving, monitoring, or rollback? |
| **AIOps** | Which signals should be correlated? How should uncertainty, false positives, and human approval be shown? |
| **SRE or incident leadership** | What establishes impact and recovery? Where do handoffs, timelines, or prevention actions lose context? |
| **Engineering lead, manager, or architect** | Which risk or investment decision needs better evidence, ownership, or governance? |

## 4. Example Responses

All examples below are **`SYNTHETIC`**: illustrative only, not statements from real users or reports of real incidents.

| Perspective | `SYNTHETIC` example |
|---|---|
| Fresher | “I can follow the steps, but I don’t understand why a readiness check changes traffic. A safe lab with expected output would help me explain it.” |
| DevOps | “After a failed rollout, I need the deployed version, change history, and health signals together. A green pipeline alone doesn’t prove recovery.” |
| DevSecOps | “Show the scanner and rule version, affected component, and validation status; keep secrets and personal data out of shared notes.” |
| Platform engineer | “I want to know where the approved deployment path stops matching what teams need, and which guardrail or self-service step causes friction.” |
| ML engineer / MLOps | “To reproduce a serving issue, I need links between the code, data, model version, configuration, and deployment—not a guessed cause.” |
| AI/LLM engineer | “For an assistant answer, show the retrieved sources and evaluation context, and make uncertainty and fallback behavior visible.” |
| AIOps / SRE | “Correlate the alert with nearby events, but show source links and uncertainty. Recommendations must not silently trigger production changes.” |
| Senior / leadership | “Summarize service impact, evidence quality, decision owner, and remaining risk so I can decide what to fund or prevent next.” |

## 5. Close and Confirm

- “Have I summarized your workflow and the main gap accurately?”
- “What did I miss or misunderstand?”
- “Is there a safe, non-sensitive example or public source we should review next?”

## Facilitator Notes

Complete after the conversation. Keep the participant's words distinct from analysis.

| Field | Notes |
|---|---|
| Response ID (anonymous) and date | |
| Role and experience lens | |
| Task and trigger | |
| Observed friction (self-reported) | |
| Evidence or access gap | |
| Desired outcome and safety boundary | |
| Contradictions or unknowns | |
| Next validation step and owner | |

When summarizing multiple interviews, include the sample size, collection method, and limitations. A single response is a lead to investigate, not proof of broad demand, root cause, or product impact.

## Repository Guidance

- [Repository overview](../README.md)
- [Project-owner draft responses](../project-discovery/project-owner-draft-response.md) — provisional project intent, not user-research findings
