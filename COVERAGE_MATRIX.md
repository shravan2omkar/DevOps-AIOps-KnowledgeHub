# Coverage Matrix

This matrix records planned and actual repository coverage. Counts below describe the current workspace and must be updated as content is migrated or created.

## Overall Status

- Repository phase: Foundation
- Engineering taxonomy: Approved
- Repository structure: Approved
- Documentation standards: Implemented; ongoing migration
- QA procedures: Custom validation implemented
- JDK reference chain: Partial; beginner/runtime explanations, evidence interpretation, and runbook gates strengthened; Linux execution remains unverified
- Interactive visual learning: Implemented unified 7-view HTML portal (`HOME`, `LEARN`, `TROUBLESHOOT`, `VISUAL LABS`, `KNOWLEDGE EXPLORER`, `ARCHITECTURE`, `PREVENTION`) with controllable SVG animations, 11-stage educational simulator for JDK drift and HTTP 500/502/503, clickable 8-component architecture explorer, light/dark themes, and HTML-first topic routing; remaining knowledge domains remain Markdown-only sources pending visual labs
- Legacy content migration: In progress; HTTP 500/502/503 guides strengthened, broader review remains open
- Automated QA: Implemented for basic Markdown, links, secrets, and incident metadata
- Public release: Not completed

## Domain Coverage

| Domain | Subdomains | Beginner | Intermediate | Advanced | Expert | Troubleshooting | Status |
|---|---|---|---|---|---|---|---|
| IT Fundamentals | Operating systems, architecture, processes, storage | Planned | Planned | Planned | Planned | Planned | Not started |
| Linux Administration | Filesystems, services, networking, performance, JDK | Partial JDK | Partial JDK | Planned | Planned | Partial JDK | In progress |
| Windows Administration | AD, PowerShell, IIS, services | Planned | Planned | Planned | Planned | Planned | Not started |
| Networking | Routing, switching, connectivity, packet analysis | Planned | Planned | Planned | Planned | Planned | Not started |
| DNS | Records, resolvers, split DNS, DNSSEC | Planned | Planned | Planned | Planned | Partial legacy | In progress |
| HTTP and Web Protocols | Status codes, proxy, TLS, APIs | Partial legacy | Partial legacy | Planned | Planned | Partial legacy | In progress |
| Kubernetes | Workloads, storage, networking, operations | Planned | Planned | Planned | Planned | Partial legacy | In progress |
| Docker and Containers | Images, volumes, networks, security | Planned | Planned | Planned | Planned | Planned | Not started |
| CI/CD | Jenkins, GitHub Actions, GitLab CI | Planned | Planned | Planned | Planned | Partial legacy | In progress |
| Git and Version Control | Branching, pull requests, releases | Planned | Planned | Planned | Planned | Planned | Not started |
| Programming | Python, scripting, debugging | Planned | Planned | Planned | Planned | Planned | Not started |
| Ansible | Inventory, playbooks, roles, scale | Partial JDK | Partial JDK | Partial JDK | Planned | Partial JDK | In progress |
| Terraform | Providers, state, modules, policy | Planned | Planned | Planned | Planned | Planned | Not started |
| Cloud | AWS, Azure, Google Cloud | Planned | Planned | Planned | Planned | Planned | Not started |
| Databases | SQL, indexes, HA, performance | Planned | Planned | Planned | Planned | Planned | Not started |
| Middleware | Web servers, application servers, Java/.NET | Planned | Planned | Planned | Planned | Partial legacy HTTP | In progress |
| Messaging and Event Streaming | RabbitMQ, Kafka, delivery and queue operations | Planned | Planned | Planned | Planned | Planned | Not started |
| Observability | Logs, metrics, traces, alerts | Planned | Planned | Planned | Planned | Planned | Not started |
| Monitoring Platforms | Dynatrace, Splunk, Datadog, Prometheus | Planned | Planned | Planned | Planned | Planned | Not started |
| Cybersecurity | Hardening, IAM, vulnerability management | Planned | Planned | Planned | Planned | Planned | Not started |
| ITSM | Incident, change, problem, CMDB | Planned | Planned | Planned | Planned | Planned | Not started |
| SRE | SLO, error budgets, incident management | Planned | Planned | Planned | Planned | Partial JDK | In progress |
| Automation Engineering | Evidence, validation, rollback, audit | Partial JDK | Partial JDK | Partial JDK | Planned | Partial JDK | In progress |
| AIOps | Retrieval, correlation, confidence, guardrails | Partial JDK | Planned | Planned | Planned | Planned | In progress |
| Enterprise Architecture | Components, integration, governance | Planned | Planned | Planned | Planned | Planned | Not started |
| FinOps | Allocation, forecasting, optimization | Planned | Planned | Planned | Planned | Planned | Not started |
| Governance and Compliance | Controls, evidence, exceptions, audit | Partial JDK | Partial JDK | Planned | Planned | Planned | In progress |
| Engineering Leadership | Incident command, risk, portfolio | Partial JDK | Planned | Planned | Planned | Partial JDK | In progress |
| Business, Finance, Productivity, and Communication | Business value, cost, collaboration, and strategy | Planned | Planned | Planned | Planned | Planned | Not started |
| Emerging Technologies | Platform, edge, AI-native operations | Planned | Planned | Planned | Planned | Planned | Not started |

## JDK Knowledge Chain

| Stage | Artifact | Status | Evidence State |
|---|---|---|---|
| Fundamentals | `01-fundamentals/linux/jdk-lifecycle-management.md` | Improved | Scenario claims are repository-reported, not independently verified; local documentation QA passed |
| Troubleshooting | `02-troubleshooting/linux/jdk-version-drift.md` | Improved | `KNOWN_FACT` guidance; no incident evidence supplied; commands are illustrative and untested on a target distro |
| Pattern | `05-patterns/configuration/jdk-version-drift.md` | Created | General pattern guidance; not an evidenced repeated pattern |
| Runbook | `06-runbooks/jdk-standardization-runbook.md` | Improved | Scope, stop conditions, and multi-layer validation clarified; controlled-environment test pending |
| Automation | `07-automation/ansible-jdk-lifecycle-management.md` | Created | Approach documented; implementation and test evidence unknown |
| Prevention | `08-prevention/jdk-compliance-control.md` | Created | Control design; effectiveness unknown |
| Leadership | `09-leadership/jdk-standardization-lessons.md` | Created | Lessons remain evidence-dependent |
| Incident Intelligence | `incidents/INC-2026-001-Enterprise-JDK-Lifecycle-Transformation.md` | Created | Draft; evidence incomplete |
| AI Knowledge | `10-ai/jdk-lifecycle-knowledge-record.md` | Created | Retrieval metadata and guardrails defined; no production corpus |

## Quality Coverage

| Quality Area | Status |
|---|---|
| Evidence-labeling conventions | Implemented |
| Source trust, freshness, coverage, and evidence-quality metadata | Guidance added to issue template and source-quality standard |
| Error records with technology, version, environment, validation, and references | Schema and issue template updated; corpus review remains pending |
| Public knowledge-source ingestion | Local metadata-only collector implemented for selected RSS/APIs; other candidates are manual-only; no reviewed corpus ingested |
| Documentation lifecycle | Implemented |
| Reusable templates | Implemented |
| Automated Markdown validation | Implemented locally and in GitHub Actions |
| Automated link validation | Implemented for relative Markdown links |
| Secret detection | Implemented basic regex validation |
| Knowledge search | Implemented local lexical search over 74 Markdown files in `KNOWLEDGE EXPLORER` plus evidence-based Q&A (`scripts/qa_engine.py`) with internal sufficiency check and static GitHub Pages fallback; routes all learner clicks to sanitized HTML Topic Reader with separate View Source Markdown option; index freshness checked in CI |
| Guided troubleshooting | Local workflow supports JDK drift and HTTP 500/502/503 with three accessible audience levels, 11-stage educational simulator (`SIMULATED` only), source sections, and evidence limitations; unit-tested and headless-Chrome tested at desktop and 360px widths; manual usability review pending |
| Visual learning journeys | Implemented controllable SVG animation labs (HTTP 200/500/502/503, Java/PATH/JAVA_HOME/symlink resolution, Ansible JDK rollout, Kubernetes flow), clickable 8-component architecture inspector, 7-stage learning progress bar, and JDK/HTTP curated diagrams; conceptual only, with no live topology or root-cause claims |
| External Q&A discovery & memory lifecycle | Implemented SSRF-protected allowlisted external retrieval (`MDN Web Docs`, `Microsoft Learn`, `Stack Overflow`, `GitHub Issues`, curated official doc references), prompt-injection neutralization, conflict detection, SQLite knowledge memory (`candidate` -> `approved` -> `outdated` -> `revalidated`), and gap detection behind localhost-only admin token governance |
| Privacy-conscious analytics | Implemented anonymous session IDs, automatic secret/PII/internal-IP redaction, explicit opt-in identity consent, and zero IP persistence |
| Role-aware platform discovery | Questionnaire covers experience levels and DevOps, DevSecOps, platform, ML engineering, MLOps, AIOps, SRE, and leadership tracks; no responses collected |
| Sensitive-data validation | Guidelines implemented; automated review incomplete |
| Duplicate-content validation | Not implemented |
| Test-status validation | Not implemented |
| Incident evidence validation | Standards implemented; original evidence incomplete |
| Human technical review | Not established |
| Public publication approval | Not completed |
| Customization frontmatter validation | Implemented |
| JSON and YAML basic validation | Implemented |
| Evidence record schema | Implemented; data ingestion pending |
| Memory record schema | Implemented; verified memory store pending |
| Principal Engineer role | Implemented |
| Mandatory safe-builder QA | Implemented |
| Enterprise artifact-first delivery standard | Implemented |
| Enterprise repository asset structure | Implemented as workspace folders |

## Update Rule

Counts, status, test state, and evidence state must be updated only after actual repository and validation work is complete.

## Agent Customization Components

| Component | Status |
|---|---|
| Workspace agent instructions | Implemented |
| Specialist custom agents | Implemented |
| Reusable prompts | Implemented |
| Troubleshooting skill | Implemented |
| Memory policy | Implemented |
| Connector registry | Implemented; no external connector configured |
| Public knowledge-source collectors | Partial; local metadata-only adapters for selected feeds/APIs; broader source coverage pending |
| Controlled remediation | Deferred |
| Evidence troubleshooting MVP | Implemented foundation |
| Evidence connector MVP | Designed; no external connector configured |
| Operational memory MVP | Policy implemented; corpus retrieval not implemented |
| Controlled remediation MVP | Deferred |
| Unified Platform Intelligence Agent | Implemented |
| Master operation prompt | Implemented; DevOps-AIOps identity, source-quality rubric, safe command guidance, and scoped error-catalog mode validated |
| Universal connector policy | Implemented; external connectors not configured |
| Connector readiness checklist | Implemented |
| Ultimate Agent architecture | Implemented; activation gated |
| DevOps/MLOps/AIOps/LLMOps domain model | Implemented |
| Knowledge activation matrix | Implemented |
| Knowledge record schema | Implemented; corpus ingestion pending |
| Connector capability schema | Implemented; external connectors pending |
| Daily engineering operations workflow | Implemented |
| Active workspace integration inventory | Implemented |
| Third-party vendor knowledge corpus | Not implemented |
| External MCP/API connectors | Not configured |
| External connector setup guide | Implemented; no live connector configured |
| Execution tracking registry | Implemented |
| Executive status dashboard | Implemented |
| Automated tracking validation | Implemented |
| Topic-to-artifact operating framework | Implemented in master prompt, workspace instructions, and unified agent guidance |
