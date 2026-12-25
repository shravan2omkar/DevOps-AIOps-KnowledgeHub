# 500-Internal-Server-Error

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
