<#
.SYNOPSIS
    Displays container status and the live Cloudflare Quick Tunnel HTTPS URL.
#>
$ErrorActionPreference = "Continue"
$ServerDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ServerDir

docker compose --profile quick --profile named ps
Write-Host ""

$logs = (docker logs dolibarr-cloudflared 2>&1) -join "`n"
$matchesAll = [regex]::Matches($logs, 'https://[a-z0-9-]+\.trycloudflare\.com')
if ($matchesAll.Count -gt 0) {
    $url = $matchesAll[$matchesAll.Count - 1].Value
    Write-Host "Live Public HTTPS URL: $url" -ForegroundColor Cyan
} else {
    Write-Host "No active Quick Tunnel URL found. Is the stack running? Start it with .\server\start-server.ps1" -ForegroundColor Yellow
}
