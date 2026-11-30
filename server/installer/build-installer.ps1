<#
.SYNOPSIS
    Compiles server/BioluceServerSetup.exe from server/installer/Program.cs using the built-in Windows .NET Framework 4.x C# compiler.
    Zero external SDK downloads required; the resulting executable runs natively on Windows 10 and Windows 11.
#>
$ErrorActionPreference = "Stop"

$InstallerDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ServerDir    = Split-Path -Parent $InstallerDir
$SourceFile   = Join-Path $InstallerDir "Program.cs"
$ManifestFile = Join-Path $InstallerDir "app.manifest"
$OutExe       = Join-Path $ServerDir "BioluceServerSetup.exe"

$cscPath = Join-Path $env:WINDIR "Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if (-not (Test-Path $cscPath)) {
    $cscPath = Join-Path $env:WINDIR "Microsoft.NET\Framework\v4.0.30319\csc.exe"
}
if (-not (Test-Path $cscPath)) {
    Write-Host "[ERROR] Could not locate .NET Framework csc.exe." -ForegroundColor Red
    exit 1
}

Write-Host "Compiling $OutExe using $cscPath..." -ForegroundColor Cyan
& $cscPath `
    /nologo `
    /target:exe `
    /platform:anycpu `
    /optimize+ `
    /win32manifest:"$ManifestFile" `
    /reference:System.dll `
    /reference:System.Core.dll `
    /reference:System.Management.dll `
    /out:"$OutExe" `
    "$SourceFile"

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Compilation failed with exit code $LASTEXITCODE." -ForegroundColor Red
    exit $LASTEXITCODE
}

$item = Get-Item $OutExe
Write-Host "Successfully built: $($item.FullName) ($($item.Length) bytes)" -ForegroundColor Green
