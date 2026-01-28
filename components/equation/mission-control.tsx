"use client";

import React from "react"

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Brain, 
  TrendingUp, 
  DollarSign, 
  Loader2, 
  CheckCircle2,
  Sparkles
} from "lucide-react";
import { 
  QUALITATIVE_STEPS, 
  QUANTITATIVE_STEPS, 
  FINANCIAL_STEPS,
  type ResearchStep 
} from "@/lib/research-framework";

interface MissionControlProps {
  ticker: string;
  companyName: string;
  onComplete: () => void;
  currentPhase: number;
  currentStep: number;
  stepResults: Record<number, string>;
}

function StepItem({ 
  step, 
  status, 
  finding 
}: { 
  step: ResearchStep; 
  status: "pending" | "processing" | "completed";
  finding?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className={`flex items-start gap-2 py-1.5 px-2 rounded-lg transition-colors ${
        status === "processing" ? "bg-blue-50" : 
        status === "completed" ? "bg-green-50/50" : ""
      }`}
    >
      <div className="mt-0.5">
        {status === "completed" ? (
          <CheckCircle2 className="w-4 h-4 text-green-500" />
        ) : status === "processing" ? (
          <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
        ) : (
          <div className="w-4 h-4 rounded-full border-2 border-gray-200" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium truncate ${
          status === "completed" ? "text-green-700" :
          status === "processing" ? "text-blue-700" :
          "text-gray-500"
        }`}>
          {step.id}. {step.name}
        </p>
        {finding && status === "completed" && (
          <p className="text-xs text-gray-600 truncate mt-0.5">{finding}</p>
        )}
      </div>
    </motion.div>
  );
}

function PhaseColumn({ 
  title, 
  icon: Icon, 
  steps, 
  activeStepId, 
  stepResults,
  color 
}: { 
  title: string;
  icon: React.ElementType;
  steps: ResearchStep[];
  activeStepId: number;
  stepResults: Record<number, string>;
  color: "blue" | "purple" | "green";
}) {
  const colorClasses = {
    blue: {
      bg: "bg-blue-500",
      light: "bg-blue-50",
      text: "text-blue-700",
      border: "border-blue-200"
    },
    purple: {
      bg: "bg-purple-500",
      light: "bg-purple-50", 
      text: "text-purple-700",
      border: "border-purple-200"
    },
    green: {
      bg: "bg-green-500",
      light: "bg-green-50",
      text: "text-green-700",
      border: "border-green-200"
    }
  };

  const colors = colorClasses[color];
  const completedCount = steps.filter(s => stepResults[s.id]).length;
  const progress = (completedCount / steps.length) * 100;

  return (
    <div className={`bg-white rounded-xl border ${colors.border} shadow-sm overflow-hidden`}>
      <div className={`${colors.light} px-4 py-3 border-b ${colors.border}`}>
        <div className="flex items-center gap-2">
          <div className={`${colors.bg} p-1.5 rounded-lg`}>
            <Icon className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1">
            <h3 className={`font-semibold ${colors.text}`}>{title}</h3>
            <p className="text-xs text-gray-500">{completedCount}/{steps.length} completed</p>
          </div>
        </div>
        <div className="mt-2 h-1.5 bg-gray-200 rounded-full overflow-hidden">
          <motion.div 
            className={`h-full ${colors.bg}`}
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>
      <div className="p-2 max-h-[400px] overflow-y-auto space-y-0.5">
        {steps.map((step) => (
          <StepItem
            key={step.id}
            step={step}
            status={
              stepResults[step.id] ? "completed" :
              activeStepId === step.id ? "processing" : "pending"
            }
            finding={stepResults[step.id]}
          />
        ))}
      </div>
    </div>
  );
}

export function MissionControl({
  ticker,
  companyName,
  onComplete,
  currentPhase,
  currentStep,
  stepResults
}: MissionControlProps) {
  const [currentMessage, setCurrentMessage] = useState("");

  // Get current step info for message
  useEffect(() => {
    const allSteps = [...QUALITATIVE_STEPS, ...QUANTITATIVE_STEPS, ...FINANCIAL_STEPS];
    const step = allSteps.find(s => s.id === currentStep);
    if (step) {
      setCurrentMessage(`Analyzing Step ${step.id}: ${step.name}...`);
    }
  }, [currentStep]);

  const totalSteps = QUALITATIVE_STEPS.length + QUANTITATIVE_STEPS.length + FINANCIAL_STEPS.length;
  const completedSteps = Object.keys(stepResults).length;
  const overallProgress = (completedSteps / totalSteps) * 100;

  return (
    <div className="fixed inset-0 bg-[#FDFCF8] z-50 overflow-auto">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center gap-3 bg-white px-6 py-3 rounded-2xl shadow-lg border border-gray-100 mb-4"
          >
            <div className="relative">
              <Brain className="w-8 h-8 text-blue-600" />
              <motion.div
                className="absolute -top-1 -right-1"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
              >
                <Sparkles className="w-4 h-4 text-yellow-500" />
              </motion.div>
            </div>
            <div className="text-left">
              <h1 className="text-xl font-bold text-gray-900">
                Equation AI Mission Control
              </h1>
              <p className="text-sm text-gray-500">
                100-Step Research Framework Active
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Analyzing {ticker} - {companyName}
            </h2>
            <AnimatePresence mode="wait">
              <motion.p
                key={currentMessage}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-blue-600 font-medium"
              >
                {currentMessage}
              </motion.p>
            </AnimatePresence>
          </motion.div>

          {/* Overall Progress */}
          <div className="max-w-md mx-auto mt-6">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Overall Progress</span>
              <span>{completedSteps} of {totalSteps} steps</span>
            </div>
            <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-green-500"
                initial={{ width: 0 }}
                animate={{ width: `${overallProgress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {overallProgress < 100 
                ? `Estimated ${Math.ceil((totalSteps - completedSteps) * 0.5)}s remaining`
                : "Analysis complete!"}
            </p>
          </div>
        </div>

        {/* Three Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <PhaseColumn
            title="Qualitative Analysis"
            icon={Brain}
            steps={QUALITATIVE_STEPS}
            activeStepId={currentPhase === 1 ? currentStep : -1}
            stepResults={stepResults}
            color="blue"
          />
          <PhaseColumn
            title="Quantitative Analysis"
            icon={TrendingUp}
            steps={QUANTITATIVE_STEPS}
            activeStepId={currentPhase === 2 ? currentStep : -1}
            stepResults={stepResults}
            color="purple"
          />
          <PhaseColumn
            title="Financial Analysis"
            icon={DollarSign}
            steps={FINANCIAL_STEPS}
            activeStepId={currentPhase === 3 ? currentStep : -1}
            stepResults={stepResults}
            color="green"
          />
        </div>

        {/* Phase Indicator */}
        <div className="flex justify-center gap-4 mt-8">
          {[
            { phase: 1, label: "Qualitative", color: "blue" },
            { phase: 2, label: "Quantitative", color: "purple" },
            { phase: 3, label: "Financial", color: "green" }
          ].map(({ phase, label, color }) => (
            <div
              key={phase}
              className={`flex items-center gap-2 px-4 py-2 rounded-full ${
                currentPhase === phase 
                  ? `bg-${color}-100 text-${color}-700 ring-2 ring-${color}-500` 
                  : currentPhase > phase
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-500"
              }`}
            >
              {currentPhase > phase ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : currentPhase === phase ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <div className="w-4 h-4 rounded-full border-2 border-current" />
              )}
              <span className="font-medium text-sm">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
