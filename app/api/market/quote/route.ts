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

function round2(n: number): number {
  return Math.round(n * 100) / 100;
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

  // Always fetch Yahoo chart data (no auth) so UI can load even without API keys.
  // If Finnhub isn't configured, we return a minimal quote from Yahoo meta fields.
  if (!FINNHUB_API_KEY) {
    const chartData = await fetchYahooChart(ticker, period);
    const chartResult = chartData?.chart?.result?.[0];
    const meta = chartResult?.meta || {};

    const price = Number(meta?.regularMarketPrice) || 0;
    const previousClose = Number(meta?.chartPreviousClose) || 0;
    const change = price && previousClose ? price - previousClose : 0;
    const changePercent = previousClose ? (change / previousClose) * 100 : 0;

    const history: { date: string; close: number }[] = [];
    if (chartResult?.timestamp && chartResult?.indicators?.quote?.[0]?.close) {
      const timestamps: number[] = chartResult.timestamp;
      const closes: Array<number | null> = chartResult.indicators.quote[0].close;
      for (let i = 0; i < timestamps.length; i++) {
        if (closes[i] != null) {
          history.push({
            date: new Date(timestamps[i] * 1000).toISOString(),
            close: round2(closes[i] as number),
          });
        }
      }
    }

    const quote: StockQuote = {
      symbol: ticker,
      name: ticker,
      price: round2(price),
      change: round2(change),
      changePercent: round2(changePercent),
      previousClose: round2(previousClose),
      open: round2(Number(meta?.regularMarketOpen) || price),
      dayHigh: round2(Number(meta?.regularMarketDayHigh) || price),
      dayLow: round2(Number(meta?.regularMarketDayLow) || price),
      fiftyTwoWeekHigh: round2(Number(meta?.fiftyTwoWeekHigh) || price),
      fiftyTwoWeekLow: round2(Number(meta?.fiftyTwoWeekLow) || price),
      volume: Number(meta?.regularMarketVolume) || 0,
      avgVolume: Number(meta?.averageDailyVolume3Month) || 0,
      marketCap: Number(meta?.marketCap) || 0,
      beta: null,
      pe: null,
      eps: null,
      earningsDate: null,
      dividendYield: null,
      exDividendDate: null,
      bid: price ? round2(price - 0.01) : null,
      ask: price ? round2(price + 0.01) : null,
      history,
    };

    return NextResponse.json(quote);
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
      price: round2(price),
      change: round2(change),
      changePercent: round2(changePercent),
      previousClose: round2(quoteData.pc),
      open: round2(quoteData.o),
      dayHigh: round2(quoteData.h),
      dayLow: round2(quoteData.l),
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
      bid: round2(price - 0.01),
      ask: round2(price + 0.01),
      history,
    };

    return NextResponse.json(quote);
  } catch (error) {
    console.error("Quote error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
