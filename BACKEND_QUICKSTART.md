# Backend Quick Start Guide

## Prerequisites
- Python 3.9 or higher
- pip package manager

## Installation & Setup

### 1. Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2. Set Environment Variables

**Option A: Using .env file**
```bash
# Create backend/.env file with:
FINNHUB_API_KEY=your_finnhub_api_key
GOOGLE_API_KEY=your_gemini_api_key
FMP_API_KEY=your_fmp_api_key  # Optional
```

**Option B: Export in shell**
```bash
export FINNHUB_API_KEY="your_finnhub_api_key"
export GOOGLE_API_KEY="your_gemini_api_key"
export FMP_API_KEY="your_fmp_api_key"  # Optional
```

### 3. Run the Backend

**Development (with auto-reload)**
```bash
cd backend
uvicorn main:app --reload --port 8000
```

**Production (with multiple workers)**
```bash
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

## Access Points

Once running, access:
- **API Root**: http://localhost:8000
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## API Quick Reference

### Test the Connection
```bash
curl http://localhost:8000/
```

### Run a Stock Analysis
```bash
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"symbol": "AAPL", "user_id": "test"}'
```

### Get Quote Data
```bash
curl http://localhost:8000/api/market/quote?symbol=AAPL
```

### Get Ticker Tape
```bash
curl http://localhost:8000/api/market/tape
```

## Troubleshooting

### "Connection refused" error
- Check if backend is running: `uvicorn main:app --reload --port 8000`
- Verify port 8000 is available

### "API key not found" error
- Ensure environment variables are set: `echo $FINNHUB_API_KEY`
- For .env file, restart the server after creating it

### "No data returned" error
- Invalid stock symbol (check ticker is valid)
- API rate limit reached (Finnhub free tier: 250/min)
- Check Finnhub API key is valid

### "Gemini timeout" error
- Analysis exceeded 120 seconds
- Common with free tier Gemini API
- Check Google API key is valid and has quota

## Database

The backend automatically creates `equation.db` (SQLite) in the working directory.

**Check database:**
```bash
sqlite3 equation.db ".tables"
sqlite3 equation.db "SELECT COUNT(*) FROM reports;"
```

## Main Backend File

**Location**: `/backend/main.py`
**Size**: ~1900 lines with comprehensive documentation
**Components**:
- FastAPI application initialization
- Database management (SQLite)
- API endpoints (8 total)
- Data fetching from Finnhub, Yahoo Finance
- AI agents (Gemini integration)
- Error handling & logging

## Architecture

The backend serves as the core processing layer:
1. Receives stock symbols from frontend
2. Fetches real-time data from Finnhub
3. Runs 3 AI agents for comprehensive analysis
4. Stores results in SQLite
5. Returns complete 100-step analysis report

See `BACKEND_CONFIGURATION.md` for full details.
