# Clean Installation Guide

This guide will help you set up the Equation AI application from scratch.

## Prerequisites

- **Node.js** 18+ and **pnpm** (or npm)
- **Python** 3.9+ (3.13 recommended)
- **Git**

## Step 1: Clone the Repository

```bash
git clone https://github.com/ronyhait14/equation-production-repo.git
cd equation-production-repo
```

## Step 2: Install Frontend Dependencies

```bash
# Install pnpm if you don't have it
npm install -g pnpm

# Install frontend dependencies
pnpm install
```

## Step 3: Install Backend Dependencies

```bash
# Install Python dependencies
pip install -r backend/requirements.txt
```

**Note:** If you're using Python 3.13 and encounter Pydantic build errors, the requirements.txt has been updated to use a compatible version (>=2.10.0).

## Step 4: Configure API Keys

1. Copy the example environment file:
   ```bash
   # On Windows (PowerShell)
   Copy-Item config\env.example .env.local
   
   # On Linux/Mac
   cp config/env.example .env.local
   ```

2. Edit `.env.local` and add your API keys:
   ```env
   GOOGLE_API_KEY=your_gemini_key_here
   FINNHUB_API_KEY=your_finnhub_key_here
   FMP_API_KEY=your_fmp_key_here
   ```

   **Important:** Never commit `.env.local` to git. It's already in `.gitignore`.

## Step 5: Start the Backend Server

```bash
# On Windows
python start_backend.py

# On Linux/Mac
python3 start_backend.py
```

The backend will start on `http://localhost:8000`

**Verify it's running:**
```bash
curl http://localhost:8000/
# Should return: {"service":"Equation AI","version":"2.0","status":"running"}
```

## Step 6: Start the Frontend Server

In a **new terminal window**:

```bash
pnpm dev
```

The frontend will start on `http://localhost:3000` (or 3001 if 3000 is in use)

## Step 7: Access the Application

Open your browser and navigate to:
- **Frontend:** http://localhost:3000 (or http://localhost:3001)
- **Backend API Docs:** http://localhost:8000/docs

## Troubleshooting

### Backend won't start

1. **Check Python version:**
   ```bash
   python --version  # Should be 3.9+
   ```

2. **Verify dependencies:**
   ```bash
   pip list | grep -E "fastapi|uvicorn|httpx|pydantic"
   ```

3. **Check API keys are loaded:**
   ```bash
   python -c "from dotenv import load_dotenv; import os; load_dotenv('.env.local'); print('Keys loaded:', bool(os.getenv('FINNHUB_API_KEY')))"
   ```

### Frontend won't start

1. **Clear Next.js cache:**
   ```bash
   rm -rf .next
   pnpm dev
   ```

2. **Check Node version:**
   ```bash
   node --version  # Should be 18+
   ```

### API errors in the UI

- **"Finnhub API key not configured"**: The app will use Yahoo Finance fallback data, but some features may be limited.
- **"Unable to load stock data"**: Check that the backend is running on port 8000.

## Features That Work Without API Keys

The application has been updated to work gracefully without API keys:

- ✅ Historical price charts (uses Yahoo Finance)
- ✅ Market tape ticker (uses fallback data)
- ✅ Stock quote modal (uses Yahoo Finance)
- ✅ Basic analysis reports (limited data)

For full functionality, configure all three API keys in `.env.local`.

## Production Deployment

For production deployment:

1. Set environment variables in your hosting platform (Vercel, Railway, etc.)
2. Build the frontend:
   ```bash
   pnpm build
   pnpm start
   ```
3. Run the backend as a service (use a process manager like PM2 or systemd)

## Support

If you encounter issues:
1. Check the terminal output for error messages
2. Verify all prerequisites are installed
3. Ensure API keys are correctly set in `.env.local`
4. Check that ports 3000/3001 and 8000 are not in use by other applications
