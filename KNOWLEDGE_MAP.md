# Engineering Intelligence Platform Knowledge Map

## Repository Entry Point

This document is the navigation and learning entry point for the repository. It explains how the repository is organized and how each layer supports the Engineering Intelligence Platform described in [MASTER_EXECUTION_SYSTEM.md](MASTER_EXECUTION_SYSTEM.md).

- [Search and Guided Troubleshooting](search/index.html) for the unified 7-view HTML Engineering Intelligence Platform (`HOME`, `LEARN`, `TROUBLESHOOT`, `VISUAL LABS`, `KNOWLEDGE EXPLORER`, `ARCHITECTURE`, `PREVENTION`) featuring Beginner/Engineer/Advanced depth, controllable SVG animations, simulated failure labs, clickable system architecture, and sanitized HTML topic rendering.
- [Portfolio Showcase Plan](presentations/portfolio-showcase-plan.md) for the privacy-safe local demonstration and architecture walkthrough.
- [Project Progress Snapshot](artifacts/platform-progress-snapshot.svg) for a dated view of local capabilities, release gaps, and next steps.
- [Consolidated Project Charter](MASTER_EXECUTION_SYSTEM.md#consolidated-project-charter) for the product purpose, current stage, and long-term goal.
- [Platform Discovery Questionnaire](templates/platform-discovery-questionnaire.md) for role-aware discovery across engineering experience levels; it is a research instrument, not evidence of collected user needs.
- [Project-Owner Draft Responses](project-discovery/project-owner-draft-response.md) for provisional project intent and clearly marked audience unknowns.

The repository is designed to serve:

- Freshers learning operational fundamentals
- Engineers troubleshooting production issues
- Teams retaining real operational experience
- Leaders identifying risk and improvement opportunities
- Architects identifying reusable patterns
- Future AI systems answering operational questions with evidence and confidence

## Governing Purpose

The repository is not a certification collection, command cheat sheet, tutorial website, or collection of generated documents.

It exists to make verified engineering knowledge easier to find and apply, preserve operational learning, and prevent recurrence. Today it is a governed repository with local lexical search; evidence-grounded RAG and agentic workflows remain future stages gated on reviewed content and approved evidence sources.

It is intended to become:

- An Engineering Intelligence Platform
- A Production Operations Memory System
- An Incident Intelligence Repository
- A Troubleshooting Knowledge Engine
- A Future AI Knowledge Base

All knowledge should pass the following chain:

```mermaid
flowchart LR
    A[Fundamentals] --> B[Troubleshooting]
    B --> C[Incidents]
    C --> D[Patterns]
    D --> E[Runbooks]
    E --> F[Automation]
    F --> G[Prevention]
    G --> H[Leadership]
    H --> I[AI Knowledge]
    I --> B
```

The governing principles are:

1. Evidence before assumptions
2. Root cause before resolution
3. Validation before closure
4. Prevention before repetition
5. Automation before manual effort
6. Real incidents before theoretical documentation
7. Business impact with technical impact
8. Human errors captured and prevented
9. Every problem leaves the system better than before
10. Knowledge reusable by humans and AI

## Learning Journey: Fresher to Architect

```mermaid
flowchart TD
    F[Fresher] --> O[Operating Fundamentals]
    O --> E[Engineer]
    E --> D[Diagnose with GOAT]
    D --> I[Incident Participant]
    I --> L[Incident Lead]
    L --> P[Pattern and Root-Cause Analyst]
    P --> R[Runbook and Automation Owner]
    R --> A[Platform Architect]

    O --> F1[Linux, networking, JDK, Kubernetes, HTTP]
    D --> F2[Evidence, commands, interpretation]
    I --> F3[Impact, timeline, decision points]
    L --> F4[Leadership, communication, risk]
    P --> F5[Recurring causes and controls]
    R --> F6[Safe remediation and audit]
    A --> F7[Prevention, governance, AI readiness]
```

### Fresher Stage

A fresher should begin with fundamentals:

- What normal operation looks like
- How components communicate
- What JDK, HTTP, DNS, Kubernetes, Linux, and applications mean
- Which evidence sources exist
- How to distinguish symptom, hypothesis, and confirmed finding

Start with:

- [JDK Lifecycle Management Fundamentals](01-fundamentals/linux/jdk-lifecycle-management.md)
- [HTTP Error Knowledge](knowledge/http-errors/)
- [Repository README](README.md)

### Engineer Stage

An engineer should apply fundamentals through structured troubleshooting:

- Gather evidence
- Observe impact and scope
- Analyze dependencies and patterns
- Take action safely
- Validate the result
- Prevent recurrence

Start with:

- [JDK Version Drift Troubleshooting](02-troubleshooting/linux/jdk-version-drift.md)
- [Interactive local troubleshooting workflow](search/index.html) — select Java/Linux or HTTP and follow evidence, hypotheses, validation, and prevention at the desired depth
- [Visual learning journeys](search/index.html) — expand source-linked JDK execution/runtime and HTTP request-path models; source links open the authoritative Markdown records
- [CrashLoopBackOff](issues/CrashLoopBackOff.md)
- [DNS Failure](issues/DNS-Failure.md)
- [HTTP 500](issues/HTTP-500.md)
- [HTTP 502](issues/HTTP-502-Bad-Gateway.md)
- [HTTP 503](issues/HTTP-503.md)
- [OOMKilled](issues/OOMKilled.md)

### Senior Engineer Stage

A senior engineer should move beyond individual commands to:

- Evidence interpretation
- Blast-radius analysis
- Decision quality
- Root-cause analysis
- Immediate and permanent fixes
- Runbook safety
- Automation eligibility
- Risk-based escalation

Relevant starting points:

- [JDK Standardization Runbook](06-runbooks/jdk-standardization-runbook.md)
- [JDK Version Drift Pattern](05-patterns/configuration/jdk-version-drift.md)
- [Incident Intelligence Records](incidents/)
- [Issue Templates](templates/issue-template.md)

### Incident Lead or SRE Lead Stage

An incident lead should understand:

- Timeline and impact
- Stakeholder communication
- Detection quality
- Decision points
- Evidence provenance
- Technical, process, and human causes
- Immediate and permanent fixes
- Validation and prevention
- Escalation and risk

Relevant starting points:

- [Enterprise JDK Transformation](incidents/INC-2026-001-Enterprise-JDK-Lifecycle-Transformation.md)
- [HTTP 502 Production Outage](incidents/Incident-002-HTTP-502-Outage.md)
- [JDK Automation Portfolio Story](incidents/Incident-001-JDK-Automation.md)
- [Incident Template](templates/incident-template.md)

### Engineering Manager Stage

An engineering manager should translate incidents into organizational learning:

- Business and customer impact
- Reliability investment
- Ownership
- Risk acceptance
- Process improvement
- Continuous improvement
- Engineering efficiency
- Governance

Relevant starting point:

- [JDK Standardization Leadership Lessons](09-leadership/jdk-standardization-lessons.md)

### Principal Engineer or Architect Stage

An architect should evaluate the full operating system:

- End-to-end architecture
- Failure domains
- Preventive controls
- Automation maturity
- Human-error controls
- Portfolio priorities
- Evidence quality
- AI trust boundaries

Relevant starting points:

- [JDK Compliance Control](08-prevention/jdk-compliance-control.md)
- [Ansible JDK Lifecycle Automation](07-automation/ansible-jdk-lifecycle-management.md)
- [JDK AI Knowledge Record](10-ai/jdk-lifecycle-knowledge-record.md)
- [Master Execution System](MASTER_EXECUTION_SYSTEM.md)
- [Ultimate Agent Operating Procedure](docs/agent-system/OPERATING_PROCEDURE.md)
- [Principal Engineer Agent](.github/agents/principal-engineer.agent.md)
- [Evidence Record Schema](schemas/evidence-record-schema.yaml)
- [Memory Record Schema](schemas/memory-record-schema.yaml)
- [Unified Platform Intelligence Agent](.github/agents/platform-intelligence.agent.md)
- [Platform Operation Skill](.github/skills/platform-operate/SKILL.md)
- [Universal Connector Policy](docs/agent-system/UNIVERSAL_CONNECTOR_POLICY.md)
- [Connector Readiness Checklist](docs/agent-system/CONNECTOR_READINESS_CHECKLIST.md)
- [Ultimate Agent Architecture](docs/agent-system/ULTIMATE_AGENT_ARCHITECTURE.md)
- [Knowledge Activation Matrix](docs/agent-system/KNOWLEDGE_ACTIVATION_MATRIX.md)
- [Activate Ultimate Skill](.github/skills/activate-ultimate/SKILL.md)
- [Knowledge Record Schema](schemas/knowledge-record-schema.yaml)
- [Connector Capability Schema](schemas/connector-capability-schema.yaml)

## Repository Section Map

```mermaid
flowchart TD
    GOV[Governance and Entry] --> FUN[01 Fundamentals]
    FUN --> TRO[02 Troubleshooting]
    TRO --> INC[04 Incidents]
    INC --> PAT[05 Patterns]
    PAT --> RUN[06 Runbooks]
    RUN --> AUT[07 Automation]
    AUT --> PRE[08 Prevention]
    PRE --> LEAD[09 Leadership]
    LEAD --> AI[10 AI]

    LEG[Legacy Knowledge Areas] --> TRO
    LEG2[Templates and Schemas] --> GOV
```

## Search Portal

Use the [Knowledge Search Portal](search/index.html) to find articles by symptom, error code, technology, or concept. Results can be filtered by knowledge area and scenario classification and link back to source Markdown.

The current portal uses a generated lexical index; it does not provide semantic RAG or AI-generated answers. See [MVP Roadmap](docs/agent-system/MVP_ROADMAP.md) for the architecture and activation gates.

## Public Knowledge-Source Intake

The local [knowledge-source collector](scripts/collect_knowledge_sources.py) retrieves metadata from selected public RSS/API endpoints. It is operator-initiated, rate-limited, and does not store article, question, answer, issue, or incident bodies. Results are unreviewed intake; human review and a source-linked Markdown record are required before indexing. See the [source registry](connectors/knowledge-sources.json) for enabled and manual-only candidates and the [connector guide](connectors/README.md) for usage and boundaries.

For interactive Q&A inside the portal ([scripts/portal_server.py](scripts/portal_server.py)), [scripts/qa_engine.py](scripts/qa_engine.py) queries internal KnowledgeHub records first and falls back to allowlisted free external sources in [connectors/external-qa-sources.json](connectors/external-qa-sources.json) via [scripts/external_discovery.py](scripts/external_discovery.py), persisting knowledge gaps, candidate entries, and scrubbed anonymous analytics in SQLite ([scripts/knowledge_store.py](scripts/knowledge_store.py)) outside the web root.

## Governance and Entry Documents

| Artifact | Purpose | Navigation |
|---|---|---|
| [MASTER_EXECUTION_SYSTEM.md](MASTER_EXECUTION_SYSTEM.md) | Governing mission, principles, required incident structure, GOAT, and AI rules | Start here for repository governance |
| [KNOWLEDGE_MAP.md](KNOWLEDGE_MAP.md) | Entry point, maturity journey, navigation, and artifact relationships | Use as the repository index |
| [README.md](README.md) | Repository vision and broad technical domains | Project overview |
| [PROJECT_STATE.md](PROJECT_STATE.md) | Current foundation state, progress, and next milestone | Understand repository maturity |
| [ROADMAP.md](ROADMAP.md) | Long-term phase sequence | Understand intended direction |
| [MASTER_SYSTEM_PROMPT.md](MASTER_SYSTEM_PROMPT.md) | Operating prompt for role and artifact expectations | Supporting governance prompt |

## Section 01: Fundamentals

**Purpose:** Teach normal operation and the concepts required before troubleshooting.

```text
01-fundamentals/
└── linux/
    └── jdk-lifecycle-management.md
```

Navigation:

- [JDK Lifecycle Management](01-fundamentals/linux/jdk-lifecycle-management.md)

Fundamentals explain:

- What Java and JDK mean
- Why JDK lifecycle management is required
- Runtime, symlink, and compliance risks
- Beginner, intermediate, and advanced concepts
- Enterprise architecture
- Misconceptions
- Starter troubleshooting
- Interview preparation

Fundamentals do not provide enough evidence to conclude an incident's root cause.

## Section 02: Troubleshooting

**Purpose:** Guide evidence-based diagnosis using GOAT.

```text
02-troubleshooting/
└── linux/
    └── jdk-version-drift.md
```

Navigation:

- [JDK Version Drift](02-troubleshooting/linux/jdk-version-drift.md)

Troubleshooting content includes:

- Symptoms
- Common failure categories
- Evidence requirements
- Commands and expected output principles
- Interpretation rules
- GOAT execution
- Validation
- Prevention
- Escalation

Troubleshooting findings must remain hypotheses unless evidence proves a conclusion.

## Legacy Issues Library

**Purpose:** Shorter issue references for current operational topics.

```text
issues/
├── CrashLoopBackOff.md
├── DNS-Failure.md
├── HTTP-500.md
├── HTTP-502-Bad-Gateway.md
├── HTTP-503.md
└── OOMKilled.md
```

Navigation:

- [CrashLoopBackOff](issues/CrashLoopBackOff.md)
- [DNS Failure](issues/DNS-Failure.md)
- [HTTP 500](issues/HTTP-500.md)
- [HTTP 502 Bad Gateway](issues/HTTP-502-Bad-Gateway.md)
- [HTTP 503](issues/HTTP-503.md)
- [OOMKilled](issues/OOMKilled.md)

These are legacy issue artifacts. They are useful initial references but should not be treated as complete governed incident records until they meet the repository evidence standard.

## Legacy HTTP Knowledge Library

**Purpose:** HTTP status reference material.

```text
knowledge/http-errors/
├── 400-Bad-Request.md
├── 401-Unauthorized.md
├── 403-Forbidden.md
├── 404-Not-Found.md
├── 405-Method-Not-Allowed.md
├── 408-Request-Timeout.md
├── 429-Too-Many-Requests.md
├── 500-Internal-Server-Error.md
├── 501-Not-Implemented.md
├── 502-Bad-Gateway.md
├── 503-Service-Unavailable.md
└── 504-Gateway-Timeout.md
```

Navigation:

- [HTTP Error Knowledge Library](knowledge/http-errors/)
- [400 Bad Request](knowledge/http-errors/400-Bad-Request.md)
- [401 Unauthorized](knowledge/http-errors/401-Unauthorized.md)
- [403 Forbidden](knowledge/http-errors/403-Forbidden.md)
- [404 Not Found](knowledge/http-errors/404-Not-Found.md)
- [405 Method Not Allowed](knowledge/http-errors/405-Method-Not-Allowed.md)
- [408 Request Timeout](knowledge/http-errors/408-Request-Timeout.md)
- [429 Too Many Requests](knowledge/http-errors/429-Too-Many-Requests.md)
- [500 Internal Server Error](knowledge/http-errors/500-Internal-Server-Error.md)
- [501 Not Implemented](knowledge/http-errors/501-Not-Implemented.md)
- [502 Bad Gateway](knowledge/http-errors/502-Bad-Gateway.md)
- [503 Service Unavailable](knowledge/http-errors/503-Service-Unavailable.md)
- [504 Gateway Timeout](knowledge/http-errors/504-Gateway-Timeout.md)

These documents are learning and reference assets. Status-specific pages should be further differentiated through evidence, decision branches, incidents, and prevention controls.

## Section 04: Incidents

**Purpose:** Retain real or sanctioned operational experience with evidence, timeline, impact, root cause, validation, and prevention.

```text
incidents/
├── Incident-001-JDK-Automation.md
├── Incident-002-HTTP-502-Outage.md
└── INC-2026-001-Enterprise-JDK-Lifecycle-Transformation.md
```

Navigation:

- [Enterprise JDK Lifecycle Transformation](incidents/INC-2026-001-Enterprise-JDK-Lifecycle-Transformation.md)
- [JDK Automation](incidents/Incident-001-JDK-Automation.md)
- [HTTP 502 Production Outage](incidents/Incident-002-HTTP-502-Outage.md)
- [Incident Template](templates/incident-template.md)

The incidents directory is the highest-priority operational memory layer.

A complete incident should answer:

- What happened?
- Why did it happen?
- How was the conclusion proven?
- What was the immediate fix?
- What was the permanent fix?
- How was restoration validated?
- How will recurrence be prevented?
- What leadership decisions were made?
- What evidence is missing?
- What confidence exists in each conclusion?

## Section 05: Patterns

**Purpose:** Convert repeated incident and troubleshooting experience into reusable failure models.

```text
patterns/
└── Wrong-DNS-Record.md

05-patterns/
└── configuration/
    └── jdk-version-drift.md
```

Navigation:

- [JDK Version Drift Pattern](05-patterns/configuration/jdk-version-drift.md)
- [Wrong DNS Record Pattern](patterns/Wrong-DNS-Record.md)

Patterns describe:

- Failure mechanism
- Early warning signs
- Detection methods
- Operational impact
- Human errors
- Prevention controls
- Links to incidents and runbooks

A pattern is not a confirmed incident. It becomes more valuable when linked to verified incidents and controls.

## Section 06: Runbooks

**Purpose:** Provide safe, controlled operational procedures.

```text
06-runbooks/
└── jdk-standardization-runbook.md
```

Navigation:

- [JDK Standardization Runbook](06-runbooks/jdk-standardization-runbook.md)

The runbook contains:

- Preconditions
- Evidence collection
- GOAT investigation flow
- Validation
- Rollback
- Approval
- Escalation
- Closure criteria

Runbooks must not prescribe production action when the evidence, authorization, rollback, or validation is unknown.

## Section 07: Automation

**Purpose:** Remove repeatable manual operations and increase safe execution consistency.

```text
07-automation/
└── ansible-jdk-lifecycle-management.md
```

Navigation:

- [Ansible JDK Lifecycle Management](07-automation/ansible-jdk-lifecycle-management.md)

Automation is developed from:

- Confirmed failure or toil
- A safe runbook
- A repeatable target state
- Risk analysis
- Validation
- Rollback
- Audit evidence
- Human approval when required

Automation should progress from collection and diagnosis to controlled remediation, not jump directly to autonomous production mutation.

## Section 08: Prevention

**Purpose:** Stop recurrence and continuously verify control effectiveness.

```text
08-prevention/
└── jdk-compliance-control.md
```

Navigation:

- [JDK Compliance Control](08-prevention/jdk-compliance-control.md)

Prevention covers:

- Failure modes prevented
- Monitoring
- Alerting
- Reporting
- Compliance validation
- Exception ownership
- Control metrics
- Evidence completeness

Prevention closes the loop only when it can be proven to detect or prevent the original failure mode.

## Section 09: Leadership

**Purpose:** Convert operational experience into organizational and engineering-management learning.

```text
09-leadership/
└── jdk-standardization-lessons.md
```

Navigation:

- [JDK Standardization Lessons](09-leadership/jdk-standardization-lessons.md)

Leadership content addresses:

- Business lessons
- Technical lessons
- Risk management
- Stakeholder decisions
- Governance
- Continuous improvement
- Portfolio prioritization
- Outcome-confidence requirements

## Section 10: AI

**Purpose:** Make repository knowledge retrievable, explainable, and safe for future AI-assisted operations.

```text
10-ai/
└── jdk-lifecycle-knowledge-record.md
```

Navigation:

- [JDK Lifecycle AI Knowledge Record](10-ai/jdk-lifecycle-knowledge-record.md)

AI knowledge records define:

- Facts
- Assumptions
- Unknowns
- Evidence requirements
- Retrieval metadata
- Confidence requirements
- Safe questions
- Prohibited unsupported conclusions
- Relationships to incidents, patterns, runbooks, automation, and prevention

AI must distinguish:

- Confirmed fact
- Evidence-backed inference
- Hypothesis
- Missing evidence
- Recommended action
- Validation requirement
- Confidence
- Source artifact

## Agent Operating System

The repository includes workspace agents and repeatable workflows:

- [Agent Operating System](docs/agent-system/README.md)
- [MVP Roadmap](docs/agent-system/MVP_ROADMAP.md)
- [Memory Policy](docs/agent-system/MEMORY_POLICY.md)
- [Connector Registry](connectors/README.md)
- [Evidence Troubleshooting Skill](.github/skills/evidence-troubleshooting/SKILL.md)

### Agent Roles

```mermaid
flowchart LR
    U[User Goal] --> G[Always-On Repository Instructions]
    G --> T[Deep Troubleshooter]
    G --> I[Incident Commander]
    G --> E[Evidence Curator]
    G --> R[Release Guardian]
    T --> V[Evidence and Validation]
    I --> V
    E --> V
    R --> V
    V --> M[Verified Repository Memory]
```

## Repository Builder and Bootstrap Files

These files establish or regenerate repository foundation content:

- [bootstrap-project.ps1](bootstrap-project.ps1)
- [bootstrap-v2.ps1](bootstrap-v2.ps1)
- [bootstrap-http-bible.ps1](bootstrap-http-bible.ps1)
- [build-enterprise-knowledgehub.ps1](build-enterprise-knowledgehub.ps1)

Builder scripts currently generate baseline content and should not overwrite evidence-backed artifacts. Before automated builds become the repository authority, they require a merge-safe lifecycle and validation behavior.

## Knowledge Relationship Diagrams

### Fundamentals to Troubleshooting

```mermaid
flowchart LR
    FUN[JDK Fundamentals] --> C1[Normal JDK State]
    C1 --> TRO[JDK Version Drift Symptoms]
    TRO --> E[Evidence Collection]
    E --> GOAT[GOAT Analysis]
```

Fundamentals teach normal behavior. Troubleshooting identifies deviations from normal behavior and determines whether evidence supports a finding.

### Troubleshooting to Incidents

```mermaid
flowchart LR
    TRO[Troubleshooting] --> DET[Detection]
    DET --> IMP[Impact and Scope]
    IMP --> INV[Investigation]
    INV --> INC[Incident Record]
    INC --> R[Root Cause and Evidence]
    R --> VAL[Validated Resolution]
```

A real incident becomes a governed record only when evidence, timeline, impact, decisions, root-cause classification, validation, and prevention are documented.

### Incidents to Patterns
n
```mermaid
flowchart LR
    INC1[Incident 1] --> OBS[Observed Mechanism]
    INC2[Incident 2] --> OBS
    OBS --> PAT[Failure Pattern]
    PAT --> SIG[Early Warning Signs]
    SIG --> DET[Detection Controls]
```

Patterns emerge by comparing repeated mechanisms across incidents. A pattern must not claim repetition unless multiple evidence-backed incidents support it.

### Patterns to Runbooks

```mermaid
flowchart LR
    PAT[JDK Version Drift Pattern] --> SYM[Symptoms]
    SYM --> EV[Evidence Requirements]
    EV --> DEC[Decision Branches]
    DEC --> RUN[JDK Standardization Runbook]
    RUN --> VAL[Validation]
    RUN --> RB[Rollback]
```

Runbooks implement safe responses to known patterns.

### Runbooks to Automation

```mermaid
flowchart LR
    RUN[Runbook Preconditions and Steps] --> SAFE[Safe Repeatable Operations]
    SAFE --> AUT[Ansible JDK Automation]
    AUT --> OUT[Endpoint-Level Outcomes]
    OUT --> AUD[Audit Evidence]
```

Automation should be derived from proven runbook steps, not from a generic desire to automate.

### Automation to Prevention

```mermaid
flowchart LR
    AUT[Ansible JDK Lifecycle] --> DET[Drift Detection]
    DET --> CMP[Compliance Comparison]
    CMP --> ALT[Alerting]
    ALT --> REM[Approved Remediation]
    REM --> VAL[Validation]
    VAL --> PRE[JDK Compliance Control]
```

Prevention uses automation to detect or prevent recurrence and produces evidence for ownership and compliance.

### Prevention to Leadership

```mermaid
flowchart LR
    PRE[Preventive Controls] --> KPI[Measured Coverage]
    KPI --> RISK[Residual Risk]
    RISK --> DEC[Leadership Decisions]
    DEC --> GOV[Policy and Governance]
    GOV --> CI[Continuous Improvement]
```

Leadership uses control effectiveness and residual risk to determine investment, ownership, exception policy, and improvement priorities.

### All Layers to AI

```mermaid
flowchart LR
    FUN[Fundamentals] --> KB[Knowledge Base]
    TRO[Troubleshooting] --> KB
    INC[Incidents] --> KB
    PAT[Patterns] --> KB
    RUN[Runbooks] --> KB
    AUT[Automation] --> KB
    PRE[Prevention] --> KB
    LEAD[Leadership] --> KB

    KB --> RET[Governed Retrieval]
    RET --> CTX[Evidence and Confidence]
    CTX --> ANSWER[Explainable AI Answer]
```

AI systems consume every layer but must preserve source provenance and distinguish facts, assumptions, unknowns, and recommendations.

## Complete JDK Knowledge Chain

This repository currently contains a complete topic chain for enterprise JDK lifecycle management:

```mermaid
flowchart TD
    FUN[JDK Fundamentals] --> TRO[JDK Version Drift Troubleshooting]
    TRO --> PAT[JDK Version Drift Pattern]
    PAT --> RUN[JDK Standardization Runbook]
    RUN --> AUT[Ansible JDK Lifecycle Automation]
    AUT --> PRE[JDK Compliance Control]
    PRE --> LEAD[JDK Standardization Leadership Lessons]
    INC[Enterprise JDK Intelligence Record] --> PAT
    TRO --> INC
    LEAD --> AI[JDK Lifecycle AI Knowledge Record]
    PRE --> AI
    RUN --> AI
    INC --> AI
```

### JDK Chain Navigation

1. [JDK Fundamentals](01-fundamentals/linux/jdk-lifecycle-management.md)
2. [JDK Version Drift Troubleshooting](02-troubleshooting/linux/jdk-version-drift.md)
3. [JDK Version Drift Pattern](05-patterns/configuration/jdk-version-drift.md)
4. [JDK Standardization Runbook](06-runbooks/jdk-standardization-runbook.md)
5. [Ansible JDK Lifecycle Automation](07-automation/ansible-jdk-lifecycle-management.md)
6. [JDK Compliance Control](08-prevention/jdk-compliance-control.md)
7. [JDK Standardization Leadership Lessons](09-leadership/jdk-standardization-lessons.md)
8. [Enterprise JDK Intelligence Record](incidents/INC-2026-001-Enterprise-JDK-Lifecycle-Transformation.md)
9. [JDK Lifecycle AI Knowledge Record](10-ai/jdk-lifecycle-knowledge-record.md)

## GOAT Navigation Rule

Every troubleshooting journey should follow GOAT:

```text
Gather
Collect logs, metrics, alerts, events, deployments, changes, and evidence.

Observe
Determine impact, scope, timeline, symptoms, and affected users or services.

Analyze
Identify dependencies, findings, patterns, and evidence-backed root-cause hypotheses.

Take Action
Resolve, validate, record evidence, and prevent recurrence.
```

No remediation should be recommended without evidence. Every closure should include validation and prevention.

## AI Retrieval and Answer Contract

AI assistance should answer:

- What happened?
- Why did it happen?
- What evidence proves it?
- What is the confidence level?
- What is the most likely root cause?
- What fix should be applied?
- How should it be validated?
- How can recurrence be prevented?
- Can remediation be automated?

AI answers must preserve:

- Source artifact
- Evidence reference
- Confidence level
- Fact, assumption, or unknown classification
- Missing evidence
- Validation requirements
- Safe automation status
- Human approval requirements

AI must not present assumptions or unknowns as confirmed operational facts.

## Recommended Reading Paths
n
### Fresher Learning Path

1. [Master Execution System](MASTER_EXECUTION_SYSTEM.md)
2. [JDK Fundamentals](01-fundamentals/linux/jdk-lifecycle-management.md)
3. [JDK Troubleshooting](02-troubleshooting/linux/jdk-version-drift.md)
4. [JDK Runbook](06-runbooks/jdk-standardization-runbook.md)

### Engineer Troubleshooting Path

1. [JDK Troubleshooting](02-troubleshooting/linux/jdk-version-drift.md)
2. [JDK Pattern](05-patterns/configuration/jdk-version-drift.md)
3. [JDK Runbook](06-runbooks/jdk-standardization-runbook.md)
4. [JDK Incident Record](incidents/INC-2026-001-Enterprise-JDK-Lifecycle-Transformation.md)

### SRE and Platform Lead Path

1. [JDK Incident Record](incidents/INC-2026-001-Enterprise-JDK-Lifecycle-Transformation.md)
2. [JDK Pattern](05-patterns/configuration/jdk-version-drift.md)
3. [JDK Automation](07-automation/ansible-jdk-lifecycle-management.md)
4. [JDK Compliance Control](08-prevention/jdk-compliance-control.md)

### Engineering Manager Path

1. [JDK Incident Record](incidents/INC-2026-001-Enterprise-JDK-Lifecycle-Transformation.md)
2. [JDK Leadership Lessons](09-leadership/jdk-standardization-lessons.md)
3. [JDK Compliance Control](08-prevention/jdk-compliance-control.md)
4. [Project State](PROJECT_STATE.md)

### Architect and AIOps Path

1. [JDK AI Knowledge Record](10-ai/jdk-lifecycle-knowledge-record.md)
2. [JDK Incident Record](incidents/INC-2026-001-Enterprise-JDK-Lifecycle-Transformation.md)
3. [JDK Pattern](05-patterns/configuration/jdk-version-drift.md)
4. [JDK Automation](07-automation/ansible-jdk-lifecycle-management.md)
5. [JDK Prevention](08-prevention/jdk-compliance-control.md)

## Repository Current Status

**FACT:** The repository currently contains a foundation structure, issue and knowledge pages, templates, schemas, incidents, and the JDK learning chain.

**FACT:** The JDK chain currently spans fundamentals, troubleshooting, patterns, runbooks, automation, prevention, leadership, incidents, and AI knowledge.

**FACT:** [PROJECT_STATE.md](PROJECT_STATE.md) identifies the repository as in the Foundation phase.

**ASSUMPTION:** The JDK chain is a reference implementation for the intended repository architecture.

**UNKNOWN:** Future evidence sources, production validation data, continuous CI validation, and full migration of legacy issue and HTTP knowledge content.

## Contribution Principle
n
Every artifact added to this repository must improve at least one of:

- Technical credibility
- Leadership visibility
- GitHub portfolio strength
- Interview readiness
- Automation capability
- AI readiness
- Engineering knowledge

If an artifact does not improve one of these areas, it should not be added.

## Entry Navigation Summary

Use this map by starting in the layer matching the user goal:

- **Learn:** [01-fundamentals](01-fundamentals/)
- **Troubleshoot:** [02-troubleshooting](02-troubleshooting/) or [issues](issues/)
- **Investigate real experience:** [incidents](incidents/)
- **Recognize repeated mechanisms:** [05-patterns](05-patterns/) or [patterns](patterns/)
- **Operate safely:** [06-runbooks](06-runbooks/)
- **Automate proven work:** [07-automation](07-automation/)
- **Prevent recurrence:** [08-prevention](08-prevention/)
- **Learn organizational lessons:** [09-leadership](09-leadership/)
- **Enable governed AI:** [10-ai](10-ai/)

## Daily Operations and Integration

Daily operations and integration knowledge can be found in:

- [Daily Engineering Operations](docs/agent-system/DAILY_OPERATIONS.md)
- [Integration and Tool Inventory](docs/agent-system/INTEGRATION_INVENTORY.md)
- [Daily Work Skill](.github/skills/daily-work/SKILL.md)

## External Connector Setup Guide

| Connector Type | Setup Guide |
|---|---|
| [Universal Connector](docs/agent-system/UNIVERSAL_CONNECTOR_POLICY.md) | [Setup Guide](docs/agent-system/CONNECTOR_SETUP_GUIDE.md) |

## Enterprise Asset Areas

- `architecture/`
- `dashboards/`
- `automations/`
- `presentations/` — [Portfolio Showcase Plan](presentations/portfolio-showcase-plan.md)
- `executive-reports/`
- `knowledge-base/`
- `artifacts/`
- `screenshots/`
- `runbooks/`
- `examples/`
- `case-studies/`

Create the highest-value reusable artifact first. Markdown should support or provide the authoritative explanation, not replace the enterprise asset.
