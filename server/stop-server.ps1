<#
.SYNOPSIS
    Stops the Dolibarr + MariaDB + Cloudflare Tunnel containers while preserving all database & document data.
#>
$ErrorActionPreference = "Stop"
$ServerDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ServerDir

Write-Host "Stopping Dolibarr server and Cloudflare Tunnel..." -ForegroundColor Cyan
docker compose --profile quick --profile named down
Write-Host "Stopped cleanly. Your database and documents remain safely persisted in Docker volumes." -ForegroundColor Green
