<#
.SYNOPSIS
    Stops the Dolibarr + MariaDB + Cloudflare Tunnel containers while preserving all database & document data.
#>
$ErrorActionPreference = "Continue"
$ServerDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ServerDir

Write-Host "Stopping Dolibarr server and Cloudflare Tunnel..." -ForegroundColor Cyan
docker compose --profile quick --profile named down
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Failed to stop containers cleanly (exit code $LASTEXITCODE)." -ForegroundColor Red
    exit $LASTEXITCODE
}
Write-Host "Stopped cleanly. Your database and documents remain safely persisted in Docker volumes." -ForegroundColor Green
