<#
.SYNOPSIS
    Compiles server/BioluceServer.exe (modern WPF Server Launcher + Dolibarr CSV Backup)
    using the built-in Windows .NET Framework 4.x C# compiler.
    Zero external SDK downloads required; runs natively on Windows 10 and Windows 11.
#>
$ErrorActionPreference = "Stop"

$LauncherDir  = Split-Path -Parent $MyInvocation.MyCommand.Path
$ServerDir    = Split-Path -Parent $LauncherDir
$AppSource    = Join-Path $LauncherDir "App.cs"
$CtrlSource   = Join-Path $LauncherDir "ServerController.cs"
$ManifestFile = Join-Path $LauncherDir "app.manifest"
$IconFile     = Join-Path $LauncherDir "app.ico"
$OutExe       = Join-Path $ServerDir "BioluceServer.exe"

$fwDir = Join-Path $env:WINDIR "Microsoft.NET\Framework64\v4.0.30319"
if (-not (Test-Path (Join-Path $fwDir "csc.exe"))) {
    $fwDir = Join-Path $env:WINDIR "Microsoft.NET\Framework\v4.0.30319"
}
$cscPath = Join-Path $fwDir "csc.exe"
$wpfDir  = Join-Path $fwDir "WPF"

if (-not (Test-Path $cscPath)) {
    Write-Host "[ERROR] Could not locate .NET Framework csc.exe." -ForegroundColor Red
    exit 1
}

# Generate a crisp PNG-encoded 64x64 Windows .ico matching the Bioluce brand emblem
Write-Host "Generating Bioluce application icon ($IconFile)..." -ForegroundColor Cyan
Add-Type -AssemblyName System.Drawing

$size = 64
$bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.Clear([System.Drawing.Color]::Transparent)

# Rounded square gradient background (#0B57D0 -> #2563EB)
$rect = New-Object System.Drawing.RectangleF(2, 2, 60, 60)
$radius = 15
$gp = New-Object System.Drawing.Drawing2D.GraphicsPath
$d = $radius * 2
$gp.AddArc($rect.X, $rect.Y, $d, $d, 180, 90)
$gp.AddArc($rect.Right - $d, $rect.Y, $d, $d, 270, 90)
$gp.AddArc($rect.Right - $d, $rect.Bottom - $d, $d, $d, 0, 90)
$gp.AddArc($rect.X, $rect.Bottom - $d, $d, $d, 90, 90)
$gp.CloseFigure()

$gradBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.PointF(0, 0)),
    (New-Object System.Drawing.PointF(64, 64)),
    [System.Drawing.Color]::FromArgb(255, 11, 87, 208),
    [System.Drawing.Color]::FromArgb(255, 37, 99, 235))
$g.FillPath($gradBrush, $gp)

# Draw crisp white dual server rack bars
$pen = New-Object System.Drawing.Pen([System.Drawing.Color]::White, 3.6)
$pen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
$pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$pen.EndCap   = [System.Drawing.Drawing2D.LineCap]::Round

$drawRoundRect = {
    param([float]$x, [float]$y, [float]$w, [float]$h, [float]$r)
    $p = New-Object System.Drawing.Drawing2D.GraphicsPath
    $dd = $r * 2
    $p.AddArc($x, $y, $dd, $dd, 180, 90)
    $p.AddArc($x + $w - $dd, $y, $dd, $dd, 270, 90)
    $p.AddArc($x + $w - $dd, $y + $h - $dd, $dd, $dd, 0, 90)
    $p.AddArc($x, $y + $h - $dd, $dd, $dd, 90, 90)
    $p.CloseFigure()
    return $p
}

$bar1 = & $drawRoundRect 14 16 36 13 4
$bar2 = & $drawRoundRect 14 35 36 13 4
$g.DrawPath($pen, $bar1)
$g.DrawPath($pen, $bar2)

# Status indicator dots inside each server bar
$whiteBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$greenBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 134, 239, 172))
$g.FillEllipse($greenBrush, 20, 20.5, 4.5, 4.5)
$g.FillEllipse($whiteBrush, 20, 39.5, 4.5, 4.5)
$g.DrawLine($pen, 30, 22.7, 43, 22.7)
$g.DrawLine($pen, 30, 41.7, 43, 41.7)

$ms = New-Object System.IO.MemoryStream
$bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
$pngBytes = $ms.ToArray()

# Wrap PNG in standard Windows ICO container (Vista+ / Win10 / Win11 native)
$fs = [System.IO.File]::Create($IconFile)
$bw = New-Object System.IO.BinaryWriter($fs)
$bw.Write([UInt16]0)               # Reserved
$bw.Write([UInt16]1)               # Type = ICO
$bw.Write([UInt16]1)               # Image count = 1
$bw.Write([Byte]$size)             # Width
$bw.Write([Byte]$size)             # Height
$bw.Write([Byte]0)                 # Color palette
$bw.Write([Byte]0)                 # Reserved
$bw.Write([UInt16]1)               # Color planes
$bw.Write([UInt16]32)              # Bits per pixel
$bw.Write([UInt32]$pngBytes.Length)# Byte size
$bw.Write([UInt32]22)              # Offset to PNG data
$bw.Write($pngBytes)
$bw.Flush()
$bw.Dispose()
$fs.Dispose()
$ms.Dispose()
$whiteBrush.Dispose()
$greenBrush.Dispose()
$pen.Dispose()
$gradBrush.Dispose()
$gp.Dispose()
$bar1.Dispose()
$bar2.Dispose()
$g.Dispose()
$bmp.Dispose()

Write-Host "Compiling $OutExe using $cscPath..." -ForegroundColor Cyan
& $cscPath `
    /nologo `
    /target:winexe `
    /platform:anycpu `
    /optimize+ `
    /win32manifest:"$ManifestFile" `
    /win32icon:"$IconFile" `
    /reference:System.dll `
    /reference:System.Core.dll `
    /reference:System.Xaml.dll `
    /reference:System.Windows.Forms.dll `
    /reference:System.Drawing.dll `
    /reference:"$(Join-Path $wpfDir 'WindowsBase.dll')" `
    /reference:"$(Join-Path $wpfDir 'PresentationCore.dll')" `
    /reference:"$(Join-Path $wpfDir 'PresentationFramework.dll')" `
    /out:"$OutExe" `
    "$AppSource" `
    "$CtrlSource"

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Compilation failed with exit code $LASTEXITCODE." -ForegroundColor Red
    exit $LASTEXITCODE
}

$item = Get-Item $OutExe
Write-Host "Successfully built: $($item.FullName) ($($item.Length) bytes)" -ForegroundColor Green
