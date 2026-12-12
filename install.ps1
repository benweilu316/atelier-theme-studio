# Alma Atelier Themes — Windows PowerShell One-Click Installer
# Local run : .\install.ps1
# Remote run: irm https://raw.githubusercontent.com/benweilu316/atelier-theme-studio/main/install.ps1 | iex
$ErrorActionPreference = "Stop"

$py = Get-Command python -ErrorAction SilentlyContinue
if (-not $py) { $py = Get-Command python3 -ErrorAction SilentlyContinue }
if (-not $py) {
  Write-Error "Python 3.8+ is required. Please install Python 3 and re-run."
  exit 1
}

$scriptDir = $PSScriptRoot
if ($scriptDir -and (Test-Path (Join-Path $scriptDir "install.py"))) {
  & $py.Source (Join-Path $scriptDir "install.py") --open-studio @args
  exit $LASTEXITCODE
}

# Fallback when piped remotely via `irm ... | iex`
$repoUrl = if ($env:ALMA_ATELIER_REPO) { $env:ALMA_ATELIER_REPO } else { "https://github.com/benweilu316/atelier-theme-studio.git" }
$tmpDir = Join-Path $env:TEMP ("alma-atelier-themes-" + [Guid]::NewGuid().ToString("N").Substring(0,8))
git clone --depth 1 $repoUrl $tmpDir
& $py.Source (Join-Path $tmpDir "install.py") --open-studio
