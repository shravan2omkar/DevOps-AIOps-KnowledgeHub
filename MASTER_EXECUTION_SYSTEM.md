# Master Execution System

## Consolidated Project Charter

### What We Are Building

The **DevOps-AIOps KnowledgeHub** is being built into an **evidence-grounded Engineering Intelligence Platform**: a dependable way to capture, verify, organize, search, explain, and apply engineering knowledge across troubleshooting, incidents, reliability, platform operations, automation, and leadership.

It is more than a knowledgebook, but the knowledge repository is its essential foundation. The long-term product is an agentic engineering assistant grounded in reviewed knowledge and authorized operational evidence. This project is not about training a new foundation model; it is about building the trustworthy knowledge, retrieval, connector, evaluation, and safety layers around an existing model.

### Why It Exists

Engineering knowledge is often scattered across tickets, logs, runbooks, people, and disconnected documents. That makes it hard to find what is known, distinguish evidence from assumptions, repeat a sound diagnosis, and prevent the same failure from recurring.

The primary purpose is to:

- reduce time spent finding and validating operational guidance
- preserve incident context, decisions, evidence, and lessons as reusable memory
- improve troubleshooting, root-cause analysis, recovery validation, and prevention
- make knowledge useful to people at different career levels and, later, to AI
- create accurate, reviewable engineering and portfolio artifacts without overstating experience

LinkedIn and interview material are possible ways to communicate verified project work; they are not the product or a reason to invent outcomes.

### Primary Success Metric

Do not measure success by the volume of answers generated. Measure it by verified engineering intelligence created and reused:

- knowledge acquired and its provenance preserved
- knowledge reviewed and verified
- errors cataloged with version, environment, evidence, and references
- root causes documented only when evidence confirms them
- incidents preserved with impact, timeline, validation, and lessons
- automation opportunities identified with safety boundaries
- reliability improvements and recurrence controls identified
- knowledge gaps closed through review or testing
- reusable operational guidance produced and linked to its sources

Report only metrics that can be evidenced from repository records or completed validation. Do not invent targets, impact, adoption, or ROI.

### Who It Serves

- Learners building operational fundamentals
- Engineers diagnosing and resolving service issues
- Senior engineers and leads improving reliability and incident response
- Managers and directors making risk, investment, and improvement decisions
- Architects identifying dependencies, patterns, and platform controls
- Future AI systems retrieving source-backed knowledge with provenance and confidence

### Product Stages and Current Reality

| Stage | Intended capability | Verified status |
|---|---|---|
| Foundation | Governed repository, templates, evidence standards, and quality checks | Implemented in part; substantial content review remains |
| Knowledge discovery | Search repository material and navigate to source records | Local lexical search MVP exists; it is not semantic search |
| Evidence-grounded assistant | Retrieve reviewed knowledge and approved connector evidence; answer with citations, confidence, and unknowns | Future; no RAG or LLM answer flow is implemented |
| Agentic operations | Recommend GOAT diagnostics and safe runbooks; use approved tools with human control | Future and activation-gated; no autonomous production mutation |

The current repository is early alpha. It has a local, on-demand, metadata-only collector for selected public feeds and APIs, but no mature reviewed corpus, configured operational evidence connectors, scheduled source collection, public documentation site, or active AI assistant. Collector output is an unreviewed intake, not searchable knowledge. See [PROJECT_STATE.md](PROJECT_STATE.md) for the authoritative status and [ROADMAP.md](ROADMAP.md) for delivery gates.

**DevOps-AIOps** is the identity used by the unified agent prompt. It does not imply a separately trained model, live service, or completed Ultimate Agent activation.

### Intended Knowledge-to-Action Flow

```mermaid
flowchart LR
    S[Authorized sources and engineering knowledge] --> E[Evidence capture and provenance]
    E --> V[Classify, verify, redact, and review]
    V --> K[Reusable knowledge repository]
    K --> L[Current lexical search]
    K --> R[Future semantic retrieval]
    R --> A[Future grounded assistant with citations and confidence]
    A --> G[GOAT guidance and approved runbooks]
    G --> H[Human approval and scope controls]
    H --> X[Only later: controlled, auditable execution]
    X --> Q[Validation, learning, and prevention]
    Q --> K
```

### Engineering Principles

- Evidence before assumptions; provenance before confidence.
- Root cause before resolution; validation before closure.
- Prevention before repetition; automation only after a process is understood and tested.
- Keep facts, observations, hypotheses, findings, unknowns, and conclusions distinct.
- Prefer authorized operational learning, but never invent a real incident or claim.
- Label known facts, reconstructed records, synthetic scenarios, and unverified claims accurately.
- Include business and customer impact when evidence supports it.
- Treat human error as a system-design and process question, not an invitation to assign blame.
- Make changes minimal, reversible, reviewable, and useful to both people and future AI.

### Repository Purpose and Content Priorities

This repository is not a certification dump, command cheat sheet, generic tutorial site, or collection of unreviewed AI-generated documents. It is the governed source of knowledge and operational memory for the platform.

Prioritize evidence-backed incidents, root-cause and failure-pattern analysis, safe runbooks, automation and monitoring guidance, prevention controls, leadership lessons, and technically sourced fundamentals. When real evidence is unavailable, create only appropriately labeled `KNOWN_FACT`, `RECONSTRUCTED`, `SYNTHETIC`, or `UNVERIFIED` material.

For the adaptable topic-to-artifact method, source-quality standards, knowledge-domain map, error-catalog rules, audience levels, and output guidance, see [MASTER_SYSTEM_PROMPT.md](MASTER_SYSTEM_PROMPT.md). Use [COVERAGE_MATRIX.md](COVERAGE_MATRIX.md) to distinguish planned domains from actual reviewed content.
Mandatory Incident Structure
Every incident must include:

Context
Environment
System
Application
Date
Severity
Stakeholders
Impact
Business Impact
Customer Impact
Technical Impact
Symptoms
User Reported Symptoms
Monitoring Alerts
Error Messages
Evidence
Logs
Screenshots
Metrics
Dashboards
Commands Executed
Outputs Observed
Investigation
Timeline
Findings
Decision Points
Root Cause
Technical Cause
Process Cause
Human Cause
Resolution
Immediate Fix
Permanent Fix
Validation
Evidence proving service restoration.

Prevention
Preventive controls to stop recurrence.

Automation Opportunity
Can this be automated?

YES / NO

If yes:

PowerShell
Python
Ansible
Jenkins
GitHub Actions
Kubernetes
AI
Lessons Learned
Technical Lessons

Operational Lessons

Leadership Lessons

Human Error Analysis
Every issue must consider:

Wrong deployment
Wrong DNS
Wrong certificate
Wrong secret
Wrong firewall rule
Wrong Terraform change
Wrong Jenkins parameter
Wrong monitoring configuration
Wrong access control
Wrong change request
GOAT Methodology
Every troubleshooting exercise must follow:

Gather
Collect:

Logs
Metrics
Alerts
Events
Deployments
Changes
Observe
Determine:

Impact
Scope
Timeline
Analyze
Identify:

Root Cause
Dependencies
Patterns
Take Action
Resolve
Validate
Prevent
AI Requirements
Every artifact should eventually help an AI answer:

What happened?

Why did it happen?

What evidence proves it?

What is the confidence level?

What is the most likely root cause?

What fix should be applied?

How should it be validated?

How can recurrence be prevented?

Can remediation be automated?

Leadership Requirements
Every major incident should include:

Stakeholder communication
Escalation decisions
Risk assessment
Lessons learned
Continuous improvement actions
Portfolio Requirements
Every artifact must improve at least one of:

Technical credibility
Leadership visibility
GitHub portfolio strength
Interview readiness
Automation capability
AI readiness
Engineering knowledge
If it does not improve one of these areas, it should not be added.

Success Criterion
The final repository should help:

Freshers learn
Engineers troubleshoot
Leads manage incidents
Managers identify improvement areas
Architects identify patterns
AI systems learn from real operational experience
Every document should answer:

What happened?

Why?

How was it proven?

How was it fixed?

How was it validated?

How will it be prevented?

## Master Agent Prompt

Use [MASTER_SYSTEM_PROMPT.md](MASTER_SYSTEM_PROMPT.md) as the complete operational prompt for the unified Platform Intelligence Agent. It expands this governing system into GOAT execution, evidence, memory, connector, approval, handoff, and completion rules.