# HTTP 503 Service Unavailable

## Record Status

- Scenario: KNOWN_FACT
- Technology: HTTP, application services, gateways, load balancers
- Evidence state: General protocol and diagnostic guidance; no incident evidence supplied
- Test status: Commands are examples and have not been run against a target service
- Confidence: Status semantics are defined by RFC 9110; the status alone does not identify why the service is unavailable

## Problem Statement

RFC 9110 defines `503 Service Unavailable` for a server that is currently unable to handle a request, commonly because of temporary overload or scheduled maintenance. A `Retry-After` header may be present. The response does not prove that the application process is down; it may be produced by an edge, gateway, load balancer, or application.

## Symptoms

- The client receives HTTP 503 for some or all requests.
- The response may include `Retry-After`; record its value and source.
- Monitoring may show elevated 503 rate, reduced ready capacity, or increased queueing.

Treat these as observations. Do not infer overload, maintenance, or unhealthy backends without evidence.

## Impact and Scope

Record affected routes, regions, tenants or users, start time and time zone, baseline request/error rate, latency, request IDs, and recent changes. Measure impact from authorized service telemetry; do not infer customer or financial impact from a 503 alone.

## Request Path

```mermaid
flowchart LR
    U[Client] --> E[Edge or load balancer]
    E --> G[Gateway or ingress]
    G --> A[Ready application capacity]
    A --> D[Dependencies]
    E -. may return 503 .-> U
    G -. may return 503 .-> U
    A -. may return 503 .-> U
```

This is a conceptual path; it does not identify which layer returned a specific response.

## Evidence Collection

| Evidence | Source | What it can establish | Limitation |
|---|---|---|---|
| Status, `Retry-After`, timestamp, route, request ID | Authorized client/probe | Client-visible response and retry guidance | Does not identify the responding component |
| Ready endpoints and target membership | Load balancer, service discovery, orchestrator | Whether targets were registered/ready at collection time | A later snapshot may not reflect the failure time |
| Capacity, queue depth, concurrency, saturation | Service metrics | Whether resource pressure aligns with the time and scope | Correlation alone does not prove cause |
| Maintenance/change state | Approved change system | Whether planned work overlapped the symptoms | Time overlap alone is not proof |
| Application/dependency logs and traces | Service telemetry | Correlated rejection or dependency errors | Missing telemetry is not proof of health |

Capture source, collection time/time zone, and relevant change window. Redact cookies, tokens, user identifiers, and sensitive request data.

## Diagnostic Commands

Use only an authorized GET/health endpoint and namespace. In Windows PowerShell, invoke `curl.exe` explicitly:

```powershell
curl.exe --silent --show-error --dump-header - --output NUL --write-out "status=%{http_code}\n" "$env:APPROVED_URL"
```

**Expected output shape:** Response headers (possibly including `Retry-After`) and `status=<HTTP status>`, or a transport error if no HTTP response was received. This confirms only the requested endpoint's observation at that time.

For an authorized Kubernetes namespace:

```sh
kubectl get pods,svc,endpoints -n "$NAMESPACE"
kubectl get events -n "$NAMESPACE" --sort-by=.lastTimestamp
```

**Interpretation:** Compare ready endpoints and events with the affected time and change history. A ready pod list does not prove end-to-end availability; an empty endpoint list is evidence of current discovery state, not by itself the original cause. Use the approved service manager or telemetry platform for non-Kubernetes systems.

## Hypothesis Table

| Hypothesis | Supporting evidence | Evidence against | Safe next check |
|---|---|---|---|
| No eligible backend was available | Correlated endpoint/readiness data shows no targets for the route | Healthy targets served the same route at that time | Compare gateway target membership and service endpoints for the time window |
| Capacity pressure caused temporary rejection | Saturation, queueing, throttling, or capacity alerts align with the failing scope/time | Capacity stayed within baseline and no rejection evidence exists | Compare rate, concurrency, queue, and resource metrics against baseline |
| Planned maintenance or a controlled drain is active | Approved change record and target-drain evidence align with the response | No applicable maintenance/change evidence | Confirm maintenance state and expected retry guidance with the owner |
| A dependency prevented the service from accepting work | Correlated dependency errors or timeout evidence exists | Dependency calls were healthy for the same requests | Trace the affected request to its dependency boundary |
| The edge generated the response | Edge logs show local rejection or no upstream attempt | Correlated upstream response is the same 503 | Compare edge and upstream request records |

These remain hypotheses until evidence supports or rejects them.

## Safe Resolution

Do not “restore backend services” or scale/restart automatically based on a 503. Confirm ownership, target scope, capacity/maintenance policy, and change approval first. Any proposed action needs a rollback, expected result, stop condition, and audit trail. Respect service policy and `Retry-After`; do not use unbounded retries that could increase load.

## Recovery Validation

- The endpoint returns the service's expected response for the authorized test route.
- A critical user journey succeeds.
- Eligible backend capacity and dependency health are consistent with the service baseline.
- 503 rate, latency, saturation, and relevant alerts recover and remain stable during the approved observation window.
- Remaining capacity, maintenance, and retry risks are recorded.

HTTP 200 is not a universal success criterion; validate the endpoint contract and user journey.

## Prevention

- Monitor ready capacity, queue depth, saturation, and user-journey error rate.
- Alert on absent or insufficient endpoints and service-specific overload signals.
- Use bounded retries, backoff, and `Retry-After` handling appropriate to the client and service.
- Coordinate maintenance/draining with capacity and dependency checks.
- Test failover and overload behavior in a controlled environment.

## Evidence Quality

### Known Facts

- `503` is an HTTP status for a server currently unable to handle a request; temporary overload and maintenance are examples in RFC 9110.
- A `Retry-After` header may be supplied.
- This page is general guidance; no specific incident, service impact, or root cause is documented.

### Diagnostic Assumptions

- Backend readiness, capacity, maintenance, dependencies, and edge behavior are candidate areas to investigate, not confirmed causes.

### Missing Evidence

- Actual response headers, affected route/scope, endpoint state at failure time, metrics, logs, changes, and recovery results.

### Confidence Limitations

- A 503 alone cannot identify its source or prove overload, maintenance, or backend failure.
- Commands and output descriptions are illustrative and environment-dependent.

### Technical References

- [RFC 9110, section 15.6.4: 503 Service Unavailable](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.4)
- [HTTP 503 knowledge record](../knowledge/http-errors/503-Service-Unavailable.md)
