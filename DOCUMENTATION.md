# Equation AI - Investment Analyst Platform
## Complete Project Documentation

**Version:** 2.0  
**Last Updated:** January 27, 2026  
**Author:** Equation AI Team

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Technology Stack](#technology-stack)
4. [Installation & Setup](#installation--setup)
5. [Frontend System](#frontend-system)
6. [Backend System](#backend-system)
7. [API Documentation](#api-documentation)
8. [Data Flow](#data-flow)
9. [Environment Variables](#environment-variables)
10. [Deployment](#deployment)
11. [Development Guidelines](#development-guidelines)

---

## Project Overview

### What is Equation AI?

Equation AI is a comprehensive investment analysis platform that combines real-time market data with AI-powered insights. It provides institutional-grade stock analysis, watchlist management, and detailed financial reporting for individual investors and financial professionals.

### Key Features

- **Real-time Stock Analysis**: Fetch live market data from Finnhub API
- **AI-Powered Research**: Generate detailed investment analysis using Gemini AI
- **Quarterly Revenue Tracking**: Track 5-year quarterly revenue trends with Financial Modeling Prep (FMP) API
- **Porter's 5 Forces Analysis**: Industry threat assessment and competitive landscape evaluation
- **Watchlist Management**: Create and manage personalized stock watchlists
- **Activity Tracking**: Monitor all analysis activities and generate reports
- **Executive Summary**: AI-generated investment theses and risk assessment

---

## Architecture

### High-Level System Design

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (Next.js 16)                    │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Dashboard  │  Stock Detail Modal  │  Watchlist  │ Reports  │
│  └──────────────────────┬──────────────────────────────────┘   │
└────────────────────────┼─────────────────────────────────────┘
                         │
                    API Routes (Next.js)
                         │
        ┌────────────────┼────────────────┐
        │                │                │
   ┌────▼────┐      ┌────▼────┐     ┌────▼────┐
   │ /analyze │      │ /quote  │     │ /tape   │
   └────┬────┘      └────┬────┘     └────┬────┘
        │                │              │
        └────────────────┼──────────────┘
                         │
    ┌────────────────────┼────────────────────┐
    │                    │                    │
┌───▼──────┐      ┌──────▼────┐      ┌───────▼───┐
│ Finnhub  │      │   FMP     │      │  Gemini   │
│  API     │      │   API     │      │   AI      │
└──────────┘      └───────────┘      └───────────┘
```

### Component Architecture

#### Frontend Components

**Main Layout Structure:**
- `app/page.tsx` - Main dashboard page
- `app/layout.tsx` - Root layout with metadata
- `components/equation/` - Core UI components
  - `header.tsx` - Top navigation and branding
  - `sidebar.tsx` - Left sidebar navigation
  - `command-bar.tsx` - Command palette search
  - `mission-control.tsx` - Control panel
  - `stock-detail-modal.tsx` - Detailed stock analysis view
  - `watchlist-panel.tsx` - Watchlist management
  - `ticker-tape.tsx` - Real-time ticker display
  - `activity-feed.tsx` - Activity log display
  - `analysis-report.tsx` - Full analysis report component
  - `porter-forces.tsx` - Porter's 5 Forces visualization
  - `quarterly-revenue-chart.tsx` - Revenue chart component
  - `quote-carousel.tsx` - Stock quote carousel

---

## Technology Stack

### Frontend
- **Framework**: Next.js 16 (App Router)
- **UI Library**: React 19.2 with shadcn/ui components
- **Styling**: Tailwind CSS v4
- **State Management**: React Context API with custom hooks
- **Data Fetching**: SWR (for client-side data caching)
- **Charts**: Recharts with shadcn/ui chart components
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js (Next.js server routes)
- **Python Backend**: FastAPI (optional standalone)
- **API Integration**: Finnhub, Financial Modeling Prep (FMP), Gemini AI
- **Database**: SQLite (Python backend) / In-memory (Next.js)

### APIs Used
1. **Finnhub** - Real-time stock quotes, company profiles, financial metrics
2. **Financial Modeling Prep (FMP)** - Quarterly revenue data, income statements
3. **Google Gemini** - AI-powered analysis and insights

---

## Installation & Setup

### Prerequisites

- Node.js 18+ and npm/yarn
- Python 3.8+ (for backend)
- API Keys for: Finnhub, FMP, Google Gemini

### Frontend Setup

```bash
# 1. Clone repository
git clone <repository-url>
cd equation-ai

# 2. Install dependencies
npm install

# 3. Set up environment variables (create .env.local)
NEXT_PUBLIC_FINNHUB_API_KEY=your_finnhub_key
FINNHUB_API_KEY=your_finnhub_key
GOOGLE_API_KEY=your_gemini_key
FMP_API_KEY=your_fmp_key

# 4. Run development server
npm run dev

# Server runs on http://localhost:3000
```

### Backend Setup (Optional Python Backend)

```bash
# 1. Navigate to backend
cd backend

# 2. Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Set environment variables
export FINNHUB_API_KEY=your_key
export GEMINI_API_KEY=your_key
export FMP_API_KEY=your_key

# 5. Run FastAPI server
uvicorn main:app --reload --port 8000
```

---

## Frontend System

### Data Flow

1. **User initiates stock analysis** → Triggers `/api/analyze` endpoint
2. **Route fetches real-time data** from Finnhub and FMP APIs
3. **Generates AI analysis** using Gemini
4. **Returns structured report** with financials, analysis, and visualizations
5. **Frontend renders** interactive dashboard

### Key Files

| File | Purpose |
|------|---------|
| `app/page.tsx` | Main dashboard, handles analysis triggers |
| `app/api/analyze/route.ts` | Core analysis engine, coordinates data fetching |
| `lib/analysis-engine.ts` | Analysis logic and data processing |
| `lib/research-framework.ts` | Research methodology implementation |
| `lib/stock-data.ts` | Stock data fetching utilities |
| `components/equation/analysis-report.tsx` | Report rendering component |

### State Management

Uses React Context API with custom hooks:
- `ReportsContext` - Manages generated reports
- `WatchlistContext` - Manages watchlist state

```typescript
// Example: Using contexts
const { reports } = useReports();
const { watchlist, addToWatchlist } = useWatchlist();
```

---

## Backend System

### Python FastAPI Backend (main.py)

**Purpose:** Standalone backend for handling heavy computations and data processing

**Key Endpoints:**
- `GET /health` - Health check
- `POST /analyze` - Generate analysis report
- `GET /reports` - List all reports
- `GET /watchlist` - Get watchlist
- `POST /watchlist` - Add to watchlist
- `DELETE /watchlist/{symbol}` - Remove from watchlist
- `GET /activities` - Get activity log

**Database Schema:**

```sql
-- Reports table
CREATE TABLE reports (
    id TEXT PRIMARY KEY,
    ticker TEXT,
    company_name TEXT,
    data JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Watchlist table
CREATE TABLE watchlist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    symbol TEXT UNIQUE,
    name TEXT,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Activities table
CREATE TABLE activities (
    id TEXT PRIMARY KEY,
    title TEXT,
    ticker TEXT,
    status TEXT,
    report_id TEXT,
    timestamp TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## API Documentation

### POST /api/analyze

**Request:**
```json
{
  "ticker": "AAPL"
}
```

**Response:**
```json
{
  "executiveSummary": "Apple Inc is a Technology company...",
  "financials": {
    "price": 150.45,
    "marketCap": 2500000000000,
    "peRatio": 28.5,
    "revenue": 400000000000,
    "revenueGrowth": 5.2,
    "grossMargin": 46.9,
    "eps": 5.28
  },
  "quarterlyRevenue": [
    { "period": "Q1 2025", "revenue": 125000000000 },
    { "period": "Q2 2025", "revenue": 128000000000 }
  ],
  "porterForces": {
    "competitiveRivalry": 8,
    "supplierPower": 3,
    "buyerPower": 7,
    "threatOfSubstitution": 4,
    "threatOfNewEntry": 2
  },
  "targetPrices": [
    { "analyst": "Goldman Sachs", "price": 180 },
    { "analyst": "Morgan Stanley", "price": 175 }
  ],
  "investmentThesis": "Market leader in consumer electronics...",
  "primaryRisks": [...]
}
```

### Data Sources Priority

1. **FMP API** (Primary) - Quarterly revenue, annual financials
2. **Finnhub API** (Secondary) - Real-time quotes, metrics, company info
3. **Gemini AI** (Tertiary) - Analysis and insights

---

## Data Flow

### Analysis Request Flow

```
User initiates /analyze request
           ↓
Validate ticker symbol
           ↓
Fetch data in parallel:
  ├─ Finnhub: Quote, Profile, Metrics
  ├─ FMP: Annual Revenue
  └─ FMP: Quarterly Revenue (last 20 quarters)
           ↓
Process & clean data
           ↓
Generate AI analysis via Gemini
           ↓
Build Porter's 5 Forces visualization
           ↓
Calculate target prices & risk assessment
           ↓
Return complete report to frontend
           ↓
Render interactive dashboard
```

---

## Environment Variables

### Required Variables

```bash
# Finnhub API
FINNHUB_API_KEY=your_finnhub_api_key

# Google Gemini AI
GOOGLE_API_KEY=your_google_gemini_api_key

# Financial Modeling Prep
FMP_API_KEY=your_fmp_api_key
```

### Optional Variables

```bash
# Frontend (can be public)
NEXT_PUBLIC_FINNHUB_API_KEY=your_finnhub_api_key

# Environment mode
NODE_ENV=production
```

### How to Set Variables

**Local Development (.env.local):**
```
FINNHUB_API_KEY=pk_...
GOOGLE_API_KEY=AIza...
FMP_API_KEY=eU7U...
```

**Production (Vercel):**
1. Go to Project Settings → Environment Variables
2. Add each variable with production values
3. Redeploy to apply changes

---

## Deployment

### Deploy to Vercel

```bash
# 1. Push to GitHub
git add .
git commit -m "Deploy Equation AI"
git push origin main

# 2. Connect to Vercel
# - Go to vercel.com/dashboard
# - Import GitHub repository
# - Set environment variables
# - Deploy

# 3. Verify deployment
# - Check live URL
# - Test API endpoints
```

### Production Checklist

- [ ] All API keys configured in Vercel
- [ ] Environment variables set for production
- [ ] Test /api/analyze endpoint with sample ticker
- [ ] Verify FMP quarterly revenue data displays
- [ ] Test Porter's 5 Forces visualization
- [ ] Check watchlist functionality
- [ ] Monitor error logs in Vercel dashboard

---

## Development Guidelines

### Code Structure

**Frontend Pattern:**
```typescript
// components/equation/my-component.tsx
'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';

export function MyComponent() {
  const [state, setState] = useState(null);
  
  return (
    <Card className="p-6">
      {/* Component JSX */}
    </Card>
  );
}
```

**API Route Pattern:**
```typescript
// app/api/my-endpoint/route.ts
export async function POST(request: Request) {
  const data = await request.json();
  
  // Validate input
  if (!data.ticker) {
    return Response.json({ error: 'Missing ticker' }, { status: 400 });
  }
  
  // Process request
  const result = await processAnalysis(data.ticker);
  
  return Response.json(result);
}
```

### Styling

- **Use Tailwind CSS** for all styling
- **Use shadcn/ui components** for consistency
- **Color tokens**: Defined in `app/globals.css`
- **Responsive design**: Mobile-first approach with `md:`, `lg:` prefixes

### Performance Tips

1. Use SWR for data caching
2. Implement pagination for large datasets
3. Lazy-load components with `dynamic()`
4. Optimize images with Next.js Image component
5. Cache API responses appropriately

### Testing Tickers

Good test symbols:
- `AAPL` - Apple (large cap)
- `MSFT` - Microsoft (large cap)
- `TSLA` - Tesla (mid cap)
- `NVDA` - Nvidia (growth)

---

## Troubleshooting

### Issue: Revenue showing $0.00

**Solution:**
- Check FMP_API_KEY is set correctly
- Verify FMP account has quarterly data access
- Check API response in browser DevTools

### Issue: Charts not displaying

**Solution:**
- Ensure quarterly revenue data is fetched
- Check Recharts component props
- Verify data format matches expected schema

### Issue: Analysis taking too long

**Solution:**
- Verify API keys are valid
- Check network connectivity
- Monitor API rate limits
- Consider caching results

---

## Support & Contact

For issues or questions:
- GitHub Issues: [project-repo]/issues
- Email: support@equation-ai.com
- Documentation: https://docs.equation-ai.com

---

**Last Updated:** January 27, 2026  
**Version:** 2.0
