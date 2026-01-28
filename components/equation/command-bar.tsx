"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, ChevronDown, TrendingUp, Building2, Coins, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { searchStocks, TOTAL_STOCKS, type StockInfo } from "@/lib/stock-data";

interface CommandBarProps {
  onRunAgent: (query: string) => void;
  onSelectTicker: (ticker: string) => void;
  isLoading?: boolean;
}

function getTypeIcon(type: string) {
  switch (type) {
    case "ETF":
      return <TrendingUp className="w-4 h-4 text-purple-500" />;
    case "Crypto":
      return <Coins className="w-4 h-4 text-orange-500" />;
    case "Index":
      return <TrendingUp className="w-4 h-4 text-green-500" />;
    default:
      return <Building2 className="w-4 h-4 text-blue-500" />;
  }
}

function getTypeColor(type: string) {
  switch (type) {
    case "ETF":
      return "bg-purple-100 text-purple-700";
    case "Crypto":
      return "bg-orange-100 text-orange-700";
    case "Index":
      return "bg-green-100 text-green-700";
    default:
      return "bg-blue-100 text-blue-700";
  }
}

export function CommandBar({ onRunAgent, onSelectTicker, isLoading }: CommandBarProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<StockInfo[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.length > 0) {
      setSearching(true);
      const timer = setTimeout(() => {
        const results = searchStocks(query, 10);
        setSuggestions(results);
        setShowSuggestions(results.length > 0);
        setSelectedIndex(-1);
        setSearching(false);
      }, 50);
      return () => clearTimeout(timer);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
      setSearching(false);
    }
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onRunAgent(query);
      setShowSuggestions(false);
    }
  };

  const handleSelectSuggestion = (suggestion: StockInfo) => {
    setQuery(suggestion.symbol);
    setShowSuggestions(false);
    onSelectTicker(suggestion.symbol);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions) {
      if (e.key === "Enter" && query.trim()) {
        // Check if it matches a ticker
        const exactMatch = suggestions.find(
          s => s.symbol.toLowerCase() === query.toLowerCase()
        );
        if (exactMatch) {
          e.preventDefault();
          handleSelectSuggestion(exactMatch);
        }
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0 && suggestions[selectedIndex]) {
          handleSelectSuggestion(suggestions[selectedIndex]);
        } else if (suggestions.length > 0) {
          // Select first suggestion if none selected
          handleSelectSuggestion(suggestions[0]);
        }
        break;
      case "Escape":
        setShowSuggestions(false);
        break;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="w-full max-w-2xl mx-auto relative"
    >
      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-xl shadow-xl border border-gray-100 p-2">
          <div className="flex items-center gap-3">
            <div className="pl-3">
              <Search className="w-5 h-5 text-gray-400" />
            </div>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => query.length > 0 && suggestions.length > 0 && setShowSuggestions(true)}
              placeholder={`Search ${TOTAL_STOCKS.toLocaleString()}+ stocks, ETFs, crypto...`}
              className="flex-1 py-3 px-1 text-[15px] text-gray-800 placeholder:text-gray-400 focus:outline-none bg-transparent"
            />
            {searching && (
              <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
            )}
            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {isLoading ? "Running..." : "Run Agent"}
            </button>
          </div>
        </div>
      </form>

      {/* Autocomplete Suggestions Dropdown */}
      <AnimatePresence>
        {showSuggestions && suggestions.length > 0 && (
          <motion.div
            ref={suggestionsRef}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-50"
          >
            <div className="px-3 py-2 border-b border-gray-100 bg-gray-50/50">
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                {suggestions.length} Results Found
              </span>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {suggestions.map((suggestion, index) => (
                <button
                  key={`${suggestion.symbol}-${suggestion.exchange}`}
                  type="button"
                  onClick={() => handleSelectSuggestion(suggestion)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                    index === selectedIndex
                      ? "bg-blue-50"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden">
                    <img
                      src={`https://logo.clearbit.com/${suggestion.symbol.replace(/[-.].*$/, '').toLowerCase()}.com`}
                      alt=""
                      className="w-7 h-7 object-contain"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        target.parentElement!.innerHTML = `<span class="text-sm font-bold text-gray-400">${suggestion.symbol[0]}</span>`;
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">
                        {suggestion.symbol}
                      </span>
                      <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${getTypeColor(suggestion.type)}`}>
                        {suggestion.type}
                      </span>
                      <span className="text-xs text-gray-400">
                        {suggestion.exchange}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 truncate">
                      {suggestion.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {getTypeIcon(suggestion.type)}
                    <span className="text-xs text-blue-600 font-medium">
                      View
                    </span>
                  </div>
                </button>
              ))}
            </div>
            <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
              <p className="text-xs text-gray-400">
                Press <kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-gray-600 font-mono">Enter</kbd> to view details, 
                <kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-gray-600 font-mono ml-1">↑↓</kbd> to navigate
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-2 mt-3 px-1">
        <span className="text-sm text-gray-500">Recent Searches:</span>
        <button 
          onClick={() => onSelectTicker("AAPL")}
          className="text-sm text-gray-700 hover:text-blue-600 transition-colors"
        >
          AAPL Earnings
        </button>
        <span className="text-gray-400">,</span>
        <button 
          onClick={() => setQuery("Fed Minutes")}
          className="text-sm text-gray-700 hover:text-blue-600 transition-colors"
        >
          Fed Minutes
        </button>
        <ChevronDown className="w-4 h-4 text-gray-400" />
      </div>
    </motion.div>
  );
}
