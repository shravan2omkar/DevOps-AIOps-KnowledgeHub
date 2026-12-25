# JDK Version Drift on Linux

## Record Status

- **Topic:** JDK version drift troubleshooting
- Scenario: KNOWN_FACT
- **Evidence status:** `KNOWN_FACT` technical guidance; no incident evidence supplied
- **Known scale:** More than 6000 managed Linux endpoints
- **Known solution type:** Ansible lifecycle automation
- **Related incident:** [INC-2026-001](../../incidents/INC-2026-001-Enterprise-JDK-Lifecycle-Transformation.md)

## Problem, Scope, and Impact

JDK drift is a difference between the approved JDK target state and the package, runtime, symlink, or exception state observed on an endpoint. A version difference alone is not proof of an incident or service impact.

Before diagnosis, record the affected service and endpoint scope, environment, first-observed time and time zone, reporter or alert, expected state source, and business/user impact. Mark unavailable information `UNKNOWN`. Start with authorized read-only checks; do not remove packages or change symlinks during evidence collection.

**UNKNOWN:** Whether any JDK drift or service impact occurred in the known transformation.

## Architecture and Runtime-Resolution Path

```mermaid
flowchart LR
    P[Approved JDK policy and exceptions] --> C[Compare observed state]
    S[Diagnostic shell] --> PATH[PATH lookup]
    PATH --> LINK[Symlink or alternatives resolution]
    LINK --> SHELLJAVA[Java binary selected by shell]
    A[Service, application, or container configuration] --> APPJAVA[Configured Java binary]
    APPJAVA --> PROC[Running application process]
    SHELLJAVA -. compare, do not assume same .-> PROC
    C --> PKG[Package and endpoint inventory]
    C --> LINK
    C --> APPJAVA
```

This is a conceptual comparison path, not a diagram of the known estate. It shows why the shell's `java` result and installed packages cannot alone prove which runtime an application process uses.

## Timeline

No incident timeline was supplied. For an investigation, record first symptom/alert time, each evidence collection time (ISO 8601 with time zone), relevant deployment or configuration changes, remediation/rollback times, and validation observation window. Do not infer event order from file timestamps or recollection alone.

## Symptoms

**ASSUMPTION:** The following may indicate JDK drift. They do not prove JDK drift without evidence.

- An application resolves a different JDK than expected.
- The installed JDK package state differs from the approved baseline.
- Unsupported JDK versions remain on endpoints.
- Java commands report different versions across similar endpoints.
- A service fails to start after an environment or package change.
- Application behavior differs across hosts.
- An audit inventory shows unexpected JDK versions.
- An automation execution reports exceptions or partial failures.
- A deployment succeeds on one host and fails on another.
- Symlinks point to unexpected JDK locations.

**UNKNOWN:** Whether any of these symptoms occurred in the known transformation.

## Common Failures

**ASSUMPTION:** These are common enterprise failure categories, not confirmed failures in this environment.

- A package remains installed after unsupported-JDK removal.
- A symlink or alternatives state does not match the approved JDK.
- The system JDK differs from the application-specific JDK.
- Environment variables override the expected JDK.
- A package installation succeeds but a dependent service is not restarted or validated.
- Automation completes successfully on a subset of endpoints.
- An endpoint is outside the automation inventory scope.
- Manual changes reintroduce drift after remediation.
- An application owner maintains a justified exception outside the central inventory.
- Package and runtime inventories disagree.

## Evidence

Collect evidence before drawing conclusions.

### Required Evidence

- Exact host or endpoint identifier
- Collection timestamp in ISO 8601 format with time zone
- Operating-system distribution and release
- Affected service/application and owner
- JDK inventory
- Approved JDK policy
- Package state
- Java executable resolved by the diagnostic shell
- Java executable used by the affected process, where safely available
- Symlink or alternatives state
- Service configuration
- Ansible execution record
- Change record
- Endpoint inventory scope
- Exception approvals
- Validation output

**UNKNOWN:** The actual evidence sources and output formats.

### Evidence That Alone Does Not Establish the Root Cause

- JDK package presence does not prove the application is using it.
- Java command output does not prove every Java application uses the same JDK.
- An automation success summary does not prove each endpoint or application is valid.
- A package removal report does not prove runtime symlinks were corrected.
- An audit inventory snapshot may be stale or incomplete.

## Commands

The checks below are read-only examples for an authorized host. Record the command, collection time, exit status, and output. **UNKNOWN:** Supported Linux distribution, package tools, service manager, and approved target JDK policy. Use only the package and service inspection method approved for that host.

### Discover Java Executables

```sh
command -v java
readlink -f "$(command -v java)"
java -version
```

**Expected output shape (illustrative placeholders, not captured host evidence):**

```text
<path found by this shell>
<canonical path resolved by readlink>
<vendor/version information printed by this Java implementation>
```

`command -v` identifies what this shell would run. `readlink -f` resolves the selected path when supported. `java -version` reports the binary's vendor and version; some implementations write this information to standard error. Compare the actual vendor, feature version, and patch level with the approved policy. The exact text and path are distribution-dependent.

**Interpretation:**

- No path and a non-zero exit status: this shell cannot find `java`; it does not prove no JDK is installed or used by a service.
- A resolved path outside the approved target: investigate `PATH`, alternatives, symlinks, and policy before changing anything.
- A version that matches policy: this confirms only the binary invoked by this shell at collection time.
- A `readlink` error: the path may not be a symlink, the utility may not support `-f`, or the path may have changed; collect the direct link and use the platform-approved resolver.

### Inventory JDK Files and Links

```sh
ls -l /usr/bin/java
ls -la /usr/lib/jvm
```

**Expected output shape:** A directory entry for `/usr/bin/java` (if present) and entries under `/usr/lib/jvm` (if that directory exists). The literal paths are common examples, not guaranteed locations. A link entry shows its link text and target; it does not prove that the target is approved or used by the application. Missing paths can be normal for a distribution that uses another layout.

### Inspect the Affected Process

```sh
readlink -f "/proc/<AUTHORIZED_PID>/exe"
```

Substitute a PID obtained from the approved service manager or observability source. Do not dump the full process environment or command line into tickets; they may contain credentials.

**Expected output shape:** The canonical executable path for that running process, if `/proc` access and `readlink -f` are available. Compare it with the approved service runtime. This does not establish application health, runtime support, JVM options, or dependencies. If the check is unavailable, obtain equivalent evidence through an approved service or endpoint-management tool and record the limitation.

### Inspect Relevant Service Configuration

Use the service-management commands approved for the Linux distribution and inspect only the relevant, redacted configuration fields. Check the launcher, configured executable, `JAVA_HOME`/`PATH` overrides, container image, or bundled runtime as applicable. Avoid commands that print all environment variables or unredacted command-line arguments.

**Expected output:** The approved source should identify the configured launch context or explicitly show that it is unavailable. A service being active is not proof that it uses the intended JDK.

### Package Inventory

Use the package manager or endpoint inventory approved for the distribution. Query installed JDK packages and versions; record the exact query and its exit status.

**Expected output:** Package names and versions, or an explicit no-match/unsupported result. Package names vary, so an empty result from an incomplete query is not proof that no Java runtime exists. Reconcile package-manager results with the authoritative endpoint inventory and runtime path.

### Ansible Execution Evidence

**UNKNOWN:** Playbook name, inventory name, output location, callback configuration, and expected result format.

Request the execution record that identifies:

- Target scope
- Matched hosts
- Successful hosts
- Failed hosts
- Skipped hosts
- Changed hosts
- Exceptions
- Task-level failures
- Start and completion status

## Expected Output

There is no original baseline or implementation record that defines literal output. The diagnostic result should be a host- and service-scoped comparison against:

- Approved JDK versions
- Required symlinks
- Target package state
- Authorized exceptions
- Application runtime requirements

For each endpoint, classify the result as `COMPLIANT`, `APPROVED_EXCEPTION`, `NONCOMPLIANT`, or `UNKNOWN`. Do not count `UNKNOWN` as compliant. Include the evidence source, timestamp, and policy version for each classification.

## Interpretation

### If Java Resolution Differs

Determine:

- Is the difference in package state or runtime selection?
- Is a service environment variable overriding the system JDK?
- Is an application-specific JDK used intentionally?
- Is the symlink approved or stale?
- Is the host in scope for standardization?

### If Unsupported JDKs Remain

Determine:

- Was the JDK intentionally excluded as an exception?
- Was automation execution successful on the host?
- Does a running application depend on the JDK?
- Did package removal fail or was it not attempted?
- Is the endpoint in the correct inventory group?

### If Symlink Validation Fails

Determine:

- Is the link missing, wrong, or expected to differ?
- Is the application using a package-independent JDK path?
- Did the automation preserve symlinks as designed?
- Does a rollback contain the previous link state?

**UNKNOWN:** Root-cause conclusion for every scenario.

## Hypothesis Table

These are investigation hypotheses, not confirmed causes. Use only the checks needed to distinguish them.

| Hypothesis | Evidence that would support it | Evidence that would weaken it | Safe next check |
|---|---|---|---|
| The interactive shell resolves a different JDK than the service | `command -v java` and the authorized process executable resolve to different paths | Both paths match the approved target and service runtime evidence | Compare the service launch configuration and process executable |
| Installed packages differ from policy | Package inventory shows an unapproved version with a current policy reference | Complete package inventory matches policy or an approved exception | Reconcile the host package report against the versioned policy |
| The application intentionally uses a private or bundled runtime | Service/container configuration points to an application-specific runtime | The configured and running executable matches the system JDK | Ask the application owner to confirm the declared runtime and supported policy |
| Automation did not cover or complete the endpoint | Host is absent, skipped, unreachable, or failed in the scoped Ansible result | Host-level execution record confirms successful tasks and post-change validation | Reconcile target inventory with per-host task results and timestamp |
| The observed inventory is stale or incomplete | Collection timestamp/source does not cover the host or current runtime | Fresh, authoritative host and process evidence agrees | Recollect using the approved inventory and host-level source |

No hypothesis becomes a confirmed finding until direct evidence supports it and contradictory evidence has been considered.

## Findings and Incident Status

- **Confirmed findings:** None for a specific endpoint; no host evidence was supplied.
- **Rejected hypotheses:** None; no case evidence was supplied to evaluate them.
- **Immediate mitigation:** No generic JDK change is prescribed. If a service is impaired, follow its approved incident and service-recovery procedure while preserving evidence.
- **Permanent fix:** Not determined. Select only after evidence identifies the cause, the application owner confirms runtime requirements, and a change is approved.
- **Confidence:** High for the general distinction between package, shell, and service runtime state; no confidence claim is made about a specific estate incident.
- **Unknowns:** Affected endpoints, user impact, timeline, policy/version, actual runtime, root cause, and implementation outcome.
- **Closure status:** Guidance record only; not an incident record or evidence of service restoration.

## GOAT Methodology

### Gather

Collect JDK package state, shell and service executable resolution, service configuration, symlink state, endpoint inventory, Ansible result, change record, approved policy, and exception evidence. Preserve source, collection timestamp/time zone, command or query, exit status, and redaction notes.

### Observe

Determine:

- Scope and affected endpoints
- User/business impact and affected workload
- Symptom consistency
- Endpoint state relative to policy
- Recent configuration or package changes
- Approved versus unapproved applications
- Time and environment of the observed drift

### Analyze

Evaluate:

- Package state
- Runtime selection
- Symlink state
- Application configuration
- Automation coverage
- Target-state policy
- Exception process
- Package source integrity
- Change sequencing

Do not mark a hypothesis as root cause without evidence.

### Take Action

This guide is diagnostic and does not authorize a production change. Before any separately approved remediation, require:

- A target allowlist and reconciled inventory scope
- Confirmed application/runtime requirements and owner approval
- Change approval, pre-change package/link/configuration capture, and rollback plan
- A representative canary or maintenance-window plan appropriate to the risk
- Expected result, stop condition, evidence/audit record, and recovery owner

Stop if requirements are unknown, the target set differs from the allowlist, package or symlink state cannot be restored, a canary fails, or unexpected service impact occurs. Do not remove an unsupported JDK solely because a package report labels it unsupported.

### Safe Next Action

For an authorized endpoint, collect a timestamped, read-only comparison of the approved policy, package inventory, shell-resolved Java path, and affected process executable. Redact sensitive identifiers before sharing. If the service runtime cannot be observed safely, record it as `UNKNOWN` and request the application owner's approved evidence source.

## Validation

After an approved change, validate independent layers; success in one does not substitute for the others:

- **Host state:** Package inventory matches policy, or each deviation is an approved exception; required links resolve to the approved targets.
- **Application state:** The affected service uses its declared runtime and its owner-approved health or smoke check passes.
- **Execution scope:** Ansible target, successful, failed, skipped, unreachable, and exception counts reconcile with the approved endpoint list; no endpoint is silently omitted.
- **Service/reliability state:** Relevant health signals and alerts remain within the service's established baseline during the approved observation window.
- **Control state:** A fresh inventory reports remaining drift and unknown endpoints; evidence is retained with policy version and collection time.

The exact acceptance values, health checks, and observation window are policy- and service-specific and remain **UNKNOWN** here. Do not claim completion where the result is unknown or unreconciled.

## Prevention

**FACT:** The known solution used automation and unsupported-JDK removal for standardization.

**ASSUMPTION:** Prevention can be strengthened through:

- Central JDK target-state policy
- Endpoint and application inventory
- Drift detection
- Continuous compliance reporting
- Symlink validation
- Approved exception management
- Controlled package repositories
- Phased automated change
- Auditable execution records
- Application-owner validation
- Time-bounded exceptions with owner, risk acceptance, and review date
- A drift report that distinguishes compliant, exception, noncompliant, and unknown states

**UNKNOWN:** Whether these controls were implemented.

## Escalation Criteria

Escalate when:

- Application compatibility is unknown.
- A JDK removal affects an unsupported or unowned service.
- Automation affects endpoints outside the approved scope.
- Symlinks cannot be verified.
- Multiple endpoints fail unexpectedly.
- Rollback is unavailable.
- Compliance or audit interpretation is uncertain.
- An exception cannot be approved.

## Related Incidents

- [INC-2026-001-Enterprise-JDK-Lifecycle-Transformation](../../incidents/INC-2026-001-Enterprise-JDK-Lifecycle-Transformation.md)

**UNKNOWN:** Other incidents involving JDK drift have not been supplied.

## Evidence Quality

### Known Facts

- This record provides general Linux JDK troubleshooting guidance; no specific endpoint or incident was investigated.
- The repository's transformation narrative is classified `RECONSTRUCTED`; its scale and outcome claims are not independently validated by this guide.

### Diagnostic Assumptions

- Symptoms, failure categories, and entries in the hypothesis table are possibilities to test, not findings about the known transformation.

### Missing Evidence

- Endpoint inventory, approved JDK policy/version, package output, service process/runtime evidence, Ansible execution, impact, timeline, and validation results.

### Confidence Limitations

- No root cause or service outcome can be assigned without host- and application-specific evidence.
- Linux commands and output shapes are illustrative and have not been run on a target distribution.

### Technical References

- [JDK lifecycle fundamentals](../../01-fundamentals/linux/jdk-lifecycle-management.md)
- [JDK version drift pattern](../../05-patterns/configuration/jdk-version-drift.md)
- [JDK standardization runbook](../../06-runbooks/jdk-standardization-runbook.md)
- [JDK compliance control](../../08-prevention/jdk-compliance-control.md)
