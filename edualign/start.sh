#!/bin/bash
# ═══════════════════════════════════════════════
#  EduAlign AI — Frontend Local Start
#  Usage: bash start.sh
# ═══════════════════════════════════════════════
set -e

echo "📦 Installing dependencies..."
npm install

echo "🚀 Starting EduAlign AI Frontend on http://localhost:5173"
npm run dev
