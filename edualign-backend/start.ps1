# EduAlign AI — Backend Start (PowerShell)
# Run: Right-click → "Run with PowerShell"
# Or:  powershell -ExecutionPolicy Bypass -File start.ps1

$ErrorActionPreference = "Stop"

function Write-Step($n, $msg) {
    Write-Host ""
    Write-Host "[$n/5] $msg" -ForegroundColor Cyan
}
function Write-OK($msg)   { Write-Host "  ✓ $msg" -ForegroundColor Green }
function Write-Info($msg) { Write-Host "  → $msg" -ForegroundColor Yellow }
function Write-Err($msg)  { Write-Host "  ✗ $msg" -ForegroundColor Red }

Clear-Host
Write-Host ""
Write-Host "  ╔══════════════════════════════════════╗" -ForegroundColor Magenta
Write-Host "  ║       EduAlign AI — Backend          ║" -ForegroundColor Magenta
Write-Host "  ║  AI Teacher Recruitment Platform     ║" -ForegroundColor Magenta
Write-Host "  ╚══════════════════════════════════════╝" -ForegroundColor Magenta
Write-Host ""

# ── Step 1: Python ────────────────────────────────────────────────
Write-Step 1 "Checking Python..."
try {
    $pyver = python --version 2>&1
    Write-OK "Found: $pyver"
} catch {
    Write-Err "Python not found. Download from https://www.python.org/downloads/"
    Write-Err "Check 'Add Python to PATH' during install."
    Read-Host "Press Enter to exit"
    exit 1
}

# ── Step 2: Virtual environment ───────────────────────────────────
Write-Step 2 "Setting up virtual environment..."
if (-not (Test-Path "venv")) {
    Write-Info "Creating venv..."
    python -m venv venv
    Write-OK "Created."
} else {
    Write-OK "Already exists."
}

# ── Step 3: Activate ─────────────────────────────────────────────
Write-Step 3 "Activating virtual environment..."
& "venv\Scripts\Activate.ps1"
Write-OK "Activated."

# ── Step 4: Dependencies ──────────────────────────────────────────
Write-Step 4 "Installing dependencies..."
pip install -r requirements.txt -q --disable-pip-version-check
Write-OK "Dependencies installed."

# ── Step 5: .env setup ────────────────────────────────────────────
Write-Step 5 "Checking environment config..."
if (-not (Test-Path ".env")) {
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env"
        Write-OK "Created .env from .env.example"
        Write-Info "Edit .env to customise settings."
    }
} else {
    Write-OK ".env already exists."
}

# ── Launch ────────────────────────────────────────────────────────
Write-Host ""
Write-Host "  ──────────────────────────────────────" -ForegroundColor Green
Write-Host "   Backend ready!" -ForegroundColor Green
Write-Host "   API:  http://localhost:8000" -ForegroundColor Green
Write-Host "   Docs: http://localhost:8000/docs" -ForegroundColor Green
Write-Host "   Stop: Ctrl+C" -ForegroundColor Yellow
Write-Host "  ──────────────────────────────────────" -ForegroundColor Green
Write-Host ""

uvicorn main:app --reload --host 127.0.0.1 --port 8000
