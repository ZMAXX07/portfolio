<#
.SYNOPSIS
  Encodes an Unreal Engine 5 Movie Render Queue PNG sequence into lightweight
  portfolio assets inside public/media/carrier/ (poster WebP + 1080p/720p H.264 MP4).

.EXAMPLE
  .\unreal\scripts\encode-mrq-media.ps1 -ShotName "01-approach" -InputPattern "C:\Users\aslam\UnrealProjects\CommandCarrier\Renders\approach.%04d.png"
  .\unreal\scripts\encode-mrq-media.ps1 -ShotName "02-bridge" -InputPattern "C:\Users\aslam\UnrealProjects\CommandCarrier\Renders\bridge.%04d.png"
#>

param(
  [Parameter(Mandatory = $true)]
  [string]$InputPattern,
  [ValidateSet("01-approach", "02-bridge")]
  [string]$ShotName = "02-bridge",
  [int]$Framerate = 30,
  [string]$OutDir = "public\media\carrier"
)

if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
  Write-Error "FFmpeg not found in PATH. Install FFmpeg before running this script."
  exit 1
}

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$poster = Join-Path $OutDir "$ShotName-poster.webp"
$vid1080 = Join-Path $OutDir "$ShotName-1080.mp4"
$vid720 = Join-Path $OutDir "$ShotName-720.mp4"

# 1. Extract crisp instant LCP poster frame (first frame)
ffmpeg -y -framerate $Framerate -i $InputPattern -frames:v 1 -c:v libwebp -quality 82 $poster
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

# 2. Desktop seamless loop (1920x1080, H.264 yuv420p, no audio, faststart)
ffmpeg -y -framerate $Framerate -i $InputPattern -vf "scale=1920:1080:flags=lanczos" -an -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -movflags +faststart $vid1080
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

# 3. Mobile / low-bandwidth loop (1280x720, H.264 yuv420p, no audio, faststart)
ffmpeg -y -framerate $Framerate -i $InputPattern -vf "scale=1280:720:flags=lanczos" -an -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart $vid720
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Encoded UE5 media assets for $ShotName to $OutDir"
Get-ChildItem $poster, $vid1080, $vid720 | Select-Object Name, @{N='Size_MB';E={[math]::Round($_.Length/1MB,2)}}
