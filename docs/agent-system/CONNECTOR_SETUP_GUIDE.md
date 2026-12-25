# External Connector Setup Guide

## Current Status

No external MCP or API connector is configured. This repository currently provides workspace, terminal, Git, Python QA, Pylance, VS Code customization, and repository knowledge capabilities.

## Connector Types

### 1. MCP connector

Use an MCP server when the agent should call a live platform, such as Kubernetes, GitHub, monitoring, logging, ITSM, or cloud inventory.

MCP provides:

- tool discovery
- structured API calls
- least-privilege operations
- read-only or mutation tool separation
- target and environment context

Start read-only only.

### 2. REST or SDK connector

Use direct Python or PowerShell connectors when an MCP server is unavailable or an existing platform SDK is simpler.

The connector should expose:

- authentication reference
- target allowlist
- evidence collection methods
- normalized evidence output
- audit logging
- timeout and rate-limit behavior
- redaction
- rollback and stop support for mutation methods

### 3. Knowledge connector

Use knowledge connectors for vendor documentation, not for incident evidence.

Examples include:

- official product documentation
- release notes
- API references
- vendor architecture guides
- supported command and API versions

Store:

- source URL or package reference
- product and version
- publication or package version
- review date
- expiry or deprecation date
- owner
- test status

## Recommended Configuration Order

### Phase 1: Internal evidence

Configure only built-in workspace capabilities first:

- repository files
- Git history
- terminal
- Pylance diagnostics
- Python QA validator
- VS Code agents and prompts

### Phase 2: Read-only Git and CI/CD

The first external MVP should collect:

- pull requests
- commits
- branches
- deployment changes
- pipeline status
- pipeline logs
- approval and environment records

Do not enable write tools initially.

### Phase 3: Observability and logs

Add:

- alert state
- metrics
- traces
- dashboards
- application logs
- infrastructure logs
- collection time range

### Phase 4: Operations topology

Add:

- Kubernetes resources
- cloud inventory
- DNS and network topology
- CMDB and ITSM records
- change and incident records

### Phase 5: Approved mutation

Add mutation only after:

- target allowlist approval
- precondition validation
- rollback testing
- post-action validation
- audit evidence
- explicit human confirmation

## VS Code MCP Configuration

Use the Command Palette:

```text
MCP: Add Server
```

Or create `.vscode/mcp.json` manually.

Use secret inputs rather than plain text credentials.

Example structure:

```json
{
  "servers": {
    "example-readonly-server": {
      "type": "stdio",
      "command": "node",
      "args": ["./tools/mcp/example-server.js"],
      "env": {
        "API_TOKEN": "${input:example-api-token}",
        "MODE": "read-only"
      }
    }
  },
  "inputs": [
    {
      "id": "example-api-token",
      "type": "promptString",
      "description": "Example read-only API token",
      "password": true
    }
  ]
}
```

Use an HTTP server only when the approved connector requires network access:

```json
{
  "servers": {
    "example-http-server": {
      "type": "http",
      "url": "https://mcp.example.internal/api"
    }
  }
}
```

Do not commit `.vscode/mcp.json` if it contains environment-specific endpoints or secret references. Use a checked-in example such as `.vscode/mcp.example.json` and keep real configuration local or secret-manager backed.

## Authentication Rules

- Never commit API keys, passwords, private keys, bearer tokens, cookies, or secret-manager values.
- Prefer VS Code secret inputs, environment variables, managed identity, workload identity, or an approved secret manager.
- Use service accounts with least privilege.
- Separate read-only and mutation identities.
- Rotate credentials and record ownership.
- Define account, identity, and secret-expiry review dates.

## Required Connector Contract

Every connector must implement:

- connector ID and owner
- category and environment
- read-only or human-approved-mutation mode
- target allowlist
- least-privilege authentication
- UTC collection time and range
- evidence normalization
- source provenance
- redaction policy
- retention period
- freshness and stale interval
- retry, timeout, pagination, and rate-limit behavior
- partial-collection behavior
- audit logging
- stop conditions
- rollback behavior for mutation
- post-action validation
- disable and credential-revoke procedure

Use `schemas/connector-capability-schema.yaml` and `schemas/evidence-record-schema.yaml`.

## Minimum Read-Only Test

Before enabling a connector:

1. Confirm authentication using a non-sensitive identity.
2. Collect one known test record.
3. Verify UTC timestamps and scope.
4. Verify target allowlist enforcement.
5. Verify secret-free normalized output.
6. Verify redaction of customer, credential, and topology fields.
7. Verify timeout and authorization failure behavior.
8. Verify partial collection is reported.
9. Verify evidence provenance and freshness fields.
10. Review collected evidence with a human owner.

## Production Mutation Test

A mutation-capable connector is not ready until:

- the target allowlist is approved
- preconditions are tested
- human approval is required
- a stop condition is tested
- rollback is tested in a non-production environment
- post-action validation is tested
- audit evidence is reviewed
- residual risk is accepted
- credential and target scope are revoked or locked after testing

## Tool-Specific Knowledge Sources

For third-party tools, maintain one knowledge record per approved platform version:

- official documentation
- API or CLI version
- supported features and limitations
- installation or configuration method
- known failure modes
- troubleshooting runbook
- monitoring and alert approach
- security and identity model
- backup, recovery, rollback, and retention model
- test status and review date

Label vendor knowledge as:

- `KNOWN_FACT` only for stable behavior verified against an official source
- `UNVERIFIED` for community or inferred implementation behavior
- `REAL` only for authorized evidence from an observed environment
- `RECONSTRUCTED` or `SYNTHETIC` for training material

## Common Third-Party Integration Priority

1. GitHub or GitLab
2. CI/CD platform
3. monitoring platform
4. log platform
5. Kubernetes
6. cloud inventory
7. ITSM and change management
8. communication platform
9. approved remediation executor

## Release Gate

Do not enable a connector for routine use until:

- the setup runbook exists
- secret handling has been reviewed
- test evidence exists
- target scope is explicit
- read-only behavior has been proven
- audit evidence is visible
- the owner and revoke procedure are recorded
