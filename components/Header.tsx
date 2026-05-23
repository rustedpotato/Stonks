"use client";

import React, { useState } from "react";
import { Search, Settings } from "lucide-react";

interface HeaderProps {
  onSearchSubmit: (ticker: string) => void;
  loading: boolean;
  error?: string | null;
}

export default function Header({ onSearchSubmit, loading, error }: HeaderProps) {
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanQuery = query.trim().toUpperCase();
    if (cleanQuery && !loading) {
      onSearchSubmit(cleanQuery);
    }
  };

  return (
    <header className="fixed top-0 left-0 w-full h-14 bg-[#020810]/92 backdrop-blur-md border-b border-border-dim z-50 flex items-center justify-between px-6">
      {/* Brand Logo - Left Aligned */}
      <div className="flex items-center space-x-2 select-none cursor-pointer" onClick={() => window.location.reload()}>
        <span className="w-2.5 h-2.5 bg-accent-green shadow-glow-green animate-pulse-glow" style={{ boxShadow: 'var(--glow-green)' }}></span>
        <span className="font-orbitron font-bold text-lg tracking-[0.15em] text-accent-cyan">
          ΣTOCKPULSE AI
        </span>
      </div>

      {/* Center Aligned Search Bar */}
      <form onSubmit={handleSubmit} className="relative w-full max-w-[480px] hidden md:block">
        <div className="relative flex flex-col justify-center">
          <div className="relative flex items-center">
            {/* Search Icon */}
            <Search className="absolute left-4 w-4.5 h-4.5 text-accent-cyan opacity-80" />
            
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={loading}
              placeholder="ENTER TICKER SYMBOL (e.g. TSLA, AAPL)..."
              className={`w-full bg-surface border rounded-[4px] py-2.5 pl-12 pr-32 text-text-primary placeholder:text-text-dim/60 font-jetbrains text-sm tracking-wide transition-all duration-300 focus:outline-none focus:shadow-[0_0_12px_rgba(0,212,255,0.2)] disabled:opacity-50 disabled:cursor-not-allowed ${
                error ? "border-accent-red" : "border-border-dim focus:border-accent-cyan"
              }`}
            />

            {/* Keyboard shortcut hint */}
            <div className="absolute right-4 font-rajdhani text-[11px] font-semibold uppercase tracking-wider text-text-dim pointer-events-none select-none flex items-center space-x-1">
              <span>ENTER</span>
              <span className="font-sans text-xs">↵</span>
            </div>
          </div>

          {/* Invalid Ticker Red Inline Error - Section 4 Specs */}
          {error && (
            <div className="absolute top-[46px] left-2 font-rajdhani font-medium text-xs text-accent-red tracking-wider animate-pulse uppercase">
              ⚠ TICKER NOT FOUND — verify symbol and retry
            </div>
          )}
        </div>
      </form>

      {/* Settings gear - Right Aligned */}
      <button
        type="button"
        title="Terminal Settings"
        className="p-1.5 border border-border-dim rounded-[2px] bg-transparent text-accent-cyan transition-all duration-200 hover:border-accent-cyan hover:shadow-glow-cyan focus:outline-none"
      >
        <Settings className="w-4.5 h-4.5" />
      </button>
    </header>
  );
}
