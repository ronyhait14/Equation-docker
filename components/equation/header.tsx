"use client";

import { HelpCircle, Crown } from "lucide-react";

export function Header() {
  return (
    <header className="h-14 border-b border-gray-200/60 bg-white/80 backdrop-blur-sm px-6 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-sm">≡</span>
        </div>
        <span className="font-semibold text-gray-800 text-[15px]">
          Equation AI - Analyst Workbench
        </span>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200/60">
          <Crown className="w-3.5 h-3.5 text-amber-500" />
          <span className="text-xs font-medium text-amber-700">Pro Member</span>
        </div>
        <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <HelpCircle className="w-5 h-5 text-gray-500" />
        </button>
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
          <span className="text-white text-xs font-medium">JD</span>
        </div>
      </div>
    </header>
  );
}
