"use client";

import { useEffect, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import useSWR from "swr";

interface TickerData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}

// Fetcher for SWR
const fetcher = async (url: string): Promise<TickerData[]> => {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
};

// Fallback data when API is unavailable
const FALLBACK_DATA: TickerData[] = [
  { symbol: "AAPL", price: 185.92, change: 2.23, changePercent: 1.2 },
  { symbol: "TSLA", price: 248.50, change: -1.24, changePercent: -0.5 },
  { symbol: "NVDA", price: 721.33, change: 14.83, changePercent: 2.1 },
  { symbol: "SPY", price: 478.25, change: 3.21, changePercent: 0.7 },
  { symbol: "BTC-USD", price: 42150.00, change: -315.00, changePercent: -0.7 },
  { symbol: "MSFT", price: 378.91, change: 4.52, changePercent: 1.2 },
  { symbol: "AMZN", price: 153.42, change: -1.89, changePercent: -1.2 },
  { symbol: "GOOGL", price: 141.80, change: 2.15, changePercent: 1.5 },
];

function MiniSparkline({ positive, data }: { positive: boolean; data?: number[] }) {
  // Generate sparkline points - use provided data or generate random
  const points = data || Array.from({ length: 20 }, (_, i) => {
    const base = positive ? 30 + i * 0.5 : 40 - i * 0.3;
    const noise = Math.sin(i * 0.8) * 8 + Math.cos(i * 1.2) * 4;
    return base + noise;
  });
  
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const normalized = points.map(p => ((p - min) / range) * 18);
  
  const pathD = normalized
    .map((y, i) => `${i === 0 ? 'M' : 'L'} ${i * 3} ${22 - y}`)
    .join(' ');

  return (
    <svg width="60" height="24" className="ml-1.5">
      <path
        d={pathD}
        fill="none"
        stroke={positive ? "#22c55e" : "#ef4444"}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function formatPrice(price: number, symbol: string): string {
  if (symbol.includes("BTC") || symbol.includes("ETH")) {
    return price.toLocaleString("en-US", { maximumFractionDigits: 0 });
  }
  return price.toFixed(2);
}

export function TickerTape() {
  const [isPaused, setIsPaused] = useState(false);
  
  // Use SWR for data fetching with automatic revalidation
  const { data: apiTickers, error, isLoading, mutate } = useSWR<TickerData[]>(
    "/api/market/tape",
    fetcher,
    {
      refreshInterval: 30000, // Refresh every 30 seconds
      revalidateOnFocus: true,
      dedupingInterval: 10000,
      onError: () => {
        // Silently handle errors - fallback will be used
      }
    }
  );

  // Use API data or fallback
  const tickers = apiTickers || FALLBACK_DATA;
  
  // Add 10Y YIELD as supplemental data
  const allTickers: TickerData[] = [
    ...tickers,
    { symbol: "10Y YIELD", price: 4.15, change: 0.02, changePercent: 0.48 },
    { symbol: "DXY", price: 104.25, change: 0.35, changePercent: 0.34 },
  ];

  // Duplicate for seamless loop
  const duplicatedTickers = [...allTickers, ...allTickers, ...allTickers];

  const handleRefresh = useCallback(() => {
    mutate();
  }, [mutate]);

  if (isLoading && !apiTickers) {
    return (
      <div className="h-12 border-y border-gray-200/60 bg-white/50 flex items-center justify-center">
        <RefreshCw className="w-4 h-4 text-gray-400 animate-spin mr-2" />
        <span className="text-sm text-gray-400">Loading market data...</span>
      </div>
    );
  }

  return (
    <div 
      className="h-12 border-y border-gray-200/60 bg-white/50 flex items-center overflow-hidden relative"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Left fade button */}
      <button 
        className="absolute left-0 z-10 h-full px-2 bg-gradient-to-r from-[#FDFCF8] via-[#FDFCF8]/80 to-transparent flex items-center hover:from-gray-100"
        onClick={handleRefresh}
        title="Refresh data"
      >
        <ChevronLeft className="w-4 h-4 text-gray-400" />
      </button>
      
      {/* Scrolling ticker content */}
      <div 
        className={`flex whitespace-nowrap ${isPaused ? '' : 'animate-ticker'}`}
        style={isPaused ? { animationPlayState: 'paused' } : {}}
      >
        {duplicatedTickers.map((ticker, index) => (
          <div
            key={`${ticker.symbol}-${index}`}
            className="flex items-center px-5 border-r border-gray-100 cursor-pointer hover:bg-gray-50/50 transition-colors"
          >
            <span className="font-semibold text-sm text-gray-800 mr-2">
              {ticker.symbol}
            </span>
            <span
              className={`text-sm font-medium tabular-nums ${
                ticker.changePercent >= 0 ? "text-green-600" : "text-red-500"
              }`}
            >
              {ticker.changePercent >= 0 ? "+" : ""}
              {ticker.changePercent.toFixed(1)}%
            </span>
            <MiniSparkline positive={ticker.changePercent >= 0} />
            {isPaused && (
              <span className="ml-2 text-xs text-gray-500 tabular-nums">
                ${formatPrice(ticker.price, ticker.symbol)}
              </span>
            )}
          </div>
        ))}
      </div>
      
      {/* Right fade button */}
      <button className="absolute right-0 z-10 h-full px-2 bg-gradient-to-l from-[#FDFCF8] via-[#FDFCF8]/80 to-transparent flex items-center">
        <ChevronRight className="w-4 h-4 text-gray-400" />
      </button>

      {/* API status indicator */}
      {error && (
        <div className="absolute right-10 top-1/2 -translate-y-1/2">
          <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
            Using cached data
          </span>
        </div>
      )}
    </div>
  );
}
