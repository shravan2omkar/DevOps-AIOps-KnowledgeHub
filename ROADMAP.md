# ROADMAP

## Current Target

Release 1: Professional public Engineering Knowledge Repository.

Release 2: AI-powered engineering platform after meaningful reviewed content exists.

The reason for this sequence is to make trusted knowledge searchable and reviewable before an LLM or agent is allowed to rely on it. The local lexical search portal is available as a knowledge-discovery aid; it does not change the Release 2 gates for semantic RAG, AI assistance, or public hosting.

## Phase 1 — Foundation Governance

**Status:** Complete; migration and evidence verification remain open

### Deliverables

- Repository identity and mission
- Repository structure
- Engineering taxonomy
- Documentation standards
- Templates
- Quality assurance procedures
- Project tracking files
- Knowledge map
- Initial JDK knowledge chain

### Exit Criteria

- Structure approved and partially implemented
- Tracking files reflect actual progress
- Foundation files are internally consistent
- No generated content contradicts the governing principles
- Public publication is not attempted before content migration and QA readiness

## Phase 2 — Repository Stabilization

**Status:** In progress

### Deliverables

- Add LICENSE
- Add CONTRIBUTING.md
- Add CODE_OF_CONDUCT.md
- Add SECURITY.md
- Add AGENTS.md
- Prevent bootstrap scripts from overwriting evidence-backed content
- Migrate existing artifacts without claiming unverified evidence
- Reconcile existing incident documents
- Add authoritative repository navigation

### Exit Criteria

- Existing content is safely classified
- Public governance files exist
- No bootstrap operation can silently destroy reviewed content
- Knowledge map links resolve
- Duplicate or conflicting documents are identified

## Phase 2.1 — Unified Agent and Evidence Governance

**Status:** Foundation implemented

### Deliverables

- Unified Platform Intelligence agent
- Revised master prompt
- Evidence and memory schemas
- Read-only-first universal connector policy
- Connector readiness checklist
- Specialist agent handoffs

### Exit Criteria

- External and internal evidence sources are normalized to the evidence schema
- No external connector performs mutation without approval
- Memory source and freshness rules are enforced
- Agent and prompt customization QA passes

## Phase 2.2 — Ultimate Agent Activation Preparation

**Status:** Designed; activation gated

### Deliverables

- Reviewed DevOps, MLOps, AIOps, LLMOps, infrastructure, security, and SRE content
- Knowledge record and corpus activation schema
- Evidence-grounded retrieval model
- Read-only internal and external connector implementations
- Memory freshness and contradiction handling
- Human-approved controlled execution framework

### Activation Gates

- Meaningful reviewed knowledge corpus exists
- Incident and pattern provenance is complete or explicitly reconstructed/synthetic
- Connector evidence has passed test and redaction controls
- Retrieval is citation-grounded and contradiction-aware
- Runbooks have validation and rollback evidence
- Public and production maturity is human approved

## Phase 3 — Documentation Standards Implementation

**Status:** Complete

### Deliverables

- Knowledge article template
- Troubleshooting template
- Incident template
- Pattern template
- Runbook template
- Automation template
- Prevention-control template
- Leadership template
- AI knowledge template
- Source and evidence metadata guidance

### Exit Criteria

- Reusable templates are usable by a beginner
- Templates match the governing incident and GOAT requirements
- Templates do not encourage unsupported assumptions
- Template use is documented

## Phase 4 — Initial Quality Assurance

**Status:** In progress

### Deliverables

- Markdown lint configuration
- Broken-relative-link validation
- Metadata validation
- Secret-pattern validation
- Sensitive-data review guidance
- Duplicate-heading validation
- Scenario-classification validation
- Test-status consistency validation
- GitHub Actions workflow

### Exit Criteria

- Pull requests receive automated quality checks
- No merged document silently loses required lifecycle status
- Broken links are visible
- Secret-pattern findings block publication
- Untested examples remain explicitly labeled

## Phase 5 — Core Knowledge Library

**Status:** Partial; meaningful reviewed multi-domain corpus remains pending

### Priority Domains

1. IT fundamentals
2. Linux
3. Networking and DNS
4. HTTP and certificates
5. Git and CI/CD
6. Docker and containers
7. Kubernetes
8. Ansible
9. Terraform
10. Observability
11. JDK and middleware operations
12. Security fundamentals
13. ITSM and incident management
14. SRE
15. Enterprise architecture

### Exit Criteria

- Initial articles are substantial and technically accurate
- Articles include appropriate command, validation, rollback, and source content
- Beginner-to-advanced paths are navigable
- Cross-domain dependencies are linked
- Article status and test status are accurate

## Phase 5.1 — Public Knowledge-Source Ingestion

**Status:** Partial local implementation; broader coverage and reviewed source records are pending

### Implemented

- Local, operator-initiated metadata collection from selected RSS/Atom feeds, Statuspage v2 summaries, Stack Exchange search, and GitHub issue search
- Source registry distinguishes enabled API/feed adapters from manual-only sources
- Intake records preserve publisher, source URL, timestamps, retrieval method, and review state
- Output excludes article, question, answer, issue, and incident bodies; records remain unreviewed and are not indexed automatically

### Pending

- Verify permitted access methods for each official documentation and engineering publication source
- Review and configure GitHub Discussions and Reddit access only with explicit scope and approved methods
- Build reviewed batches for Kubernetes, Linux, Ansible, and other selected error domains
- Human review, source corroboration, and conversion of accepted intake into linked Markdown knowledge

### Exit Criteria

- The target source list has an explicit per-source access and licensing review
- Each enabled adapter is tested for provenance, rate limits, privacy, deduplication, and partial failures
- Community reports remain leads until corroborated
- Accepted records are human-reviewed, version-aware, source-linked, and searchable

## Phase 6 — Troubleshooting Library

**Status:** Partial; evidence-oriented JDK and HTTP articles plus a local visual guided workflow exist; broader issue migration, domain coverage, and technical review remain open

### Deliverables

- Linux troubleshooting
- Windows troubleshooting
- DNS and network troubleshooting
- HTTP and TLS troubleshooting
- Kubernetes and container troubleshooting
- CI/CD troubleshooting
- Database and middleware troubleshooting
- Security troubleshooting
- Cloud troubleshooting
- GOAT-based evidence methodology
- Local, source-linked troubleshooting journey for JDK drift and HTTP 500/502/503, with beginner, engineer, and advanced views
- Expandable HTML visual models for JDK execution/runtime selection and HTTP request-path evidence, linked to the existing records and official references

### Exit Criteria
- Every public troubleshooting article uses evidence-led diagnosis
- Possible causes are separated from confirmed root causes
- Safe remediation and validation are documented
- Scenario classification is accurate
- Rollback exists or is explicitly not applicable

## Phase 7 — Incident and Pattern Intelligence

**Status:** Partial; standards and draft records exist, but evidence review and authorized real incident evidence remain incomplete

### Deliverables

- Documented incident records
- Reconstructed technical scenarios
- Synthetic training scenarios
- Pattern records
- Evidence inventory standards
- Root-cause classification
- Leadership and human-error lessons
- Incident relationships

### Exit Criteria

- Real incidents are evidence-backed and authorized
- Reconstructed scenarios are labeled
- Synthetic scenarios are not presented as real experience
- Patterns link to incidents and controls only when evidence supports the relationship

## Phase 8 — Runbooks and Safe Automation

**Status:** Partial; runbook and automation artifacts exist, but controlled technical validation remains incomplete

### Deliverables

- Diagnosis runbooks
- Recovery runbooks
- Validation runbooks
- Rollback runbooks
- Change and communication runbooks
- Evidence-collection automation
- Validation automation
- Human-approved remediation candidates

### Exit Criteria

- Runbooks contain preconditions, approvals, stop conditions, validation, rollback, and escalation
- Automation is derived from proven runbooks
- Automation test status is explicit
- No autonomous production mutation belongs in Release 1

## Phase 9 — Prevention and Portfolio Maturity

**Status:** Partial; prevention and execution-status artifacts exist, while control-effectiveness evidence and reviewed portfolio material remain incomplete

### Deliverables

- Monitoring and alerting controls
- Deployment gates
- Configuration controls
- Compliance controls
- Continuous-improvement records
- Coverage matrix updates
- Portfolio and interview materials

### Exit Criteria

- Control effectiveness can be evaluated
- Residual risk is identified
- Leadership lessons are connected to prevention
- Project evidence supports portfolio claims without exaggeration

## Phase 10 — Public Release 1

**Status:** Deferred until prior phases meet exit criteria

### Release Requirements

- Professional README
- Knowledge map
- License and community governance files
- Core taxonomy coverage
- Substantial reviewed articles
- Troubleshooting library
- Incident and pattern standards
- Runbooks and automation guidance
- Automated repository validation
- Accurate project-state documentation
- Public security reporting guidance

## Release 2 — AI-Powered Engineering Platform

**Status:** Deferred

### Possible Scope

- Expand the existing local interactive documentation interface
- Semantic search
- RAG retrieval
- Provider-independent knowledge ingestion
- Incident assistant
- Evidence-grounded diagnostic guidance
- Controlled automation
- Human-approved agent workflows
- Evaluation and audit controls

### Entry Criteria

- Release 1 has meaningful reviewed content
- Evidence and provenance metadata are consistent
- Knowledge relationships are stable
- QA and security controls are operating
- AI answer and retrieval evaluation exists
- Human approval requirements are defined

## Dependencies

- GitHub repository availability
- Stable taxonomy and structure
- Reusable templates
- Migrated content quality
- Human technical review
- Free CI and Markdown validation
- Real or authorized operational evidence

## Immediate Next Step

Manually walk the local guided troubleshooting workflow and verify every displayed source link. Keep JDK diagnostic command and runbook verification in an approved, non-production Linux environment as a separate PENDING task; it was not run during the interface work. Continue HTTP-library migration and technical review after the local workflow check.
