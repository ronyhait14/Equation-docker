#!/usr/bin/env python3
"""Quick test script for API"""
import asyncio
import sys
import os

# Add parent to path
sys.path.insert(0, os.path.dirname(__file__))

from backend.main import app, fetch_yahoo_history, fetch_finnhub_quote

async def test():
    print("Testing Yahoo Finance fetch...")
    try:
        history = await fetch_yahoo_history("AAPL", "1mo")
        print(f"✓ Yahoo fetch successful: {len(history)} data points")
        if history:
            print(f"  First: {history[0]}")
            print(f"  Last: {history[-1]}")
    except Exception as e:
        print(f"✗ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test())
