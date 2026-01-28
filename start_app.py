#!/usr/bin/env python3
"""
EQUATION AI - Quick Start Server
Runs both backend and frontend services
"""
import os
import subprocess
import time
import sys
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables
env_file = Path(".env.local")
if env_file.exists():
    load_dotenv(str(env_file))
    print("✓ Loaded environment variables from .env.local")
else:
    print("⚠ .env.local not found, using system environment variables")

# Verify API keys
google_key = os.getenv("GOOGLE_API_KEY", "")
finnhub_key = os.getenv("FINNHUB_API_KEY", "")
fmp_key = os.getenv("FMP_API_KEY", "")

print("\n📋 Configuration:")
print(f"  • Google (Gemini):  {'✓' if google_key else '✗'}")
print(f"  • Finnhub:          {'✓' if finnhub_key else '✗'}")
print(f"  • FMP:              {'✓' if fmp_key else '✗'}")

print("\n🚀 Starting Equation AI Application...\n")

# Start backend
print("Starting Backend Server (FastAPI/Uvicorn)...")
backend_process = subprocess.Popen(
    [sys.executable, "-m", "uvicorn", "backend.main:app", 
     "--host", "0.0.0.0", "--port", "8000"],
    cwd=".",
    stdout=subprocess.PIPE,
    stderr=subprocess.PIPE
)

# Start frontend
print("Starting Frontend Server (Next.js)...")
frontend_process = subprocess.Popen(
    ["pnpm", "dev"],
    cwd=".",
    stdout=subprocess.PIPE,
    stderr=subprocess.PIPE
)

print("\n✅ Application Started!")
print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
print(" Frontend: http://localhost:3000")
print(" Backend:  http://localhost:8000")
print(" API Docs: http://localhost:8000/docs")
print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
print("\nPress Ctrl+C to stop the application\n")

try:
    backend_process.wait()
    frontend_process.wait()
except KeyboardInterrupt:
    print("\n\nShutting down...")
    backend_process.terminate()
    frontend_process.terminate()
    backend_process.wait()
    frontend_process.wait()
    print("✓ Application stopped")
