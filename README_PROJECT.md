# Equation AI - Investment Analyst Platform

A sophisticated AI-powered investment research platform that combines real-time market data with intelligent analysis to provide institutional-grade stock insights for individual investors.

## Quick Start

### Frontend Setup (Recommended)
```bash
npm install
npm run dev  # Runs on http://localhost:3000
```

### Backend Setup (Optional)
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Environment Variables

Create `.env.local` in the root directory:
```
FINNHUB_API_KEY=your_key_here
GOOGLE_API_KEY=your_gemini_key_here
FMP_API_KEY=your_fmp_key_here
```

## Key Features

✨ **Real-time Stock Analysis** - Fetch live market data and generate instant reports  
📊 **5-Year Revenue Trends** - Track quarterly revenue history with FMP API  
🎯 **Porter's 5 Forces** - Industry threat assessment and competitive analysis  
🤖 **AI-Powered Insights** - Gemini-powered investment theses and risk assessments  
📈 **Interactive Dashboards** - Beautiful charts and real-time data visualizations  
⭐ **Watchlist Management** - Create and track your favorite stocks  
📝 **Activity Tracking** - Monitor all analysis activities  

## Tech Stack

**Frontend:** Next.js 16, React 19.2, Tailwind CSS, shadcn/ui, Recharts  
**Backend:** FastAPI (Python), Node.js API routes  
**APIs:** Finnhub, Financial Modeling Prep (FMP), Google Gemini  

## Project Structure

```
equation-ai/
├── app/                          # Next.js app directory
│   ├── page.tsx                 # Main dashboard
│   ├── layout.tsx               # Root layout
│   ├── globals.css              # Tailwind styles
│   └── api/                     # API routes
│       ├── analyze/route.ts     # Core analysis engine
│       ├── market/quote/        # Stock quotes
│       └── market/tape/         # Ticker tape
│
├── components/
│   ├── equation/                # Main app components
│   │   ├── stock-detail-modal.tsx
│   │   ├── analysis-report.tsx
│   │   ├── watchlist-panel.tsx
│   │   └── ...                  # Other components
│   └── ui/                      # shadcn/ui components
│
├── lib/                         # Utilities & hooks
│   ├── analysis-engine.ts       # Analysis logic
│   ├── research-framework.ts    # Research methodology
│   └── stock-data.ts            # Data fetching
│
├── backend/
│   ├── main.py                  # FastAPI backend (optional)
│   └── requirements.txt         # Python dependencies
│
└── DOCUMENTATION.md             # Full project documentation
```

## How It Works

1. **User searches for a stock** (e.g., "AAPL")
2. **System fetches real-time data** from Finnhub (quotes, metrics, news)
3. **Retrieves quarterly financials** from Financial Modeling Prep
4. **Generates AI analysis** using Google Gemini
5. **Displays comprehensive report** with:
   - Financial metrics & ratios
   - 5-year quarterly revenue chart
   - Porter's 5 Forces analysis
   - AI-generated investment thesis
   - Risk assessment & target prices

## API Endpoints

### Frontend Routes (Next.js)
- `POST /api/analyze` - Generate stock analysis report
- `GET /api/market/quote` - Real-time stock quotes
- `GET /api/market/tape` - Market ticker tape

### Backend Routes (FastAPI - Optional)
- `GET /api/market/tape` - Market movers
- `GET /api/market/quote` - Stock data
- `POST /api/analyze` - Comprehensive analysis
- `GET /api/activity` - Activity log
- `GET /api/reports/{report_id}` - Saved reports

## Test with These Stocks

- `AAPL` - Apple (Large Cap)
- `MSFT` - Microsoft (Technology)
- `TSLA` - Tesla (Growth)
- `NVDA` - Nvidia (AI/Semiconductors)
- `GS` - Goldman Sachs (Finance)

## Deployment

### Deploy to Vercel
```bash
git push origin main
# Vercel automatically deploys on push
# Set environment variables in Vercel Dashboard
```

## Features Status

| Feature | Status | Notes |
|---------|--------|-------|
| Real-time stock quotes | ✅ Live | Finnhub API |
| Company financials | ✅ Live | FMP API |
| Quarterly revenue history | ✅ Live | Last 20 quarters |
| Porter's 5 Forces analysis | ✅ Live | Industry threats |
| AI-powered insights | ✅ Live | Gemini API |
| Watchlist management | ✅ Live | Frontend storage |
| Historical price charts | ✅ Live | Recharts |
| News feed | ✅ Live | Finnhub |
| Peer comparison | ✅ Live | Industry peers |

## Configuration

### API Keys Required

1. **Finnhub** (finnhub.io)
   - Free tier includes: Real-time quotes, company data, metrics

2. **Financial Modeling Prep** (financialmodelingprep.com)
   - Used for: Quarterly/annual financial statements, revenue data

3. **Google Gemini** (ai.google.dev)
   - Used for: AI analysis, insights, investment thesis generation

## Performance

- Average analysis generation: **3-5 seconds**
- Data fetch time: **1-2 seconds**
- AI analysis generation: **2-3 seconds**
- Page load time: **<2 seconds** (cached)

## Documentation

For detailed information, see **[DOCUMENTATION.md](./DOCUMENTATION.md)** which includes:
- Complete architecture overview
- Installation instructions
- API documentation
- Data flow diagrams
- Environment setup
- Deployment guide
- Troubleshooting

## Development

### Available Commands

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run start      # Start production server
npm run lint       # Run linting
```

### Code Style

- TypeScript for type safety
- Tailwind CSS for styling
- React hooks for state management
- SWR for data fetching and caching

## Known Limitations

- FMP free tier has limited historical data (5 years)
- Gemini API has rate limits (check quota)
- Finnhub free tier limited to 60 API calls/minute
- Some financial data may be delayed (15-minute delay for quotes on free tier)

## Future Roadmap

- [ ] User authentication & saved preferences
- [ ] Portfolio tracking & performance metrics
- [ ] Backtesting capabilities
- [ ] Mobile app (React Native)
- [ ] Real-time alerts & notifications
- [ ] Export reports to PDF
- [ ] Comparison charts (multiple stocks)
- [ ] Machine learning predictions

## Support

- **Issues:** GitHub Issues section
- **Documentation:** See DOCUMENTATION.md
- **API Status:** Check individual API dashboards

## License

MIT License - See LICENSE file for details

---

**Built with ❤️ by Equation AI Team**  
Last Updated: January 27, 2026
