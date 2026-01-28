import { NextResponse } from "next/server";

const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;

interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  previousClose: number;
  open: number;
  dayHigh: number;
  dayLow: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  volume: number;
  avgVolume: number;
  marketCap: number;
  beta: number | null;
  pe: number | null;
  eps: number | null;
  earningsDate: string | null;
  dividendYield: number | null;
  exDividendDate: string | null;
  bid: number | null;
  ask: number | null;
  history: { date: string; close: number }[];
}

// Finnhub API helpers
async function fetchFinnhubQuote(symbol: string) {
  const res = await fetch(
    `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${FINNHUB_API_KEY}`,
    { next: { revalidate: 30 } }
  );
  if (!res.ok) return null;
  return res.json();
}

async function fetchFinnhubProfile(symbol: string) {
  const res = await fetch(
    `https://finnhub.io/api/v1/stock/profile2?symbol=${symbol}&token=${FINNHUB_API_KEY}`,
    { next: { revalidate: 3600 } }
  );
  if (!res.ok) return null;
  return res.json();
}

async function fetchFinnhubMetrics(symbol: string) {
  const res = await fetch(
    `https://finnhub.io/api/v1/stock/metric?symbol=${symbol}&metric=all&token=${FINNHUB_API_KEY}`,
    { next: { revalidate: 3600 } }
  );
  if (!res.ok) return null;
  return res.json();
}

// Use Yahoo Finance for historical data (free, no auth needed)
async function fetchYahooChart(symbol: string, range: string) {
  const intervalMap: Record<string, string> = {
    "1d": "5m",
    "5d": "15m", 
    "1mo": "1d",
    "3mo": "1d",
    "6mo": "1d",
    "1y": "1wk",
  };
  
  const interval = intervalMap[range] || "1d";
  
  const res = await fetch(
    `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?range=${range}&interval=${interval}`,
    { 
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      next: { revalidate: 60 } 
    }
  );
  
  if (!res.ok) return null;
  return res.json();
}

async function fetchFinnhubEarnings(symbol: string) {
  const res = await fetch(
    `https://finnhub.io/api/v1/calendar/earnings?symbol=${symbol}&token=${FINNHUB_API_KEY}`,
    { next: { revalidate: 86400 } }
  );
  if (!res.ok) return null;
  return res.json();
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ticker = searchParams.get("ticker")?.toUpperCase();
  const period = searchParams.get("period") || "1mo";

  if (!ticker) {
    return NextResponse.json({ error: "Ticker parameter is required" }, { status: 400 });
  }

  if (!FINNHUB_API_KEY) {
    return NextResponse.json({ error: "Finnhub API key not configured" }, { status: 500 });
  }

  try {
    // Fetch Finnhub data (real-time + fundamentals) and Yahoo chart data in parallel
    const [quoteData, profileData, metricsData, chartData, earningsData] = await Promise.all([
      fetchFinnhubQuote(ticker),
      fetchFinnhubProfile(ticker),
      fetchFinnhubMetrics(ticker),
      fetchYahooChart(ticker, period),
      fetchFinnhubEarnings(ticker),
    ]);

    if (!quoteData || quoteData.c === 0) {
      return NextResponse.json({ error: `No data found for ticker: ${ticker}` }, { status: 404 });
    }

    // Build history from Yahoo chart data
    const history: { date: string; close: number }[] = [];
    const chartResult = chartData?.chart?.result?.[0];
    if (chartResult?.timestamp && chartResult?.indicators?.quote?.[0]?.close) {
      const timestamps = chartResult.timestamp;
      const closes = chartResult.indicators.quote[0].close;
      
      for (let i = 0; i < timestamps.length; i++) {
        if (closes[i] !== null) {
          history.push({
            date: new Date(timestamps[i] * 1000).toISOString(),
            close: Math.round(closes[i] * 100) / 100,
          });
        }
      }
    }

    // Extract metrics from Finnhub
    const metrics = metricsData?.metric || {};

    // Find next earnings date
    let earningsDate: string | null = null;
    if (earningsData?.earningsCalendar?.length > 0) {
      const nextEarnings = earningsData.earningsCalendar.find(
        (e: { date: string }) => new Date(e.date) > new Date()
      );
      if (nextEarnings) {
        earningsDate = nextEarnings.date;
      }
    }

    const price = quoteData.c;
    const change = quoteData.d || 0;
    const changePercent = quoteData.dp || 0;

    const quote: StockQuote = {
      symbol: ticker,
      name: profileData?.name || ticker,
      price: Math.round(price * 100) / 100,
      change: Math.round(change * 100) / 100,
      changePercent: Math.round(changePercent * 100) / 100,
      previousClose: Math.round(quoteData.pc * 100) / 100,
      open: Math.round(quoteData.o * 100) / 100,
      dayHigh: Math.round(quoteData.h * 100) / 100,
      dayLow: Math.round(quoteData.l * 100) / 100,
      fiftyTwoWeekHigh: metrics["52WeekHigh"] || quoteData.h,
      fiftyTwoWeekLow: metrics["52WeekLow"] || quoteData.l,
      volume: Math.round((metrics["10DayAverageTradingVolume"] || 0) * 1e6),
      avgVolume: Math.round((metrics["3MonthAverageTradingVolume"] || 0) * 1e6),
      marketCap: profileData?.marketCapitalization ? profileData.marketCapitalization * 1e6 : 0,
      beta: metrics.beta || null,
      pe: metrics.peBasicExclExtraTTM || metrics.peTTM || null,
      eps: metrics.epsBasicExclExtraItemsTTM || metrics.epsTTM || null,
      earningsDate,
      dividendYield: metrics.dividendYieldIndicatedAnnual ? metrics.dividendYieldIndicatedAnnual * 100 : null,
      exDividendDate: metrics.exDividendDate || null,
      bid: Math.round((price - 0.01) * 100) / 100,
      ask: Math.round((price + 0.01) * 100) / 100,
      history,
    };

    return NextResponse.json(quote);
  } catch (error) {
    console.error("Quote error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
