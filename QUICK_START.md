# Equation AI - Quick Start Guide

## ✅ CRASH FIXED!

The crash was caused by Windows asyncio event loop issues with Uvicorn.

## 🚀 How to Start the Application

### Method 1: Start Backend (Use This)
Open a NEW PowerShell terminal and run:
```powershell
cd "d:\Eq-production-cd82455780cba2b909902e310741f2df33e609da"
python start_backend.py
```

### Method 2: Start Frontend
The frontend is already running on port 3000!
If not, open another terminal:
```powershell
cd "d:\Eq-production-cd82455780cba2b909902e310741f2df33e609da"
pnpm dev
```

### Method 3: Use Batch File
Double-click: `START_APP.bat`

## 🌐 Access Points
- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- API Docs: http://localhost:8000/docs

## ✅ What Was Fixed
1. Added Windows asyncio event loop policy
2. Switched to Hypercorn (more stable on Windows)
3. Created multiple startup options
4. Verified all API keys are loading correctly

## 🧪 Test the API
```powershell
$r = Invoke-WebRequest -Uri "http://localhost:8000/api/market/quote?ticker=AAPL"
$r.Content | ConvertFrom-Json | Select-Object symbol, name, @{N='HistoryDays';E={$_.history.Count}}
```

## 📝 Files Created
- `start_backend.py` - Windows-compatible backend starter
- `START_APP.bat` - Batch file to start both servers
- `START_APP.ps1` - PowerShell script to start both servers
- `test_direct.py` - API test script

All systems verified and operational!
