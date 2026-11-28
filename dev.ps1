# Start the whole stack locally on Windows (PowerShell).
# Usage: .\dev.ps1          start backend + frontend
#        .\dev.ps1 -Seed    reset and reseed the demo data first
param([switch]$Seed)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

if (-not (Get-Command uv -ErrorAction SilentlyContinue)) {
  Write-Host "uv is missing: https://docs.astral.sh/uv/getting-started/installation/"; exit 1
}
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  Write-Host "Node.js/npm is missing: https://nodejs.org"; exit 1
}

Write-Host "==> backend: installing deps"
Push-Location backend
uv sync -q
if (($Seed -or -not (Test-Path mzee.db)) -and (Test-Path app\seed.py)) {
  Write-Host "==> backend: seeding demo data"
  uv run python -m app.seed
}
Pop-Location

if (-not (Test-Path frontend\node_modules)) {
  Write-Host "==> frontend: installing deps"
  Push-Location frontend; npm install --no-audit --no-fund; Pop-Location
}

$backend = Start-Process uv -ArgumentList "run uvicorn app.main:app --reload --port 8000" `
  -WorkingDirectory "$PSScriptRoot\backend" -NoNewWindow -PassThru

Write-Host ""
Write-Host "  Frontend  http://localhost:3000"
Write-Host "  Backend   http://localhost:8000/docs"
Write-Host "  Ctrl+C to stop both"
Write-Host ""

try {
  Push-Location frontend
  npm run dev -- --port 3000
} finally {
  Pop-Location
  if ($backend -and -not $backend.HasExited) {
    # kill the whole tree (uvicorn reloader spawns children)
    taskkill /PID $backend.Id /T /F | Out-Null
  }
}
