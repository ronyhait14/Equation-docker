#!/usr/bin/env python3
"""
Equation AI Application Launcher
Runs both backend and frontend with proper configuration
"""
import os
import subprocess
import time
import sys
import threading
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables before anything else
env_file = Path(".env.local")
if env_file.exists():
    load_dotenv(str(env_file))

def check_port(port):
    """Check if port is available"""
    import socket
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    result = sock.connect_ex(('127.0.0.1', port))
    sock.close()
    return result != 0

def start_backend():
    """Start FastAPI backend using a simple Python server"""
    print("\n🔵 Starting Backend Server...")
    try:
        # Import and run FastAPI app directly
        from backend.main import app
        import uvicorn
        
        # Run uvicorn in the current thread
        uvicorn.run(
            app,
            host="0.0.0.0",
            port=8000,
            log_level="info",
            access_log=False
        )
    except Exception as e:
        print(f"❌ Backend error: {e}")
        sys.exit(1)

def start_frontend():
    """Start Next.js frontend"""
    print("🟢 Starting Frontend Server...")
    try:
        subprocess.run(["pnpm", "dev"], check=True)
    except Exception as e:
        print(f"❌ Frontend error: {e}")

def main():
    print("\n╔════════════════════════════════════════════════════════╗")
    print("║      🚀 EQUATION AI APPLICATION LAUNCHER 🚀           ║")
    print("╚════════════════════════════════════════════════════════╝\n")
    
    # Check environment
    google_key = os.getenv("GOOGLE_API_KEY", "")
    finnhub_key = os.getenv("FINNHUB_API_KEY", "")
    fmp_key = os.getenv("FMP_API_KEY", "")
    
    print("📋 Configuration Check:")
    print(f"   • Gemini API Key:   {'✅' if google_key else '⚠️  Not set'}")
    print(f"   • Finnhub API Key:  {'✅' if finnhub_key else '⚠️  Not set'}")
    print(f"   • FMP API Key:      {'✅' if fmp_key else '⚠️  Not set'}")
    
    # Start frontend in background thread
    frontend_thread = threading.Thread(target=start_frontend, daemon=True)
    frontend_thread.start()
    
    # Give frontend time to start
    time.sleep(3)
    
    print("\n" + "═"*60)
    print("✨ EQUATION AI IS RUNNING:")
    print("═"*60)
    print("\n   🌐 Frontend: http://localhost:3000")
    print("   🔧 Backend:  http://localhost:8000")
    print("   📚 API Docs: http://localhost:8000/docs\n")
    print("Press Ctrl+C to stop\n")
    
    # Start backend (blocks)
    start_backend()

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n👋 Shutting down...")
        sys.exit(0)
