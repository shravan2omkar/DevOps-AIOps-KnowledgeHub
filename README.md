# DevOps-AIOps-KnowledgeHub
Engineering Intelligence Platform for DevOps, Platform Engineering, Reliability Engineering, Incident Management, Automation and AIOps.

## Platform Discovery Questionnaire

Use the [role-aware discovery questionnaire](templates/platform-discovery-questionnaire.md) to gather engineering workflow and knowledge needs across experience levels and disciplines. Its sample responses are synthetic; no participant responses are included.

## Project-Owner Draft Responses

Review the [provisional project-owner answers](project-discovery/project-owner-draft-response.md). They distinguish documented project facts from unverified audience assumptions and are not user-research findings.
=======

A professional Engineering Intelligence Platform for incident learning, evidence-led troubleshooting, root-cause analysis, safe automation, prevention, and future AI-assisted operations.

> Governing principle: **Evidence before assumptions.**

## The Project in One Minute

We are building an **evidence-grounded Engineering Intelligence Platform**: a source of operational knowledge that engineers can find, verify, learn from, and reuse to troubleshoot incidents and prevent recurrence.

The immediate product is a governed GitHub knowledge repository with a local lexical search portal and a local, on-demand metadata collector for selected public feeds/APIs. Collector results remain unreviewed intake and are not indexed automatically. The long-term goal is an agentic engineering assistant that uses reviewed knowledge and authorized operational evidence to provide cited, confidence-aware guidance and safe, human-approved workflows. We are not training a new foundation model, and the current search portal is not RAG or an AI agent.

The reason is practical: useful operational knowledge is scattered across documents, tickets, tools, and people. Consolidating and validating it can improve knowledge discovery and operational learning; using it for a portfolio or LinkedIn post is secondary and must not overstate what has been built.

Success is measured by verified, reusable engineering intelligence—such as sourced knowledge, reviewed error records, evidence-backed incident learning, prevention opportunities, and closed knowledge gaps—not by the number of answers generated.

![Project progress snapshot as of 2026-12-17](artifacts/platform-progress-snapshot.svg)

## Start Here

- [Knowledge Map](KNOWLEDGE_MAP.md) — primary repository navigation
- [Platform Discovery Questionnaire](templates/platform-discovery-questionnaire.md) — role-aware questions for learning user needs; no responses have been collected
- [Project-Owner Draft Responses](project-discovery/project-owner-draft-response.md) — provisional project intent, not user-research findings
- [Search and Guided Troubleshooting](search/index.html) — open the interactive HTML portal for source-linked JDK and HTTP visual journeys and Beginner, Engineer, or Advanced/SRE guidance
- [Progress Snapshot](artifacts/platform-progress-snapshot.svg) — current capabilities, release gaps, and next gates
- [Master Execution System](MASTER_EXECUTION_SYSTEM.md) — mission and mandatory standards
- [GOAT Troubleshooting Guide](docs/standards/GOAT_TROUBLESHOOTING_GUIDE.md)
- [Incident Closure Checklist](docs/standards/INCIDENT_CLOSURE_CHECKLIST.md)
- [Screenshot and Infographic Standard](docs/evidence/SCREENSHOT_AND_INFOGRAPHIC_STANDARD.md)
- [Evidence and Scenario Standard](docs/standards/EVIDENCE_AND_SCENARIO_STANDARD.md)

## What This Repository Provides

- Fundamentals for Linux, JDK, networking, HTTP, containers, Kubernetes, automation, and operations
- GOAT-based troubleshooting guides
- Incident and issue records with explicit evidence and confidence
- Decision diagrams, architecture flows, timelines, and closure visuals
- Runbook, pattern, prevention, automation, leadership, and AI knowledge templates
- Human-error and process-failure analysis
- Governance for sensitive evidence and publication
- Automated local and pull-request quality checks

## Search the Knowledge Base

The local portal searches repository Markdown by title, path, headings, and full text. It also provides an interactive HTML troubleshooting journey for JDK version drift and HTTP 500/502/503, with expandable visual flows and Beginner, Engineer, or Advanced/SRE guidance. Source links intentionally open the authoritative Markdown records; return to `search/index.html` for the visual interface. The workflow displays evidence limits and does not inspect live systems or assert root cause. Search remains lexical, not semantic retrieval or an AI answer.

From the repository root, rebuild the index after changing Markdown:

```powershell
python scripts/build_search_index.py
```

Then serve the repository on localhost (with live evidence-based Q&A, external documentation discovery, SQLite knowledge memory, and anonymous-by-default analytics):

```powershell
python scripts/portal_server.py --bind 127.0.0.1 --port 8000
```

Open `http://127.0.0.1:8000/search/`. The search index is generated at `search/knowledge-index.json`; GitHub Actions checks that it stays current. Public GitHub Pages deployment remains deferred pending content review, though static GitHub Pages fallback mode is supported (with live backend features transparently marked unavailable).

To keep the portal running automatically across crashes or Windows sign-ins using a local watchdog (`scripts/portal_server.py` + Scheduled Task `KnowledgeHubLocalPortal`):

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\portal-watchdog.ps1 -InstallAutoStart
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\portal-watchdog.ps1 -InstallAutoStart -ShareOnNetwork
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\portal-watchdog.ps1 -Status
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\portal-watchdog.ps1 -UninstallAutoStart
```

## Evidence First

Every incident or troubleshooting record must classify its scenario:

| Label | Meaning |
|---|---|
| REAL | Authorized evidence from an actual incident |
| RECONSTRUCTED | Rebuilt from supplied facts; original evidence incomplete |
| SYNTHETIC | Deliberately created training scenario |
| KNOWN_FACT | General technical fact without incident claim |
| UNVERIFIED | Information requiring validation |

Reconstructed and synthetic material must never be presented as real operational experience.

## GOAT Method

```mermaid
flowchart LR
    G[Gather Evidence] --> O[Observe Impact]
    O --> A[Analyze Hypotheses]
    A --> T[Take Safe Action]
    T --> V[Validate Recovery]
    V --> P[Prevent Recurrence]
```

## Core Areas

- Linux and Windows administration
- Networking and DNS
- HTTP, TLS, proxies, and APIs
- Docker and Kubernetes
- CI/CD and configuration management
- Ansible and Infrastructure as Code
- Middleware and databases
- Observability and monitoring
- Security and governance
- SRE and incident management
- Engineering leadership
- AIOps and evidence-grounded AI

## Troubleshooting Library

- [HTTP 502 Bad Gateway](issues/HTTP-502-Bad-Gateway.md)
- [HTTP 500](issues/HTTP-500.md)
- [HTTP 503](issues/HTTP-503.md)
- [CrashLoopBackOff](issues/CrashLoopBackOff.md)
- [OOMKilled](issues/OOMKilled.md)
- [DNS Failure](issues/DNS-Failure.md)
- [JDK Version Drift](02-troubleshooting/linux/jdk-version-drift.md)

## Visual Troubleshooting

The repository uses Mermaid diagrams and redacted screenshot callouts to show:

- Request paths
- Dependency chains
- Decision trees
- Incident timelines
- Evidence flow
- Closure and prevention state

See [Visual Troubleshooting Library](docs/standards/VISUAL_TROUBLESHOOTING_LIBRARY.md).

## Reusable Templates

- [Platform Discovery Questionnaire](templates/platform-discovery-questionnaire.md)
- [Incident](templates/incident-template.md)
- [Issue](templates/issue-template.md)
- [Knowledge](templates/knowledge-template.md)
- [Troubleshooting](templates/troubleshooting-template.md)
- [Runbook](templates/runbook-template.md)
- [Pattern](templates/pattern-template.md)
- [Prevention Control](templates/prevention-control-template.md)
- [Automation](templates/automation-template.md)
- [Leadership](templates/leadership-template.md)
- [AI Knowledge](templates/ai-knowledge-template.md)

## Repository Quality

Run the validator locally:

```powershell
python scripts/validate_repository.py
python -m unittest discover -s tests -v
```

The validator checks:

- Markdown level-one headings
- Relative Markdown links
- Secret-like patterns
- Incident scenario metadata

GitHub Actions runs the unit tests and validator on pull requests and pushes to `main`, then rebuilds the search index and fails if the committed index is stale.

## Safe Builder

```powershell
.\build-enterprise-knowledgehub.ps1
```

The safe builder validates repository quality and does not overwrite existing content.

`bootstrap-v2.ps1` creates evidence-first starter guides only when their destination files are missing. It is anchored to the script directory, so it works from any current working directory. Preview it first:

```powershell
.\bootstrap-v2.ps1 -WhatIf
```

Existing files are skipped by default. `-AllowOverwrite` explicitly permits replacing them; use it only when replacement is intended and reviewed. Other legacy bootstrap scripts also require `-AllowOverwrite`.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md), [AGENTS.md](AGENTS.md), and [SECURITY.md](SECURITY.md) before changing repository content.

## Current Maturity

Foundation / early alpha. The repository has governance, templates, a JDK knowledge chain, and local lexical search. Its reviewed article corpus and original incident and technical test evidence remain incomplete; semantic RAG, live connectors, and an AI agent are future work.

## License

Licensed under the [MIT License](LICENSE).

## Unified Agent

- [DevOps-AIOps Agent Master System Prompt](MASTER_SYSTEM_PROMPT.md) — the unified agent identity and operating standards
- [Platform Intelligence Agent](.github/agents/platform-intelligence.agent.md)
- [Platform Operation Skill](.github/skills/platform-operate/SKILL.md)
- [Universal Connector Policy](docs/agent-system/UNIVERSAL_CONNECTOR_POLICY.md)

## Ultimate Agent Direction

The current Platform Intelligence Agent is the foundation for an Ultimate Engineering Intelligence Agent. Activation requires meaningful, reviewed knowledge and tested evidence connectors.

- [Ultimate Agent Architecture](docs/agent-system/ULTIMATE_AGENT_ARCHITECTURE.md)
- [Knowledge Activation Matrix](docs/agent-system/KNOWLEDGE_ACTIVATION_MATRIX.md)
- [Activate Ultimate Skill](.github/skills/activate-ultimate/SKILL.md)

