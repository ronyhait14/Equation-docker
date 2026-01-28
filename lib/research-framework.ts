// The 100-Step Autonomous Hedge Fund Research Framework

export interface ResearchStep {
  id: number;
  name: string;
  phase: "admin" | "qualitative" | "quantitative" | "financial";
  description: string;
}

export interface StepResult {
  stepId: number;
  finding: string;
  status: "pending" | "processing" | "completed" | "error";
  data?: Record<string, unknown>;
}

export interface AnalysisReport {
  id: string;
  ticker: string;
  companyName: string;
  logoUrl: string;
  convictionScore: number;
  verdict: "Strong Buy" | "Buy" | "Hold" | "Sell" | "Strong Sell";
  executiveSummary?: string;
  investmentThesis?: string[];
  primaryRisks?: string[];
  createdAt: string;
  /**
   * Optional convenience alias used by some UI components.
   * Prefer `ticker` for display and API calls.
   */
  symbol?: string;
  steps: StepResult[];
  swot: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  porterForces: {
    competitiveRivalry: number;
    supplierPower: number;
    buyerPower: number;
    threatOfSubstitution: number;
    threatOfNewEntry: number;
  };
  tam: {
    current: number;
    projected: number;
    cagr: number;
  };
  targetPrices: {
    dcf: number;
    peMultiple: number;
    psMultiple: number;
    analystConsensus: number;
  };
  financials: {
    price: number;
    marketCap: number;
    peRatio: number;
    revenue: number;
    revenueGrowth: number;
    grossMargin: number;
    operatingMargin?: number;
    eps: number;
  };
  high52Week?: number;
  low52Week?: number;
  priceHistory?: Array<{
    date: string;
    price: number;
    high52Week?: number;
    low52Week?: number;
  }>;
  news?: Array<{
    headline: string;
    url: string;
    datetime: number;
    image?: string;
  }>;
  quarterlyRevenue?: Array<{
    period: string;
    revenue: number;
  }>;
}

export const RESEARCH_STEPS: ResearchStep[] = [
  // Phase 1: Admin (Steps 1-10)
  { id: 1, name: "Next Step", phase: "admin", description: "Navigate to next research step" },
  { id: 2, name: "Help", phase: "admin", description: "Access research documentation" },
  { id: 3, name: "Prev Step", phase: "admin", description: "Return to previous step" },
  { id: 4, name: "Settings", phase: "admin", description: "Configure research parameters" },
  { id: 5, name: "Exec Summary", phase: "admin", description: "Generate executive summary" },
  { id: 6, name: "Detailed Report", phase: "admin", description: "Compile full research report" },
  { id: 7, name: "Secure File", phase: "admin", description: "Encrypt and store findings" },
  { id: 8, name: "Export PDF", phase: "admin", description: "Generate PDF report" },
  { id: 9, name: "Share Report", phase: "admin", description: "Distribution settings" },
  { id: 10, name: "Archive", phase: "admin", description: "Archive to research library" },

  // Phase 2: Qualitative Research (Steps 11-40)
  { id: 11, name: "Input Sources", phase: "qualitative", description: "Identify primary research sources" },
  { id: 12, name: "Management/Board", phase: "qualitative", description: "Analyze leadership team and board composition" },
  { id: 13, name: "Company History", phase: "qualitative", description: "Review founding story and milestones" },
  { id: 14, name: "Products/Services", phase: "qualitative", description: "Catalog core offerings and value proposition" },
  { id: 15, name: "Catalysts", phase: "qualitative", description: "Identify upcoming events that could move stock" },
  { id: 16, name: "Secular/Cyclical", phase: "qualitative", description: "Determine business cycle sensitivity" },
  { id: 17, name: "End Markets", phase: "qualitative", description: "Map customer segments and use cases" },
  { id: 18, name: "Competition", phase: "qualitative", description: "Competitive landscape and positioning" },
  { id: 19, name: "Production", phase: "qualitative", description: "Manufacturing and delivery capabilities" },
  { id: 20, name: "Suppliers", phase: "qualitative", description: "Supply chain dependencies and risks" },
  { id: 21, name: "Commodities", phase: "qualitative", description: "Raw material exposure and hedging" },
  { id: 22, name: "R&D Pipeline", phase: "qualitative", description: "Innovation roadmap and investments" },
  { id: 23, name: "Intellectual Property", phase: "qualitative", description: "Patents, trademarks, and trade secrets" },
  { id: 24, name: "Litigation", phase: "qualitative", description: "Active lawsuits and legal risks" },
  { id: 25, name: "Regulation", phase: "qualitative", description: "Regulatory environment and compliance" },
  { id: 26, name: "ESG/Ethics", phase: "qualitative", description: "Environmental, social, governance factors" },
  { id: 27, name: "Y/Y Qualitative", phase: "qualitative", description: "Year-over-year qualitative changes" },
  { id: 28, name: "Customer Service", phase: "qualitative", description: "Support quality and satisfaction metrics" },
  { id: 29, name: "Recruiting", phase: "qualitative", description: "Talent acquisition and retention" },
  { id: 30, name: "Packaging/Branding", phase: "qualitative", description: "Brand strength and marketing" },
  { id: 31, name: "Barriers to Entry", phase: "qualitative", description: "Competitive moat analysis" },
  { id: 32, name: "15 Seconds of Selling", phase: "qualitative", description: "Elevator pitch effectiveness" },
  { id: 33, name: "Culture/Media", phase: "qualitative", description: "Corporate culture and media perception" },
  { id: 34, name: "Porter's 5 Forces", phase: "qualitative", description: "Industry structure analysis" },
  { id: 35, name: "Product Life Cycle", phase: "qualitative", description: "Maturity stage of key products" },
  { id: 36, name: "BCG Matrix", phase: "qualitative", description: "Portfolio analysis (Stars, Cash Cows, etc.)" },
  { id: 37, name: "SWOT Analysis", phase: "qualitative", description: "Strengths, Weaknesses, Opportunities, Threats" },
  { id: 38, name: "M&A Activity", phase: "qualitative", description: "Acquisition history and potential targets" },
  { id: 39, name: "Corporate Strategy", phase: "qualitative", description: "Long-term strategic vision" },
  { id: 40, name: "Other Qualitative", phase: "qualitative", description: "Additional qualitative factors" },

  // Phase 3: Quantitative Research (Steps 41-70)
  { id: 41, name: "Quant Input Sources", phase: "quantitative", description: "Data sources for quantitative analysis" },
  { id: 42, name: "TAM Analysis", phase: "quantitative", description: "Total Addressable Market sizing" },
  { id: 43, name: "Market Growth", phase: "quantitative", description: "Industry growth rate projections" },
  { id: 44, name: "Market Share", phase: "quantitative", description: "Current and projected market share" },
  { id: 45, name: "Geographic Exposure", phase: "quantitative", description: "Revenue by geography" },
  { id: 46, name: "Vertical Exposure", phase: "quantitative", description: "Revenue by industry vertical" },
  { id: 47, name: "Product Exposure", phase: "quantitative", description: "Revenue by product line" },
  { id: 48, name: "FX Risk", phase: "quantitative", description: "Currency exposure analysis" },
  { id: 49, name: "ASP & Volume", phase: "quantitative", description: "Pricing and unit economics" },
  { id: 50, name: "Bill of Materials", phase: "quantitative", description: "Cost structure breakdown" },
  { id: 51, name: "Inventory Analysis", phase: "quantitative", description: "Inventory turnover and management" },
  { id: 52, name: "Government Stats", phase: "quantitative", description: "Relevant macro indicators" },
  { id: 53, name: "LTVC Analysis", phase: "quantitative", description: "Lifetime value to CAC ratio" },
  { id: 54, name: "Customer Concentration", phase: "quantitative", description: "Revenue concentration risk" },
  { id: 55, name: "Shareholder Concentration", phase: "quantitative", description: "Ownership structure analysis" },
  { id: 56, name: "Employee Count", phase: "quantitative", description: "Headcount and productivity metrics" },
  { id: 57, name: "Locations", phase: "quantitative", description: "Facility and office footprint" },
  { id: 58, name: "Employee Turnover", phase: "quantitative", description: "Retention and attrition rates" },
  { id: 59, name: "Hiring Trends", phase: "quantitative", description: "Job postings and growth signals" },
  { id: 60, name: "Insider Transactions", phase: "quantitative", description: "Insider buying and selling patterns" },
  { id: 61, name: "Boss Scoring", phase: "quantitative", description: "CEO/CFO quality metrics" },
  { id: 62, name: "Cyclical Trends", phase: "quantitative", description: "Business cycle positioning" },
  { id: 63, name: "Secular Trends", phase: "quantitative", description: "Long-term structural trends" },
  { id: 64, name: "DAU/MAU", phase: "quantitative", description: "User engagement metrics" },
  { id: 65, name: "Twitter/X Followers", phase: "quantitative", description: "Social media reach" },
  { id: 66, name: "YouTube Subscribers", phase: "quantitative", description: "Video platform presence" },
  { id: 67, name: "LinkedIn Followers", phase: "quantitative", description: "Professional network reach" },
  { id: 68, name: "Other Social Metrics", phase: "quantitative", description: "Additional platform metrics" },
  { id: 69, name: "Key Milestones", phase: "quantitative", description: "Upcoming catalysts timeline" },
  { id: 70, name: "Other Quantitative", phase: "quantitative", description: "Additional quantitative factors" },

  // Phase 4: Financial Analysis (Steps 71-100)
  { id: 71, name: "Financial Input Sources", phase: "financial", description: "SEC filings and data sources" },
  { id: 72, name: "Stock Details", phase: "financial", description: "Share structure and float" },
  { id: 73, name: "Accounting Safety", phase: "financial", description: "Earnings quality assessment" },
  { id: 74, name: "Comparable Rev Growth", phase: "financial", description: "Peer revenue growth comparison" },
  { id: 75, name: "Comparable EPS Growth", phase: "financial", description: "Peer earnings growth comparison" },
  { id: 76, name: "Comparable GM%", phase: "financial", description: "Peer gross margin comparison" },
  { id: 77, name: "Comparable OM%", phase: "financial", description: "Peer operating margin comparison" },
  { id: 78, name: "Comparable Valuation", phase: "financial", description: "Peer valuation multiples" },
  { id: 79, name: "Historical Revenue", phase: "financial", description: "Revenue trend analysis" },
  { id: 80, name: "Historical Rev Growth", phase: "financial", description: "Revenue growth trajectory" },
  { id: 81, name: "Historical Income Stmt", phase: "financial", description: "P&L trend analysis" },
  { id: 82, name: "Historical EPS", phase: "financial", description: "Earnings per share history" },
  { id: 83, name: "Historical GM%", phase: "financial", description: "Gross margin trend" },
  { id: 84, name: "Historical OM%", phase: "financial", description: "Operating margin trend" },
  { id: 85, name: "Historical Valuation", phase: "financial", description: "Historical multiple analysis" },
  { id: 86, name: "Seasonality", phase: "financial", description: "Quarterly patterns analysis" },
  { id: 87, name: "Revenue Forecast", phase: "financial", description: "Forward revenue projections" },
  { id: 88, name: "Income Statement Forecast", phase: "financial", description: "Forward P&L projections" },
  { id: 89, name: "Balance Sheet", phase: "financial", description: "Asset and liability analysis" },
  { id: 90, name: "Cash Usage", phase: "financial", description: "Capital allocation analysis" },
  { id: 91, name: "Deferred Revenue", phase: "financial", description: "Revenue recognition analysis" },
  { id: 92, name: "Cash Flow Statement", phase: "financial", description: "Free cash flow analysis" },
  { id: 93, name: "P/E Valuation", phase: "financial", description: "Price to earnings model" },
  { id: 94, name: "P/S Valuation", phase: "financial", description: "Price to sales model" },
  { id: 95, name: "DCF Valuation", phase: "financial", description: "Discounted cash flow model" },
  { id: 96, name: "Target Prices", phase: "financial", description: "Analyst price targets" },
  { id: 97, name: "Sensitivity Analysis", phase: "financial", description: "Scenario modeling" },
  { id: 98, name: "Red Flags", phase: "financial", description: "Risk factors and warnings" },
  { id: 99, name: "Technical Analysis", phase: "financial", description: "Chart patterns and indicators" },
  { id: 100, name: "Other Financial", phase: "financial", description: "Additional financial factors" },
];

export const getStepsByPhase = (phase: ResearchStep["phase"]) => 
  RESEARCH_STEPS.filter(s => s.phase === phase);

export const QUALITATIVE_STEPS = getStepsByPhase("qualitative");
export const QUANTITATIVE_STEPS = getStepsByPhase("quantitative");
export const FINANCIAL_STEPS = getStepsByPhase("financial");
