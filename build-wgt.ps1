param(
  [string]$OutputName = "ursinho-faminto.wgt",
  [string]$CertificateProfile = ""
)

$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$distDir = Join-Path $projectRoot "dist"
if (-not (Test-Path $distDir)) {
  New-Item -ItemType Directory -Path $distDir | Out-Null
}

$outputPath = Join-Path $distDir $OutputName

# If Tizen Studio CLI is installed, prefer official signed packaging
$tizenCmd = Get-Command tizen -ErrorAction SilentlyContinue
if ($tizenCmd) {
  Write-Host "Tizen CLI encontrado em: $($tizenCmd.Source)"
  if ($CertificateProfile) {
    & tizen package -t wgt -s $CertificateProfile -o $distDir -- $projectRoot
  } else {
    & tizen package -t wgt -o $distDir -- $projectRoot
  }
  if ($LASTEXITCODE -ne 0) {
    throw "Falha ao empacotar com o Tizen CLI (codigo $LASTEXITCODE)."
  }

  $built = Get-ChildItem $distDir -Filter "*.wgt" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if ($built -and $built.FullName -ne $outputPath) {
    Move-Item -Force $built.FullName $outputPath
  }
  Write-Host "Pacote .wgt gerado e assinado pelo Tizen CLI: $outputPath"
  exit 0
}

# Fallback: build unsigned W3C widget .wgt archive with POSIX '/' entry paths
Write-Warning "Tizen Studio CLI ('tizen') nao encontrado. Gerando pacote .wgt sem assinatura Tizen (para re-assinatura ou uso com Apps2Samsung/Tizen Studio)."

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$stagingDir = Join-Path $distDir "_wgt_staging"
if (Test-Path $stagingDir) {
  Remove-Item -Recurse -Force $stagingDir
}
New-Item -ItemType Directory -Path $stagingDir | Out-Null

$filesToInclude = @(
  "config.xml",
  "icon.png",
  "index.html",
  "LICENSE",
  "css\style.css",
  "js\audio.js",
  "js\input.js",
  "js\renderer.js",
  "js\game.js"
)

foreach ($rel in $filesToInclude) {
  $src = Join-Path $projectRoot $rel
  if (-not (Test-Path $src)) {
    throw "Arquivo obrigatorio nao encontrado: $rel"
  }
  $dest = Join-Path $stagingDir $rel
  $destParent = Split-Path -Parent $dest
  if (-not (Test-Path $destParent)) {
    New-Item -ItemType Directory -Path $destParent | Out-Null
  }
  Copy-Item -Path $src -Destination $dest -Force
}

if (Test-Path $outputPath) {
  Remove-Item -Force $outputPath
}

$zip = [System.IO.Compression.ZipFile]::Open($outputPath, [System.IO.Compression.ZipArchiveMode]::Create)
try {
  foreach ($rel in $filesToInclude) {
    $fullFile = Join-Path $stagingDir $rel
    $entryName = $rel.Replace('\', '/')
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
      $zip,
      $fullFile,
      $entryName,
      [System.IO.Compression.CompressionLevel]::Optimal
    ) | Out-Null
  }
} finally {
  $zip.Dispose()
  Remove-Item -Recurse -Force $stagingDir
}

Write-Host "Arquivo gerado em: $outputPath"
