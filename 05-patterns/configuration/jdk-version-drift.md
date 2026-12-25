# Failure Pattern: JDK Version Drift

## Pattern ID

**UNKNOWN:** Assign a stable internal pattern ID after schema approval.

## Pattern Status

- **Evidence level:** Pattern guidance based on general enterprise engineering reasoning
- **Known transformation context:** Linux; 6000+ endpoints; Ansible JDK lifecycle standardization
- **Confirmed incident evidence:** UNKNOWN

## Failure Pattern

JDK version drift occurs when endpoint JDK package state, resolved Java runtime, symlink state, application configuration, or policy exceptions become inconsistent across a managed estate.

The pattern can develop through:

- Manual JDK installation or removal
- Partial automation execution
- Endpoint outside inventory scope
- Unsupported JDK reinstallation
- Incorrect runtime selection
- Symlink changes
- Application-specific configuration drift
- Insufficient exception governance
- Missing drift detection

**FACT:** The known environment managed multiple JDK versions manually across more than 6000 Linux endpoints.

**FACT:** Ansible was used to remove unsupported JDK versions and preserve symlinks as part of standardization.

**UNKNOWN:** Which of the above mechanisms caused drift in the known environment.

## Typical Preconditions

**ASSUMPTION:** A drift pattern is more likely when:

- JDK state is not centrally inventoried.
- Approved JDK versions are not defined clearly.
- Automation is not run continuously or in a governed lifecycle.
- JDK exceptions are tracked outside inventory systems.
- Application ownership is unclear.
- Package changes are manual or inconsistent.
- Runtime selection is not validated separately from package installation.
- Symlink state is not monitored.
- Compliance evidence is collected only after a change is requested.

**UNKNOWN:** Whether these preconditions existed.

## Early Warning Signs

**ASSUMPTION:** The following can indicate emerging drift:

- Similar endpoints resolve different Java runtimes.
- Unsupported JDK packages remain installed.
- Endpoint inventory differs from automation inventory.
- An application uses a JDK outside its declared requirement.
- Symlinks differ across otherwise similar hosts.
- Ansible exception lists grow.
- Audit inventory findings recur.
- Manual JDK changes are observed.
- Endpoint ownership information is missing or stale.
- Package installation and runtime validation disagree.

**UNKNOWN:** Which warnings were observed.

## Detection Methods

### Package-State Detection

Compare endpoint package inventory with an approved JDK policy.

**UNKNOWN:** Package inventory source and distribution-specific implementation.

### Runtime Detection

Record which Java executable is resolved for commands and services.

**UNKNOWN:** Exact runtime introspection method for the estate.

### Symlink Detection

Compare required symlinks with approved state.

**FACT:** Symlink preservation was a known requirement.

**UNKNOWN:** Existing symlink inventory or validation mechanism.

### Application-State Detection

Identify application-specific JDK requirements and resolved runtime state.

**UNKNOWN:** Application inventory and runtime declarations.

### Automation Coverage Detection

Compare endpoint management scope with automation inventory.

**UNKNOWN:** Existing Ansible inventory or coverage metrics.

### Compliance Detection

Map JDK state to the relevant compliance control and exception register.

**UNKNOWN:** Compliance framework and control details.

## Operational Impact

### Potential Impact Categories

**ASSUMPTION:** JDK drift may cause:

- Application startup failure
- Deployment inconsistency
- Security exposure
- Unsupported runtime operation
- Failed Java command execution
- Inconsistent application behavior
- Increased support effort
- Audit findings
- Delayed remediation
- Manual recovery work

**UNKNOWN:** Whether these impacts occurred and to what extent.

### Known Business Outcomes

**FACT:** Standardization and compliance/audit-readiness improvement are reported outcomes.

**FACT:** More than 1000 engineering hours are reported as saved annually.

**FACT:** The initiative was part of 37 continuous improvement initiatives.

**UNKNOWN:** Business and technical baseline measurements.

## Human Errors

### Relevant Human-Error Scenarios

**ASSUMPTION:** The following are possible human-error scenarios.

- Installing the wrong JDK version
- Removing a JDK still used by an application
- Updating only the system symlink while the application uses an isolated runtime
- Running automation against the wrong inventory
- Using an old inventory scope
- Creating an undocumented exception
- Restoring a link manually to an unsupported JDK
- Failing to validate application startup
- Recording a successful package operation without resolving runtime state
- Updating package state but omitting required audit evidence

**UNKNOWN:** Whether any scenario occurred.

## Prevention Controls

### Preventive Controls

1. Define an approved JDK policy.
2. Maintain an authoritative endpoint inventory.
3. Maintain application JDK requirements and ownership.
4. Use governed package repositories.
5. Use scoped, idempotent automation.
6. Validate package and runtime state independently.
7. Preserve symlinks according to a defined target state.
8. Require documented exceptions.
9. Monitor drift after remediation.
10. Produce auditable execution evidence.
11. Define rollback and failure escalation rules.
12. Validate application compatibility in approved test scopes.

**FACT:** The known Ansible approach included JDK discovery, approved package management, unsupported-JDK removal, symlink preservation, and installation validation.

**UNKNOWN:** Which preventive controls existed before or after the transformation.

## Remediation Logic

Before remediation:

- Identify the affected endpoint and service.
- Compare package state with the approved policy.
- Verify application and runtime requirements.
- Confirm symlink state.
- Check automation scope and exceptions.
- Obtain authorization.
- Define and preserve rollback state.

After remediation:

- Validate package state.
- Validate runtime resolution.
- Validate required symlinks.
- Validate application startup or appropriate workload behavior.
- Record success, failure, and exception evidence.
- Update the endpoint inventory and compliance report.

**UNKNOWN:** Original remediation logic and evidence.

## Related Incidents

- [INC-2026-001-Enterprise-JDK-Lifecycle-Transformation](../../incidents/INC-2026-001-Enterprise-JDK-Lifecycle-Transformation.md)

**UNKNOWN:** Additional real incidents associated with JDK drift.
