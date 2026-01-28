"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface WatchlistStock {
  symbol: string;
  name: string;
  addedAt: string;
}

interface WatchlistContextType {
  watchlist: WatchlistStock[];
  addToWatchlist: (symbol: string, name: string) => void;
  removeFromWatchlist: (symbol: string) => void;
  isInWatchlist: (symbol: string) => boolean;
  toast: { message: string; visible: boolean };
}

const WatchlistContext = createContext<WatchlistContextType | undefined>(undefined);

export function WatchlistProvider({ children }: { children: ReactNode }) {
  const [watchlist, setWatchlist] = useState<WatchlistStock[]>([]);
  const [toast, setToast] = useState({ message: "", visible: false });

  // Load watchlist from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("equation-watchlist");
    if (saved) {
      setWatchlist(JSON.parse(saved));
    }
  }, []);

  // Save watchlist to localStorage when it changes
  useEffect(() => {
    localStorage.setItem("equation-watchlist", JSON.stringify(watchlist));
  }, [watchlist]);

  const showToast = (message: string) => {
    setToast({ message, visible: true });
    setTimeout(() => setToast({ message: "", visible: false }), 3000);
  };

  const addToWatchlist = (symbol: string, name: string) => {
    if (!isInWatchlist(symbol)) {
      setWatchlist((prev) => [
        ...prev,
        {
          symbol,
          name,
          addedAt: new Date().toISOString(),
        },
      ]);
      showToast(`${name} (${symbol}) added to watchlist`);
    }
  };

  const removeFromWatchlist = (symbol: string) => {
    const stock = watchlist.find((s) => s.symbol === symbol);
    setWatchlist((prev) => prev.filter((s) => s.symbol !== symbol));
    if (stock) {
      showToast(`${stock.name} removed from watchlist`);
    }
  };

  const isInWatchlist = (symbol: string) => {
    return watchlist.some((s) => s.symbol === symbol);
  };

  return (
    <WatchlistContext.Provider
      value={{ watchlist, addToWatchlist, removeFromWatchlist, isInWatchlist, toast }}
    >
      {children}
    </WatchlistContext.Provider>
  );
}

export function useWatchlist() {
  const context = useContext(WatchlistContext);
  if (!context) {
    throw new Error("useWatchlist must be used within a WatchlistProvider");
  }
  return context;
}
