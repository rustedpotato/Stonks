"use client";

import React from "react";
import { Fundamentals } from "../app/actions/fetchStockData";

interface FundamentalsGridProps {
  fundamentals: Fundamentals;
}

export default function FundamentalsGrid({ fundamentals }: FundamentalsGridProps) {
  const metrics = [
    { label: "MARKET CAP", value: fundamentals.marketCap },
    { label: "P/E RATIO", value: fundamentals.peRatio },
    { label: "52-WEEK HIGH", value: fundamentals.week52High },
    { label: "52-WEEK LOW", value: fundamentals.week52Low },
    { label: "REVENUE GROWTH (YOY)", value: fundamentals.revenueGrowth },
    { label: "EPS (TTM)", value: fundamentals.eps },
  ];

  return (
    <div className="w-full flex flex-col space-y-4">
      {/* Ruled Cyber Header */}
      <div className="flex items-center space-x-4">
        <h2 className="font-rajdhani text-[11px] font-bold tracking-[0.2em] text-text-secondary uppercase whitespace-nowrap">
          FUNDAMENTAL DATA
        </h2>
        <div className="flex-1 h-[1px] bg-border-dim"></div>
      </div>

      {/* Responsive Grid (2x3 on large screens, collapses to 3x2 on tablet, wraps fully on mobile) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((m, idx) => (
          <div
            key={idx}
            className="bg-surface border border-border-dim rounded-[4px] px-6 py-5 flex flex-col justify-between transition-all duration-200 hover:border-accent-cyan hover:bg-elevated hover:shadow-[0_0_12px_rgba(0,212,255,0.15)] group"
          >
            <span className="font-rajdhani text-[10px] font-semibold text-text-secondary tracking-[0.15em] uppercase mb-2 group-hover:text-accent-cyan transition-colors duration-200">
              {m.label}
            </span>
            <span className="font-jetbrains font-semibold text-lg text-text-primary">
              {m.value || "N/A"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
