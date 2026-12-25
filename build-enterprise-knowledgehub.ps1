[CmdletBinding()] 
param()

Write-Host "" 
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "DevOps-AIOps-KnowledgeHub Safe Builder"
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Destructive bootstrap scripts are not executed by this builder." -ForegroundColor Yellow

$ValidationScript = Join-Path $PSScriptRoot "scripts\validate_repository.py"
if (-not (Test-Path $ValidationScript)) {
    Write-Host "Repository validator not found: $ValidationScript" -ForegroundColor Red
    exit 1
}

python $ValidationScript
if ($LASTEXITCODE -ne 0) {
    Write-Host "Build blocked: repository QA failed." -ForegroundColor Red
    exit $LASTEXITCODE
}

Write-Host "No evidence-backed content was overwritten." -ForegroundColor Green
Write-Host "Safe builder completed." -ForegroundColor Green
