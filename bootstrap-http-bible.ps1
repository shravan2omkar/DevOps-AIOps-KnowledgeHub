[CmdletBinding()] 
param(
    [switch]$AllowOverwrite
)

if (-not $AllowOverwrite) {
    Write-Host "REFUSED: bootstrap-http-bible.ps1 overwrites existing HTTP knowledge files." -ForegroundColor Red
    Write-Host "Use it only in a disposable clone with -AllowOverwrite." -ForegroundColor Yellow
    exit 2
}

Write-Host ""
Write-Host "Building HTTP Error Bible..." -ForegroundColor Green
Write-Host ""

New-Item -ItemType Directory -Force -Path "knowledge\http-errors" | Out-Null

$Errors = @(
    "400-Bad-Request",
    "401-Unauthorized",
    "403-Forbidden",
    "404-Not-Found",
    "405-Method-Not-Allowed",
    "408-Request-Timeout",
    "429-Too-Many-Requests",
    "500-Internal-Server-Error",
    "501-Not-Implemented",
    "502-Bad-Gateway",
    "503-Service-Unavailable",
    "504-Gateway-Timeout"
)

foreach ($Error in $Errors)
{
@"
# $Error

## Category

HTTP Error

## Symptoms

- Requests failing
- Application impact
- Customer impact

## Business Impact

- Transaction failures
- Revenue risk
- Customer dissatisfaction

## GOAT Methodology

### Gather

Collect:

- Access logs
- Error logs
- Metrics
- Recent deployments

### Observe

Determine:

- User impact
- Scope
- Timeline

### Analyze

Review:

- Application logs
- Infrastructure
- Dependencies
- Recent changes

### Take Action

Restore service.

Validate.

Prevent recurrence.

## Common Commands

### Linux

journalctl -xe

systemctl status service-name

tail -100 application.log

### Kubernetes

kubectl get pods

kubectl describe pod POD_NAME

kubectl logs POD_NAME

### Networking

curl -v URL

nslookup HOST

ping HOST

## Root Causes

- Application failure
- Infrastructure failure
- Network issue
- Security issue
- Human error

## Validation

curl -v URL

Expected:

HTTP 200

## Prevention

- Monitoring
- Alerting
- Automation
- Synthetic checks

## Automation Opportunity

YES

## Human Error Scenarios

- Wrong configuration
- Wrong deployment
- Wrong DNS
- Wrong certificates

## Related Issues

See HTTP Error Library
"@ | Set-Content "knowledge\http-errors\$Error.md"
}

Write-Host ""
Write-Host "HTTP Error Bible Created" -ForegroundColor Green
Write-Host ""