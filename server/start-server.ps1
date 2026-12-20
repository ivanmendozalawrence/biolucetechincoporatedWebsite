<#
.SYNOPSIS
    Starts the Dolibarr ERP/CRM Docker stack and Cloudflare Tunnel, then prints local & public HTTPS URLs.
.PARAMETER NamedTunnel
    Use a permanent Cloudflare Named Tunnel (requires CLOUDFLARE_TUNNEL_TOKEN in server/.env).
#>
param(
    [switch]$NamedTunnel
)

$ErrorActionPreference = "Stop"
$ServerDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ServerDir

function New-RandomSecret([int]$Bytes = 24) {
    $buf = New-Object byte[] $Bytes
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($buf)
    return ([System.BitConverter]::ToString($buf) -replace '-', '').ToLower()
}

# 1. Ensure local Dolibarr files exist & Docker is installed and running
$localDolibarr = Join-Path $ServerDir "dolibarr\htdocs\main.inc.php"
if (-not (Test-Path $localDolibarr)) {
    Write-Host "[ERROR] Local Dolibarr files not found at server/dolibarr/htdocs/." -ForegroundColor Red
    Write-Host "        Clone or copy Dolibarr into server/dolibarr/ before starting." -ForegroundColor Yellow
    exit 1
}

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Docker is not installed. Run .\server\BioluceServerSetup.exe first." -ForegroundColor Red
    exit 1
}

try {
    docker info --format '{{.ServerVersion}}' | Out-Null
} catch {
    Write-Host "[ERROR] Docker Desktop engine is not running. Please open Docker Desktop and wait until it is ready." -ForegroundColor Red
    exit 1
}

# 2. Auto-create server/.env with strong secrets if missing
$envPath = Join-Path $ServerDir ".env"
if (-not (Test-Path $envPath)) {
    Write-Host "Generating server/.env with cryptographically strong random passwords..." -ForegroundColor Cyan
    $template = Get-Content (Join-Path $ServerDir ".env.example") -Raw
    $adminPass = New-RandomSecret 12
    $rootPass  = New-RandomSecret 16
    $dbPass    = New-RandomSecret 16
    $uniqueId  = New-RandomSecret 16
    $cronKey   = New-RandomSecret 16

    $envContent = $template `
        -replace 'CHANGE_ME_STRONG_ADMIN_PASSWORD', $adminPass `
        -replace 'CHANGE_ME_STRONG_ROOT_PASSWORD', $rootPass `
        -replace 'CHANGE_ME_STRONG_DB_PASSWORD', $dbPass `
        -replace 'CHANGE_ME_RANDOM_HEX_ID', $uniqueId `
        -replace 'CHANGE_ME_RANDOM_CRON_KEY', $cronKey

    Set-Content -Path $envPath -Value $envContent -Encoding UTF8
    Write-Host "Created $envPath (gitignored). Keep these credentials safe!" -ForegroundColor Green
}

# Parse .env for display info
$envMap = @{}
Get-Content $envPath | ForEach-Object {
    if ($_ -match '^\s*([^#=\s]+)\s*=\s*(.*)\s*$') {
        $envMap[$matches[1]] = $matches[2].Trim()
    }
}

# 3. Start containers (temporarily allow native stderr since docker compose & cloudflared log info to stderr)
$prevEap = $ErrorActionPreference
$ErrorActionPreference = "Continue"
if ($NamedTunnel) {
    if ([string]::IsNullOrWhiteSpace($envMap['CLOUDFLARE_TUNNEL_TOKEN'])) {
        Write-Host "[ERROR] CLOUDFLARE_TUNNEL_TOKEN is empty in server/.env." -ForegroundColor Red
        exit 1
    }
    Write-Host "Starting Dolibarr + MariaDB + Cloudflare Named Tunnel..." -ForegroundColor Cyan
    docker compose --profile named up -d
} else {
    Write-Host "Starting Dolibarr + MariaDB + Cloudflare Quick Tunnel..." -ForegroundColor Cyan
    docker compose --profile quick up -d
}
$composeExit = $LASTEXITCODE
$ErrorActionPreference = $prevEap
if ($composeExit -ne 0) {
    Write-Host "[ERROR] docker compose up failed with exit code $composeExit." -ForegroundColor Red
    exit $composeExit
}

# 4. Wait for Dolibarr HTTP response locally
$port = if ($envMap['DOLI_HOST_PORT']) { $envMap['DOLI_HOST_PORT'] } else { '8080' }
Write-Host "Waiting for Dolibarr to finish initialization (first run may take 1-2 minutes)..." -ForegroundColor Yellow
$ready = $false
for ($i = 0; $i -lt 90; $i++) {
    try {
        $resp = Invoke-WebRequest -Uri "http://127.0.0.1:$port/" -UseBasicParsing -TimeoutSec 3 -MaximumRedirection 0 -ErrorAction SilentlyContinue
        if ($resp.StatusCode -ge 200 -and $resp.StatusCode -lt 400) {
            $ready = $true
            break
        }
    } catch {
        if ($_.Exception.Response -and ([int]$_.Exception.Response.StatusCode -ge 200 -and [int]$_.Exception.Response.StatusCode -lt 400)) {
            $ready = $true
            break
        }
    }
    Start-Sleep -Seconds 2
}

Write-Host ""
Write-Host "============================================================" -ForegroundColor Green
Write-Host " Dolibarr ERP/CRM Server Status" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Green
Write-Host " Local URL:   http://localhost:$port" -ForegroundColor White

if ($NamedTunnel) {
    Write-Host " Public URL:  $($envMap['DOLI_URL_ROOT']) (Cloudflare Named Tunnel)" -ForegroundColor Cyan
} else {
    $publicUrl = $null
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    for ($i = 0; $i -lt 20; $i++) {
        $logs = (docker logs --tail 120 dolibarr-cloudflared 2>&1) -join "`n"
        $allMatches = [regex]::Matches($logs, 'https://[a-z0-9-]+\.trycloudflare\.com')
        if ($allMatches.Count -gt 0) {
            $publicUrl = $allMatches[$allMatches.Count - 1].Value
            break
        }
        Start-Sleep -Seconds 1
    }
    $ErrorActionPreference = $prevEap
    if ($publicUrl) {
        Write-Host " Public URL:  $publicUrl" -ForegroundColor Cyan
        Write-Host " (Open this HTTPS URL from any phone/PC on any network!)" -ForegroundColor Gray
    } else {
        Write-Host " Public URL:  Still starting... run .\server\get-public-url.ps1 in a few seconds." -ForegroundColor Yellow
    }
}

Write-Host " Admin User:  $($envMap['DOLI_ADMIN_LOGIN'])" -ForegroundColor White
Write-Host " Credentials: $envPath" -ForegroundColor Gray
if (-not $ready) {
    Write-Host " Note: Dolibarr may still be finishing its first DB migration. Check logs with:" -ForegroundColor Yellow
    Write-Host "       docker compose -f server/docker-compose.yml logs -f dolibarr" -ForegroundColor Yellow
}
Write-Host "============================================================" -ForegroundColor Green
