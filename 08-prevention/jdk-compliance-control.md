# JDK Compliance Control

## Control Purpose

Define the expected prevention and detection controls for enterprise JDK lifecycle management on Linux.

**FACT:** The known transformation covered more than 6000 endpoints, used Ansible automation, removed unsupported JDK versions, preserved symlinks, standardized JDK state, and improved compliance and audit readiness.

**UNKNOWN:** Exact control framework, implementation, metrics, monitoring platform, and alert routes.

## Failure Modes Prevented

### 1. Unsupported JDK Deployment

Prevent or detect endpoints using JDK versions outside approved policy.

**FACT:** Unsupported JDK removal was part of the known automation approach.

**UNKNOWN:** Approved JDK versions and unsupported-JDK definition.

### 2. JDK Version Drift

Prevent endpoint JDK state from diverging from the approved target state.

**ASSUMPTION:** Drift could be detected through inventory, package state, runtime resolution, and symlink checks.

**UNKNOWN:** Existing detection implementation.

### 3. Incorrect Runtime Selection

Prevent a service or command from resolving an unintended JDK.

**FACT:** Symlink preservation was an explicit requirement.

**UNKNOWN:** Runtime selection and application validation details.

### 4. Incomplete Remediation

Prevent a successful automation summary from masking failed or skipped endpoints.

**ASSUMPTION:** Endpoint-level reconciliation is required.

**UNKNOWN:** Historical result reconciliation.

### 5. Audit Evidence Gaps

Prevent JDK lifecycle decisions and outcomes from lacking traceable evidence.

**FACT:** Audit readiness improvement was reported.

**UNKNOWN:** Evidence retention and control mapping.

### 6. Uncontrolled Exceptions

Prevent approved exceptions from becoming permanent, undocumented drift.

**UNKNOWN:** Exception process.

### 7. Reintroduction of Unsupported JDKs

Prevent unsupported JDK packages or runtime links from returning after remediation.

**ASSUMPTION:** Continuous inventory and remediation or drift detection is required.

**UNKNOWN:** Whether post-remediation drift control existed.

## Monitoring

### Required Monitoring Inputs

**ASSUMPTION:** A mature control should monitor:

- Endpoint inventory coverage
- Installed JDK package state
- Java executable resolution
- Symlink state
- Unsupported JDK count
- Exception count and age
- Automation success and failure count
- Endpoint ownership completeness
- Package repository state
- Application runtime declarations
- Remediation backlog

**UNKNOWN:** Current monitoring sources and data owners.

### Monitoring Integrity

A monitoring dashboard must distinguish:

- Compliant state
- Approved exception state
- Unsupported or noncompliant state
- Unknown or not-inventory state
- Automation failure state
- Validation pending state

Unknown state must not be counted as compliant.

## Alerting

### Recommended Alert Categories

- Unsupported JDK detected
- JDK policy mismatch
- Automation failure across a threshold
- Endpoint unreachable or skipped
- Symlink mismatch
- Runtime mismatch
- Inventory gap
- Exception approaching or past approval expiry
- Compliance evidence missing
- Audit package incomplete

**UNKNOWN:** Thresholds, because no operational values were supplied.

### Alert Quality Requirements

Every alert should include:

- Endpoint or application scope
- Policy condition
- Observed state
- Confidence
- Evidence source
- Change state
- Exception status
- Owner
- Recommended next step
- Required approval
- Runbook reference

**UNKNOWN:** Existing alert implementation.

## Reporting

### Enterprise JDK Compliance Report

A report should cover:

- Endpoints in scope
- Endpoint inventory coverage
- Approved JDK state
- Unsupported JDK state
- Exception state
- Unknown state
- Symlink validation state
- Automation success, failure, and skipped status
- Remediation status
- Last evidence date
- Policy version
- Evidence source
- Report owner
- Open risks

**UNKNOWN:** Reporting platform and actual report contents.

### Savings Reporting

**FACT:** More than 1000 engineering hours are reported as saved annually.

**UNKNOWN:** Savings measurement method, baseline, period, hourly cost, and confidence.

A credible savings report should distinguish:

- Manual engineering hours before
- Automated engineering hours after
- JDK lifecycle cycles
- FTE impact
- Avoided effort
- Incident avoidance
- Projected versus realized savings
- Measurement uncertainty

Do not present an unverified savings estimate as a proven financial result.

## Compliance Validation

### Control Objectives

- Establish an approved JDK target state.
- Ensure unsupported JDK removal or approved exception.
- Preserve required symlinks.
- Maintain endpoint inventory coverage.
- Preserve evidence.
- Detect drift.
- Assign remediation ownership.
- Produce audit evidence.

**UNKNOWN:** Specific compliance framework or control IDs.

### Evidence for Compliance Validation

- Policy definition
- Endpoint inventory
- JDK package inventory
- Runtime and symlink validation
- Exception register
- Ansible execution evidence
- Remediation evidence
- Remaining drift report
- Change approvals
- Audit sampling result
- Control-owner attestation

**UNKNOWN:** Whether these evidence sources exist.

### Validation Question

Does the evidence prove that every endpoint is approved, excepted, or UNKNOWN?

A compliant report must never label UNKNOWN endpoints as compliant.

## Ownership

### Recommended Ownership Model

- **Platform team:** JDK policy, automation, inventory, evidence platform
- **Linux engineering:** Endpoint operation and package state
- **Application teams:** Runtime compatibility and application validation
- **Security team:** Unsupported JDK risk and exception policy
- **Compliance or audit team:** Control interpretation and evidence requirements
- **Engineering leadership:** Risk acceptance and improvement prioritization
- **Automation owner:** Reliability and rollback
- **Service owners:** Runtime impact and validation

**UNKNOWN:** Actual owners and responsibilities.

## Control Metrics

**UNKNOWN:** Any historical metric values. The following are definitions that require a baseline:

- Percentage of endpoints with known JDK state
- Percentage of endpoints compliant with approved JDK policy
- Percentage of endpoints with approved exceptions
- Percentage of endpoints with UNKNOWN state
- Unsupported JDK count
- Drift count
- Ansible automation coverage
- Automation success rate
- Remediation age
- Exception age
- Recurrent drift count
- Audit evidence completeness
- Symlink validation coverage
- Application validation coverage

Do not fabricate target values or current values.

## Control Effectiveness Review

Effectiveness is demonstrated when evidence shows:

- The original failure mode is prevented or detected promptly.
- The control covers the intended endpoint population.
- Exceptions are legitimate and owned.
- Drift is measured after remediation.
- Unsupported JDK instances are remediated or escalated.
- Symlinks are preserved or approved changes are validated.
- Compliance evidence is reproducible.
- Savings claims can be reconciled.

**UNKNOWN:** Whether these tests occurred.

## Related Artifacts

- [JDK Pattern](../05-patterns/configuration/jdk-version-drift.md)
- [JDK Runbook](../06-runbooks/jdk-standardization-runbook.md)
- [Ansible JDK Automation](../07-automation/ansible-jdk-lifecycle-management.md)
- [Enterprise JDK Intelligence Record](../incidents/INC-2026-001-Enterprise-JDK-Lifecycle-Transformation.md)
