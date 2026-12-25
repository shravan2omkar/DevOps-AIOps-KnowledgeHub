# Incident-002: HTTP 502 Outage

## Metadata

- Scenario: RECONSTRUCTED
- Severity: Not supplied; assign before publication.
- Status: Draft — original evidence incomplete
- Evidence State: Existing narrative is a reconstruction, not a verified incident record.
- Last Reviewed: 2026-12-11

> This record must not be presented as an actual incident because source logs, timestamps, dashboards, approvals, and original operator evidence were not supplied.

## Incident Summary

A reconstructed HTTP 502 scenario states that users experienced unavailable application access. The supplied narrative reports a pod in `CrashLoopBackOff` and a database connection failure, followed by configuration correction and service recovery.

## Architecture

```mermaid
flowchart LR
    U[Users] --> LB[Load Balancer]
    LB --> ING[Ingress or Reverse Proxy]
    ING --> SVC[Kubernetes Service]
    SVC --> POD[Application Pod]
    POD --> DB[(Database)]
```

## Context and Impact

- **Environment:** Not supplied.
- **Application:** Not supplied.
- **Detection:** Monitoring alert or report described; exact alert and time missing.
- **Business impact:** Login and application availability were affected; financial and customer scope are unknown.
- **Technical impact:** HTTP 502 responses were returned to users.

## Reconstructed Timeline

| Phase | Reconstructed event | Evidence required |
|---|---|---|
| Detection | Users reported availability failure | Alert or ticket timestamp |
| Investigation | Pod state was checked | `kubectl get pods` output |
| Finding | Pod reported `CrashLoopBackOff` | Pod events and restart count |
| Investigation | Application log showed database connection failure | Application log and request ID |
| Resolution | Database configuration was corrected | Configuration diff and approval |
| Recovery | Deployment was restarted | Kubernetes rollout history |
| Validation | HTTP request returned 200 | UTC request and monitoring evidence |

## Evidence Inventory

| Evidence ID | Type | What it supports | What it does not prove |
|---|---|---|---|
| EV-01 | Pod state | A pod was not serving normally | It does not identify the root cause alone |
| EV-02 | Database connection log | Database connectivity or credentials were an active failure hypothesis | It does not prove incorrect credentials by itself |
| EV-03 | Configuration change | A configuration correction occurred, per narrative | Diff and approvals were not supplied |
| EV-04 | HTTP 200 check | A point-in-time recovery signal | It does not prove sustained recovery |

## GOAT Investigation

### Gather

- Pod state and restart count.
- Pod events and application logs.
- Database reachability and authentication logs.
- Secret and configuration references.
- Deployment and configuration change history.
- 502 metrics and failed user journey evidence.

### Observe

- Scope: login failure and application outage are stated, but affected user count is unknown.
- Timing: exact start, detection, mitigation, and recovery timestamps are missing.
- Scope of failure: pod-level versus all replicas is unknown.

### Analyze

| Hypothesis | Supporting narrative | Missing evidence | Confidence |
|---|---|---|---|
| Database credentials incorrect | Database connection failure reported | Correct versus incorrect secret comparison | Low |
| Database unreachable | Application could not connect | DNS, route, port, and database log evidence | Low |
| Database configuration wrong | Pod failed after connection error | Diff and environment configuration | Low |
| Application startup failure from another cause | Pod crashed | Container startup and application logs | Low |

A `CrashLoopBackOff` state is a symptom, not a root cause. Database connection failure narrows the likely dependency area but does not prove the credential was incorrect.

### Take Action

The reconstructed narrative says configuration was updated and the deployment restarted. Before accepting this as a real resolution, verify:

- Which secret or configuration changed.
- Whether the value was validated before rollout.
- Which approval applied.
- Whether rollout completed all replicas.
- Whether rollback was possible and tested.

## Root Cause

- **Suggested technical cause:** Database connectivity or credential configuration prevented application startup.
- **Confirmed technical cause:** Not confirmed from supplied evidence.
- **Process cause:** Not supplied.
- **Human cause:** Wrong database secret or configuration is a hypothesis only.

## Resolution

- **Immediate fix:** Update database configuration and restart the deployment, according to the reconstruction.
- **Permanent fix:** Pre-deployment secret and database connectivity validation.
- **Rollback:** Not supplied.

## Validation

The narrative reports HTTP 200. Required original evidence for closure includes:

- UTC request timestamp.
- HTTP response headers and body status.
- Login or critical transaction result.
- Stable pod readiness and restart count.
- 502 metric return to baseline.
- Database connection metric and application health.

```mermaid
flowchart TD
    A[HTTP 502] --> B[Pod CrashLoopBackOff]
    B --> C[Database connection hypothesis]
    C --> D[Configuration evidence needed]
    D --> E[Corrected configuration]
    E --> F[Restart and rollout]
    F --> G[HTTP 200 plus user journey]
```

## Prevention

| Control | Owner | Due Date | Status |
|---|---|---|---|
| Pre-deployment secret validation | Not supplied | Not supplied | Proposed |
| Database connectivity startup check | Not supplied | Not supplied | Proposed |
| Rollout readiness gate | Not supplied | Not supplied | Proposed |
| 502 and failed-login alert | Not supplied | Not supplied | Proposed |

## Leadership and Lessons

- Crash state, application log, and dependency log should be gathered together before changing configuration.
- Secret rotation and deployment should have auditable validation.
- Closure requires sustained service and user-journey evidence, not a single HTTP 200 response.
- Any blame analysis must consider approvals, tooling, workload, and system safeguards.

## Closure Status

**NOT CLOSED:** Original evidence and exact resolution evidence are missing.

Required before closure:

- [ ] Real or authorized evidence archive
- [ ] Exact timeline
- [ ] Verified technical root cause
- [ ] Confirmed permanent fix
- [ ] Sustained validation evidence
- [ ] Prevention owner and due date
- [ ] Residual risk