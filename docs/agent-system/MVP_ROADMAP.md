# Agent and KnowledgeHub MVP Roadmap

## MVP 0: Searchable Knowledge Portal

Status: Implemented locally; public hosting deferred

### Includes

- Dependency-free search across repository Markdown
- Rebuildable JSON index with title, category, scenario label, headings, and text
- Ranked search with knowledge-area and scenario filters
- Source-document links and local-only preview instructions
- Pull-request check that verifies the committed index is current

### Architecture

```mermaid
flowchart LR
    MD[Reviewed repository Markdown] --> BUILD[Python standard-library index builder]
    BUILD --> JSON[Generated JSON search index]
    JSON --> UI[Static browser search portal]
    UI --> SRC[Source Markdown record]
```

### Boundaries

- Search is lexical; embeddings, semantic retrieval, LLM answers, and external connectors are not included.
- Search results locate material but do not establish incident facts.
- GitHub Pages deployment remains gated by the repository's content-review and publication policy.

## MVP 1: Evidence and Troubleshooting Workspace

Status: Implemented foundation

### Includes

- GOAT operating instructions
- incident and issue templates
- evidence classification
- specialist agents
- troubleshooting prompts
- Mermaid and screenshot standards
- repository QA validator

### Exit Criteria

- 20 meaningful reviewed troubleshooting articles
- real or reconstructed evidence labels verified
- every incident has evidence, impact, timeline, validation, and prevention
- repository QA passes

## Knowledge Source Ingestion: Release 1 Capability

Status: Partial implementation; local metadata-only collector exists for selected verified public feeds/APIs. Broader source coverage and human-reviewed content remain pending.

This capability collects source metadata into an unreviewed intake for human curation into source-linked knowledge records. It is separate from the operational evidence connectors in MVP 2: it does not query a user's production logs, clusters, cloud accounts, or ITSM systems.

### Candidate Source Groups

| Priority | Source group | Candidate sources | Use |
|---|---|---|---|
| 1 | Official technical documentation | Microsoft Learn, AWS, Azure, Google Cloud, Kubernetes, Linux, Terraform, Ansible | Versioned product behavior, configuration, and supported procedures |
| 2 | First-party engineering publications | Netflix, Uber, LinkedIn, Cloudflare, Microsoft, GitHub, Spotify engineering blogs | Architecture decisions, migrations, operational lessons, and failure analysis |
| 3 | Public status reports and postmortems | Cloudflare and GitHub status/incident reports; published production postmortems | Provider-reported incidents and lessons, scoped to the publisher's account |
| 4 | Community and issue sources | Stack Overflow, Server Fault, GitHub Issues/Discussions, Reddit DevOps/SRE/Kubernetes communities | Error patterns and investigation leads requiring corroboration |

### Ingestion Workflow

- Select an explicit source allowlist and verify source authority, freshness, scope, and permitted retrieval method.
- Prefer official APIs, feeds, or approved public-page retrieval; honor source terms, licenses, robots directives, rate limits, privacy requirements, and removal/update requests.
- Use the local on-demand collector only with explicit source IDs; it supports RSS/Atom, Statuspage v2, Stack Exchange search, and GitHub issue search for the enabled registry entries.
- Keep product documentation sources, GitHub Discussions, and Reddit disabled until their source-specific access methods, scope, and terms are reviewed.
- Preserve source URL, publisher, title, source type, published/updated/accessed dates, relevant product version, retrieval method, and review state.
- Extract only the metadata and minimal facts needed for an original, human-reviewed summary or issue record. Link to the source rather than republishing its article or answer.
- Normalize errors into the existing issue schema, including technology, version, environment, symptoms, evidence, cause status, commands, solution status, validation, prevention, and references.
- Treat community posts as unverified leads until corroborated; do not convert an author's proposed cause into a confirmed root cause.
- Deduplicate, redact unnecessary personal data, and require human review before records enter the searchable corpus.
- Rebuild the lexical index after approved records are added and validate links and provenance.

### Collection Boundaries and Exit Criteria

- No authentication, paywall, access-control, or anti-bot bypass; no private or paid-content collection.
- No bulk copying of article, forum, or repository text; no automated publication of unreviewed content.
- No unsupported "top errors" ranking or completeness claim.
- The listed source groups are the target coverage; implement and enable source-specific adapters in reviewed batches, beginning with a bounded pilot.
- Approval for one publisher or platform does not imply approval for other sources; keep unverified sources manual-only or disabled.
- Verify adapter behavior with fixtures; live collection must be operator-initiated, metadata-only, and rate-limited.
- Exit only after the pilot's access method, source terms, provenance, redaction, deduplication, human-review, and index-freshness checks pass.
- Source selection, collection cadence, storage format, and pilot error domain remain decisions for implementation; do not assume them.

## MVP 2: Evidence Connectors

Status: Planned

### Includes

- read-only Git and CI/CD connector
- log and metrics connector
- Kubernetes diagnostic connector
- ITSM incident and change connector
- evidence normalizer and provenance registry

### Safety

- allowlisted targets
- least privilege
- secret-free configuration
- redaction before storage
- read-only by default
- human approval for every mutation

## MVP 3: Operational Memory

Status: Planned

### Includes

- incident embeddings or structured retrieval
- pattern-to-incident linking
- runbook reuse
- confidence metadata
- contradiction detection
- evidence refresh dates
- human review workflow

### Exit Criteria

- retrieval is grounded in repository evidence
- conflicting records are surfaced
- stale evidence is visible
- generated answers cite source records

## MVP 4: Controlled Remediation

Status: Deferred

### Includes

- target allowlist
- approved runbook execution
- precondition validation
- stop conditions
- rollback automation
- audit evidence
- human confirmation
- post-action validation

### Prohibited until proven

- autonomous production mutation
- credential discovery or exposure
- undocumented target selection
- remediation without validation and rollback
