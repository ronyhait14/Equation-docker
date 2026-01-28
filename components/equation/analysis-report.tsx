"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  ArrowLeft,
  Star,
  Download,
  Share2,
  AlertTriangle,
  Shield,
  Target,
  Zap,
  BarChart3,
  Building2,
  Loader2,
} from "lucide-react";
import jsPDF from "jspdf";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import { Button } from "@/components/ui/button";
import {
  RESEARCH_STEPS,
  QUALITATIVE_STEPS,
  QUANTITATIVE_STEPS,
  FINANCIAL_STEPS,
  type AnalysisReport,
} from "@/lib/research-framework";
import { useWatchlist } from "@/lib/watchlist-context";
import { QuarterlyRevenueChart } from "@/components/equation/quarterly-revenue-chart";
import { StockPriceChart } from "@/components/equation/stock-price-chart";
import { PorterForcesChart } from "@/components/equation/porter-forces";

// Helper function to format large numbers for PDF
function formatLargeNumber(num: number): string {
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `$${(num / 1e3).toFixed(2)}K`;
  return `$${num.toFixed(2)}`;
}

// Helper function to sanitize financial metrics to realistic ranges
function sanitizeFinancialMetrics(financials: any) {
  return {
    ...financials,
    grossMargin: Math.max(0, Math.min(100, financials.grossMargin || 0)),
    revenueGrowth: Math.max(-100, Math.min(200, financials.revenueGrowth || 0)),
  };
}

// Helper function to format numbers
function formatNumber(num: number, type: "currency" | "percent" | "multiplier") {
  if (type === "currency") {
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `$${(num / 1e3).toFixed(2)}K`;
    return `$${num.toFixed(2)}`;
  }
  if (type === "percent") return `${num.toFixed(1)}%`;
  return num.toFixed(2);
}

interface AnalysisReportViewProps {
  report: AnalysisReport;
  onClose: () => void;
  onAddToWatchlist?: () => void;
}

function ConvictionBadge({ score }: { score: number }) {
  const getColor = () => {
    if (score >= 80) return "bg-green-500";
    if (score >= 60) return "bg-blue-500";
    if (score >= 40) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <div className="flex flex-col items-center">
      <div
        className={`${getColor()} w-20 h-20 rounded-full flex items-center justify-center`}
      >
        <span className="text-2xl font-bold text-white">{score}</span>
      </div>
      <span className="text-xs text-gray-500 mt-1">AI Conviction</span>
    </div>
  );
}

function SWOTGrid({ swot }: { swot: AnalysisReport["swot"] }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="bg-green-50 border border-green-200 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <Shield className="w-4 h-4 text-green-600" />
          <h4 className="font-semibold text-green-800">Strengths</h4>
        </div>
        <ul className="text-sm text-green-700 space-y-1">
          {swot.strengths.map((s, i) => (
            <li key={i} className="flex items-start gap-1">
              <span className="text-green-500">•</span> {s}
            </li>
          ))}
        </ul>
      </div>
      <div className="bg-red-50 border border-red-200 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle className="w-4 h-4 text-red-600" />
          <h4 className="font-semibold text-red-800">Weaknesses</h4>
        </div>
        <ul className="text-sm text-red-700 space-y-1">
          {swot.weaknesses.map((w, i) => (
            <li key={i} className="flex items-start gap-1">
              <span className="text-red-500">•</span> {w}
            </li>
          ))}
        </ul>
      </div>
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <Zap className="w-4 h-4 text-blue-600" />
          <h4 className="font-semibold text-blue-800">Opportunities</h4>
        </div>
        <ul className="text-sm text-blue-700 space-y-1">
          {swot.opportunities.map((o, i) => (
            <li key={i} className="flex items-start gap-1">
              <span className="text-blue-500">•</span> {o}
            </li>
          ))}
        </ul>
      </div>
      <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <Target className="w-4 h-4 text-orange-600" />
          <h4 className="font-semibold text-orange-800">Threats</h4>
        </div>
        <ul className="text-sm text-orange-700 space-y-1">
          {swot.threats.map((t, i) => (
            <li key={i} className="flex items-start gap-1">
              <span className="text-orange-500">•</span> {t}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function TargetPricesChart({ prices, currentPrice }: { prices: AnalysisReport["targetPrices"]; currentPrice: number }) {
  const data = [
    { name: "DCF", value: prices.dcf, color: "#10b981" },
    { name: "P/E Model", value: prices.peMultiple, color: "#3b82f6" },
    { name: "P/S Model", value: prices.psMultiple, color: "#8b5cf6" },
    { name: "Consensus", value: prices.analystConsensus, color: "#f59e0b" },
  ];

  return (
    <div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
          <XAxis type="number" domain={[0, "auto"]} tick={{ fill: "#6b7280", fontSize: 11 }} />
          <YAxis dataKey="name" type="category" width={80} tick={{ fill: "#6b7280", fontSize: 11 }} />
          <Tooltip
            formatter={(value: number) => [`$${value.toFixed(2)}`, "Target"]}
            contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb" }}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="flex items-center justify-center gap-2 mt-2 text-sm">
        <span className="text-gray-500">Current Price:</span>
        <span className="font-bold text-gray-900">${currentPrice.toFixed(2)}</span>
        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
          currentPrice < prices.analystConsensus ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
        }`}>
          {currentPrice < prices.analystConsensus 
            ? `${(((prices.analystConsensus - currentPrice) / currentPrice) * 100).toFixed(1)}% upside`
            : `${(((currentPrice - prices.analystConsensus) / currentPrice) * 100).toFixed(1)}% downside`}
        </span>
      </div>
    </div>
  );
}

function AuditLogAccordion({ steps }: { steps: AnalysisReport["steps"] }) {
  const [expandedPhases, setExpandedPhases] = useState<string[]>(["qualitative"]);

  const togglePhase = (phase: string) => {
    setExpandedPhases((prev) =>
      prev.includes(phase) ? prev.filter((p) => p !== phase) : [...prev, phase]
    );
  };

  const phases = [
    { key: "qualitative", label: "Qualitative Analysis (Steps 11-40)", steps: QUALITATIVE_STEPS, color: "blue" },
    { key: "quantitative", label: "Quantitative Analysis (Steps 41-70)", steps: QUANTITATIVE_STEPS, color: "purple" },
    { key: "financial", label: "Financial Analysis (Steps 71-100)", steps: FINANCIAL_STEPS, color: "green" },
  ];

  const getStepResult = (stepId: number) => steps.find((s) => s.stepId === stepId);

  return (
    <div className="space-y-3">
      {phases.map(({ key, label, steps: phaseSteps, color }) => {
        const isExpanded = expandedPhases.includes(key);
        const completedCount = phaseSteps.filter((s) => getStepResult(s.id)?.status === "completed").length;

        return (
          <div key={key} className="border border-gray-200 rounded-xl overflow-hidden">
            <button
              onClick={() => togglePhase(key)}
              className={`w-full px-4 py-3 flex items-center justify-between bg-${color}-50 hover:bg-${color}-100 transition-colors`}
            >
              <div className="flex items-center gap-3">
                {isExpanded ? (
                  <ChevronDown className={`w-5 h-5 text-${color}-600`} />
                ) : (
                  <ChevronRight className={`w-5 h-5 text-${color}-600`} />
                )}
                <span className={`font-semibold text-${color}-800`}>{label}</span>
              </div>
              <span className={`text-sm bg-${color}-200 text-${color}-800 px-2 py-0.5 rounded-full`}>
                {completedCount}/{phaseSteps.length}
              </span>
            </button>
            {isExpanded && (
              <div className="divide-y divide-gray-100">
                {phaseSteps.map((step) => {
                  const result = getStepResult(step.id);
                  return (
                    <div key={step.id} className="px-4 py-2.5 flex items-start gap-3 hover:bg-gray-50">
                      <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">
                          {step.id}. {step.name}
                        </p>
                        <p className="text-xs text-gray-600 mt-0.5">
                          {result?.finding || step.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function FinancialMetrics({ financials }: { financials: AnalysisReport["financials"] }) {
  const sanitized = sanitizeFinancialMetrics(financials);
  
  const metrics = [
    { label: "Market Cap", value: formatNumber(sanitized.marketCap, "currency") },
    { label: "Revenue", value: formatNumber(sanitized.revenue, "currency") },
    { label: "Rev Growth", value: formatNumber(sanitized.revenueGrowth, "percent"), positive: sanitized.revenueGrowth > 0 },
    { label: "P/E Ratio", value: formatNumber(sanitized.peRatio, "multiplier") },
    { label: "Gross Margin", value: formatNumber(sanitized.grossMargin, "percent") },
    { label: "EPS", value: `$${sanitized.eps.toFixed(2)}` },
    { label: "Price", value: `$${sanitized.price.toFixed(2)}` },
  ];

  return (
    <div className="grid grid-cols-4 gap-3">
      {metrics.map((m) => (
        <div key={m.label} className="bg-gray-50 rounded-lg p-3 text-center">
          <p className="text-xs text-gray-500">{m.label}</p>
          <p className={`text-sm font-bold ${
            m.positive !== undefined ? (m.positive ? "text-green-600" : "text-red-600") : "text-gray-900"
          }`}>
            {m.value}
          </p>
        </div>
      ))}
    </div>
  );
}

export function AnalysisReportView({ report, onClose }: AnalysisReportViewProps) {
  const { addToWatchlist, isInWatchlist } = useWatchlist();
  const [showToast, setShowToast] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const handleAddToWatchlist = () => {
    addToWatchlist(report.ticker, report.companyName);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 15;
      let yPos = margin;

      // Helper function to add new page if needed
      const checkPageBreak = (neededSpace: number) => {
        if (yPos + neededSpace > pageHeight - margin) {
          pdf.addPage();
          yPos = margin;
          return true;
        }
        return false;
      };

      // Title Section
      pdf.setFillColor(24, 24, 27);
      pdf.rect(0, 0, pageWidth, 45, "F");
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(24);
      pdf.setFont("helvetica", "bold");
      pdf.text(`${report.ticker} - ${report.companyName}`, margin, 20);
      
      pdf.setFontSize(12);
      pdf.setFont("helvetica", "normal");
      pdf.text(`Investment Analysis Report`, margin, 30);
      pdf.text(`Generated: ${new Date(report.createdAt).toLocaleDateString()}`, margin, 38);
      
      // Verdict badge
      const verdictColors: Record<string, number[]> = {
        "Strong Buy": [34, 197, 94],
        "Buy": [34, 197, 94],
        "Hold": [234, 179, 8],
        "Sell": [239, 68, 68],
        "Strong Sell": [239, 68, 68],
      };
      const verdictColor = verdictColors[report.verdict] || [107, 114, 128];
      pdf.setFillColor(verdictColor[0], verdictColor[1], verdictColor[2]);
      pdf.roundedRect(pageWidth - 60, 15, 45, 20, 3, 3, "F");
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "bold");
      pdf.text(report.verdict, pageWidth - 37.5, 27, { align: "center" });
      
      yPos = 55;
      pdf.setTextColor(0, 0, 0);

      // Executive Summary Section
      checkPageBreak(50);
      pdf.setFillColor(239, 246, 255);
      pdf.roundedRect(margin, yPos, pageWidth - 2 * margin, 40, 3, 3, "F");
      
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(30, 64, 175);
      pdf.text("Executive Summary", margin + 5, yPos + 10);
      
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(55, 65, 81);
      const summaryLines = pdf.splitTextToSize(report.executiveSummary || "Analysis in progress...", pageWidth - 2 * margin - 10);
      pdf.text(summaryLines.slice(0, 4), margin + 5, yPos + 18);
      yPos += 50;

      // Key Metrics Section
      checkPageBreak(45);
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(0, 0, 0);
      pdf.text("Key Financial Metrics", margin, yPos);
      yPos += 8;

      const sanitizedFinancials = sanitizeFinancialMetrics(report.financials);
      const metrics = [
        { label: "Gross Margin", value: `${sanitizedFinancials.grossMargin.toFixed(1)}%` },
        { label: "EPS", value: `$${sanitizedFinancials.eps.toFixed(2)}` },
        { label: "Price", value: `$${sanitizedFinancials.price.toFixed(2)}` },
      ];

      const colWidth = (pageWidth - 2 * margin) / 4;
      metrics.forEach((m, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const x = margin + col * colWidth;
        const y = yPos + row * 15;
        
        pdf.setFillColor(249, 250, 251);
        pdf.roundedRect(x, y, colWidth - 3, 12, 2, 2, "F");
        
        pdf.setFontSize(8);
        pdf.setTextColor(107, 114, 128);
        pdf.text(m.label, x + 3, y + 4);
        
        pdf.setFontSize(10);
        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(17, 24, 39);
        pdf.text(m.value, x + 3, y + 9);
        pdf.setFont("helvetica", "normal");
      });
      yPos += 35;

      // Conviction Score
      checkPageBreak(25);
      pdf.setFillColor(34, 197, 94);
      pdf.circle(pageWidth - 30, yPos, 12, "F");
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.text(String(report.convictionScore), pageWidth - 30, yPos + 5, { align: "center" });
      pdf.setTextColor(107, 114, 128);
      pdf.setFontSize(8);
      pdf.text("AI Conviction", pageWidth - 30, yPos + 18, { align: "center" });

      // Investment Thesis
      pdf.setFontSize(12);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(34, 197, 94);
      pdf.text("Investment Thesis", margin, yPos);
      yPos += 6;
      
      pdf.setFontSize(9);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(55, 65, 81);
      (report.investmentThesis || []).forEach((thesis) => {
        const lines = pdf.splitTextToSize(`• ${thesis}`, pageWidth - 2 * margin - 50);
        pdf.text(lines, margin, yPos);
        yPos += lines.length * 4 + 2;
      });
      yPos += 5;

      // Primary Risks
      checkPageBreak(30);
      pdf.setFontSize(12);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(239, 68, 68);
      pdf.text("Primary Risks", margin, yPos);
      yPos += 6;
      
      pdf.setFontSize(9);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(55, 65, 81);
      (report.primaryRisks || []).forEach((risk) => {
        const lines = pdf.splitTextToSize(`• ${risk}`, pageWidth - 2 * margin);
        pdf.text(lines, margin, yPos);
        yPos += lines.length * 4 + 2;
      });
      yPos += 10;

      // SWOT Analysis
      checkPageBreak(60);
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(0, 0, 0);
      pdf.text("SWOT Analysis", margin, yPos);
      yPos += 8;

      const swotBoxWidth = (pageWidth - 2 * margin - 5) / 2;
      const swotItems = [
        { title: "Strengths", items: report.swot.strengths, color: [220, 252, 231] },
        { title: "Weaknesses", items: report.swot.weaknesses, color: [254, 243, 199] },
        { title: "Opportunities", items: report.swot.opportunities, color: [219, 234, 254] },
        { title: "Threats", items: report.swot.threats, color: [254, 226, 226] },
      ];

      swotItems.forEach((swot, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x = margin + col * (swotBoxWidth + 5);
        const y = yPos + row * 35;
        
        if (row === 1) checkPageBreak(35);
        
        pdf.setFillColor(swot.color[0], swot.color[1], swot.color[2]);
        pdf.roundedRect(x, y, swotBoxWidth, 30, 2, 2, "F");
        
        pdf.setFontSize(10);
        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(17, 24, 39);
        pdf.text(swot.title, x + 3, y + 6);
        
        pdf.setFontSize(8);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(55, 65, 81);
        swot.items.slice(0, 3).forEach((item, j) => {
          const truncated = item.length > 45 ? item.substring(0, 42) + "..." : item;
          pdf.text(`• ${truncated}`, x + 3, y + 12 + j * 5);
        });
      });
      yPos += 75;

      // Target Prices
      checkPageBreak(40);
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(0, 0, 0);
      pdf.text("Target Price Analysis", margin, yPos);
      yPos += 8;

      const targetPrices = [
        { model: "DCF Valuation", price: report.targetPrices.dcf },
        { model: "P/E Multiple", price: report.targetPrices.peMultiple },
        { model: "P/S Multiple", price: report.targetPrices.psMultiple },
        { model: "Analyst Consensus", price: report.targetPrices.analystConsensus },
      ];

      targetPrices.forEach((tp, i) => {
        const barWidth = (tp.price / Math.max(...targetPrices.map(t => t.price))) * (pageWidth - 2 * margin - 80);
        
        pdf.setFontSize(9);
        pdf.setTextColor(55, 65, 81);
        pdf.text(tp.model, margin, yPos + 5);
        
        pdf.setFillColor(52, 211, 153);
        pdf.roundedRect(margin + 50, yPos, barWidth, 8, 2, 2, "F");
        
        pdf.setFontSize(9);
        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(17, 24, 39);
        pdf.text(`$${tp.price.toFixed(2)}`, margin + 55 + barWidth, yPos + 5);
        pdf.setFont("helvetica", "normal");
        
        yPos += 12;
      });
      yPos += 10;

      // 100-Step Research Audit Log
      pdf.addPage();
      yPos = margin;
      
      pdf.setFontSize(16);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(0, 0, 0);
      pdf.text("100-Step Research Audit Log", margin, yPos);
      yPos += 10;

      const stepCategories = [
        { title: "Qualitative Analysis (Steps 11-40)", steps: report.steps.filter(s => s.step >= 11 && s.step <= 40) },
        { title: "Quantitative Analysis (Steps 41-70)", steps: report.steps.filter(s => s.step >= 41 && s.step <= 70) },
        { title: "Financial Analysis (Steps 71-100)", steps: report.steps.filter(s => s.step >= 71 && s.step <= 100) },
      ];

      stepCategories.forEach((category) => {
        checkPageBreak(15);
        pdf.setFontSize(12);
        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(59, 130, 246);
        pdf.text(category.title, margin, yPos);
        yPos += 7;

        category.steps.forEach((step) => {
          checkPageBreak(15);
          
          pdf.setFillColor(34, 197, 94);
          pdf.circle(margin + 3, yPos, 2, "F");
          
          pdf.setFontSize(9);
          pdf.setFont("helvetica", "bold");
          pdf.setTextColor(17, 24, 39);
          pdf.text(`${step.step}. ${step.name}`, margin + 8, yPos + 1);
          yPos += 5;
          
          pdf.setFontSize(8);
          pdf.setFont("helvetica", "normal");
          pdf.setTextColor(107, 114, 128);
          const findingText = typeof step.finding === "string" ? step.finding : JSON.stringify(step.finding);
          const findingLines = pdf.splitTextToSize(findingText, pageWidth - 2 * margin - 10);
          pdf.text(findingLines.slice(0, 3), margin + 8, yPos);
          yPos += Math.min(findingLines.length, 3) * 4 + 4;
        });
        yPos += 5;
      });

      // Footer on last page
      pdf.setFontSize(8);
      pdf.setTextColor(156, 163, 175);
      pdf.text(
        `Generated by Analyst Workbench | ${new Date().toLocaleString()} | This report is for informational purposes only.`,
        pageWidth / 2,
        pageHeight - 10,
        { align: "center" }
      );

      // Save PDF
      pdf.save(`${report.ticker}_Analysis_Report_${new Date().toISOString().split("T")[0]}.pdf`);
    } catch (error) {
      console.error("PDF export error:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const inWatchlist = isInWatchlist(report.ticker);

  return (
    <div className="fixed inset-0 bg-[#FDFCF8] z-50 overflow-auto">
      {/* Toast */}
      {showToast && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-4 right-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg z-60 flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4" />
          {report.companyName} ({report.ticker}) added to watchlist
        </motion.div>
      )}

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={onClose} className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={handleAddToWatchlist}
              disabled={inWatchlist}
              className="gap-2 bg-transparent"
            >
              <Star className={`w-4 h-4 ${inWatchlist ? "fill-yellow-500 text-yellow-500" : ""}`} />
              {inWatchlist ? "In Watchlist" : "Add to Watchlist"}
            </Button>
            <Button
              variant="outline"
              onClick={handleExportPDF}
              disabled={isExporting}
              className="gap-2 bg-transparent"
            >
              {isExporting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {isExporting ? "Generating..." : "Export PDF"}
            </Button>
            <Button variant="outline" className="gap-2 bg-transparent">
              <Share2 className="w-4 h-4" />
              Share
            </Button>
          </div>
        </div>

        {/* Report Header Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 mb-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {report.logoUrl ? (
                <img
                  src={report.logoUrl || "/placeholder.svg"}
                  alt={report.companyName}
                  className="w-16 h-16 rounded-xl object-contain bg-gray-50 p-2"
                  onError={(e) => {
                    e.currentTarget.src = "";
                    e.currentTarget.className = "hidden";
                  }}
                />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-blue-100 flex items-center justify-center">
                  <Building2 className="w-8 h-8 text-blue-600" />
                </div>
              )}
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{report.ticker}</h1>
                <p className="text-gray-600">{report.companyName}</p>
                <p className="text-xs text-gray-400 mt-1">
                  Generated {new Date(report.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
            <ConvictionBadge score={report.convictionScore} />
          </div>

          {/* Financial Metrics */}
          <div className="mt-6">
            <FinancialMetrics financials={report.financials} />
          </div>
        </motion.div>

        {/* Visual Analysis Grid */}
        <div className="grid grid-cols-1 gap-6 mb-6">
          {/* Executive Summary */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl shadow-lg border border-blue-200 p-6"
          >
            <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              Executive Summary
            </h3>
            <p className="text-gray-800 leading-relaxed">{report.executiveSummary || "Comprehensive analysis pending..."}</p>
            <div className="mt-4 grid grid-cols-3 gap-4">
              <div className="bg-white rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">Investment Thesis</p>
                <ul className="text-sm text-gray-700 space-y-1">
                  {report.investmentThesis?.map((thesis, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-green-600 font-bold">•</span>
                      <span>{thesis}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-white rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">Primary Risks</p>
                <ul className="text-sm text-gray-700 space-y-1">
                  {report.primaryRisks?.map((risk, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-red-600 font-bold">•</span>
                      <span>{risk}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-white rounded-lg p-3 flex flex-col items-center justify-center">
                <p className="text-xs text-gray-500 mb-2">Conviction Score</p>
                <div className="text-3xl font-bold text-blue-600">{report.convictionScore}%</div>
                <p className="text-xs text-gray-500 mt-1">Investment Conviction</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Analysis Grid - 2 columns */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          {/* SWOT Analysis */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
          >
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              SWOT Analysis (Step 37)
            </h3>
            <SWOTGrid swot={report.swot} />
          </motion.div>

          {/* Target Prices */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
          >
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-orange-600" />
              Target Prices (Step 96)
            </h3>
            <TargetPricesChart prices={report.targetPrices} currentPrice={report.financials.price} />
          </motion.div>
        </div>

        {/* Stock Price Chart */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <StockPriceChart
            symbol={report.symbol}
            currentPrice={report.financials.price}
            data={report.priceHistory}
            high52Week={report.high52Week}
            low52Week={report.low52Week}
          />
        </motion.div>

        {/* Quarterly Revenue Chart */}
        {report.quarterlyRevenue && report.quarterlyRevenue.length > 0 && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
          >
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              Quarterly Revenue - Last 5 Years
            </h3>
            <QuarterlyRevenueChart data={report.quarterlyRevenue} />
          </motion.div>
        )}

        {/* Porter's 5 Forces */}
        {report.porterForces && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
          >
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-purple-600" />
              Porter's 5 Forces Analysis (Step 34)
            </h3>
            <PorterForcesChart forces={report.porterForces} />
          </motion.div>
        )}

        {/* 100-Step Audit Log */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            Full 100-Step Research Audit Log
          </h3>
          <AuditLogAccordion steps={report.steps} />
        </motion.div>
      </div>
    </div>
  );
}
