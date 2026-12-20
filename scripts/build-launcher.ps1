$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$launcherDir = Join-Path $root "launcher"
$sourceLogo = Join-Path $root "public\ilmio-logo-mark.png"
$embeddedPng = Join-Path $launcherDir "logo-128.png"
$icoPath = Join-Path $launcherDir "ilmio.ico"
$csPath = Join-Path $launcherDir "IlmLauncher.cs"
$exePath = Join-Path $root "ilm-io.exe"
$csc = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"

if (-not (Test-Path $sourceLogo)) {
    throw "Source logo not found: $sourceLogo"
}
if (-not (Test-Path $csc)) {
    throw "C# compiler not found: $csc"
}
New-Item -ItemType Directory -Force -Path $launcherDir | Out-Null

Add-Type -AssemblyName System.Drawing

function New-ResizedPngBytes {
    param(
        [System.Drawing.Image]$Source,
        [int]$Size
    )
    $bmp = New-Object System.Drawing.Bitmap($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.Clear([System.Drawing.Color]::Transparent)

    # Fit maintaining aspect ratio centered inside square canvas
    $ratio = [Math]::Min($Size / $Source.Width, $Size / $Source.Height)
    $drawW = [int][Math]::Round($Source.Width * $ratio)
    $drawH = [int][Math]::Round($Source.Height * $ratio)
    $drawX = [int][Math]::Floor(($Size - $drawW) / 2)
    $drawY = [int][Math]::Floor(($Size - $drawH) / 2)
    $g.DrawImage($Source, $drawX, $drawY, $drawW, $drawH)
    $g.Dispose()

    $ms = New-Object System.IO.MemoryStream
    $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    return ,$ms.ToArray()
}

Write-Host "Loading logo: $sourceLogo"
$srcImg = [System.Drawing.Image]::FromFile($sourceLogo)
try {
    # Save 128x128 PNG for embedded UI header image
    $logo128 = New-ResizedPngBytes -Source $srcImg -Size 128
    [System.IO.File]::WriteAllBytes($embeddedPng, $logo128)

    # Build multi-resolution PNG-in-ICO (16, 32, 48, 64, 256)
    $sizes = @(16, 32, 48, 64, 256)
    $frames = @()
    foreach ($sz in $sizes) {
        $bytes = New-ResizedPngBytes -Source $srcImg -Size $sz
        $frames += [PSCustomObject]@{ Size = $sz; Bytes = $bytes }
    }

    $fs = [System.IO.File]::Create($icoPath)
    $bw = New-Object System.IO.BinaryWriter($fs)
    try {
        # ICONDIR header
        $bw.Write([UInt16]0)                    # reserved
        $bw.Write([UInt16]1)                    # type = 1 (icon)
        $bw.Write([UInt16]$frames.Count)        # image count

        $offset = 6 + (16 * $frames.Count)
        foreach ($frame in $frames) {
            $dimByte = if ($frame.Size -ge 256) { [byte]0 } else { [byte]$frame.Size }
            $bw.Write($dimByte)                 # width (0 = 256)
            $bw.Write($dimByte)                 # height (0 = 256)
            $bw.Write([byte]0)                  # color palette count
            $bw.Write([byte]0)                  # reserved
            $bw.Write([UInt16]1)                # color planes
            $bw.Write([UInt16]32)               # bits per pixel
            $bw.Write([UInt32]$frame.Bytes.Length)
            $bw.Write([UInt32]$offset)
            $offset += $frame.Bytes.Length
        }

        foreach ($frame in $frames) {
            $bw.Write($frame.Bytes)
        }
    } finally {
        $bw.Close()
        $fs.Close()
    }
} finally {
    $srcImg.Dispose()
}

Write-Host "Generated icon: $icoPath"
Write-Host "Compiling launcher EXE: $exePath"

& $csc /nologo `
    /target:winexe `
    /optimize+ `
    /platform:anycpu `
    /out:"$exePath" `
    /win32icon:"$icoPath" `
    /resource:"$embeddedPng,ilmio.logo.png" `
    /r:System.dll `
    /r:System.Drawing.dll `
    /r:System.Windows.Forms.dll `
    "$csPath"

if ($LASTEXITCODE -ne 0) {
    throw "csc.exe failed with exit code $LASTEXITCODE"
}

$exeInfo = Get-Item $exePath
Write-Host "SUCCESS: Built $($exeInfo.FullName) ($($exeInfo.Length) bytes)"
