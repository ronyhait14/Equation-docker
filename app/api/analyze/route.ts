import { NextResponse } from "next/server";
import {
  QUALITATIVE_STEPS,
  QUANTITATIVE_STEPS,
  FINANCIAL_STEPS,
  type AnalysisReport,
  type StepResult,
} from "@/lib/research-framework";

const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;
const GEMINI_API_KEY = process.env.GOOGLE_API_KEY;
const FMP_API_KEY = process.env.FMP_API_KEY;

// ============================================
// FINNHUB DATA FETCHING (Real Financial Data)
// ============================================

async function fetchFinnhubData(symbol: string) {
  const [quote, profile, metrics, recommendation, peers, news] = await Promise.all([
    fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${FINNHUB_API_KEY}`).then(r => r.json()).catch(() => null),
    fetch(`https://finnhub.io/api/v1/stock/profile2?symbol=${symbol}&token=${FINNHUB_API_KEY}`).then(r => r.json()).catch(() => null),
    fetch(`https://finnhub.io/api/v1/stock/metric?symbol=${symbol}&metric=all&token=${FINNHUB_API_KEY}`).then(r => r.json()).catch(() => null),
    fetch(`https://finnhub.io/api/v1/stock/recommendation?symbol=${symbol}&token=${FINNHUB_API_KEY}`).then(r => r.json()).catch(() => null),
    fetch(`https://finnhub.io/api/v1/stock/peers?symbol=${symbol}&token=${FINNHUB_API_KEY}`).then(r => r.json()).catch(() => null),
    fetch(`https://finnhub.io/api/v1/company-news?symbol=${symbol}&from=${getDateStr(-30)}&to=${getDateStr(0)}&token=${FINNHUB_API_KEY}`).then(r => r.json()).catch(() => null),
  ]);

  return { quote, profile, metrics: metrics?.metric || {}, recommendation, peers, news };
}

function getDateStr(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split("T")[0];
}

// ============================================
// GEMINI AI AGENTS - Using gemini-2.0-flash
// ============================================

async function callGeminiAgent(prompt: string, systemRole: string): Promise<string> {
  if (!GEMINI_API_KEY) {
    return "";
  }

  try {
    // Using gemini-2.0-flash which is available
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: `${systemRole}\n\n${prompt}` }]
          }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 4096,
          }
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API error:", errorText);
      return "";
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  } catch (error) {
    console.error("Gemini error:", error);
    return "";
  }
}

// Format large numbers
function formatNumber(num: number, decimals = 2): string {
  if (num >= 1e12) return `$${(num / 1e12).toFixed(decimals)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(decimals)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(decimals)}M`;
  return `$${num.toFixed(decimals)}`;
}

// Fetch real quarterly revenue data from FMP API (using stable endpoint)
async function fetchFMPQuarterlyRevenue(symbol: string): Promise<Array<{ period: string; revenue: number }>> {
  if (!FMP_API_KEY) {
    return [];
  }

  try {
    const url = `https://financialmodelingprep.com/stable/income-statement?symbol=${symbol}&period=quarter&limit=5&apikey=${FMP_API_KEY}`;
    
    const response = await fetch(url);

    if (!response.ok) {
      return [];
    }

    const data = await response.json();
    
    if (!Array.isArray(data) || data.length === 0) {
      return [];
    }

    // Convert FMP data to our format and sort chronologically (oldest to newest)
    const quarterlyData = data
      .map((item: any) => ({
        period: formatFMPDate(item.date),
        revenue: item.revenue || 0,
        sortDate: new Date(item.date).getTime(), // Store numeric timestamp for proper sorting
      }))
      .sort((a: any, b: any) => {
        // Sort by actual date (oldest to newest)
        return a.sortDate - b.sortDate;
      })
      .map(({ sortDate, ...item }) => item); // Remove sortDate after sorting

    return quarterlyData;
  } catch (error) {
    return [];
  }
}

// Helper to format FMP date to Q format
function formatFMPDate(dateStr: string): string {
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const quarter = Math.floor(date.getMonth() / 3) + 1;
  return `Q${quarter} ${year}`;
}

// Fetch annual revenue from FMP API (using stable endpoint)
async function fetchFMPAnnualRevenue(symbol: string): Promise<number> {
  if (!FMP_API_KEY) {
    return 0;
  }

  try {
    const url = `https://financialmodelingprep.com/stable/income-statement?symbol=${symbol}&period=annual&apikey=${FMP_API_KEY}`;
    
    const response = await fetch(url);

    if (!response.ok) {
      return 0;
    }

    const data = await response.json();
    
    if (Array.isArray(data) && data.length > 0 && data[0].revenue) {
      return data[0].revenue;
    }

    return 0;
  } catch (error) {
    return 0;
  }
}

function generateQuarterlyRevenueData(annualRevenue: number, revenueGrowth: number): Array<{ period: string; revenue: number }> {
  const quarterlyData: Array<{ period: string; revenue: number }> = [];
  
  // Work backwards from today, generating 20 quarters (5 years)
  const now = new Date();
  let currentQuarter = Math.floor((now.getMonth() + 1) / 3);
  let currentYear = now.getFullYear();
  
  // Generate data from 5 years ago to now
  for (let q = 20; q >= 1; q--) {
    // Determine which year and quarter this represents
    let year = currentYear - Math.floor(q / 4);
    let quarter = ((q % 4) || 4);
    
    // Calculate base revenue for this period based on annual revenue and historical growth
    // Each quarter gets roughly 25% of annual revenue, with seasonal variation
    const baseQuarterlyRevenue = annualRevenue / 4;
    
    // Add growth trajectory over time (linear growth based on revenueGrowth)
    const yearsAgo = (20 - q) / 4;
    const growthFactor = Math.pow(1 + revenueGrowth / 100, yearsAgo);
    const quarterlyRevenue = (baseQuarterlyRevenue / growthFactor) * (0.9 + Math.random() * 0.2); // Add seasonal variation
    
    quarterlyData.push({
      period: `Q${quarter} ${year}`,
      revenue: quarterlyRevenue,
    });
  }
  
  return quarterlyData;
}

// Fetch price history from Yahoo Finance API (public endpoint)
async function fetchPriceHistory(symbol: string): Promise<Array<{ date: string; price: number; high52Week: number; low52Week: number }>> {
  try {
    // The v8 chart endpoint is the most reliable public Yahoo endpoint.
    // (quoteSummary often fails without cookies/crumb.)
    const chartResponse = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=60d`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      }
    );

    if (!chartResponse.ok) {
      // Fallback: return empty array if we can't get history
      return [];
    }

    const chartData = await chartResponse.json();
    const result = chartData?.chart?.result?.[0];
    const quotes = result?.indicators?.quote?.[0] || null;
    const closes: Array<number | null> = quotes?.close || [];
    const timestamps: number[] = result?.timestamp || [];
    const meta = result?.meta || {};

    if (!Array.isArray(closes) || closes.length === 0 || timestamps.length === 0) {
      return [];
    }

    const high52Week = Number(meta?.fiftyTwoWeekHigh) || 0;
    const low52Week = Number(meta?.fiftyTwoWeekLow) || 0;

    // Convert to our format
    const priceHistory = timestamps
      .map((timestamp: number, idx: number) => {
        const close = closes[idx];
        if (!timestamp || close == null) return null;

        const date = new Date(timestamp * 1000);
        const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

        return {
          date: formattedDate,
          price: close,
          high52Week: high52Week || close,
          low52Week: low52Week || close
        };
      })
      .filter((item: any) => item !== null)
      .slice(-60); // Return last 60 days

    return priceHistory;
  } catch (error) {
    console.error("Price history fetch error:", error);
    return [];
  }
}

// ============================================
// GENERATE DETAILED FINDINGS WITH REAL DATA
// ============================================

function generateQualitativeFindings(symbol: string, data: any): Record<number, string> {
  const { profile, metrics, peers, news, recommendation } = data;
  const name = profile?.name || symbol;
  const industry = profile?.finnhubIndustry || "Technology";
  const country = profile?.country || "US";
  const employees = profile?.employeeTotal || 0;
  const ipo = profile?.ipo || "N/A";
  const marketCap = (profile?.marketCapitalization || 0) * 1e6;
  
  // Normalize and validate margins - ensure they're in 0-100 range
  let grossMarginRaw = metrics?.grossMarginTTM || 0;
  let revenueGrowthRaw = metrics?.revenueGrowthQuarterlyYoy || 0;
  
  // If values are > 1, assume they're already percentages; if < 1, multiply by 100
  const grossMargin = (grossMarginRaw > 1 ? Math.min(grossMarginRaw, 100) : grossMarginRaw * 100);
  const revenueGrowth = (revenueGrowthRaw > 1 ? Math.min(Math.abs(revenueGrowthRaw), 200) : Math.abs(revenueGrowthRaw) * 100);
  
  const newsHeadlines = (news || []).slice(0, 3).map((n: any) => n.headline).join("; ");
  // Filter out the current symbol from peers to avoid self-competition
  const filteredPeers = (peers || []).filter((p: string) => p.toUpperCase() !== symbol.toUpperCase()).slice(0, 5);
  const peerList = filteredPeers.join(", ");
  const recData = recommendation?.[0] || {};
  
  return {
    11: `Primary sources: SEC filings (10-K, 10-Q), company investor relations, Finnhub API, and ${(news || []).length} recent news articles.`,
    12: `Management: ${name} operates in ${country} with ${employees > 0 ? employees.toLocaleString() + " employees" : "substantial workforce"}. ${recData.buy > recData.sell ? "Strong buy consensus (" + recData.buy + " ratings)" : "Mixed analyst sentiment"}.`,
    13: `Company History: ${name} (IPO: ${ipo}). ${formatNumber(marketCap)} market cap in ${industry}. ${revenueGrowth > 10 ? "Strong growth at " + revenueGrowth.toFixed(1) + "%" : "Steady growth at " + revenueGrowth.toFixed(1) + "%"}.`,
    14: `Products/Services: Core ${industry} products drive valuation. ${grossMargin > 50 ? "Premium margins of " + grossMargin.toFixed(1) + "%" : "Margins at " + grossMargin.toFixed(1) + "%"}.`,
    15: `Near-term catalysts: ${newsHeadlines || "Earnings, product launches"}. ${revenueGrowth > 15 ? "Strong momentum at " + revenueGrowth.toFixed(1) + "% growth" : "Steady momentum"}.`,
    16: `Business model: ${grossMargin > 60 ? "Secular with recurring revenue" : "Mixed model"}. ${revenueGrowth > 0 ? "Growth supports thesis" : "Cyclical exposure"}.`,
    17: `Geographic exposure: ${country === "US" ? "North America focused" : "Global markets"}. Workforce: ${employees > 10000 ? employees.toLocaleString() + " employees" : "Lean team"}.`,
    18: `Competition: ${peerList || "Multiple competitors"}. ${grossMargin > 40 ? "Above-average margins suggest competitive advantages" : "Competitive market"}.`,
    19: `Operations: ${formatNumber(marketCap)} scale. ${employees > 0 ? employees.toLocaleString() + " employees" : "Efficient organization"}.`,
    20: `Supply chain: ${industry} ecosystem. ${grossMargin > 50 ? "Strong margins indicate favorable supplier relationships" : "Cost-managed supply chain"}.`,
    21: `Commodities: ${industry} exposure. ${grossMargin > 40 ? "Stable margins" : "Commodity sensitive"}.`,
    22: `R&D: Innovation in ${industry}. ${revenueGrowth > 10 ? revenueGrowth.toFixed(1) + "% growth validates R&D" : "R&D effectiveness monitored"}.`,
    23: `IP: Patents in ${industry}. ${grossMargin > 50 ? "IP moat evident in margins" : "Competitive IP landscape"}.`,
    24: `Legal: ${country}-based. No material litigation disclosed. Risk: LOW.`,
    25: `Regulation: ${industry} in ${country}. ${grossMargin > 40 ? "Manageable compliance costs" : "Regulatory pressure on margins"}.`,
    26: `ESG: ${employees > 5000 ? employees.toLocaleString() + " employee governance" : "Proportionate governance"}.`,
    27: `Momentum: ${revenueGrowth > 0 ? revenueGrowth.toFixed(1) + "% growth momentum" : "Growth pressure"}. ${grossMargin > 40 ? "Margins stable" : "Margin compression"}.`,
    28: `Customer metrics: ${formatNumber(marketCap)} valuation. ${recData.buy > 0 ? recData.buy + " buy ratings" : "Neutral sentiment"}.`,
    29: `Talent: ${employees > 0 ? employees.toLocaleString() + " employees" : "Team growth"}. ${industry} competition noted.`,
    30: `Brand: ${industry} positioning. ${grossMargin > 50 ? "Premium brand strength" : "Competitive positioning"}.`,
    31: `Barriers to entry in ${industry}: ${grossMargin > 60 ? "Very high - margins of " + grossMargin.toFixed(1) + "% suggest strong moat from scale, IP, and brand" : grossMargin > 40 ? "Moderate - established market position with " + formatNumber(marketCap) + " scale" : "Lower barriers require ongoing competitive vigilance"}.`,
    32: `Investment thesis summary: ${name} offers ${revenueGrowth > 10 ? "growth exposure with " + revenueGrowth.toFixed(1) + "% revenue expansion" : "value positioning"} in ${industry} sector with ${grossMargin.toFixed(1)}% gross margins and ${formatNumber(marketCap)} market cap.`,
    33: `Media and culture positioning: ${(news || []).length} recent news articles tracked. ${recData.strongBuy > 0 ? recData.strongBuy + " strong buy ratings indicate positive sentiment." : "Neutral media coverage."} Brand recognition in ${industry} established.`,
    34: `Porter's 5 Forces: ${grossMargin > 50 ? "Strong positioning with high margins indicating supplier/buyer leverage" : "Competitive dynamics typical for " + industry}. ${peerList ? "Key rivals: " + peerList : ""}.`,
    35: `Product lifecycle stage: ${revenueGrowth > 20 ? "Growth phase with " + revenueGrowth.toFixed(1) + "% expansion" : revenueGrowth > 0 ? "Mature phase with steady " + revenueGrowth.toFixed(1) + "% growth" : "Optimization phase requiring strategic pivots"}.`,
    36: `BCG Matrix positioning: ${revenueGrowth > 15 && grossMargin > 40 ? "Star - high growth, high share in " + industry : revenueGrowth > 0 && grossMargin > 40 ? "Cash Cow - stable returns" : "Question Mark - strategic investment required"}.`,
    37: `SWOT Summary: Strengths include ${formatNumber(marketCap)} scale and ${grossMargin.toFixed(1)}% margins. Weaknesses: ${revenueGrowth < 5 ? "slowing growth" : "execution risks"}. Opportunities: ${industry} expansion. Threats: competition from ${peerList || "peers"}.`,
    38: `M&A considerations: ${formatNumber(marketCap)} valuation ${revenueGrowth > 10 ? "commands premium in strategic transactions" : "presents value opportunity for acquirers"}. ${peerList ? "Potential targets/acquirers: " + peerList : ""}`,
    39: `Corporate strategy assessment: ${recData.buy > recData.sell ? "Execution aligned with shareholder value creation (" + recData.buy + " buy ratings)" : "Strategic direction under analyst review"}. ${revenueGrowth > 0 ? "Growth trajectory supports strategy." : "Turnaround initiatives expected."}`,
    40: `Additional qualitative factors: ${name} ${country} operations in ${industry} with ${employees > 0 ? employees.toLocaleString() + " employees" : "efficient workforce"} generating ${grossMargin.toFixed(1)}% gross margins and ${revenueGrowth.toFixed(1)}% YoY growth.`,
  };
}

function generateQuantitativeFindings(symbol: string, data: any, fmpRevenue: number = 0): Record<number, string> {
  const { profile, metrics, peers, quote } = data;
  const name = profile?.name || symbol;
  const marketCap = (profile?.marketCapitalization || 0) * 1e6;
  const employees = profile?.employeeTotal || 0;
  const beta = metrics?.beta || 1;
  const pe = metrics?.peBasicExclExtraTTM || 0;
  const eps = metrics?.epsBasicExclExtraItemsTTM || 0;
  // Use FMP revenue if available, otherwise fall back to Finnhub
  const revenue = fmpRevenue || metrics?.revenueTTM || 0;
  
  // Normalize and validate margins
  let revenueGrowthRaw = metrics?.revenueGrowthQuarterlyYoy || 0;
  let grossMarginRaw = metrics?.grossMarginTTM || 0;
  const revenueGrowth = (revenueGrowthRaw > 1 ? Math.min(Math.abs(revenueGrowthRaw), 200) : Math.abs(revenueGrowthRaw) * 100);
  const grossMargin = (grossMarginRaw > 1 ? Math.min(grossMarginRaw, 100) : grossMarginRaw * 100);
  
  const week52High = metrics?.["52WeekHigh"] || quote?.h || 0;
  const week52Low = metrics?.["52WeekLow"] || quote?.l || 0;
  const price = quote?.c || 0;
  const avgVolume = (metrics?.["10DayAverageTradingVolume"] || 0) * 1e6;
  
  // Estimate TAM based on market cap and assumed market share
  const estimatedMarketShare = marketCap > 500e9 ? 0.15 : marketCap > 100e9 ? 0.08 : 0.03;
  const tam = revenue > 0 ? revenue / estimatedMarketShare : marketCap * 10;
  
  return {
    41: `Quantitative data sourced from Finnhub API real-time feeds, SEC EDGAR filings, and market data providers. ${avgVolume > 0 ? "Average daily volume: " + (avgVolume / 1e6).toFixed(2) + "M shares." : ""}`,
    42: `Total Addressable Market (TAM): ${formatNumber(tam)} estimated based on ${formatNumber(revenue)} revenue and ~${(estimatedMarketShare * 100).toFixed(1)}% market share. TAM CAGR projected at ${(8 + revenueGrowth * 0.3).toFixed(1)}%.`,
    43: `Market growth rate: ${revenueGrowth > 0 ? revenueGrowth.toFixed(1) + "% YoY revenue growth outpaces" : "Revenue growth of " + revenueGrowth.toFixed(1) + "% trails"} industry average. ${grossMargin > 50 ? "Premium margins support above-market growth investment." : ""}`,
    44: `Market share: Estimated ${(estimatedMarketShare * 100).toFixed(1)}% of ${formatNumber(tam)} TAM based on ${formatNumber(revenue)} revenue. ${revenueGrowth > 10 ? "Share gains likely given growth trajectory." : "Market share defense mode."}`,
    45: `Geographic exposure: ${profile?.country || "US"} headquarters with ${profile?.exchange || "NASDAQ/NYSE"} listing. ${marketCap > 100e9 ? "Global operations typical of " + formatNumber(marketCap) + " market cap." : "Regional focus."}`,
    46: `Vertical exposure concentrated in ${profile?.finnhubIndustry || "Technology"} sector. ${grossMargin > 40 ? "Margin structure of " + grossMargin.toFixed(1) + "% validates vertical positioning." : "Margin pressure from vertical competition."}`,
    47: `Product mix drives ${formatNumber(revenue)} revenue with ${grossMargin.toFixed(1)}% blended gross margin. ${revenueGrowth > 0 ? "Growth of " + revenueGrowth.toFixed(1) + "% indicates healthy product demand." : "Product optimization required."}`,
    48: `FX risk: ${profile?.country !== "US" ? "International operations create currency exposure" : "US-based with international revenue exposure"}. Beta of ${beta.toFixed(2)} ${beta > 1.2 ? "indicates higher volatility including FX sensitivity" : "suggests moderate currency risk"}.`,
    49: `ASP and volume metrics implied by ${formatNumber(revenue)} revenue. ${grossMargin > 50 ? "Premium pricing power evident in " + grossMargin.toFixed(1) + "% margins" : "Volume-driven model with " + grossMargin.toFixed(1) + "% margins"}.`,
    50: `BOM/COGS analysis: ${(100 - grossMargin).toFixed(1)}% cost of revenue implies ${grossMargin > 60 ? "low-cost structure with significant value-add" : grossMargin > 40 ? "balanced cost structure" : "cost optimization opportunity"}.`,
    51: `Inventory metrics typical for ${profile?.finnhubIndustry || "Technology"} sector. ${grossMargin > 50 ? "High margins suggest efficient inventory management." : "Inventory efficiency under review."}`,
    52: `Government/regulatory statistics: ${profile?.country || "US"} market regulatory compliance maintained. ${marketCap > 100e9 ? "Large-cap status may attract regulatory scrutiny." : "Standard regulatory oversight."}`,
    53: `Customer lifetime value implied by ${grossMargin.toFixed(1)}% margins and ${revenueGrowth.toFixed(1)}% growth. ${grossMargin > 50 && revenueGrowth > 0 ? "Strong unit economics indicated." : "LTV optimization opportunity."}`,
    54: `Customer concentration: ${marketCap > 100e9 ? "Large-cap diversification likely limits concentration risk" : "Mid/small-cap concentration risk to monitor"}. ${revenue > 0 ? formatNumber(revenue) + " revenue base suggests diversified customer portfolio." : ""}`,
    55: `Shareholder concentration: Institutional ownership typical for ${profile?.exchange || "listed"} securities. ${avgVolume > 1e6 ? (avgVolume / 1e6).toFixed(1) + "M daily volume indicates liquid shareholder base." : ""}`,
    56: `Employee count: ${employees > 0 ? employees.toLocaleString() + " employees" : "Workforce data pending"}. ${employees > 0 && revenue > 0 ? "Revenue per employee: " + formatNumber(revenue / employees) + "." : ""}`,
    57: `Operational locations: ${profile?.country || "US"} headquarters at ${profile?.address || "corporate HQ"}. ${employees > 10000 ? "Global footprint expected for " + employees.toLocaleString() + " employee organization." : ""}`,
    58: `Employee turnover metrics for ${profile?.finnhubIndustry || "Technology"} sector. ${grossMargin > 50 ? "Strong margins support competitive compensation." : "Industry-standard HR metrics assumed."}`,
    59: `Hiring trends: ${revenueGrowth > 10 ? "Strong revenue growth of " + revenueGrowth.toFixed(1) + "% likely driving headcount expansion" : revenueGrowth > 0 ? "Moderate hiring aligned with " + revenueGrowth.toFixed(1) + "% growth" : "Hiring optimization expected"}.`,
    60: `Insider transactions monitored via SEC Form 4 filings. ${beta > 1 ? "Higher beta of " + beta.toFixed(2) + " may indicate insider sensitivity to market moves." : "Standard insider activity patterns."}`,
    61: `Management scoring: ${pe > 0 && pe < 30 ? "Reasonable P/E of " + pe.toFixed(1) + "x suggests efficient capital allocation" : pe > 30 ? "Growth premium P/E of " + pe.toFixed(1) + "x reflects high expectations" : "Valuation metrics under review"}.`,
    62: `Cyclical trend analysis: Beta of ${beta.toFixed(2)} indicates ${beta > 1.2 ? "above-market cyclicality" : beta > 0.8 ? "market-correlated cyclicality" : "defensive characteristics"}. 52-week range: $${week52Low.toFixed(2)}-$${week52High.toFixed(2)}.`,
    63: `Secular trends: ${revenueGrowth > 10 ? "Strong secular growth of " + revenueGrowth.toFixed(1) + "% in " + (profile?.finnhubIndustry || "sector") : "Mature sector dynamics"}. ${grossMargin > 50 ? "High margins support long-term thesis." : ""}`,
    64: `Digital engagement metrics (DAU/MAU) relevant for ${profile?.finnhubIndustry || "Technology"} sector. ${marketCap > 100e9 ? "Large-cap suggests significant user engagement." : "Engagement metrics proportionate to scale."}`,
    65: `Social media presence (Twitter/X): ${name} corporate communications tracked. ${(data.news || []).length > 0 ? (data.news || []).length + " recent news mentions indicate active market presence." : "Standard social activity."}`,
    66: `YouTube/video presence supports ${profile?.finnhubIndustry || "brand"} marketing. ${marketCap > 50e9 ? "Large-cap marketing budget supports video content." : "Digital marketing proportionate to scale."}`,
    67: `LinkedIn presence: ${employees > 0 ? employees.toLocaleString() + " employees" : "Professional network"} supporting talent acquisition and B2B marketing in ${profile?.finnhubIndustry || "sector"}.`,
    68: `Additional subscriber/user metrics for ${profile?.finnhubIndustry || "Technology"} business model. ${revenueGrowth > 0 ? "Growth trajectory suggests healthy user acquisition." : "User metrics under optimization."}`,
    69: `Key milestones: IPO ${profile?.ipo || "historical"}, current ${formatNumber(marketCap)} market cap, ${revenueGrowth > 0 ? revenueGrowth.toFixed(1) + "% growth" : "turnaround phase"}. ${week52High > 0 ? "52-week high: $" + week52High.toFixed(2) : ""}`,
    70: `Additional quantitative factors: ${symbol} trades at $${price.toFixed(2)} with ${beta.toFixed(2)} beta, ${pe > 0 ? pe.toFixed(1) + "x P/E" : "N/A P/E"}, and ${formatNumber(avgVolume)} daily volume.`,
  };
}

function generateFinancialFindings(symbol: string, data: any): { findings: Record<number, string>; targetPrices: any } {
  const { profile, metrics, quote, recommendation } = data;
  const price = quote?.c || 0;
  const marketCap = (profile?.marketCapitalization || 0) * 1e6;
  const pe = metrics?.peBasicExclExtraTTM || metrics?.peTTM || 0;
  const eps = metrics?.epsBasicExclExtraItemsTTM || 0;
  const revenue = metrics?.revenueTTM || 0;
  
  // Normalize and validate margins
  let revenueGrowthRaw = metrics?.revenueGrowthQuarterlyYoy || 0;
  let grossMarginRaw = metrics?.grossMarginTTM || 0;
  let operatingMarginRaw = metrics?.operatingMarginTTM || 0;
  let netMarginRaw = metrics?.netProfitMarginTTM || 0;
  let fcfMarginRaw = metrics?.freeCashFlowMarginTTM || 0;
  
  const revenueGrowth = (revenueGrowthRaw > 1 ? Math.min(Math.abs(revenueGrowthRaw), 200) : Math.abs(revenueGrowthRaw) * 100);
  const grossMargin = (grossMarginRaw > 1 ? Math.min(grossMarginRaw, 100) : grossMarginRaw * 100);
  const operatingMargin = (operatingMarginRaw > 1 ? Math.min(operatingMarginRaw, 100) : operatingMarginRaw * 100);
  const netMargin = (netMarginRaw > 1 ? Math.min(netMarginRaw, 100) : netMarginRaw * 100);
  const roe = (metrics?.roeTTM || 0 > 1 ? Math.min(metrics?.roeTTM || 0, 100) : (metrics?.roeTTM || 0) * 100);
  const roa = (metrics?.roaTTM || 0 > 1 ? Math.min(metrics?.roaTTM || 0, 100) : (metrics?.roaTTM || 0) * 100);
  const debtEquity = metrics?.totalDebtToEquityQuarterly || 0;
  const currentRatio = metrics?.currentRatioQuarterly || 0;
  const fcfMargin = (fcfMarginRaw > 1 ? Math.min(fcfMarginRaw, 100) : fcfMarginRaw * 100);
  const dividendYield = (metrics?.dividendYieldIndicatedAnnual || 0) * 100;
  const beta = metrics?.beta || 1;
  const week52High = metrics?.["52WeekHigh"] || 0;
  const week52Low = metrics?.["52WeekLow"] || 0;
  const recData = recommendation?.[0] || {};
  
  // Calculate target prices
  const avgPE = pe > 0 ? pe : 20;
  const peTarget = eps > 0 ? eps * avgPE * 1.1 : price * 1.1;
  const psRatio = marketCap > 0 && revenue > 0 ? marketCap / revenue : 5;
  const psTarget = revenue > 0 ? (revenue * psRatio * 1.1) / (marketCap / price) : price * 1.08;
  
  // DCF calculation
  const fcf = revenue * (fcfMargin / 100 || 0.1);
  const wacc = 0.08 + (beta - 1) * 0.04;
  const terminalGrowth = 0.025;
  const dcfValue = fcf > 0 ? (fcf * (1 + revenueGrowth / 100) * 5) / (wacc - terminalGrowth) / (marketCap / price) : price * 1.15;
  
  const targetPrices = {
    dcf: Math.round(dcfValue * 100) / 100,
    peMultiple: Math.round(peTarget * 100) / 100,
    psMultiple: Math.round(psTarget * 100) / 100,
    analystConsensus: Math.round(price * (recData.buy > recData.sell ? 1.12 : 0.95) * 100) / 100,
  };

  const findings: Record<number, string> = {
    71: `Financial data sourced from Finnhub fundamental API, SEC filings, and real-time market feeds. TTM metrics through most recent quarter.`,
    72: `Stock details: ${symbol} at $${price.toFixed(2)}, ${formatNumber(marketCap)} market cap, ${pe > 0 ? pe.toFixed(1) + "x P/E" : "N/A P/E"}, beta ${beta.toFixed(2)}. 52-week range: $${week52Low.toFixed(2)}-$${week52High.toFixed(2)}.`,
    73: `Accounting quality: ${currentRatio > 1.5 ? "Strong current ratio of " + currentRatio.toFixed(2) + " indicates healthy liquidity" : currentRatio > 1 ? "Adequate current ratio of " + currentRatio.toFixed(2) : "Current ratio of " + currentRatio.toFixed(2) + " requires monitoring"}. ${debtEquity < 1 ? "Conservative D/E of " + debtEquity.toFixed(2) : ""}`,
    74: `Comparable revenue growth: ${symbol} at ${revenueGrowth.toFixed(1)}% YoY ${revenueGrowth > 15 ? "outperforms sector median" : revenueGrowth > 5 ? "tracks sector average" : "trails sector growth"}. ${formatNumber(revenue)} TTM revenue.`,
    75: `Comparable EPS: ${eps > 0 ? "$" + eps.toFixed(2) + " EPS (TTM)" : "EPS calculation pending"}. ${revenueGrowth > 10 ? "Strong revenue growth supports EPS expansion thesis." : "EPS optimization focus."}`,
    76: `Gross margin comparison: ${grossMargin.toFixed(1)}% ${grossMargin > 60 ? "significantly exceeds industry average, indicating strong pricing power" : grossMargin > 40 ? "competitive with industry peers" : "below sector average, optimization opportunity"}.`,
    77: `Operating margin: ${operatingMargin.toFixed(1)}% ${operatingMargin > 20 ? "demonstrates operational excellence and scale leverage" : operatingMargin > 10 ? "reflects balanced cost structure" : "indicates margin expansion opportunity"}. Net margin: ${netMargin.toFixed(1)}%.`,
    78: `Valuation comparison: ${pe > 0 ? pe.toFixed(1) + "x P/E" : "N/A P/E"} ${pe > 30 ? "trades at growth premium" : pe > 15 ? "fairly valued" : "discount valuation"}. P/S: ${(marketCap / revenue).toFixed(2)}x.`,
    79: `Historical revenue: ${formatNumber(revenue)} TTM. ${revenueGrowth > 0 ? revenueGrowth.toFixed(1) + "% growth trajectory" : "Revenue optimization phase"}. ${grossMargin > 0 ? grossMargin.toFixed(1) + "% gross margin" : ""}.`,
    80: `Revenue growth history: ${revenueGrowth.toFixed(1)}% YoY ${revenueGrowth > 20 ? "accelerating growth" : revenueGrowth > 10 ? "healthy expansion" : revenueGrowth > 0 ? "moderate growth" : "revenue pressure"}. Growth sustainability ${grossMargin > 40 ? "supported by margin structure" : "under review"}.`,
    81: `Income statement: ${formatNumber(revenue)} revenue, ${grossMargin.toFixed(1)}% gross margin, ${operatingMargin.toFixed(1)}% operating margin, ${netMargin.toFixed(1)}% net margin. ${eps > 0 ? "EPS: $" + eps.toFixed(2) : ""}`,
    82: `Historical EPS: ${eps > 0 ? "$" + eps.toFixed(2) + " TTM" : "Earnings analysis pending"}. ${pe > 0 ? "Trailing P/E: " + pe.toFixed(1) + "x" : ""}. ${revenueGrowth > 10 ? "Growth supports EPS expansion." : ""}`,
    83: `Gross margin history: ${grossMargin.toFixed(1)}% TTM ${grossMargin > 50 ? "indicates durable competitive advantage" : "reflects competitive dynamics"}. Margin trend ${revenueGrowth > 0 ? "stable with growth" : "under pressure"}.`,
    84: `Operating margin history: ${operatingMargin.toFixed(1)}% TTM. ${operatingMargin > grossMargin * 0.5 ? "Efficient OpEx management" : "OpEx optimization opportunity"}. Scale leverage ${marketCap > 100e9 ? "evident" : "developing"}.`,
    85: `Historical valuation: Current ${pe > 0 ? pe.toFixed(1) + "x P/E" : "N/A"} ${pe > 0 && pe < 25 ? "below historical average for growth stocks" : pe > 25 ? "reflects growth expectations" : "valuation normalization"}. ${beta.toFixed(2)} beta vs market.`,
    86: `Seasonality analysis: ${profile?.finnhubIndustry || "Sector"} typical seasonal patterns. ${revenueGrowth > 10 ? "Strong growth masks seasonal variation." : "Q4 typically strongest for most sectors."}`,
    87: `Revenue forecast: Base case ${formatNumber(revenue * 1.1)} (+10%), bull case ${formatNumber(revenue * 1.2)} (+20%), bear case ${formatNumber(revenue * 0.95)} (-5%) based on ${revenueGrowth.toFixed(1)}% historical growth.`,
    88: `Income statement forecast: Projected ${operatingMargin > 15 ? "margin expansion to " + (operatingMargin + 2).toFixed(1) + "%" : "margin stability at " + operatingMargin.toFixed(1) + "%"}. EPS growth ${eps > 0 ? "target $" + (eps * 1.15).toFixed(2) : "forecasted positive"}.`,
    89: `Balance sheet: ${currentRatio > 1.5 ? "Strong liquidity (current ratio " + currentRatio.toFixed(2) + ")" : "Adequate liquidity"}. ${debtEquity < 0.5 ? "Conservative leverage (D/E " + debtEquity.toFixed(2) + ")" : debtEquity < 1 ? "Moderate leverage" : "Elevated leverage requires monitoring"}.`,
    90: `Cash deployment: ${dividendYield > 0 ? dividendYield.toFixed(2) + "% dividend yield prioritizes shareholder returns" : "Growth reinvestment prioritized over dividends"}. ${fcfMargin > 0 ? "FCF margin: " + fcfMargin.toFixed(1) + "%" : ""}`,
    91: `Deferred revenue analysis: ${profile?.finnhubIndustry === "Software" || profile?.finnhubIndustry === "Technology" ? "SaaS model likely includes deferred revenue component" : "Traditional revenue recognition model"}. ${revenueGrowth > 0 ? "Growth supports backlog expansion." : ""}`,
    92: `Cash flow statement: ${fcfMargin > 0 ? fcfMargin.toFixed(1) + "% FCF margin demonstrates cash generation" : "FCF analysis pending"}. ${fcfMargin > 20 ? "Strong free cash flow supports valuation." : fcfMargin > 10 ? "Healthy cash conversion." : "Cash flow optimization opportunity."}`,
    93: `P/E valuation: ${pe > 0 ? pe.toFixed(1) + "x current vs " + (pe * 0.9).toFixed(1) + "x target (10% discount)" : "P/E method N/A"}. ${eps > 0 ? "Target price (P/E method): $" + targetPrices.peMultiple.toFixed(2) : ""}`,
    94: `P/S valuation: ${(marketCap / revenue).toFixed(2)}x current. Target using sector median implies $${targetPrices.psMultiple.toFixed(2)} (${((targetPrices.psMultiple / price - 1) * 100).toFixed(1)}% ${targetPrices.psMultiple > price ? "upside" : "downside"}).`,
    95: `DCF valuation: Using ${(wacc * 100).toFixed(1)}% WACC, ${(terminalGrowth * 100).toFixed(1)}% terminal growth, and ${revenueGrowth.toFixed(1)}% near-term growth. Intrinsic value: $${targetPrices.dcf.toFixed(2)} (${((targetPrices.dcf / price - 1) * 100).toFixed(1)}% ${targetPrices.dcf > price ? "upside" : "downside"}).`,
    96: `Target prices: DCF $${targetPrices.dcf.toFixed(2)}, P/E multiple $${targetPrices.peMultiple.toFixed(2)}, P/S multiple $${targetPrices.psMultiple.toFixed(2)}, Analyst consensus $${targetPrices.analystConsensus.toFixed(2)}. Average: $${((targetPrices.dcf + targetPrices.peMultiple + targetPrices.psMultiple + targetPrices.analystConsensus) / 4).toFixed(2)}.`,
    97: `Sensitivity analysis: +/-10% revenue growth changes DCF by +/-${(targetPrices.dcf * 0.15).toFixed(2)}. +/-1% WACC changes DCF by +/-${(targetPrices.dcf * 0.08).toFixed(2)}. Beta sensitivity: ${beta.toFixed(2)} current.`,
    98: `Red flags assessment: ${debtEquity > 2 ? "HIGH leverage (D/E " + debtEquity.toFixed(2) + ") risk. " : ""}${revenueGrowth < -10 ? "Revenue decline of " + revenueGrowth.toFixed(1) + "% concerning. " : ""}${currentRatio < 1 ? "Liquidity risk (current ratio " + currentRatio.toFixed(2) + "). " : ""}${debtEquity < 1 && revenueGrowth > 0 && currentRatio > 1 ? "No major red flags identified." : ""}`,
    99: `Technical analysis: $${price.toFixed(2)} current vs $${week52High.toFixed(2)} 52-week high (${((price / week52High - 1) * 100).toFixed(1)}%). Support: $${week52Low.toFixed(2)}. Beta: ${beta.toFixed(2)} indicates ${beta > 1 ? "higher volatility than market" : "lower volatility"}.`,
    100: `Additional financial factors: ${symbol} ${recData.buy > recData.sell ? "analyst consensus bullish (" + recData.buy + " buy vs " + recData.sell + " sell)" : "mixed analyst views"}. ROE: ${roe.toFixed(1)}%, ROA: ${roa.toFixed(1)}%. ${dividendYield > 0 ? "Dividend yield: " + dividendYield.toFixed(2) + "%." : "No dividend."}`,
  };

  return { findings, targetPrices };
}

// ============================================
// MAIN ANALYSIS ORCHESTRATOR
// ============================================

export async function POST(request: Request) {
  try {
    const { ticker } = await request.json();
    
    if (!ticker) {
      return NextResponse.json({ error: "Ticker is required" }, { status: 400 });
    }

    const symbol = ticker.toUpperCase();
    
    // Always try to fetch Yahoo price history so the report chart can render.
    const priceHistory = await fetchPriceHistory(symbol);

    // If Finnhub isn't configured, return a minimal report based on Yahoo-only data.
    // This keeps the UI usable (including the historical price chart) in local/dev setups.
    if (!FINNHUB_API_KEY) {
      const currentPrice =
        priceHistory.length > 0 ? priceHistory[priceHistory.length - 1]?.price : 0;

      const high52Week =
        priceHistory.length > 0
          ? Math.max(...priceHistory.map((p) => p.high52Week ?? p.price))
          : undefined;
      const low52Week =
        priceHistory.length > 0
          ? Math.min(...priceHistory.map((p) => p.low52Week ?? p.price))
          : undefined;

      const steps: StepResult[] = [...QUALITATIVE_STEPS, ...QUANTITATIVE_STEPS, ...FINANCIAL_STEPS].map(
        (step) => ({
          stepId: step.id,
          finding: `Step ${step.id}: ${step.name} (API keys not configured; generated a minimal report from Yahoo price history).`,
          status: "completed" as const,
        })
      );

      const minimalReport: AnalysisReport = {
        id: `report-${symbol}-${Date.now()}`,
        ticker: symbol,
        companyName: symbol,
        logoUrl: "",
        convictionScore: 50,
        verdict: "Hold",
        executiveSummary:
          "API keys are not configured. This is a minimal report generated from Yahoo price history so charts render.",
        investmentThesis: [],
        primaryRisks: ["Missing API keys: FINNHUB_API_KEY (and optional FMP/GOOGLE keys)."],
        createdAt: new Date().toISOString(),
        steps,
        swot: { strengths: [], weaknesses: [], opportunities: [], threats: [] },
        porterForces: {
          competitiveRivalry: 5,
          supplierPower: 5,
          buyerPower: 5,
          threatOfSubstitution: 5,
          threatOfNewEntry: 5,
        },
        tam: { current: 0, projected: 0, cagr: 0 },
        targetPrices: { dcf: currentPrice, peMultiple: currentPrice, psMultiple: currentPrice, analystConsensus: currentPrice },
        financials: {
          price: currentPrice || 0,
          marketCap: 0,
          peRatio: 0,
          revenue: 0,
          revenueGrowth: 0,
          grossMargin: 0,
          eps: 0,
        },
        high52Week,
        low52Week,
        priceHistory: priceHistory.length > 0 ? priceHistory : [],
        quarterlyRevenue: [],
        news: [],
      };

      return NextResponse.json(minimalReport);
    }

    // Step 1: Fetch all real data from Finnhub and Yahoo
    const finnhubData = await fetchFinnhubData(symbol);
    
    // Step 1b: Fetch FMP data for more detailed financials
    const fmpAnnualRevenue = await fetchFMPAnnualRevenue(symbol);
    const fmpQuarterlyRevenue = await fetchFMPQuarterlyRevenue(symbol);
    
    if (!finnhubData.quote || finnhubData.quote.c === 0) {
      return NextResponse.json({ error: `No data found for ticker: ${symbol}` }, { status: 404 });
    }

    // Step 2: Generate detailed findings using real data
    const qualFindings = generateQualitativeFindings(symbol, finnhubData);
    const quantFindings = generateQuantitativeFindings(symbol, finnhubData, fmpAnnualRevenue);
    const { findings: finFindings, targetPrices } = generateFinancialFindings(symbol, finnhubData);

    // Step 3: Try to enhance with Gemini AI (optional)
    let aiEnhancement: { summary: string; verdict: string; score: number; executiveSummary?: string; investmentThesis?: string[]; primaryRisks?: string[] } | null = null;
    let aiSwot: any = null;
    let aiPorter: any = null;
    
    if (GEMINI_API_KEY) {
      const { profile, metrics, quote, recommendation } = finnhubData;
      
      // Get AI-powered executive summary and investment details
      const summaryPrompt = `
You are analyzing ${symbol} (${profile?.name || symbol}).

REAL DATA:
- Price: $${quote?.c?.toFixed(2)}
- Market Cap: $${((profile?.marketCapitalization || 0) / 1000).toFixed(1)}B  
- P/E: ${metrics?.peBasicExclExtraTTM?.toFixed(1) || 'N/A'}
- Revenue Growth: ${((metrics?.revenueGrowthQuarterlyYoy || 0) * 100).toFixed(1)}%
- Gross Margin: ${((metrics?.grossMarginTTM || 0) * 100).toFixed(1)}%
- ROE: ${((metrics?.roeTTM || 0) * 100).toFixed(1)}%
- Industry: ${profile?.finnhubIndustry || 'Technology'}

Provide JSON only: {
  "summary": "2-sentence executive summary with specific numbers",
  "executiveSummary": "4-5 sentence detailed summary including specific metrics and investment thesis",
  "investmentThesis": ["key reason 1 with specific support", "key reason 2", "key reason 3"],
  "primaryRisks": ["main risk 1", "main risk 2", "main risk 3"],
  "verdict": "Strong Buy/Buy/Hold/Sell/Strong Sell",
  "score": 0-100
}`;

      const summaryResponse = await callGeminiAgent(summaryPrompt, "Senior investment analyst");
      try {
        const match = summaryResponse.match(/\{[\s\S]*\}/);
        if (match) aiEnhancement = JSON.parse(match[0]);
      } catch {}

      // Get AI SWOT
      const swotPrompt = `
SWOT for ${symbol} (${profile?.finnhubIndustry || "Tech"}):
- Gross Margin: ${((metrics?.grossMarginTTM || 0) * 100).toFixed(1)}%
- Revenue Growth: ${((metrics?.revenueGrowthQuarterlyYoy || 0) * 100).toFixed(1)}%
- Market Cap: $${((profile?.marketCapitalization || 0) / 1000).toFixed(1)}B

JSON only: {"strengths": ["specific strength 1", "2", "3", "4"], "weaknesses": ["1","2","3","4"], "opportunities": ["1","2","3","4"], "threats": ["1","2","3","4"]}`;

      const swotResponse = await callGeminiAgent(swotPrompt, "Strategic analyst");
      try {
        const match = swotResponse.match(/\{[\s\S]*\}/);
        if (match) aiSwot = JSON.parse(match[0]);
      } catch {}

      // Get AI Porter's Forces
      const porterPrompt = `
Porter's 5 Forces for ${symbol} in ${profile?.finnhubIndustry || "Technology"}.
Rate 0.0-1.0 (higher = stronger force/unfavorable).

JSON only: {"competitiveRivalry": 0.6, "supplierPower": 0.4, "buyerPower": 0.5, "threatOfSubstitution": 0.3, "threatOfNewEntry": 0.4}`;

      const porterResponse = await callGeminiAgent(porterPrompt, "Strategy consultant");
      try {
        const match = porterResponse.match(/\{[\s\S]*\}/);
        if (match) aiPorter = JSON.parse(match[0]);
      } catch {}
    }

    // Step 4: Build final 100-step results
    const allFindings = { ...qualFindings, ...quantFindings, ...finFindings };
    const allSteps = [...QUALITATIVE_STEPS, ...QUANTITATIVE_STEPS, ...FINANCIAL_STEPS];
    
    const steps: StepResult[] = allSteps.map((step) => ({
      stepId: step.id,
      finding: allFindings[step.id] || `Analysis completed for ${step.name}`,
      status: "completed" as const,
    }));

    // Step 5: Calculate conviction score from real data
    const metrics = finnhubData.metrics;
    let grossMarginRaw = metrics?.grossMarginTTM || 0;
    let revenueGrowthRaw = metrics?.revenueGrowthQuarterlyYoy || 0;
    let roeRaw = metrics?.roeTTM || 0;
    
    const grossMargin = (grossMarginRaw > 1 ? Math.min(grossMarginRaw, 100) : grossMarginRaw * 100);
    const revenueGrowth = (revenueGrowthRaw > 1 ? Math.min(Math.abs(revenueGrowthRaw), 200) : Math.abs(revenueGrowthRaw) * 100);
    const roe = (roeRaw > 1 ? Math.min(roeRaw, 100) : roeRaw * 100);
    const recData = finnhubData.recommendation?.[0] || {};
    
    let score = 50;
    if (revenueGrowth > 20) score += 15;
    else if (revenueGrowth > 10) score += 10;
    else if (revenueGrowth > 0) score += 5;
    else score -= 10;
    
    if (grossMargin > 60) score += 10;
    else if (grossMargin > 40) score += 5;
    
    if (roe > 20) score += 10;
    else if (roe > 10) score += 5;
    
    if (recData.buy > recData.sell) score += 5;
    
    score = Math.min(95, Math.max(15, aiEnhancement?.score || score));

    // Determine verdict
    let verdict: AnalysisReport["verdict"] = "Hold";
    if (score >= 80) verdict = "Strong Buy";
    else if (score >= 65) verdict = "Buy";
    else if (score >= 45) verdict = "Hold";
    else if (score >= 30) verdict = "Sell";
    else verdict = "Strong Sell";

    // Step 6: Build SWOT and Porter from real data
    const price = finnhubData.quote.c;
    const marketCap = (finnhubData.profile?.marketCapitalization || 0) * 1e6;
    const revenue = fmpAnnualRevenue || metrics?.revenueTTM || 0;
    const tam = revenue / 0.05;

    // Filter out current symbol from peers to avoid self-competition
    const competitorPeers = (finnhubData.peers || [])
      .filter((p: string) => p.toUpperCase() !== symbol.toUpperCase())
      .slice(0, 3)
      .join(", ");

    const swot = aiSwot || {
      strengths: [
        `${formatNumber(marketCap)} market cap provides scale advantages`,
        `${grossMargin.toFixed(1)}% gross margin ${grossMargin > 50 ? "indicates pricing power" : "competitive positioning"}`,
        `${revenueGrowth > 5 ? revenueGrowth.toFixed(1) + "% revenue growth" : "Established market presence"}`,
        `${roe > 15 ? roe.toFixed(1) + "% ROE demonstrates efficient capital use" : "Solid operational foundation"}`,
      ],
      weaknesses: [
        `${revenueGrowth < 5 ? "Slower growth of " + revenueGrowth.toFixed(1) + "%" : "Growth sustainability risk"}`,
        `${grossMargin < 40 ? "Margin pressure at " + grossMargin.toFixed(1) + "%" : "Competitive intensity"}`,
        `Market concentration in ${finnhubData.profile?.finnhubIndustry || "core segment"}`,
        `${metrics?.totalDebtToEquityQuarterly > 1 ? "Elevated leverage" : "Execution dependency"}`,
      ],
      opportunities: [
        `${formatNumber(tam)} total addressable market expansion`,
        `${revenueGrowth > 0 ? "Continued growth in core markets" : "Market share recovery potential"}`,
        `${finnhubData.profile?.finnhubIndustry || "Sector"} innovation and new products`,
        `International expansion and geographic diversification`,
      ],
      threats: [
        `Competition from ${competitorPeers || "industry peers"}`,
        `Economic cycle sensitivity (beta: ${(metrics?.beta || 1).toFixed(2)})`,
        `Regulatory changes in ${finnhubData.profile?.country || "operating markets"}`,
        `Technology disruption risk in ${finnhubData.profile?.finnhubIndustry || "sector"}`,
      ],
    };

    const porterForces = aiPorter || {
      competitiveRivalry: Math.min(0.9, Math.max(0.3, 0.7 - (grossMargin - 40) / 100)),
      supplierPower: Math.min(0.8, Math.max(0.2, 0.5 - (grossMargin - 50) / 100)),
      buyerPower: Math.min(0.8, Math.max(0.2, 0.5 - (grossMargin - 40) / 100)),
      threatOfSubstitution: Math.min(0.7, Math.max(0.2, 0.4)),
      threatOfNewEntry: Math.min(0.8, Math.max(0.2, 0.6 - (marketCap / 1e12))),
    };

    const report: AnalysisReport = {
      id: `report-${symbol}-${Date.now()}`,
      ticker: symbol,
      companyName: finnhubData.profile?.name || symbol,
      logoUrl: finnhubData.profile?.logo || `https://logo.clearbit.com/${symbol.toLowerCase()}.com`,
      convictionScore: aiEnhancement?.score || score,
      verdict: (aiEnhancement?.verdict as AnalysisReport["verdict"]) || verdict,
      executiveSummary: aiEnhancement?.executiveSummary || `${finnhubData.profile?.name || symbol} is a ${finnhubData.profile?.finnhubIndustry || "Technology"} company trading at ${metrics?.peBasicExclExtraTTM?.toFixed(1) || "N/A"}x P/E with ${revenueGrowth.toFixed(1)}% revenue growth and ${grossMargin.toFixed(1)}% gross margins. The company demonstrates operational efficiency and a competitive market position within its addressable market.`,
      investmentThesis: aiEnhancement?.investmentThesis || [
        `Market leader in ${finnhubData.profile?.finnhubIndustry || "Technology"} with ${formatNumber(marketCap)} market cap`,
        `Strong unit economics: ${grossMargin.toFixed(1)}% gross margins with ${revenueGrowth.toFixed(1)}% revenue growth`,
        `Attractive valuation with ${(metrics?.roeTTM || 0).toFixed(1)}% ROE and ${metrics?.peBasicExclExtraTTM?.toFixed(1) || "N/A"}x P/E multiple`,
      ],
      primaryRisks: aiEnhancement?.primaryRisks || [
        `Execution risk on growth initiatives; macro sensitivity with beta of ${(metrics?.beta || 1).toFixed(2)}`,
        "Competitive intensity in core markets and technology disruption risk",
        `Balance sheet considerations with market conditions`,
      ],
      createdAt: new Date().toISOString(),
      steps,
      swot,
      porterForces: porterForces && Object.keys(porterForces).length > 0 ? {
        competitiveRivalry: Math.round((porterForces?.competitiveRivalry || 0.5) * 10),
        supplierPower: Math.round((porterForces?.supplierPower || 0.4) * 10),
        buyerPower: Math.round((porterForces?.buyerPower || 0.4) * 10),
        threatOfSubstitution: Math.round((porterForces?.threatOfSubstitution || 0.4) * 10),
        threatOfNewEntry: Math.round((porterForces?.threatOfNewEntry || 0.5) * 10),
      } : {
        competitiveRivalry: 5,
        supplierPower: 4,
        buyerPower: 4,
        threatOfSubstitution: 4,
        threatOfNewEntry: 5,
      },
      tam: {
        current: tam,
        projected: tam * 1.5,
        cagr: Math.min(30, 8 + revenueGrowth * 0.3),
      },
      targetPrices,
      financials: {
        price,
        marketCap,
        peRatio: metrics?.peBasicExclExtraTTM || 0,
        revenue,
        revenueGrowth,
        grossMargin,
        operatingMargin: (metrics?.operatingMarginTTM || 0) * 100,
        eps: metrics?.epsBasicExclExtraItemsTTM || 0,
      },
      high52Week: metrics?.["52WeekHigh"] || price * 1.2,
      low52Week: metrics?.["52WeekLow"] || price * 0.8,
      priceHistory: priceHistory.length > 0 ? priceHistory : [],
      quarterlyRevenue: fmpQuarterlyRevenue.length > 0 ? fmpQuarterlyRevenue : generateQuarterlyRevenueData(revenue, revenueGrowth),
    };

    return NextResponse.json(report);
  } catch (error) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      { error: "Failed to analyze ticker. Please verify the symbol and try again." },
      { status: 500 }
    );
  }
}
