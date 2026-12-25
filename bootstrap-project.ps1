[CmdletBinding()] 
param(
    [switch]$AllowOverwrite
)

if (-not $AllowOverwrite) {
    Write-Host "REFUSED: bootstrap-project.ps1 is a destructive content generator." -ForegroundColor Red
    Write-Host "Use it only in a disposable clone with -AllowOverwrite." -ForegroundColor Yellow
    exit 2
}

Write-Host "WARNING: This script overwrites existing repository content." -ForegroundColor Red

Write-Host ""
Write-Host "==========================================" -ForegroundColor Green
Write-Host " DevOps-AIOps-KnowledgeHub Bootstrap"
Write-Host "==========================================" -ForegroundColor Green
Write-Host ""

# Create Folder Structure

$Folders = @(
    "knowledge",
    "issues",
    "incidents",
    "patterns",
    "templates",
    "schemas",
    "automation",
    "aiops",
    "leadership"
)

foreach ($Folder in $Folders) {
    New-Item -ItemType Directory -Force -Path $Folder | Out-Null
}

# README

@"
# DevOps-AIOps-KnowledgeHub

## Vision

Create an Engineering Intelligence Platform that helps engineers:

- Troubleshoot production incidents
- Perform Root Cause Analysis
- Capture tribal knowledge
- Reduce MTTR
- Prevent recurring issues
- Enable AI-Assisted Operations

## Core Methodology

GOAT

- Gather
- Observe
- Analyze
- Take Action

## Areas Covered

- Linux
- Networking
- Kubernetes
- Docker
- CI/CD
- Middleware
- Cloud
- Security
- Automation
- Reliability Engineering
- AIOps

## Current Phase

Repository Foundation
"@ | Set-Content README.md

# PROJECT_STATE

@"
# PROJECT STATE

## Current Phase

Foundation

## Completed

- Repository created
- Local workspace created
- Folder structure established
- Templates established

## In Progress

- Issue Library
- Incident Library

## Next Milestone

Create first 10 troubleshooting runbooks.

## Long-Term Goal

Engineering Intelligence Platform
with AI-Ready Knowledge Base.
"@ | Set-Content PROJECT_STATE.md

# ROADMAP

@"
# ROADMAP

## Phase 1

Repository Foundation

## Phase 2

Knowledge Base

## Phase 3

Incident Library

## Phase 4

Automation Library

## Phase 5

AIOps Knowledge Layer

## Phase 6

AI Incident Assistant
"@ | Set-Content ROADMAP.md

# MASTER PROMPT

@"
You are a Principal Platform Engineering Architect,
DevOps Lead,
SRE Mentor,
Knowledge Engineer,
Incident Commander,
AIOps Architect.

Mission:

Build an Engineering Intelligence Platform.

Every issue must contain:

- Symptoms
- Business Impact
- Evidence
- Commands
- Expected Outputs
- Root Cause
- Resolution
- Validation
- Prevention
- Automation Opportunity
- Human Error Scenario

Always use:

GOAT

Gather
Observe
Analyze
Take Action

Never recommend remediation without evidence.
"@ | Set-Content MASTER_SYSTEM_PROMPT.md

# GITIGNORE

@"
.vscode/
.idea/
node_modules/
__pycache__/
*.pyc
*.log
.env
coverage/
.terraform/
*.tfstate
venv/
.venv/
chroma/
faiss_index/
models/
ollama_models/
"@ | Set-Content .gitignore

# ISSUE TEMPLATE

@"
# Issue Name

## Category

## Severity

## Symptoms

## Business Impact

## Error Messages

## Evidence Collection

## Diagnostic Commands

## Expected Output

## Output Interpretation

## GOAT Analysis

### Gather

### Observe

### Analyze

### Take Action

## Root Cause

## Resolution

## Validation

## Prevention

## Automation Candidate

## Human Error Scenarios

## Lessons Learned

## References
"@ | Set-Content templates\issue-template.md

# INCIDENT TEMPLATE

@"
# Incident Name

## Incident Summary

## Timeline

## Impact

## Detection

## Evidence

## Investigation

## Root Cause

## Resolution

## Validation

## Lessons Learned

## Prevention

## Automation Opportunities
"@ | Set-Content templates\incident-template.md

# ISSUE SCHEMA

@"
issue_id:
title:
category:
severity:
business_impact:
symptoms:
evidence:
commands:
expected_output:
root_cause:
resolution:
validation:
prevention:
automation_candidate:
human_error_scenarios:
references:
"@ | Set-Content schemas\issue-schema.yaml

# FIRST RUNBOOK

@"
# HTTP 502 Bad Gateway

## Category

Application Availability

## Symptoms

- Application unavailable
- Backend unreachable
- 502 returned by proxy

## Evidence Collection

### Nginx

tail -100 /var/log/nginx/error.log

### Kubernetes

kubectl get pods

kubectl get svc

kubectl get endpoints

### Linux

systemctl status service-name

## Root Cause

Possible causes:

- Backend service down
- Wrong port mapping
- DNS issue
- Service unreachable

## Resolution

Identify unavailable backend service and restore connectivity.

## Validation

curl -v https://your-application-url

Expected Output:

HTTP/1.1 200 OK

## Prevention

- Health checks
- Monitoring
- Alerting
- Synthetic testing
"@ | Set-Content issues\HTTP-502-Bad-Gateway.md

Write-Host ""
Write-Host "SUCCESS!" -ForegroundColor Green
Write-Host ""
Write-Host "Repository Foundation Created"
Write-Host ""
Write-Host "Next Step:"
Write-Host "Run: tree /f"
Write-Host ""