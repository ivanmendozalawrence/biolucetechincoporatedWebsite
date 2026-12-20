<#
.SYNOPSIS
    Displays container status and the live Cloudflare Quick Tunnel HTTPS URL.
#>
$ErrorActionPreference = "Continue"
$ServerDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ServerDir

docker compose --profile quick --profile named ps
Write-Host ""

$logs = (docker logs --tail 150 dolibarr-cloudflared 2>&1) -join "`n"
$matchesAll = [regex]::Matches($logs, 'https://([a-z0-9-]+\.trycloudflare\.com)')
if ($matchesAll.Count -gt 0) {
    $url = $matchesAll[$matchesAll.Count - 1].Value
    $hostName = $matchesAll[$matchesAll.Count - 1].Groups[1].Value
    Write-Host "Live Public HTTPS URL: $url" -ForegroundColor Cyan
    try {
        $dns = Resolve-DnsName -Name $hostName -Server "kevin.ns.cloudflare.com" -Type A -DnsOnly -ErrorAction Stop
        if ($dns) {
            Write-Host "Cloudflare DNS Status: PUBLISHED & READY ($((($dns | Where-Object { $_.IPAddress }).IPAddress) -join ', '))" -ForegroundColor Green
        }
    } catch {
        Write-Host "Cloudflare DNS Status: Still propagating on Cloudflare's nameservers (wait a few minutes — do NOT restart the tunnel or the timer resets)." -ForegroundColor Yellow
    }
} else {
    Write-Host "No active Quick Tunnel URL found. Is the stack running? Start it with .\server\start-server.ps1" -ForegroundColor Yellow
}
