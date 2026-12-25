# HTTP 500 Internal Server Error

## Record Status

- Scenario: KNOWN_FACT
- Technology: HTTP, application services, gateways
- Evidence state: General protocol and diagnostic guidance; no incident evidence supplied
- Test status: Commands are examples and have not been run against a target service
- Confidence: Status semantics are defined by RFC 9110; no specific root cause can be inferred from the status alone

## Problem Statement

RFC 9110 defines `500 Internal Server Error` as a server encountering an unexpected condition that prevented it from fulfilling the request. The response identifies what the client received, not which component failed or why. A gateway, application, or another server in the request path may have generated the response.

## Symptoms

- A client or monitoring probe receives HTTP 500.
- Some or all requests fail, possibly for only one route or operation.
- Application or gateway logs may contain a correlated error, but this must be verified.

These are investigation signals, not proof of an application exception, database failure, or deployment fault.

## Impact and Scope

Before diagnosis, record the affected user journey, route, region, time range and time zone, request/trace identifier, response rate, baseline, and any recent changes. Measure customer or business impact from service telemetry or authorized reports; do not infer it from the status code.

## Request Path

```mermaid
flowchart LR
    U[Client or probe] --> E[Edge, gateway, or proxy]
    E --> A[Application service]
    A --> D[Database or dependency]
    E -. response may be generated here .-> U
    A -. response may be generated here .-> E
    D -. failure may affect application response .-> A
```

This is a conceptual path only. It does not show the actual topology or establish which component generated a response.

## Evidence Collection

| Evidence | Source | What it can establish | Limitation |
|---|---|---|---|
| Status, timestamp, route, request/trace ID | Authorized client or monitoring probe | What the client observed and when | Does not locate the failing component |
| Edge/gateway access and error logs | Gateway or ingress | Routing result and upstream response/error, if logged | A missing entry may reflect sampling or a different path |
| Application logs and traces | Application telemetry | Correlated exception or dependency call, if trace context matches | An uncorrelated error is not proof for this request |
| Dependency health and latency | Database/dependency telemetry | Whether a dependency was unhealthy in the same scope/time | Correlation alone does not prove causation |
| Deployment/configuration history | Approved change system | Changes near the start of symptoms | Temporal proximity alone does not prove the change caused it |

Preserve collection source and time zone. Redact tokens, cookies, personal data, and sensitive request fields.

## Diagnostic Commands

Use only authorized, read-only checks and an approved GET/health endpoint. In Windows PowerShell use `curl.exe` explicitly; `curl` may resolve to a PowerShell alias. Response headers can contain cookies or other sensitive values.

```powershell
curl.exe --silent --show-error --dump-header - --output NUL --write-out "status=%{http_code}\n" "$env:APPROVED_URL"
```

**Expected output shape:** Response headers and a final `status=<HTTP status>` line. The code may be 500, another status, or the request may fail before receiving an HTTP response. This checks only the requested endpoint and time; it does not identify a root cause or validate a critical user journey.

For an authorized Linux service, query only the relevant unit and time range:

```sh
journalctl -u "$SERVICE_UNIT" --since "$START_TIME" --no-pager
```

For an authorized Kubernetes namespace:

```sh
kubectl get pods,svc,endpoints -n "$NAMESPACE"
kubectl logs "deploy/$DEPLOYMENT" -n "$NAMESPACE" --since=15m
```

**Interpretation:** Match the time range and request/trace ID across layers. A correlated application exception supports an application hypothesis; an uncorrelated log line does not. Healthy pods or a successful health endpoint do not prove the affected user journey works. Review command output for secrets before sharing it.

## Hypothesis Table

| Hypothesis | Supporting evidence | Evidence against | Safe next check |
|---|---|---|---|
| Application request path raised an exception | Correlated trace/log shows an exception for the failing request | Matching request completes through the application with no error | Inspect the same request ID across application logs and traces |
| A dependency contributed to the failure | Correlated dependency timeout/error and matching latency or availability change | Dependency request succeeded for the same trace and time | Compare dependency spans, health, and application error |
| Edge or gateway generated/transformed the response | Edge log identifies a local error or upstream response differs from client response | Upstream and client responses match across correlated records | Compare edge and upstream status for the same request |
| A recent configuration/deployment contributed | Symptoms begin after a scoped change and affected routes/instances align | Failures predate the change or unaffected cohorts show the same behavior | Compare change timeline and a controlled unaffected cohort |

No hypothesis is confirmed by the HTTP 500 alone.

## Safe Resolution

No universal fix is appropriate. Follow the service owner's incident/change process and select an action only after evidence supports a finding. Require a defined target, approval, expected result, stop condition, rollback, and audit record. Do not repeatedly restart services or alter dependencies based only on the status code.

## Recovery Validation

Use independent signals and service-defined acceptance criteria:

- The affected endpoint returns its contractually expected status; do not assume every successful journey must return HTTP 200.
- A critical user journey succeeds with an authorized test.
- Correlated application and dependency health recover.
- The 500 rate and latency return to the established baseline over the approved observation window.
- No matching alert or recurring failure remains; retain timestamps, request IDs, and results.

## Prevention

- Add correlation IDs and useful, redacted error telemetry across edge, application, and dependency layers.
- Alert on error-rate and user-journey objectives with scope and baseline.
- Test dependencies and route behavior before deployment.
- Use staged changes and tested rollback procedures.
- Review recurring confirmed causes and assign control owners.

## Evidence Quality

### Known Facts

- `500` is an HTTP status defined by RFC 9110 for an unexpected server condition preventing request fulfillment.
- This page is general guidance; no specific incident, outage, impact, or root cause is documented.

### Diagnostic Assumptions

- A 500 may be generated by different server-side components in a request path.
- The listed symptoms and hypotheses are possibilities that require correlated evidence.

### Missing Evidence

- Affected service, route, users, time range, logs, traces, metrics, changes, and recovery results.

### Confidence Limitations

- The response status alone cannot identify the failing component or prove a cause.
- Commands and output descriptions are illustrative and environment-dependent.

### Technical References

- [RFC 9110, section 15.6.1: 500 Internal Server Error](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.1)
- [HTTP 500 knowledge record](../knowledge/http-errors/500-Internal-Server-Error.md)
