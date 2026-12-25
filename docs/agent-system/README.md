# Agent Operating System

## Purpose

This workspace includes a multi-role operating model for evidence-led engineering work. It is guidance and automation, not autonomous production control.

## Agent Roles

| Role | Responsibility | Default boundary |
|---|---|---|
| Deep Troubleshooter | Investigate with GOAT and rank hypotheses | Read-only diagnosis |
| Incident Commander | Coordinate timeline, impact, decisions, closure, and communication | No production mutation |
| Evidence Curator | Audit provenance, redaction, confidence, and unsupported claims | Review-only |
| Release Guardian | Check repository readiness and quality | Validation and recommendations |

## Reusable Prompts

- `/troubleshoot`
- `/new-incident`
- `/close-incident`
- `/release-review`

## Memory Model

### Session memory

Use session memory for:

- active incident constraints
- partial evidence
- open hypotheses
- current task plan
- temporary links and user preferences

Clear sensitive or superseded session data when no longer required.

### Repository memory

Use repository memory for verified facts such as:

- project conventions
- validated commands
- known build and QA steps
- architecture decisions
- test status

Never store secrets or unverified incident claims in memory.

### User memory

Use persistent user memory only for stable preferences that improve future work, such as:

- preferred detail level
- preferred output format
- recurring evidence requirements
- approved workspace conventions

## Connector Model

Connectors provide read-only evidence collection and human-approved recommendations first.

Supported MVP categories:

- Git repository and pull requests
- CI/CD pipelines
- Monitoring dashboards
- Log platforms
- Kubernetes
- Cloud inventories
- ITSM incidents and changes
- Communication channels

No connector may perform production mutation in the current MVP.

## Automation Boundary

Agents may:

- collect evidence
- calculate impact
- rank hypotheses
- generate runbook drafts
- validate repository state
- prepare remediation requests

Agents require human approval before:

- changing production configuration
- restarting services
- changing DNS or certificates
- applying patches or deployments
- modifying firewall or access policy
- deleting or rotating data
