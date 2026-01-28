"use client";

import { useState, useEffect, useCallback } from "react";
import { Header } from "@/components/equation/header";
import { CommandBar } from "@/components/equation/command-bar";
import { QuoteCarousel } from "@/components/equation/quote-carousel";
import { TickerTape } from "@/components/equation/ticker-tape";
import { Sidebar } from "@/components/equation/sidebar";
import { ActivityFeed } from "@/components/equation/activity-feed";
import { StockDetailModal } from "@/components/equation/stock-detail-modal";
import { WatchlistPanel } from "@/components/equation/watchlist-panel";
import { MissionControl } from "@/components/equation/mission-control";
import { AnalysisReportView } from "@/components/equation/analysis-report";
import { WatchlistProvider, useWatchlist } from "@/lib/watchlist-context";
import { ReportsProvider, useReports } from "@/lib/reports-context";
import { 
  QUALITATIVE_STEPS, 
  QUANTITATIVE_STEPS, 
  FINANCIAL_STEPS,
  type AnalysisReport 
} from "@/lib/research-framework";
import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";

interface Activity {
  id: string;
  title: string;
  status: "completed" | "processing" | "pending";
  timestamp: string;
  reportId?: string;
  ticker?: string;
}

function Toast() {
  const { toast } = useWatchlist();
  
  return (
    <AnimatePresence>
      {toast.visible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.9 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] bg-gray-900 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3"
        >
          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
            <Check className="w-4 h-4" />
          </div>
          <span className="font-medium">{toast.message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function DashboardContent() {
  const { reports, addReport } = useReports();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedTicker, setSelectedTicker] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isWatchlistOpen, setIsWatchlistOpen] = useState(false);
  
  // Analysis state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzingTicker, setAnalyzingTicker] = useState("");
  const [analyzingCompany, setAnalyzingCompany] = useState("");
  const [currentPhase, setCurrentPhase] = useState(1);
  const [currentStep, setCurrentStep] = useState(11);
  const [stepResults, setStepResults] = useState<Record<number, string>>({});
  const [currentReport, setCurrentReport] = useState<AnalysisReport | null>(null);
  const [showReport, setShowReport] = useState(false);

  // Load activities from reports on mount
  useEffect(() => {
    const reportActivities: Activity[] = reports.map((r) => ({
      id: r.id,
      title: `${r.ticker} - 100-Step Analysis`,
      status: "completed" as const,
      timestamp: new Date(r.createdAt).toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }),
      reportId: r.id,
      ticker: r.ticker,
    }));
    
    if (reportActivities.length > 0) {
      setActivities(reportActivities);
    } else {
      // Default activities
      setActivities([
        {
          id: "1",
          title: "TSLA Q4 Earnings Analysis",
          status: "completed",
          timestamp: "12:57 AM",
        },
        {
          id: "2",
          title: "Fed Minutes Summary",
          status: "processing",
          timestamp: "12:45 AM",
        },
      ]);
    }
  }, [reports]);

  const handleSelectTicker = (ticker: string) => {
    setSelectedTicker(ticker);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTicker(null);
  };

  const simulateAnalysisProgress = useCallback((onComplete: () => void) => {
    const allSteps = [...QUALITATIVE_STEPS, ...QUANTITATIVE_STEPS, ...FINANCIAL_STEPS];
    let stepIndex = 0;

    const interval = setInterval(() => {
      if (stepIndex >= allSteps.length) {
        clearInterval(interval);
        onComplete();
        return;
      }

      const step = allSteps[stepIndex];
      
      // Determine phase
      if (step.phase === "qualitative") setCurrentPhase(1);
      else if (step.phase === "quantitative") setCurrentPhase(2);
      else setCurrentPhase(3);

      setCurrentStep(step.id);
      
      // Add placeholder finding (will be replaced by API)
      setStepResults((prev) => ({
        ...prev,
        [step.id]: `Analyzing ${step.name}...`,
      }));

      stepIndex++;
    }, 80); // Fast animation - 80ms per step

    return () => clearInterval(interval);
  }, []);

  const handleAnalyze = async (ticker: string) => {
    setIsModalOpen(false);
    setAnalyzingTicker(ticker);
    setAnalyzingCompany(ticker); // Will be updated by API
    setIsAnalyzing(true);
    setCurrentPhase(1);
    setCurrentStep(11);
    setStepResults({});

    // Start the visual progress simulation
    const cleanup = simulateAnalysisProgress(() => {
      // Animation complete - API should be done by now
    });

    try {
      // Call the real API
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticker }),
      });

      if (response.ok) {
        const report: AnalysisReport = await response.json();
        
        // Update company name
        setAnalyzingCompany(report.companyName);
        
        // Update step results with real data
        const realResults: Record<number, string> = {};
        report.steps.forEach((s) => {
          realResults[s.stepId] = s.finding;
        });
        setStepResults(realResults);

        // Short delay to show completion
        setTimeout(() => {
          // Save report
          addReport(report);
          
          // Add to activities
          const newActivity: Activity = {
            id: report.id,
            title: `${report.ticker} - 100-Step Analysis`,
            status: "completed",
            timestamp: new Date().toLocaleTimeString([], {
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            }),
            reportId: report.id,
            ticker: report.ticker,
          };
          setActivities((prev) => [newActivity, ...prev.filter(a => a.ticker !== report.ticker)]);

          // Show report
          setCurrentReport(report);
          setIsAnalyzing(false);
          setShowReport(true);
        }, 500);
      } else {
        throw new Error("Analysis failed");
      }
    } catch (error) {
      console.error("Analysis error:", error);
      cleanup();
      setIsAnalyzing(false);
      alert("Failed to analyze " + ticker + ". Please try again.");
    }
  };

  const handleActivityClick = (activity: Activity) => {
    if (activity.reportId) {
      const report = reports.find((r) => r.id === activity.reportId);
      if (report) {
        setCurrentReport(report);
        setShowReport(true);
      }
    } else if (activity.ticker) {
      handleSelectTicker(activity.ticker);
    }
  };

  const handleRunAgent = async (query: string) => {
    // Check if query contains a ticker
    const tickerMatch = query.match(/\b([A-Z]{1,5})\b/);
    if (tickerMatch) {
      const ticker = tickerMatch[1];
      // Trigger full analysis
      handleAnalyze(ticker);
      return;
    }

    setIsRunning(true);

    const newActivity: Activity = {
      id: Date.now().toString(),
      title: query,
      status: "processing",
      timestamp: new Date().toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }),
    };

    setActivities((prev) => [newActivity, ...prev]);

    // Simulate completion
    setTimeout(() => {
      setActivities((prev) =>
        prev.map((a) =>
          a.id === newActivity.id ? { ...a, status: "completed" } : a
        )
      );
      setIsRunning(false);
    }, 3000);
  };

  // Show Mission Control during analysis
  if (isAnalyzing) {
    return (
      <MissionControl
        ticker={analyzingTicker}
        companyName={analyzingCompany}
        onComplete={() => {}}
        currentPhase={currentPhase}
        currentStep={currentStep}
        stepResults={stepResults}
      />
    );
  }

  // Show Report view
  if (showReport && currentReport) {
    return (
      <AnalysisReportView
        report={currentReport}
        onClose={() => {
          setShowReport(false);
          setCurrentReport(null);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFCF8]">
      <Header />

      {/* Quote Carousel Section */}
      <div className="py-6 px-6">
        <QuoteCarousel />
      </div>

      {/* Command Bar Section */}
      <div className="py-8 px-6">
        <CommandBar
          onRunAgent={handleRunAgent}
          onSelectTicker={handleSelectTicker}
          isLoading={isRunning}
        />
      </div>

      {/* Ticker Tape */}
      <TickerTape />

      {/* Main Content */}
      <div className="flex h-[calc(100vh-220px)]">
        <Sidebar onOpenWatchlist={() => setIsWatchlistOpen(true)} />
        <ActivityFeed 
          activities={activities} 
          onActivityClick={handleActivityClick}
        />
      </div>

      {/* Stock Detail Modal */}
      {selectedTicker && (
        <StockDetailModal
          ticker={selectedTicker}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onAnalyze={handleAnalyze}
        />
      )}

      {/* Watchlist Panel */}
      <WatchlistPanel
        isOpen={isWatchlistOpen}
        onClose={() => setIsWatchlistOpen(false)}
        onSelectTicker={handleSelectTicker}
      />

      {/* Toast Notification */}
      <Toast />
    </div>
  );
}

export default function EquationAIDashboard() {
  return (
    <WatchlistProvider>
      <ReportsProvider>
        <DashboardContent />
      </ReportsProvider>
    </WatchlistProvider>
  );
}
