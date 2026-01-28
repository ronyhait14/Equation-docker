# Equation AI - Investment Analysis Platform

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/ghoshabir062-5634s-projects/v0-analyst-workbench-ui-prototype)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0.app-black?style=for-the-badge)](https://v0.app/chat/pJM2SQiai5v)

## 🚀 Overview

Equation AI is a sophisticated investment analysis platform powered by a multi-agent system. It combines real-time market data, AI-powered analysis, and comprehensive financial metrics to provide institutional-grade investment insights.

### Key Features

- **Multi-Agent Analysis System**: Specialized AI agents for fundamental, technical, sentiment, and risk analysis
- **Real-Time Market Data**: Integration with Yahoo Finance, Finnhub, and FMP APIs
- **Interactive Dashboard**: Next.js-powered UI with real-time quotes, charts, and analysis reports
- **Porter's Five Forces Analysis**: Strategic competitive analysis for any stock
- **Watchlist Management**: Track and monitor your favorite stocks
- **Historical Data**: 20+ days of historical price data and quarterly revenue tracking

## 🛠️ Tech Stack

**Frontend:**
- Next.js 16.0.10 (Turbopack)
- React 19.2.0
- TypeScript
- TailwindCSS
- Recharts for data visualization

**Backend:**
- FastAPI 0.109.0
- Python 3.13
- SQLite database
- Async HTTP with httpx

**APIs:**
- Google Gemini AI
- Finnhub (real-time quotes)
- FMP (financial statements)
- Yahoo Finance (historical prices)

## 📋 Prerequisites

- Node.js 18+ and pnpm
- Python 3.13+
- API Keys:
  - Google Gemini API key
  - Finnhub API key
  - FMP API key

## 🚀 Quick Start (Local)

1. **Clone the repository**
```bash
git clone https://github.com/ronyhait14/equation-production-repo.git
cd equation-production-repo
```

2. **Set up environment variables**

Create a `.env.local` file in the root directory:
```bash
GOOGLE_API_KEY=your_gemini_api_key
FINNHUB_API_KEY=your_finnhub_api_key
FMP_API_KEY=your_fmp_api_key
```

3. **Install dependencies**

Frontend:
```bash
pnpm install
```

Backend:
```bash
pip install -r backend/requirements.txt
```

4. **Run the application**

Backend (in one terminal):
```bash
python start_backend.py
```

Frontend (in another terminal):
```bash
pnpm dev
```

5. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

## 🐳 Run with Docker (Recommended for Easy Sharing)

This repository includes Docker setup so anyone can run the full stack with a single action.

### 1. Prerequisites

- Docker Desktop installed and running
- Git (to clone the repository)

### 2. Environment variables

In the project root, create a `.env.local` file (if it does not exist) with:

```bash
GOOGLE_API_KEY=your_gemini_api_key
FINNHUB_API_KEY=your_finnhub_api_key
FMP_API_KEY=your_fmp_api_key
```

The same file is used by both the backend and frontend containers.

### 3. One-click start on Windows

On Windows, simply double-click `START_DOCKER.bat` in the project root.  
This will:

- Build and start the **backend** (FastAPI) on port `8000`
- Build and start the **frontend** (Next.js) on port `3000`
- Mount `equation.db` from the host so the SQLite database persists

Once the build is finished:

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000`
- API docs: `http://localhost:8000/docs`

### 4. Manual Docker commands (optional)

If you prefer the terminal:

```bash
docker compose up --build
```

To stop the app:

```bash
docker compose down
```

## 📚 Documentation

- [Backend Configuration](BACKEND_CONFIGURATION.md)
- [Backend Quick Start](BACKEND_QUICKSTART.md)
- [Environment Variables](ENVIRONMENT_VARIABLES.md)
- [FMP Integration Reference](FMP_INTEGRATION_QUICK_REFERENCE.md)
- [Full Documentation](DOCUMENTATION.md)

## 🎯 Features in Detail

### Multi-Agent Analysis
- **Fundamental Agent**: Analyzes financial statements, ratios, and company fundamentals
- **Technical Agent**: Evaluates price patterns, trends, and technical indicators
- **Sentiment Agent**: Assesses market sentiment and news impact
- **Risk Agent**: Calculates risk metrics and portfolio considerations
- **Strategic Agent**: Provides Porter's Five Forces competitive analysis

### Data Integration
- Real-time stock quotes from Finnhub
- Historical price data from Yahoo Finance
- Quarterly revenue and financial statements from FMP
- AI-powered insights from Google Gemini

### Dashboard Features
- Command bar for quick stock searches
- Live ticker tape with market data
- Interactive price charts
- Quarterly revenue visualization
- Activity feed for recent analysis
- Comprehensive stock detail modals

## 🔧 Windows Compatibility

The application includes special handling for Windows environments:
- Uses `asyncio.WindowsSelectorEventLoopPolicy()` for proper event loop handling
- Hypercorn ASGI server for improved stability
- Separate process windows for frontend and backend to prevent conflicts

## 📦 Project Structure

```
equation-production-repo/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   └── page.tsx           # Main page
├── backend/               # FastAPI backend
│   ├── main.py           # Core application
│   └── requirements.txt  # Python dependencies
├── components/            # React components
│   ├── equation/         # App-specific components
│   └── ui/               # Reusable UI components
├── lib/                   # Utilities and contexts
├── public/               # Static assets
└── styles/               # Global styles
```

## 🤝 Contributing

This is a production repository. For feature requests or bug reports, please open an issue.

## 📄 License

All rights reserved.

## 🔗 Links

- **Live Demo**: [Vercel Deployment](https://vercel.com/ghoshabir062-5634s-projects/v0-analyst-workbench-ui-prototype)
- **v0 Chat**: [Continue Building](https://v0.app/chat/pJM2SQiai5v)
