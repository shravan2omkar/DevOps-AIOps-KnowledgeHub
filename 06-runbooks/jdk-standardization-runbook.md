# JDK Standardization Runbook

## Purpose

Use this runbook to investigate and remediate JDK version drift on Linux endpoints in a controlled, auditable way.

**FACT:** Enterprise JDK lifecycle management used Ansible, removed unsupported JDK versions, and preserved symlinks across 6000+ managed endpoints.

**UNKNOWN:** This runbook does not describe the exact estate implementation. Distribution-specific commands, tooling, approval systems, package names, and test methods must be supplied by the responsible platform team.

## Scope

This runbook applies to Linux endpoints with Java applications or JDK package state governed by the enterprise JDK policy.

It does not authorize:

- Out-of-policy JDK installation
- Unsupported JDK removal without impact review
- Symlink changes outside the approved target state
- Changes outside the declared endpoint scope
- Autonomous rollback or remediation

## Preconditions

Before execution:

- The approved JDK version and distribution are documented.
- The endpoint inventory and target scope are confirmed.
- The application owner is identified.
- Runtime requirements are documented or UNKNOWN status is recorded.
- Package repository access is approved.
- Required package and symlink state are known.
- Endpoint backup or package rollback state is available.
- Change approval is obtained.
- Ansible execution access is authorized.
- A validation method is defined.
- Stop criteria and escalation contacts are documented.
- Sensitive data is excluded from evidence and records.

**UNKNOWN:** Whether these preconditions were implemented for the original 6000+ endpoint transformation.

## GOAT Start

### Gather

1. Record incident or change identifier.
2. Record start time and environment.
3. Identify affected endpoints and applications.
4. Collect endpoint JDK package inventory.
5. Collect Java executable resolution.
6. Collect relevant symlink state.
7. Collect service configuration and startup requirements.
8. Collect Ansible inventory and execution evidence.
9. Record approved JDK policy and exceptions.
10. Record change and rollback authorization.

**UNKNOWN:** Exact collection commands and locations.

### Observe

Determine:

- Scope of affected endpoints
- Symptom or compliance trigger
- Difference from approved JDK policy
- Runtime used by each affected application
- Whether drift is isolated or widespread
- Whether automation, manual change, or package state caused the discrepancy
- Whether exception approval exists
- Whether service availability is at risk

Do not mark any hypothesis as a root cause without evidence.

### Analyze

Compare:

- Package state
- Runtime resolution
- Symlink state
- Application requirements
- Endpoint inventory
- Automation execution records
- Exception register
- Approval and change state

Identify only evidence-backed findings. Mark unsupported conclusions as UNKNOWN or ASSUMPTION.

### Take Action

Only proceed after the owner approves the target state, scope, rollback, and validation.

## Evidence Collection Steps

### 1. Define the Endpoint Scope

Record:

- Exact endpoint names or authorized identifiers
- Environment
- Management inventory
- JDK lifecycle scope
- Application ownership
- Collection time and time zone
- User/business impact, or `UNKNOWN` if not established

**UNKNOWN:** Scope-selection mechanism.

### 2. Inventory JDK State

Record:

- Installed JDK packages
- JDK directories
- Java executable resolution
- Java version output
- Distribution-specific alternatives or symlinks
- Application-specific JDK configuration

Do not record secrets or unrelated system data.

**UNKNOWN:** Exact commands and expected values.

### 3. Confirm Approved Target State

Compare discovered state against:

- Approved JDK version
- Approved JDK distribution
- Supported package state
- Required symlinks
- Approved exceptions
- Application requirements

**UNKNOWN:** Approved JDK details and policy source.

### 4. Confirm Automation State

Record:

- Ansible inventory membership
- Target hosts
- Playbook or automation identifier
- Execution status
- Changed, successful, failed, skipped, and unreachable hosts
- Task failure details
- Timestamp and execution owner

**UNKNOWN:** Exact playbook and execution reporting implementation.

## Execution Steps

This section is a controlled-change checklist, not authorization to change production. Stop and escalate if a precondition is missing or any observation conflicts with the approved target state.

Only execute against the reconciled allowlist with explicit approval.

1. Run an authorized pre-change dry run or inventory check.
2. Preserve or document the previous JDK package and symlink state.
3. Apply the approved JDK package target state.
4. Remove unsupported JDK versions only when impact analysis permits it.
5. Preserve or update required symlinks to the approved target state.
6. Start with an approved canary or smallest authorized cohort; do not widen scope until its checks pass.
7. Validate the Java executable used by the affected service, not only the operator's shell.
8. Record success, failure, skipped, unreachable, and exception results for every targeted endpoint.
9. Stop on an unexpected change, failed canary, service impact, inventory mismatch, or unavailable rollback state.
10. Escalate partial, failed, or unknown results; do not proceed with unsupported-JDK removal if application requirements are `UNKNOWN`.

**UNKNOWN:** Exact automated tasks and package operations.

## Validation Steps

A change is not complete until all relevant evidence is recorded.

### Package Validation

Verify:

- Approved JDK package state
- Unsupported JDK removal or approved exception
- Package integrity or repository source according to enterprise controls
- Package failure count

**UNKNOWN:** Acceptance threshold and package evidence format.

### Symlink Validation

Verify:

- Required symlinks remain or resolve to the approved JDK
- No required application runtime link was removed
- Target links match policy
- Unexpected or conflicting links are explained

**UNKNOWN:** Exact symlink names and paths.

### Runtime Validation

Verify:

- The affected service resolves to its approved runtime (the operator shell's `java` result alone is insufficient)
- Relevant Java services start successfully and remain healthy
- Application startup or designated health behavior meets the application's definition
- The application owner-approved smoke or user-journey check passes
- Relevant alerts and service health remain within the established baseline during the approved observation window

**UNKNOWN:** Application validation method.

### Automation Validation

Verify:

- Target scope matched the intended endpoint list
- Execution completed according to policy
- Endpoint success and failure counts reconcile
- Exceptions are documented
- Evidence is retained
- Any partial execution is clearly identified

### Compliance Validation

Verify:

- Approved JDK state or approved exception
- Unsupported JDK count remaining
- Endpoint coverage
- Unknown and not-inventory endpoints are separately reported, never counted compliant
- Evidence completeness
- Audit evidence package

**FACT:** Compliance improvement and audit readiness improvement were known outcomes, but original evidence is UNKNOWN.

## Result Interpretation and Closure

For every endpoint in the approved scope, record one terminal state: `COMPLIANT`, `APPROVED_EXCEPTION`, `FAILED`, `UNREACHABLE`, `SKIPPED`, or `UNKNOWN`. Reconcile these results to the target list and explain every non-compliant or unknown state. A successful Ansible summary alone does not close the change.

Close only when package and symlink checks, affected-application validation, scope reconciliation, service-health observation, rollback disposition, and evidence retention are complete. If any check is unavailable, record it as `UNKNOWN`, assign an owner, and leave the change open or follow the organization's exception process.

## Rollback Steps

Rollback is required whenever validation fails or application impact is unacceptable.

Before change:

- Preserve package state or package identifiers.
- Preserve symlink state.
- Preserve application runtime configuration.
- Define the endpoint scope for rollback.
- Obtain rollback approval according to change risk.

Rollback:

1. Stop the JDK standardization operation.
2. Identify all endpoints changed and their previous state.
3. Restore the authorized previous JDK package state.
4. Restore required symlinks.
5. Restore application runtime configuration if it changed.
6. Restart or validate affected services only through authorized procedures.
7. Verify the service or workload state.
8. Record partial or failed restoration.
9. Escalate unresolved compatibility or package dependencies.

**UNKNOWN:** Exact rollback implementation and previous state evidence.

## Approvals

The following approvals are required where applicable:

- Change authorization
- Platform team approval
- Application-owner approval
- Security or compliance approval
- Audit evidence approval
- Risk acceptance for unsupported JDK exceptions
- Out-of-hours or maintenance-window approval
- Rollback authorization

**UNKNOWN:** Which approval roles and systems were used historically.

## Escalation Criteria

Escalate when:

- Application runtime requirements are unknown.
- An endpoint is outside the authorized inventory scope.
- Unsupported JDK removal could affect a running service.
- Symlink state cannot be verified.
- Package integrity or repository source cannot be verified.
- An automation run has partial or unexpected failures.
- Multiple endpoints require exception handling.
- Rollback state is unavailable.
- Audit or compliance interpretation is uncertain.
- A known safe validation method is unavailable.
- 1000+ endpoint-scale execution reveals broad inconsistency.

**UNKNOWN:** On-call and management escalation paths.

## Closure Criteria

Close only after:

- Evidence is complete
- Validation passes or an approved exception is documented
- Remaining drift is measured and owned
- Rollback is complete or explicitly not required
- Compliance evidence is recorded
- Affected owners are notified
- Follow-up actions have owners and dates

**UNKNOWN:** Historical closure record and actual outcome evidence.

## Related Artifacts

- [JDK Fundamentals](../01-fundamentals/linux/jdk-lifecycle-management.md)
- [JDK Version Drift Troubleshooting](../02-troubleshooting/linux/jdk-version-drift.md)
- [JDK Version Drift Pattern](../05-patterns/configuration/jdk-version-drift.md)
- [Ansible JDK Automation](../07-automation/ansible-jdk-lifecycle-management.md)
- [Enterprise JDK Intelligence Record](../incidents/INC-2026-001-Enterprise-JDK-Lifecycle-Transformation.md)
