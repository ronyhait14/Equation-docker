#!/usr/bin/env python3
"""Direct ASGI server runner for Equation AI"""
import uvicorn
import os
import sys
import asyncio
from dotenv import load_dotenv

# Windows-specific asyncio fix
if sys.platform == 'win32':
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

# Load .env.local BEFORE importing the app
load_dotenv(".env.local")

if __name__ == "__main__":
    print("Starting Equation AI Backend...")
    print(f"API Keys loaded: GOOGLE={bool(os.getenv('GOOGLE_API_KEY'))}, FINNHUB={bool(os.getenv('FINNHUB_API_KEY'))}, FMP={bool(os.getenv('FMP_API_KEY'))}")
    
    # Import app after environment is set
    from backend.main import app
    
    uvicorn.run(
        app,  # Pass app object directly instead of import string
        host="0.0.0.0",
        port=8000,
        log_level="info",
        access_log=True,
        reload=False,
        loop="asyncio"
    )
