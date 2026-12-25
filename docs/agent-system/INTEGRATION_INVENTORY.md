# Integration and Tool Inventory

## Current Workspace Integrations

| Capability | Current state | Evidence |
|---|---|---|
| Repository files | Available | Workspace tools |
| Terminal | Available | PowerShell execution confirmed |
| Git | Available in workspace context | Repository workflow; no dedicated MCP connector |
| Python QA | Available | `scripts/validate_repository.py` |
| Mermaid documentation | Available | Repository diagrams |
| VS Code custom agents | Available | `.github/agents/` |
| VS Code prompts | Available | `.github/prompts/` |
| VS Code instructions | Available | `.github/instructions/` |
| VS Code skill | Available | `.github/skills/evidence-troubleshooting/` |
| Repository quality hook | Designed | `.github/hooks/repository-quality.json` |
| Public knowledge-source metadata collector | Implemented locally; selected RSS/APIs only; output remains unreviewed | `scripts/collect_knowledge_sources.py`, `connectors/knowledge-sources.json` |

## External MCP and API Connectors

**No operational external MCP server or API connector is configured in this repository.** The local source collector is a separate, operator-initiated knowledge-ingestion utility, not a production-evidence connector.

The following remain planned, not active:

- GitHub or GitLab repository connector
- CI/CD connector
- Kubernetes connector
- monitoring connector
- log and trace connector
- cloud inventory connector
- ITSM and CMDB connector
- communication connector
- secrets-manager reference connector
- approved runbook executor

## Third-Party Knowledge State

The repository contains general technical principles and templates, but it does not contain a curated, reviewed, vendor-specific KnowledgeBase implementation for third-party tools.

Vendor content may be added only with:

- source and version
- official or approved reference
- review date
- test status
- scenario label
- sensitivity review
- limitations and deprecation state

## Safe-Day-to-Day Boundary

The agent can currently:

- inspect and edit repository content
- run validated repository commands
- troubleshoot information supplied in the workspace or prompt
- collect metadata from an explicitly selected, enabled public source using the local collector
- create runbooks and architecture views
- draft automation and validation plans
- maintain project state and memory conventions

The agent cannot currently:

- query connected cloud or monitoring systems
- read an authenticated ITSM ticket or change
- execute Kubernetes diagnostics through a registered connector
- access private third-party APIs
- retrieve vendor documentation through a configured repository integration
- mutate production systems

## Recommended Next Integration

Build the first read-only connector for Git and CI/CD evidence:

1. versioned evidence record
2. repository and PR change evidence
3. pipeline and deployment history
4. UTC collection range
5. least-privilege authentication
6. secret-free configuration
7. redaction and audit logging
8. stale and partial collection handling
9. human review of collected evidence

Only after this MVP is tested should monitoring, logs, Kubernetes, ITSM, cloud, or remediation connectors be added.
