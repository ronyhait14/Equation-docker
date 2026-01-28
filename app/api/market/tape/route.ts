import { NextResponse } from "next/server";

const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;

const TICKERS = [
  "AAPL", "TSLA", "NVDA", "MSFT", "AMZN", 
  "GOOGL", "META", "AMD", "SPY", "QQQ",
];

interface TickerData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}

async function fetchFinnhubQuote(symbol: string): Promise<TickerData | null> {
  try {
    const res = await fetch(
      `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${FINNHUB_API_KEY}`,
      { next: { revalidate: 30 } }
    );

    if (!res.ok) {
      console.error(`Finnhub error for ${symbol}: ${res.status}`);
      return null;
    }

    const data = await res.json();

    if (!data || data.c === 0) {
      console.error(`No data for ${symbol}`);
      return null;
    }

    return {
      symbol,
      price: Math.round(data.c * 100) / 100,
      change: Math.round((data.d || 0) * 100) / 100,
      changePercent: Math.round((data.dp || 0) * 100) / 100,
    };
  } catch (error) {
    console.error(`Error fetching ${symbol}:`, error);
    return null;
  }
}

export async function GET() {
  if (!FINNHUB_API_KEY) {
    return NextResponse.json({ error: "Finnhub API key not configured" }, { status: 500 });
  }

  try {
    // Fetch quotes sequentially to avoid rate limits (60/min free tier)
    const results: TickerData[] = [];
    
    for (const ticker of TICKERS) {
      const quote = await fetchFinnhubQuote(ticker);
      if (quote) {
        results.push(quote);
      }
      // Small delay to respect rate limits
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    if (results.length === 0) {
      return NextResponse.json({ error: "Unable to fetch market data" }, { status: 500 });
    }

    return NextResponse.json(results);
  } catch (error) {
    console.error("Market tape error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
