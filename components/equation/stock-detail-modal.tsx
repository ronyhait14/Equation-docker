"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  TrendingUp,
  TrendingDown,
  Loader2,
  Sparkles,
  Star,
  ExternalLink,
  Check,
} from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { useWatchlist } from "@/lib/watchlist-context";

interface StockData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  previousClose: number;
  open: number;
  bid: string;
  ask: string;
  dayRange: string;
  fiftyTwoWeekRange: string;
  volume: string;
  avgVolume: string;
  marketCap: string;
  beta: number;
  peRatio: number;
  eps: number;
  earningsDate: string;
  forwardDividend: string;
  exDividendDate: string;
  targetPrice: string;
  history: { date: string; close: number }[];
  logoUrl?: string;
  sector?: string;
  industry?: string;
}

interface StockDetailModalProps {
  ticker: string;
  isOpen: boolean;
  onClose: () => void;
  onAnalyze: (ticker: string) => void;
}

// Company logo URLs mapping for major companies
const COMPANY_LOGOS: Record<string, string> = {
  AAPL: "https://logo.clearbit.com/apple.com",
  MSFT: "https://logo.clearbit.com/microsoft.com",
  GOOGL: "https://logo.clearbit.com/google.com",
  GOOG: "https://logo.clearbit.com/google.com",
  AMZN: "https://logo.clearbit.com/amazon.com",
  NVDA: "https://logo.clearbit.com/nvidia.com",
  META: "https://logo.clearbit.com/meta.com",
  TSLA: "https://logo.clearbit.com/tesla.com",
  BRK: "https://logo.clearbit.com/berkshirehathaway.com",
  JPM: "https://logo.clearbit.com/jpmorganchase.com",
  V: "https://logo.clearbit.com/visa.com",
  JNJ: "https://logo.clearbit.com/jnj.com",
  WMT: "https://logo.clearbit.com/walmart.com",
  PG: "https://logo.clearbit.com/pg.com",
  MA: "https://logo.clearbit.com/mastercard.com",
  UNH: "https://logo.clearbit.com/unitedhealthgroup.com",
  HD: "https://logo.clearbit.com/homedepot.com",
  DIS: "https://logo.clearbit.com/disney.com",
  BAC: "https://logo.clearbit.com/bankofamerica.com",
  XOM: "https://logo.clearbit.com/exxonmobil.com",
  PFE: "https://logo.clearbit.com/pfizer.com",
  KO: "https://logo.clearbit.com/coca-cola.com",
  CSCO: "https://logo.clearbit.com/cisco.com",
  CVX: "https://logo.clearbit.com/chevron.com",
  PEP: "https://logo.clearbit.com/pepsico.com",
  ABBV: "https://logo.clearbit.com/abbvie.com",
  COST: "https://logo.clearbit.com/costco.com",
  MRK: "https://logo.clearbit.com/merck.com",
  AVGO: "https://logo.clearbit.com/broadcom.com",
  TMO: "https://logo.clearbit.com/thermofisher.com",
  ADBE: "https://logo.clearbit.com/adobe.com",
  NKE: "https://logo.clearbit.com/nike.com",
  NFLX: "https://logo.clearbit.com/netflix.com",
  AMD: "https://logo.clearbit.com/amd.com",
  INTC: "https://logo.clearbit.com/intel.com",
  CRM: "https://logo.clearbit.com/salesforce.com",
  ORCL: "https://logo.clearbit.com/oracle.com",
  ACN: "https://logo.clearbit.com/accenture.com",
  IBM: "https://logo.clearbit.com/ibm.com",
  QCOM: "https://logo.clearbit.com/qualcomm.com",
  TXN: "https://logo.clearbit.com/ti.com",
  NOW: "https://logo.clearbit.com/servicenow.com",
  INTU: "https://logo.clearbit.com/intuit.com",
  UBER: "https://logo.clearbit.com/uber.com",
  PYPL: "https://logo.clearbit.com/paypal.com",
  SQ: "https://logo.clearbit.com/squareup.com",
  SHOP: "https://logo.clearbit.com/shopify.com",
  ABNB: "https://logo.clearbit.com/airbnb.com",
  SNAP: "https://logo.clearbit.com/snap.com",
  PINS: "https://logo.clearbit.com/pinterest.com",
  SPOT: "https://logo.clearbit.com/spotify.com",
  ZM: "https://logo.clearbit.com/zoom.us",
  COIN: "https://logo.clearbit.com/coinbase.com",
  HOOD: "https://logo.clearbit.com/robinhood.com",
  PLTR: "https://logo.clearbit.com/palantir.com",
  SNOW: "https://logo.clearbit.com/snowflake.com",
  DDOG: "https://logo.clearbit.com/datadoghq.com",
  NET: "https://logo.clearbit.com/cloudflare.com",
  CRWD: "https://logo.clearbit.com/crowdstrike.com",
  MDB: "https://logo.clearbit.com/mongodb.com",
  OKTA: "https://logo.clearbit.com/okta.com",
  TWLO: "https://logo.clearbit.com/twilio.com",
  ROKU: "https://logo.clearbit.com/roku.com",
  TTD: "https://logo.clearbit.com/thetradedesk.com",
  RBLX: "https://logo.clearbit.com/roblox.com",
  U: "https://logo.clearbit.com/unity.com",
  SPY: "https://logo.clearbit.com/ssga.com",
  QQQ: "https://logo.clearbit.com/invesco.com",
  IWM: "https://logo.clearbit.com/ishares.com",
  DIA: "https://logo.clearbit.com/ssga.com",
  VTI: "https://logo.clearbit.com/vanguard.com",
  VOO: "https://logo.clearbit.com/vanguard.com",
  ARKK: "https://logo.clearbit.com/ark-invest.com",
};

const getLogoUrl = (symbol: string): string => {
  const cleanSymbol = symbol.replace("-USD", "").toUpperCase();
  if (COMPANY_LOGOS[cleanSymbol]) {
    return COMPANY_LOGOS[cleanSymbol];
  }
  // Fallback to clearbit with common domain patterns
  const symbolLower = cleanSymbol.toLowerCase();
  return `https://logo.clearbit.com/${symbolLower}.com`;
};

export function StockDetailModal({
  ticker,
  isOpen,
  onClose,
  onAnalyze,
}: StockDetailModalProps) {
  const [stockData, setStockData] = useState<StockData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState<"1d" | "5d" | "1mo" | "3mo" | "1y">("1mo");
  const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useWatchlist();
  
  const inWatchlist = stockData ? isInWatchlist(stockData.symbol) : false;

  useEffect(() => {
    if (isOpen && ticker) {
      fetchStockData();
    }
  }, [isOpen, ticker, timeframe]);

  const fetchStockData = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/market/quote?ticker=${ticker}&period=${timeframe}`
      );

      if (response.ok) {
        const data = await response.json();
        
        // Format the data to match our interface
        const formatVolume = (vol: number) => {
          if (!vol) return "N/A";
          if (vol >= 1e9) return `${(vol / 1e9).toFixed(2)}B`;
          if (vol >= 1e6) return `${(vol / 1e6).toFixed(2)}M`;
          if (vol >= 1e3) return `${(vol / 1e3).toFixed(2)}K`;
          return vol.toLocaleString();
        };
        
        const formatMarketCap = (cap: number) => {
          if (!cap) return "N/A";
          if (cap >= 1e12) return `$${(cap / 1e12).toFixed(2)}T`;
          if (cap >= 1e9) return `$${(cap / 1e9).toFixed(2)}B`;
          if (cap >= 1e6) return `$${(cap / 1e6).toFixed(2)}M`;
          return `$${cap.toLocaleString()}`;
        };
        
        setStockData({
          symbol: data.symbol,
          name: data.name || ticker,
          price: data.price,
          change: data.change,
          changePercent: data.changePercent,
          previousClose: data.previousClose,
          open: data.open,
          bid: data.bid ? `$${data.bid.toFixed(2)}` : "N/A",
          ask: data.ask ? `$${data.ask.toFixed(2)}` : "N/A",
          dayRange: `$${data.dayLow?.toFixed(2) || "N/A"} - $${data.dayHigh?.toFixed(2) || "N/A"}`,
          fiftyTwoWeekRange: `$${data.fiftyTwoWeekLow?.toFixed(2) || "N/A"} - $${data.fiftyTwoWeekHigh?.toFixed(2) || "N/A"}`,
          volume: formatVolume(data.volume),
          avgVolume: formatVolume(data.avgVolume),
          marketCap: formatMarketCap(data.marketCap),
          beta: data.beta,
          peRatio: data.pe,
          eps: data.eps,
          earningsDate: data.earningsDate || "N/A",
          forwardDividend: data.dividendYield ? `${data.dividendYield.toFixed(2)}%` : "N/A",
          exDividendDate: data.exDividendDate || "N/A",
          targetPrice: "N/A",
          history: data.history || [],
          logoUrl: getLogoUrl(ticker),
        });
      } else {
        throw new Error("Failed to fetch data");
      }
    } catch {
      setError("Unable to load stock data. Please ensure the backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleWatchlistToggle = () => {
    if (stockData) {
      if (inWatchlist) {
        removeFromWatchlist(stockData.symbol);
      } else {
        addToWatchlist(stockData.symbol, stockData.name);
      }
    }
  };

  const isPositive = stockData ? stockData.change >= 0 : true;

  const StatItem = ({ label, value }: { label: string; value: string | number }) => (
    <div className="flex justify-between items-center py-2.5 border-b border-gray-100">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-900">{value || "N/A"}</span>
    </div>
  );

  const formatNumber = (num: number | undefined | null): string => {
    if (num === undefined || num === null || Number.isNaN(num)) return "N/A";
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    return num.toLocaleString();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[720px] md:max-h-[90vh] bg-white rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col"
          >
            {loading ? (
              <div className="flex items-center justify-center h-96">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                <span className="ml-3 text-gray-600">Loading {ticker} data from Yahoo Finance...</span>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center h-96 p-6">
                <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
                  <X className="w-8 h-8 text-red-500" />
                </div>
                <p className="text-gray-700 text-center mb-2 font-medium">Unable to Load Data</p>
                <p className="text-gray-500 text-sm text-center mb-4">{error}</p>
                <div className="flex gap-3">
                  <button
                    onClick={fetchStockData}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Retry
                  </button>
                  <button
                    onClick={onClose}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : stockData ? (
              <>
                {/* Header */}
                <div className="p-6 border-b border-gray-100">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      {/* Company Logo */}
                      <div className="w-14 h-14 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden">
                        <img
                          src={stockData.logoUrl || "/placeholder.svg"}
                          alt={stockData.symbol}
                          className="w-10 h-10 object-contain"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = "none";
                            if (target.parentElement) {
                              target.parentElement.innerHTML = `<span class="text-2xl font-bold text-gray-400">${stockData.symbol[0]}</span>`;
                            }
                          }}
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-2xl font-bold text-gray-900">
                            {stockData.symbol}
                          </h2>
                          <a
                            href={`https://finance.yahoo.com/quote/${stockData.symbol}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-400 hover:text-blue-600 transition-colors"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </div>
                        <p className="text-sm text-gray-500">{stockData.name}</p>
                        {stockData.sector && (
                          <p className="text-xs text-gray-400 mt-0.5">{stockData.sector}</p>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={onClose}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>

                  {/* Price */}
                  <div className="mt-4 flex items-baseline gap-4">
                    <span className="text-4xl font-bold text-gray-900">
                      ${typeof stockData.price === 'number' ? stockData.price.toFixed(2) : stockData.price}
                    </span>
                    <div
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg ${
                        isPositive ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
                      }`}
                    >
                      {isPositive ? (
                        <TrendingUp className="w-4 h-4" />
                      ) : (
                        <TrendingDown className="w-4 h-4" />
                      )}
                      <span className="font-semibold">
                        {isPositive ? "+" : ""}
                        {typeof stockData.change === 'number' ? stockData.change.toFixed(2) : stockData.change} 
                        ({typeof stockData.changePercent === 'number' ? stockData.changePercent.toFixed(2) : stockData.changePercent}%)
                      </span>
                    </div>
                  </div>

                  {/* Timeframe Selector */}
                  <div className="mt-4 flex gap-2">
                    {[
                      { key: "1d", label: "1D" },
                      { key: "5d", label: "5D" },
                      { key: "1mo", label: "1M" },
                      { key: "3mo", label: "3M" },
                      { key: "1y", label: "1Y" },
                    ].map((tf) => (
                      <button
                        key={tf.key}
                        onClick={() => setTimeframe(tf.key as typeof timeframe)}
                        className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                          timeframe === tf.key
                            ? "bg-blue-600 text-white"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        {tf.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Chart */}
                <div className="p-6 border-b border-gray-100">
                  <div className="h-52">
                    {stockData.history && stockData.history.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={stockData.history}>
                          <defs>
                            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                              <stop
                                offset="5%"
                                stopColor={isPositive ? "#22c55e" : "#ef4444"}
                                stopOpacity={0.3}
                              />
                              <stop
                                offset="95%"
                                stopColor={isPositive ? "#22c55e" : "#ef4444"}
                                stopOpacity={0}
                              />
                            </linearGradient>
                          </defs>
<XAxis
                                            dataKey="date"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: "#9ca3af", fontSize: 11 }}
                                            interval="preserveStartEnd"
                                            tickFormatter={(value) => {
                                              const date = new Date(value);
                                              return `${date.getMonth() + 1}/${date.getDate()}`;
                                            }}
                                          />
                          <YAxis
                            domain={["dataMin - 2", "dataMax + 2"]}
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#9ca3af", fontSize: 11 }}
                            tickFormatter={(value) => `$${value.toFixed(0)}`}
                            width={55}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#1f2937",
                              border: "none",
                              borderRadius: "8px",
                              color: "#fff",
                            }}
                            formatter={(value: number) => [`$${value.toFixed(2)}`, "Price"]}
                          />
                          <Area
                            type="monotone"
                            dataKey="close"
                            stroke={isPositive ? "#22c55e" : "#ef4444"}
                            strokeWidth={2}
                            fill="url(#colorPrice)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-400">
                        No chart data available
                      </div>
                    )}
                  </div>
                </div>

                {/* Stats Grid - Yahoo Finance Style */}
                <div className="p-6 overflow-y-auto flex-1">
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">Key Statistics</h3>
                  <div className="grid grid-cols-2 gap-x-8">
                    {/* Left Column */}
                    <div>
                      <StatItem label="Previous Close" value={stockData.previousClose ? `$${stockData.previousClose}` : "N/A"} />
                      <StatItem label="Open" value={stockData.open ? `$${stockData.open}` : "N/A"} />
                      <StatItem label="Bid" value={stockData.bid} />
                      <StatItem label="Ask" value={stockData.ask} />
                      <StatItem label="Day's Range" value={stockData.dayRange} />
                      <StatItem label="52 Week Range" value={stockData.fiftyTwoWeekRange} />
                      <StatItem label="Volume" value={stockData.volume} />
                    </div>
                    {/* Right Column */}
                    <div>
                      <StatItem label="Market Cap" value={stockData.marketCap} />
                      <StatItem label="Beta (5Y)" value={stockData.beta ? stockData.beta.toFixed(2) : "N/A"} />
                      <StatItem label="PE Ratio (TTM)" value={stockData.peRatio ? stockData.peRatio.toFixed(2) : "N/A"} />
                      <StatItem label="EPS (TTM)" value={stockData.eps ? `$${stockData.eps.toFixed(2)}` : "N/A"} />
                      <StatItem label="Earnings Date" value={stockData.earningsDate} />
                      <StatItem label="Forward Div & Yield" value={stockData.forwardDividend} />
                      <StatItem label="Ex-Dividend Date" value={stockData.exDividendDate} />
                    </div>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="p-6 border-t border-gray-100 bg-gray-50 flex gap-3">
                  <button
                    onClick={() => onAnalyze(stockData.symbol)}
                    className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 px-6 rounded-xl transition-colors"
                  >
                    <Sparkles className="w-5 h-5" />
                    ANLZ {stockData.symbol}
                  </button>
                  <button
                    onClick={handleWatchlistToggle}
                    className={`flex items-center justify-center gap-2 font-semibold py-3.5 px-6 rounded-xl transition-colors ${
                      inWatchlist
                        ? "bg-yellow-50 text-yellow-700 border-2 border-yellow-300 hover:bg-yellow-100"
                        : "bg-gray-900 hover:bg-gray-800 text-white"
                    }`}
                  >
                    {inWatchlist ? (
                      <>
                        <Check className="w-5 h-5" />
                        In Watchlist
                      </>
                    ) : (
                      <>
                        <Star className="w-5 h-5" />
                        Watchlist
                      </>
                    )}
                  </button>
                </div>
              </>
            ) : null}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
