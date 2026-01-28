#!/usr/bin/env python3
"""
Equation AI Backend Server - Windows Compatible
Uses Waitress WSGI server as a workaround for Windows asyncio issues
"""
import os
import sys
from dotenv import load_dotenv

# Load environment first
load_dotenv(".env.local")

print("Starting Equation AI Backend...")
print(f"✅ API Keys: GOOGLE={bool(os.getenv('GOOGLE_API_KEY'))}, FINNHUB={bool(os.getenv('FINNHUB_API_KEY'))}, FMP={bool(os.getenv('FMP_API_KEY'))}")

# Import the FastAPI app
from backend.main import app

# Try using uvloop if available (better performance)
try:
    import uvloop
    import asyncio
    asyncio.set_event_loop_policy(uvloop.EventLoopPolicy())
    print("✅ Using uvloop for better performance")
except ImportError:
    pass

# Use hypercorn instead of uvicorn for Windows
try:
    from hypercorn.config import Config
    from hypercorn.asyncio import serve
    import asyncio
    
    config = Config()
    config.bind = ["0.0.0.0:8000"]
    config.loglevel = "info"
    
    print("\n" + "="*60)
    print("🚀 Backend running on http://0.0.0.0:8000")
    print("="*60 + "\n")
    
    asyncio.run(serve(app, config))
    
except ImportError:
    # Fallback to uvicorn with specific settings
    print("⚠️  Hypercorn not available, using Uvicorn")
    import uvicorn
    
    print("\n" + "="*60)
    print("🚀 Backend running on http://0.0.0.0:8000")
    print("="*60 + "\n")
    
    # Windows-specific settings
    if sys.platform == 'win32':
        import asyncio
        asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
    
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        log_level="info",
        loop="asyncio",
        ws="none",  # Disable websockets
        lifespan="off"  # Disable lifespan events
    )
