"use client";

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import type { AnalysisReport } from "@/lib/research-framework";

interface ReportsContextType {
  reports: AnalysisReport[];
  addReport: (report: AnalysisReport) => void;
  getReport: (id: string) => AnalysisReport | undefined;
  getReportByTicker: (ticker: string) => AnalysisReport | undefined;
  deleteReport: (id: string) => void;
  isLoading: boolean;
}

const ReportsContext = createContext<ReportsContextType | undefined>(undefined);

export function ReportsProvider({ children }: { children: ReactNode }) {
  const [reports, setReports] = useState<AnalysisReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load reports from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("equation-reports");
      if (stored) {
        setReports(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load reports:", e);
    }
    setIsLoading(false);
  }, []);

  // Save reports to localStorage whenever they change
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem("equation-reports", JSON.stringify(reports));
    }
  }, [reports, isLoading]);

  const addReport = useCallback((report: AnalysisReport) => {
    setReports((prev) => {
      // Remove existing report for same ticker if exists
      const filtered = prev.filter((r) => r.ticker !== report.ticker);
      return [report, ...filtered].slice(0, 50); // Keep max 50 reports
    });
  }, []);

  const getReport = useCallback(
    (id: string) => reports.find((r) => r.id === id),
    [reports]
  );

  const getReportByTicker = useCallback(
    (ticker: string) => reports.find((r) => r.ticker === ticker.toUpperCase()),
    [reports]
  );

  const deleteReport = useCallback((id: string) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
  }, []);

  return (
    <ReportsContext.Provider
      value={{ reports, addReport, getReport, getReportByTicker, deleteReport, isLoading }}
    >
      {children}
    </ReportsContext.Provider>
  );
}

export function useReports() {
  const context = useContext(ReportsContext);
  if (!context) {
    throw new Error("useReports must be used within ReportsProvider");
  }
  return context;
}
