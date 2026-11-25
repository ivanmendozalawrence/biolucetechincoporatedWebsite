<#
.SYNOPSIS
    Checks hardware virtualization (AMD SVM / Intel VT-x) and installs WSL2 + Docker Desktop on Windows.
.DESCRIPTION
    Run this script once before starting Dolibarr for the first time.
    It will prompt for Administrator (UAC) elevation when installing WSL2 and Docker Desktop.
#>

$ErrorActionPreference = "Stop"

Write-Host "=== Dolibarr Docker Server Prerequisites Check ===" -ForegroundColor Cyan

# 1. Check Hardware Virtualization in BIOS
$cs = Get-CimInstance Win32_ComputerSystem
$cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
$virtEnabled = $cs.HypervisorPresent -or $cpu.VirtualizationFirmwareEnabled

Write-Host "CPU: $($cpu.Name)"
Write-Host "HypervisorPresent: $($cs.HypervisorPresent)"
Write-Host "VirtualizationFirmwareEnabled: $($cpu.VirtualizationFirmwareEnabled)"

if (-not $virtEnabled) {
    Write-Host ""
    Write-Host "[ACTION REQUIRED] Hardware Virtualization is DISABLED in your BIOS!" -ForegroundColor Red
    Write-Host "Docker Desktop and WSL2 require hardware virtualization to run." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "How to enable it on your AMD Ryzen PC:" -ForegroundColor White
    Write-Host "  1. Restart your PC and press DEL or F2 repeatedly to enter BIOS/UEFI."
    Write-Host "  2. Switch to Advanced Mode (often F7)."
    Write-Host "  3. Look under Advanced -> CPU Configuration (or Overclocking -> CPU Features)."
    Write-Host "  4. Find 'SVM Mode' (Secure Virtual Machine) and change it to ENABLED."
    Write-Host "  5. Save & Exit (F10) and boot back into Windows."
    Write-Host ""
    $continue = Read-Host "Do you still want to install WSL2 & Docker Desktop now so they're ready after you enable SVM in BIOS? (y/N)"
    if ($continue -notin @('y', 'Y', 'yes', 'YES')) {
        exit 1
    }
}

# 2. Check Administrator privileges; self-elevate if needed
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "Requesting Administrator privileges (UAC) to install WSL2 & Docker Desktop..." -ForegroundColor Yellow
    Start-Process powershell.exe -Verb RunAs -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`""
    exit 0
}

# 3. Enable WSL2
Write-Host "`n[1/2] Installing/enabling WSL2..." -ForegroundColor Cyan
wsl --install --no-distribution
wsl --set-default-version 2 2>$null

# 4. Install Docker Desktop via winget
Write-Host "`n[2/2] Installing Docker Desktop via winget..." -ForegroundColor Cyan
winget install --exact --id Docker.DockerDesktop --accept-package-agreements --accept-source-agreements

Write-Host "`n=== Installation Complete ===" -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor White
Write-Host "  1. Reboot your PC (and enable 'SVM Mode' in BIOS if not yet enabled)."
Write-Host "  2. Launch Docker Desktop once and wait until the Engine status says Running."
Write-Host "  3. Run:  .\server\start-server.ps1"
Read-Host "`nPress Enter to close"
