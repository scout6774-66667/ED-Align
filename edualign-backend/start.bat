@echo off
title EduAlign AI — Backend
color 0A

echo.
echo  ███████╗██████╗ ██╗   ██╗ █████╗ ██╗     ██╗ ██████╗ ███╗   ██╗
echo  ██╔════╝██╔══██╗██║   ██║██╔══██╗██║     ██║██╔════╝ ████╗  ██║
echo  █████╗  ██║  ██║██║   ██║███████║██║     ██║██║  ███╗██╔██╗ ██║
echo  ██╔══╝  ██║  ██║██║   ██║██╔══██║██║     ██║██║   ██║██║╚██╗██║
echo  ███████╗██████╔╝╚██████╔╝██║  ██║███████╗██║╚██████╔╝██║ ╚████║
echo  ╚══════╝╚═════╝  ╚═════╝ ╚═╝  ╚═╝╚══════╝╚═╝ ╚═════╝ ╚═╝  ╚═══╝
echo.
echo  AI-Powered Teacher Recruitment and Faculty Allocation
echo  ─────────────────────────────────────────────────────
echo.

:: ── Step 1: Check Python ─────────────────────────────────────────
echo [1/5] Checking Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo  ERROR: Python not found.
    echo  Download from https://www.python.org/downloads/
    echo  Make sure to check "Add Python to PATH" during install.
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('python --version') do echo  Found: %%i

:: ── Step 2: Virtual environment ──────────────────────────────────
echo.
echo [2/5] Setting up virtual environment...
if not exist "venv\" (
    echo  Creating venv...
    python -m venv venv
    echo  Created.
) else (
    echo  Already exists, skipping.
)

:: ── Step 3: Activate venv ────────────────────────────────────────
echo.
echo [3/5] Activating virtual environment...
call venv\Scripts\activate.bat
echo  Activated.

:: ── Step 4: Install dependencies ─────────────────────────────────
echo.
echo [4/5] Installing dependencies...
pip install -r requirements.txt -q --disable-pip-version-check
echo  Done.

:: ── Step 5: Copy .env if missing ─────────────────────────────────
echo.
echo [5/5] Checking environment config...
if not exist ".env" (
    if exist ".env.example" (
        copy .env.example .env >nul
        echo  Created .env from .env.example
        echo  NOTE: Edit .env if you need custom settings.
    )
) else (
    echo  .env already exists.
)

:: ── Launch ───────────────────────────────────────────────────────
echo.
echo  ─────────────────────────────────────────────────────
echo   Backend ready!
echo   API:  http://localhost:8000
echo   Docs: http://localhost:8000/docs
echo  ─────────────────────────────────────────────────────
echo.

uvicorn main:app --reload --host 127.0.0.1 --port 8000
pause
