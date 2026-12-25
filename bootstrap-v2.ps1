[CmdletBinding(SupportsShouldProcess = $true, ConfirmImpact = 'High')]
param(
    [switch]$AllowOverwrite
)

$ErrorActionPreference = 'Stop'
$repositoryRoot = $PSScriptRoot

if ([string]::IsNullOrWhiteSpace($repositoryRoot) -or -not (Test-Path -LiteralPath $repositoryRoot -PathType Container)) {
    throw "Repository root is not available: $repositoryRoot"
}

$assets = @(
    [pscustomobject]@{
        Path = 'issues\HTTP-500.md'
        Title = 'HTTP 500 Internal Server Error'
        Category = 'Application availability'
        Behavior = 'A 500 response indicates that the server encountered an unexpected condition. The status alone does not identify which component failed or establish a root cause.'
        Evidence = @(
            'Record the request timestamp with timezone, route, response headers, request or trace ID, and affected scope.',
            'Correlate the request with application logs, dependency telemetry, recent deployments, and the relevant service health signals.',
            'Redact credentials, tokens, personal data, and sensitive response bodies before sharing evidence.'
        )
        Commands = @(
            'curl -sS -D - -o NUL https://HOST/PATH',
            'journalctl -u SERVICE --since "15 minutes ago" --no-pager',
            'kubectl logs POD_NAME --since=15m --timestamps'
        )
        Hypotheses = @(
            'An application exception or invalid request state.',
            'A failed dependency, resource limit, or configuration change.',
            'A proxy or gateway reporting an upstream error on behalf of the application.'
        )
    }
    [pscustomobject]@{
        Path = 'issues\HTTP-503.md'
        Title = 'HTTP 503 Service Unavailable'
        Category = 'Service availability'
        Behavior = 'A 503 response indicates that the server is currently unable to handle the request. It does not by itself prove that a backend is down; maintenance, overload, admission controls, or an intermediary can also be involved.'
        Evidence = @(
            'Record timestamp, route, response headers, request ID, affected region or client population, and whether failures are intermittent.',
            'Identify which component emitted the 503 by correlating gateway, load balancer, service, and application evidence.',
            'Compare readiness, capacity, saturation, maintenance, and deployment signals over the same time window.'
        )
        Commands = @(
            'curl -sS -D - -o NUL https://HOST/PATH',
            'kubectl get pods,services,endpoints -n NAMESPACE',
            'kubectl describe pods -n NAMESPACE'
        )
        Hypotheses = @(
            'No eligible upstream endpoints or failed readiness checks.',
            'Capacity pressure, rate limiting, maintenance, or an explicit traffic-shedding policy.',
            'A gateway or upstream dependency returning the status.'
        )
    }
    [pscustomobject]@{
        Path = 'issues\CrashLoopBackOff.md'
        Title = 'Kubernetes CrashLoopBackOff'
        Category = 'Kubernetes workload health'
        Behavior = 'CrashLoopBackOff describes Kubernetes delaying repeated container restarts after failures. It is a symptom, not a root cause.'
        Evidence = @(
            'Capture namespace, pod and container names, restart count, event timestamps, exit code, and the last termination reason.',
            'Compare current and previous container logs with the workload configuration and recent changes.',
            'Check dependency reachability and whether the same failure affects one replica, one node, or the whole workload.'
        )
        Commands = @(
            'kubectl get pods -n NAMESPACE -o wide',
            'kubectl describe pod POD_NAME -n NAMESPACE',
            'kubectl logs POD_NAME -n NAMESPACE --all-containers=true --previous --timestamps'
        )
        Hypotheses = @(
            'Application startup failure, invalid arguments, or missing configuration.',
            'Probe, permission, dependency, or image incompatibility.',
            'Resource pressure or an external dependency preventing startup.'
        )
    }
    [pscustomobject]@{
        Path = 'issues\OOMKilled.md'
        Title = 'Container OOMKilled'
        Category = 'Resource exhaustion'
        Behavior = 'OOMKilled indicates that a container process was terminated following an out-of-memory event. Confirm the container, limit, time, and memory evidence before changing resource settings.'
        Evidence = @(
            'Capture termination reason, exit code, restart count, container memory limit, and event timestamps.',
            'Compare time-aligned working-set or RSS metrics, workload demand, node pressure, and recent workload changes.',
            'Determine whether usage grew gradually, spiked, or reflected normal workload demand before selecting a corrective action.'
        )
        Commands = @(
            'kubectl describe pod POD_NAME -n NAMESPACE',
            'kubectl top pod POD_NAME -n NAMESPACE --containers',
            'kubectl get pod POD_NAME -n NAMESPACE -o yaml'
        )
        Hypotheses = @(
            'A memory leak or unbounded application workload.',
            'A container memory limit below measured workload requirements.',
            'A short-lived memory spike or node-level memory pressure.'
        )
    }
    [pscustomobject]@{
        Path = 'issues\DNS-Failure.md'
        Title = 'DNS Resolution Failure'
        Category = 'Networking and name resolution'
        Behavior = 'A resolution failure means that the queried name was not resolved by the tested resolver at that time. It does not establish whether the record, resolver, delegation, network path, or client configuration is responsible.'
        Evidence = @(
            'Record the exact hostname, query type, client location, resolver address, timestamp, and full response code.',
            'Compare results from the affected client and an approved independent resolver; distinguish timeout, NXDOMAIN, SERVFAIL, and stale answers.',
            'Review authoritative records, delegation, TTL, recent DNS changes, and resolver health before changing configuration.'
        )
        Commands = @(
            'nslookup HOSTNAME',
            'dig HOSTNAME A',
            'dig @RESOLVER_IP HOSTNAME A'
        )
        Hypotheses = @(
            'A missing, incorrect, or recently changed record.',
            'Resolver availability, forwarding, delegation, or cache inconsistency.',
            'Client search-domain, network, or resolver configuration differences.'
        )
    }
    [pscustomobject]@{
        Path = 'patterns\Wrong-DNS-Record.md'
        Title = 'Incorrect DNS Record'
        Category = 'Configuration failure'
        Behavior = 'An incorrect DNS record can direct clients to an unintended address or service. Treat this as a possible failure pattern unless a specific record and impact are supported by evidence.'
        Evidence = @(
            'Preserve the queried name and type, resolver used, observed answer, expected answer source, TTL, and change history.',
            'Compare authoritative and recursive answers from affected and unaffected locations.',
            'Confirm ownership and approval before any DNS change; account for TTL and resolver caching when validating recovery.'
        )
        Commands = @(
            'dig HOSTNAME A',
            'dig HOSTNAME CNAME',
            'dig @RESOLVER_IP HOSTNAME A'
        )
        Hypotheses = @(
            'A record value or record type does not match the approved service endpoint.',
            'A recent change has not propagated consistently because of caching or delegation.',
            'The observed failure has another cause, such as routing, firewall policy, or an unavailable destination.'
        )
    }
)

$created = 0
$overwritten = 0
$skipped = 0
$previewed = 0

foreach ($asset in $assets) {
    $targetPath = Join-Path $repositoryRoot $asset.Path
    $parentPath = Split-Path -Parent $targetPath

    if (-not (Test-Path -LiteralPath $parentPath -PathType Container)) {
        throw "Required destination directory is missing: $parentPath"
    }

    $existing = Test-Path -LiteralPath $targetPath
    if ($existing -and -not (Test-Path -LiteralPath $targetPath -PathType Leaf)) {
        throw "Destination exists but is not a file: $targetPath"
    }

    if ($existing -and -not $AllowOverwrite) {
        $skipped++
        Write-Warning "Skipped existing file (use -AllowOverwrite only when replacement is intended): $($asset.Path)"
        continue
    }

    $content = @"
# $($asset.Title)

## Category
$($asset.Category)

## Scenario and status
- Scenario: KNOWN_FACT
- Status: Starter guidance. Verify commands, ownership, and applicability for the target environment before use.

## Established behavior
$($asset.Behavior)

## Gather evidence
$($asset.Evidence | ForEach-Object { "- $_" } | Out-String)
### Read-only diagnostic examples
$($asset.Commands | ForEach-Object { "- ``$_``" } | Out-String)

## Hypotheses (not findings)
$($asset.Hypotheses | ForEach-Object { "- $_" } | Out-String)

## Action boundary
Do not treat a hypothesis as a confirmed cause or make production changes based only on this guide. Confirm impact, ownership, approval, preconditions, validation, and rollback through the applicable change process before remediation.

## Validation and prevention
Define service-specific recovery signals before action. Validate from the affected user or workload path, compare against the pre-change baseline, and record the evidence. Add a prevention control only after the contributing cause is established.

## Related guidance
- [Issue template](../templates/issue-template.md)
- [GOAT troubleshooting guide](../docs/standards/GOAT_TROUBLESHOOTING_GUIDE.md)
"@

    $writeParameters = @{
        LiteralPath = $targetPath
        Value = $content
        Encoding = 'UTF8'
        ErrorAction = 'Stop'
    }
    if ($WhatIfPreference) {
        $writeParameters.WhatIf = $true
    }
    if ($PSBoundParameters.ContainsKey('Confirm')) {
        $writeParameters.Confirm = [bool]$PSBoundParameters.Confirm
    }

    if ($WhatIfPreference) {
        Set-Content @writeParameters
        $previewed++
    }
    else {
        Set-Content @writeParameters
        if ($existing) {
            $overwritten++
        }
        else {
            $created++
        }
    }
}

Write-Host ""
Write-Host "Bootstrap summary: $created created, $overwritten overwritten, $skipped skipped, $previewed previewed." -ForegroundColor Cyan
if ($AllowOverwrite) {
    Write-Host "Overwrite was explicitly enabled. Review all replaced content before continuing." -ForegroundColor Yellow
}
else {
    Write-Host "Existing files were preserved. Use -WhatIf to preview; use -AllowOverwrite only when replacement is intended." -ForegroundColor Green
}
