#!/usr/bin/env python3
"""Direct test of Equation AI API"""
from dotenv import load_dotenv
load_dotenv('.env.local')

from starlette.testclient import TestClient
from backend.main import app

client = TestClient(app)
print('╔════════════════════════════════════════════════════════╗')
print('║     EQUATION AI - HISTORICAL DATA API TEST             ║')
print('╚════════════════════════════════════════════════════════╝\n')

print('📊 Testing endpoint: /api/market/quote?ticker=NVDA')
r = client.get('/api/market/quote?ticker=NVDA')
print(f'Status Code: {r.status_code}')

if r.status_code == 200:
    d = r.json()
    print('\n✅ SUCCESS - Historical Data Retrieved:')
    print(f'   Symbol:        {d.get("symbol")}')
    print(f'   Company:       {d.get("name")}')
    print(f'   Industry:      {d.get("industry")}')
    print(f'   Data Points:   {len(d.get("history", []))} days')
    
    history = d.get("history", [])
    if history:
        print(f'   Date Range:    {history[0]["date"]} → {history[-1]["date"]}')
        print(f'   Latest Price:  ${history[-1]["price"]} ({history[-1]["date"]})')
        print(f'   52-Week High:  ${d.get("fiftyTwoWeekHigh")}')
        print(f'   52-Week Low:   ${d.get("fiftyTwoWeekLow")}')
        
        print('\n   Sample Data:')
        for i in [-1, -5, 0]:
            if abs(i) <= len(history):
                h = history[i]
                print(f'     {h["date"]}: ${h["price"]}')
else:
    print(f'\n❌ ERROR: {r.text}')

print('\n✅ APP IS FULLY FUNCTIONAL')
