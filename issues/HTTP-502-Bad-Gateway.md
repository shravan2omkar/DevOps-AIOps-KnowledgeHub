# HTTP 502 Bad Gateway

## Metadata

- Scenario: KNOWN_FACT
- Category: Application Availability
- Severity: Assess from measured user/service impact; not implied by the status
- Status: General diagnostic guidance
- Evidence State: No original incident evidence supplied
- Test Status: Commands are examples and have not been run against a target service

## Problem Statement

RFC 9110 defines `502 Bad Gateway` for a server acting as a gateway or proxy that received an invalid response from an inbound server while attempting to fulfill a request. The status identifies what the client received; it does not establish whether the proxy, upstream, or a dependency is the root cause.

## Symptoms

- Client receives `502 Bad Gateway`.
- Login, API, or transaction requests fail.
- A gateway or reverse proxy cannot obtain a valid response from an upstream.
- Monitoring shows elevated 502 rate or failed user journeys.

## Impact and Scope

Measure affected routes, users, regions, error rate, latency, and time range. Potential business or customer impact must be supported by service telemetry or authorized reports; do not infer impact from a 502 alone.

## Request Path

```mermaid
flowchart LR
    U[User] --> LB[Load Balancer or Gateway]
    LB -->|Valid request| P[Proxy or Ingress]
    P -->|Upstream request| APP[Application]
    APP --> DB[(Database)]
    APP --> DEP[External Dependency]
```

This is a conceptual path only. It does not establish which component returned an observed 502.

## Evidence Collection

| Evidence | Example source | What it can establish | Limitation |
|---|---|---|
| Edge and gateway logs | Nginx, HAProxy, ingress, load balancer | Identify request, selected upstream, and reported response/error | Does not alone prove upstream root cause |
| Application logs/traces | Service telemetry | Correlated upstream handling and dependency activity | Uncorrelated events are not proof for this request |
| Endpoint/readiness state | Service discovery or Kubernetes API | Target membership and readiness at collection time | Snapshot may not represent the failure time |
| Network and DNS evidence | Approved resolver, route, firewall, and connection telemetry | Whether name/connectivity observations align | A successful ping does not prove the application port works |
| Metrics | Error rate, latency, saturation, target health | Scope and baseline comparison | Correlation is not causation |
| Change history | Deployment, configuration, DNS, certificate, scaling | Changes near symptom onset | Time proximity alone does not confirm cause |

Record request/trace ID, timestamp/time zone, source, and collection period. Redact credentials, cookies, tokens, and sensitive request fields.

### Request check from Windows PowerShell

Use only an authorized, safe GET/health endpoint. Invoke `curl.exe` to avoid the Windows PowerShell `curl` alias. Headers can contain sensitive data.

```powershell
curl.exe --silent --show-error --dump-header - --output NUL --write-out "status=%{http_code}\n" "$env:APPROVED_URL"
```

**Expected output shape:** Response headers and `status=<HTTP status>`, or a transport error without an HTTP status. Compare the observed edge status to an upstream observation for the same request and time; do not treat this check as root-cause evidence.

### Linux or Nginx

```bash
journalctl -u nginx --since "$START_TIME" --no-pager
curl -sS -D - -o /dev/null --write-out 'status=%{http_code}\n' "$APPROVED_UPSTREAM_URL"
```

Record the exact time range and redact sensitive log/header values. A direct upstream request may use a different network path from the gateway.

### Kubernetes

```bash
kubectl get pods -n <namespace>
kubectl get svc,endpoints -n <namespace>
kubectl describe ingress <ingress-name> -n <namespace>
kubectl logs deploy/<deployment-name> -n <namespace> --since=30m
kubectl get events -n <namespace> --sort-by=.lastTimestamp
```

Run only against an authorized namespace. Treat logs and resource descriptions as potentially sensitive; redact before sharing.

### Network and DNS

```bash
curl -sv --connect-timeout 5 https://<application-host>/health
getent hosts <application-host>
```

These commands are environment examples. A DNS result or successful TCP/HTTP probe must be correlated to the gateway's actual upstream target and time.

## Hypothesis Table

| Hypothesis | Evidence supporting | Evidence against | Next test |
|---|---|---|---|
| No valid upstream response reached the gateway | Correlated gateway log records connection refusal, reset, invalid response, or no healthy target | Same request succeeds to the selected upstream and matches the gateway response | Compare gateway/upstream logs, target, time, and request ID |
| Upstream target/port configuration is inconsistent | Configured target differs from the service's declared port or route | Target and port match a successful comparison request | Compare approved gateway and service configuration without changing it |
| Name resolution or service discovery returned an unintended target | Gateway-side resolver/discovery evidence differs from the approved record | Gateway and service discovery agree for the affected time | Inspect resolver/discovery evidence at the gateway boundary |
| Application or dependency failure contributed | Correlated upstream trace shows application/dependency error | Upstream handled the same request successfully | Follow the trace through application and dependency spans |
| Recent deployment/configuration change contributed | Scoped failures begin after change and affected cohort aligns | Failures predate change or unaffected cohort shows same behavior | Compare change timeline, canary, and unaffected cohort |

These are hypotheses only. Neither a 502 nor a single failed health check establishes root cause.

## Safe Resolution

Use the minimum approved action supported by correlated evidence. Require authorization, a scoped target allowlist, a defined expected result and stop condition, rollback, and audit evidence. If a change is suspected, use the service's approved rollback/canary process only after evidence and change ownership are confirmed. Do not repeatedly restart services or alter DNS/firewall/ports speculatively.

## Recovery Validation

- The expected endpoint status is restored for the affected route.
- A critical user journey succeeds.
- Gateway and upstream evidence agree for correlated test requests.
- 502 rate and latency return to the established baseline during the approved observation window.
- Relevant dependency/readiness alerts recover; residual risks and remaining target gaps are recorded.

## Prevention

| Control | Purpose | Owner | Test Status |
|---|---|---|---|
| Gateway/upstream correlation and error-rate alert | Detect scoped failure and preserve request path evidence | Assign locally | Not supplied |
| Readiness and endpoint validation | Keep ineligible targets out of rotation | Assign locally | Not supplied |
| Pre-deployment route/port and dependency check | Detect configuration mismatch before rollout | Assign locally | Not supplied |
| Bounded timeout/retry and circuit behavior | Limit cascading failure without amplifying load | Assign locally | Not supplied |
| Change validation and rollback evidence | Detect and recover from a confirmed change-related fault | Assign locally | Not supplied |

## Closure Checklist

- [ ] Request ID and timestamp retained.
- [ ] User impact scope measured.
- [ ] Edge, upstream, and dependency evidence reviewed.
- [ ] Hypotheses separated from findings.
- [ ] Fix approved and validated.
- [ ] Rollback and residual risk documented.
- [ ] Prevention owner and due date assigned.

## Screenshot or Infographic Guidance

Capture or create:

- Gateway 502 metric with start and recovery time.
- Gateway log showing upstream target and error.
- Kubernetes pod, service, endpoints, and event evidence if applicable.
- Application dependency error evidence.
- Mermaid request-path and closure diagram.
- Redacted screenshot callouts with source and UTC time.

## Automation Opportunity

YES — Detection and evidence collection may be automated. Production remediation requires approval until guardrails and rollback are proven.

## Evidence Quality

### Known Facts

- `502` is defined by RFC 9110 for a gateway/proxy receiving an invalid response from an inbound server while trying to fulfill a request.
- This page is general guidance; no incident evidence or service outcome is supplied.

### Diagnostic Assumptions

- Backend availability, port/routing, DNS/discovery, application/dependency behavior, and changes are candidate areas; none is a confirmed cause here.

### Missing Evidence

- Affected service and user scope, correlated edge/upstream logs, trace/request IDs, baseline metrics, change evidence, and recovery results.

### Confidence Limitations

- Status and generic command output cannot identify the failing layer without correlation.
- Diagnostic commands are examples and have not been run against a target environment.

### Technical References

- [RFC 9110, section 15.6.3: 502 Bad Gateway](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.3)
- [HTTP 502 knowledge record](../knowledge/http-errors/502-Bad-Gateway.md)
