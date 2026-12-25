[CmdletBinding(SupportsShouldProcess = $true)]
param(
    [ValidateRange(1024, 65535)]
    [int]$Port = 8000,

    [ValidateNotNullOrEmpty()]
    [string]$BindAddress = "127.0.0.1",

    [switch]$ShareOnNetwork,

    [ValidateRange(2, 3600)]
    [int]$CheckIntervalSeconds = 10,

    [switch]$Once,
    [switch]$InstallAutoStart,
    [switch]$UninstallAutoStart,
    [switch]$Status
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

if ($ShareOnNetwork) {
    $BindAddress = "0.0.0.0"
}

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$ServerScript = Join-Path $PSScriptRoot "portal_server.py"
$HealthCheckUrl = "http://127.0.0.1:${Port}/api/health"
$PortalPageUrl = "http://127.0.0.1:${Port}/search/"
$TaskName = "KnowledgeHubLocalPortal"
$StateDir = Join-Path $env:LOCALAPPDATA "KnowledgeHubPortal"
$LogPath = Join-Path $StateDir "watchdog.log"
$ServerOutLog = Join-Path $StateDir "http-server.out.log"
$ServerErrLog = Join-Path $StateDir "http-server.err.log"

function Write-WatchdogLog {
    param([string]$Message)
    if (-not (Test-Path $StateDir)) {
        New-Item -ItemType Directory -Path $StateDir -Force | Out-Null
    }
    $timestamp = Get-Date -Format "yyyy-MM-ddTHH:mm:ssK"
    $line = "[$timestamp] $Message"
    Add-Content -Path $LogPath -Value $line -Encoding UTF8
    Write-Host $line
}

function Resolve-PythonExecutable {
    $cmd = Get-Command python -ErrorAction SilentlyContinue
    if ($cmd -and $cmd.Source) {
        return $cmd.Source
    }
    foreach ($candidate in @(
        "C:\Python314\python.exe",
        "C:\Python313\python.exe",
        "C:\Python312\python.exe"
    )) {
        if (Test-Path $candidate) {
            return $candidate
        }
    }
    throw "Python executable was not found in PATH or standard Windows locations."
}

function Get-LanUrls {
    $urls = @()
    $ips = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
        Where-Object {
            $_.IPAddress -ne "127.0.0.1" -and
            $_.IPAddress -notlike "169.254.*" -and
            $_.PrefixOrigin -ne "WellKnown"
        } |
        Select-Object -ExpandProperty IPAddress -Unique
    foreach ($ip in $ips) {
        $urls += "http://${ip}:${Port}/search/"
    }
    return $urls
}

function Test-PortalHealth {
    param([string]$Url = $HealthCheckUrl)
    try {
        $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 5
        if ($response.StatusCode -ne 200) {
            return $false
        }
        return ($response.Content -match "python-intelligence-server" -or $response.Content -match "Engineering Intelligence")
    } catch {
        return $false
    }
}

function Get-PortListener {
    return Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
}

function Start-PortalServer {
    $listener = Get-PortListener
    $healthy = Test-PortalHealth

    if ($listener -and $healthy) {
        $proc = Get-CimInstance Win32_Process -Filter "ProcessId = $($listener.OwningProcess)" -ErrorAction SilentlyContinue
        $isPortalServer = $proc -and $proc.CommandLine -match "portal_server\.py"
        $boundToExpected = ($BindAddress -ne "0.0.0.0" -and $listener.LocalAddress -eq $BindAddress) -or
            ($BindAddress -eq "0.0.0.0" -and $listener.LocalAddress -eq "0.0.0.0")
        if ($isPortalServer -and $boundToExpected) {
            return $true
        }
        if ($proc -and ($isPortalServer -or $proc.CommandLine -match "http\.server\s+$Port\b")) {
            Write-WatchdogLog "Restarting server PID $($listener.OwningProcess) to run portal_server.py bound to $BindAddress."
            Stop-Process -Id $listener.OwningProcess -Force -ErrorAction SilentlyContinue
            Start-Sleep -Milliseconds 600
        } else {
            Write-WatchdogLog "ERROR: Port $Port is bound to $($listener.LocalAddress) by another process (PID $($listener.OwningProcess))."
            return $false
        }
    } elseif ($listener -and -not $healthy) {
        $proc = Get-CimInstance Win32_Process -Filter "ProcessId = $($listener.OwningProcess)" -ErrorAction SilentlyContinue
        if ($proc -and ($proc.CommandLine -match "portal_server\.py" -or $proc.CommandLine -match "http\.server\s+$Port\b")) {
            Write-WatchdogLog "Port $Port is held by stale portal server PID $($listener.OwningProcess) that failed health check; restarting it."
            Stop-Process -Id $listener.OwningProcess -Force -ErrorAction SilentlyContinue
            Start-Sleep -Milliseconds 600
        } else {
            Write-WatchdogLog "ERROR: Port $Port is in use by another process (PID $($listener.OwningProcess)): $($proc.CommandLine)"
            return $false
        }
    }

    $pythonExe = Resolve-PythonExecutable
    if (-not (Test-Path $StateDir)) {
        New-Item -ItemType Directory -Path $StateDir -Force | Out-Null
    }

    if ($PSCmdlet.ShouldProcess("http://${BindAddress}:${Port}/search/", "Start local KnowledgeHub portal server")) {
        $proc = Start-Process -FilePath $pythonExe `
            -ArgumentList $ServerScript, "--bind", $BindAddress, "--port", "$Port" `
            -WorkingDirectory $RepoRoot `
            -WindowStyle Hidden `
            -RedirectStandardOutput $ServerOutLog `
            -RedirectStandardError $ServerErrLog `
            -PassThru
        Write-WatchdogLog "Started portal_server.py PID $($proc.Id) bound to ${BindAddress}:${Port} serving $RepoRoot"
    } else {
        return $true
    }

    for ($attempt = 0; $attempt -lt 15; $attempt++) {
        Start-Sleep -Milliseconds 400
        if (Test-PortalHealth) {
            Write-WatchdogLog "Verified $HealthCheckUrl returned HTTP 200 OK."
            return $true
        }
    }

    Write-WatchdogLog "WARNING: HTTP server started but $HealthCheckUrl did not pass health check within 6 seconds."
    return $false
}

function Show-PortalStatus {
    $healthy = Test-PortalHealth
    $listener = Get-PortListener
    $task = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
    $bindShown = if ($listener) { "$($listener.LocalAddress):$($listener.LocalPort)" } else { "Not listening" }

    Write-Host "Local Portal URL : $PortalPageUrl"
    Write-Host "Healthy (HTTP200): $healthy"
    Write-Host "Listener         : $bindShown (PID: $(if ($listener) { $listener.OwningProcess } else { 'None' }))"
    if ($listener -and $listener.LocalAddress -eq "0.0.0.0") {
        Write-Host "Team Network URLs: $((Get-LanUrls) -join ', ')"
    } else {
        Write-Host "Team Network URLs: Local-only (bound to 127.0.0.1; use -ShareOnNetwork to allow LAN access)"
    }
    Write-Host "Auto-Start Task  : $(if ($task) { "$TaskName ($($task.State))" } else { 'Not registered' })"
    Write-Host "Watchdog Log     : $LogPath"
    if (Test-Path $LogPath) {
        Write-Host "--- Recent log entries ---"
        Get-Content -Path $LogPath -Tail 8
    }
}

function Stop-WatchdogAndServer {
    $task = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
    if ($task -and $task.State -eq "Running") {
        Stop-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
    }
    $currentProc = Get-CimInstance Win32_Process -Filter "ProcessId = $PID" -ErrorAction SilentlyContinue
    $parentPid = if ($currentProc) { [int]$currentProc.ParentProcessId } else { -1 }
    $watchdogs = Get-CimInstance Win32_Process -Filter "Name = 'powershell.exe'" -ErrorAction SilentlyContinue |
        Where-Object {
            $_.ProcessId -ne $PID -and
            $_.ProcessId -ne $parentPid -and
            $_.CommandLine -match "portal-watchdog\.ps1" -and
            $_.CommandLine -notmatch "-(InstallAutoStart|UninstallAutoStart|Status|Once)\b"
        }
    foreach ($wd in $watchdogs) {
        Stop-Process -Id $wd.ProcessId -Force -ErrorAction SilentlyContinue
        Write-WatchdogLog "Stopped previous watchdog PID $($wd.ProcessId)."
    }
    $listener = Get-PortListener
    if ($listener) {
        $proc = Get-CimInstance Win32_Process -Filter "ProcessId = $($listener.OwningProcess)" -ErrorAction SilentlyContinue
        if ($proc -and ($proc.CommandLine -match "portal_server\.py" -or $proc.CommandLine -match "http\.server\s+$Port\b")) {
            Stop-Process -Id $listener.OwningProcess -Force -ErrorAction SilentlyContinue
            Write-WatchdogLog "Stopped previous portal server PID $($listener.OwningProcess)."
            Start-Sleep -Milliseconds 500
        }
    }
}

function Install-AutoStartTask {
    $scriptPath = $PSCommandPath
    $argString = "-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$scriptPath`" -Port $Port -BindAddress `"$BindAddress`" -CheckIntervalSeconds $CheckIntervalSeconds"
    $action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument $argString -WorkingDirectory $RepoRoot
    $trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
    $settings = New-ScheduledTaskSettingsSet `
        -AllowStartIfOnBatteries `
        -DontStopIfGoingOnBatteries `
        -ExecutionTimeLimit ([TimeSpan]::Zero) `
        -MultipleInstances IgnoreNew `
        -RestartCount 999 `
        -RestartInterval (New-TimeSpan -Minutes 1)
    $principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType Interactive -RunLevel Limited

    if ($PSCmdlet.ShouldProcess($TaskName, "Register Windows Scheduled Task (bind $BindAddress) and launch watchdog")) {
        Stop-WatchdogAndServer
        Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Force | Out-Null
        Write-WatchdogLog "Registered Scheduled Task '$TaskName' for user $env:USERNAME (BindAddress=$BindAddress, AtLogOn + auto-restart)."
        Start-ScheduledTask -TaskName $TaskName
        for ($i = 0; $i -lt 15; $i++) {
            Start-Sleep -Milliseconds 500
            if (Test-PortalHealth) { break }
        }
        Show-PortalStatus
    }
}

function Uninstall-AutoStartTask {
    if ($PSCmdlet.ShouldProcess($TaskName, "Unregister Scheduled Task and stop watchdog processes")) {
        Stop-WatchdogAndServer
        $task = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
        if ($task) {
            Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
            Write-WatchdogLog "Unregistered Scheduled Task '$TaskName'."
        }
    }
}

if ($Status) {
    Show-PortalStatus
    exit 0
}

if ($UninstallAutoStart) {
    Uninstall-AutoStartTask
    exit 0
}

if ($InstallAutoStart) {
    Install-AutoStartTask
    exit 0
}

if ($Once) {
    $ok = Start-PortalServer
    if (-not $ok) { exit 1 }
    exit 0
}

$mutexName = "Local\KnowledgeHubPortalWatchdog_${Port}"
$createdNew = $false
$mutex = New-Object System.Threading.Mutex($true, $mutexName, [ref]$createdNew)
if (-not $createdNew) {
    Write-WatchdogLog "Another portal watchdog instance is already monitoring port $Port."
    exit 0
}

try {
    Write-WatchdogLog "Watchdog started on ${BindAddress}:${Port} (health check $HealthCheckUrl every ${CheckIntervalSeconds}s)."
    while ($true) {
        try {
            Start-PortalServer | Out-Null
        } catch {
            Write-WatchdogLog "Watchdog check error: $($_.Exception.Message)"
        }
        Start-Sleep -Seconds $CheckIntervalSeconds
    }
} finally {
    $mutex.ReleaseMutex()
    $mutex.Dispose()
}
