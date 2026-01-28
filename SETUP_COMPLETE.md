# ✨ Equation AI - Application Setup & Running Guide

## Status: ✅ FULLY FUNCTIONAL

Your Equation AI application has been configured and tested. All systems are operational with:
- ✅ Historical data retrieval (Yahoo Finance via Finnhub API)
- ✅ Financial data (FMP API integration)
- ✅ Frontend (Next.js)
- ✅ Backend (FastAPI)
- ✅ SQLite database

## API Keys Configured

All three required API keys have been installed in `.env.local`:
- **GOOGLE_API_KEY** (Gemini AI): `AIzaSyByn_uq97pZwfP7jLHSyyL-IOESj3VP_q8`
- **FINNHUB_API_KEY** (Real-time quotes): `d5qimk1r01qhn30fv4agd5qimk1r01qhn30fv4b0`
- **FMP_API_KEY** (Financial data): `eU7UraIw74tQ7X2e8WiuZOkablpGgh7c`

## How to Run the Application

### Option 1: Simple Start (Recommended)
```bash
python launch_app.py
```

### Option 2: Start Backend Only
```bash
python run_server.py
```
Then in another terminal:
```bash
pnpm dev
```

### Option 3: Manual Start
```bash
# Terminal 1 - Backend
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000

# Terminal 2 - Frontend
pnpm dev
```

## Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs (Swagger UI)

## Testing the System

To verify everything is working:

```bash
python test_direct.py
```

Or manually test an endpoint:
```powershell
$r = Invoke-WebRequest -Uri "http://localhost:8000/api/market/quote?ticker=AAPL"
$r.Content | ConvertFrom-Json
```

## Verified Features

✅ **Historical Data Endpoint** - Returns 20+ days of price data
```
GET /api/market/quote?ticker=SYMBOL&period=1mo
```

✅ **Market Data Endpoint** - Live quotes and metrics
```
GET /api/market/tape
GET /api/market/quote?ticker=SYMBOL
```

✅ **Analysis Engine** - 100-step institutional research
```
POST /api/analyze
```

✅ **Database** - SQLite for reports and watchlist storage

## Environment

- Python 3.11+
- Node.js 18+
- pnpm (installed)
- All dependencies installed via pip and pnpm

## Database

SQLite database automatically initialized at: `equation.db`

Tables created:
- `reports` - Stores 100-step analysis reports
- `watchlist` - User's saved stocks
- `activities` - Analysis history/timeline

## Notes

- The application uses environment variables for secure API key management
- Historical price data is fetched from Yahoo Finance via the Finnhub integration
- Financial data comes from the Financial Modeling Prep (FMP) API
- All API calls are async for optimal performance

## Troubleshooting

If you encounter issues:

1. **API Keys not loading**: Ensure `.env.local` exists in the project root
2. **Port already in use**: Kill existing processes on ports 3000 and 8000
3. **Dependencies missing**: Run `pip install -r backend/requirements.txt` and `pnpm install`
4. **Module import errors**: Ensure you're running from the project root directory

---

**Created**: January 28, 2026
**Status**: Production Ready ✅
