# Connector Registry

## Current State

Active workspace integrations: repository files, terminal, Python QA, Git repository context, VS Code agents, prompts, instructions, skills, and repository workflow automation.

No operational MCP/API evidence connector is configured. A separate local knowledge-source collector retrieves metadata from selected public feeds/APIs; its output remains unreviewed and does not provide production evidence.

## Connector Contract

Every future connector must implement:

- source name
- environment
- read-only or approved-mutation mode
- target allowlist
- authentication reference without storing secrets
- collection time range
- evidence normalization
- provenance metadata
- redaction policy
- audit log
- stop conditions
- refresh rate
- data retention
- ownership

## MVP Connector Priority

| Priority | Connector | Evidence | MVP |
|---|---|---|---|
| 1 | Git and CI/CD | deployments, changes, PR, pipeline history | MVP 2 |
| 2 | Monitoring | alerts, metrics, dashboards | MVP 2 |
| 3 | Log platform | application and infrastructure logs | MVP 2 |
| 4 | Kubernetes | pods, events, services, endpoints | MVP 2 |
| 5 | ITSM | incidents, changes, assignments | MVP 3 |
| 6 | Cloud | topology and resource inventory | MVP 3 |
| 7 | Approved runbook executor | controlled validation and remediation | MVP 4 |

## Public Knowledge-Source Ingestion

Status: A local, on-demand, metadata-only collector is implemented for selected verified feeds and public APIs. It is not scheduled or hosted, and no content from those sources has been collected into the repository.

This is a distinct capability from the operational evidence connectors above. Candidate sources are grouped by evidence value:

1. Official technical documentation: Microsoft Learn, AWS, Azure, Google Cloud, Kubernetes, Linux, Terraform, and Ansible.
2. First-party engineering publications: Netflix, Uber, LinkedIn, Cloudflare, Microsoft, GitHub, and Spotify.
3. Public status reports and postmortems: for example, Cloudflare and GitHub incident/status reports.
4. Community and issue sources: Stack Overflow, Server Fault, GitHub Issues and Discussions, and relevant Reddit communities for DevOps, SRE, and Kubernetes.

Use the first two groups for authoritative technical and first-party engineering context. Community reports are discovery leads, not proof; corroborate them with official documentation, reproducible evidence, or independent sources before recording a cause as confirmed.

All collectors, including the local implementation, must use a reviewed source allowlist and permitted access method, respect terms, licenses, robots directives, privacy, rate limits, and source update/removal requirements, and retain provenance. Store original summaries and links rather than bulk-copied content. Require human review before adding records to the search corpus. The target is the full source list above, implemented in reviewed batches; begin with a bounded pilot and do not infer one publisher's permission or API coverage for another.

### Implemented Collector

[`scripts/collect_knowledge_sources.py`](../scripts/collect_knowledge_sources.py) supports metadata-only RSS/Atom, Statuspage v2 summaries, Stack Exchange search, and GitHub issue search. Verified candidate endpoints are listed in [`knowledge-sources.json`](knowledge-sources.json); sources without a reviewed API/feed remain disabled and manual-only.

Run an explicit source selection from the repository root:

```powershell
python scripts/collect_knowledge_sources.py --source-id kubernetes-blog --limit 10
```

The default writes JSON to stdout. Use `--output artifacts/knowledge-source-intake.json` to create a new intake file; existing files are never overwritten. The collector stores titles, links, timestamps, and limited source metadata—not article, question, answer, issue, or incident bodies. Every result is `UNREVIEWED`; it is not added to search until a human creates and approves a linked Markdown knowledge record. Persisted local rate-limit state prevents rapid repeated requests to the same endpoint. See the [knowledge-source item schema](../schemas/knowledge-source-item-schema.yaml) for the normalized record shape.

Several requested sources are deliberately not enabled yet: product-documentation APIs/feeds need source-specific review; GitHub Discussions need an explicit repository/query scope; Reddit requires an approved API/access setup. The Microsoft Learn Catalog API is not treated as a general product-documentation feed.

The registry's `access_reviewed_at` date records endpoint/method verification only. It is not a legal review, a license grant, or permission to republish source material.

## Forbidden Defaults

- no connector may be write-enabled by default
- no credential may be committed
- no screenshot or export may bypass redaction
- no synthetic data may be stored as real incident evidence

## Universal Agent Policy

- [Universal Connector Policy](../docs/agent-system/UNIVERSAL_CONNECTOR_POLICY.md)
- [Connector Readiness Checklist](../docs/agent-system/CONNECTOR_READINESS_CHECKLIST.md)
- [Evidence Record Schema](../schemas/evidence-record-schema.yaml)
- [Memory Record Schema](../schemas/memory-record-schema.yaml)

## Setup Guide

- [External Connector Setup Guide](../docs/agent-system/CONNECTOR_SETUP_GUIDE.md)
