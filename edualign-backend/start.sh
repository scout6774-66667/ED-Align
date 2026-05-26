#!/bin/bash
# ═══════════════════════════════════════════════
#  EduAlign AI — Backend Local Start
#  Usage: bash start.sh
# ═══════════════════════════════════════════════
set -e

echo "📦 Installing dependencies..."
pip install -r requirements.txt -q

echo "🚀 Starting EduAlign AI Backend on http://localhost:8000"
echo "📖 API Docs: http://localhost:8000/docs"
echo ""
uvicorn main:app --reload --host 0.0.0.0 --port 8000
