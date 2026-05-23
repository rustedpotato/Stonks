"use client";

import React from "react";
import { motion } from "framer-motion";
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

  // Heuristic evaluation to decide whether to "pour money" or "avoid" based on fundamentals
  const getFundamentalOutcome = () => {
    let score = 0;
    
    // 1. Evaluate P/E Ratio
    const pe = parseFloat(String(fundamentals.peRatio).replace(/[^0-9.-]/g, ""));
    if (!isNaN(pe)) {
      if (pe > 0 && pe < 15) {
        score += 2; // Highly undervalued
      } else if (pe >= 15 && pe < 30) {
        score += 1; // Fair value
      } else if (pe >= 30 && pe < 65) {
        score += 0.5; // High growth evaluation
      } else if (pe >= 65 || pe <= 0) {
        score -= 1; // Overvalued or negative earnings
      }
    }
    
    // 2. Evaluate Revenue Growth (YOY)
    const growth = parseFloat(String(fundamentals.revenueGrowth).replace(/[^0-9.-]/g, ""));
    if (!isNaN(growth)) {
      if (growth > 15) {
        score += 2; // Explosive growth
      } else if (growth > 5) {
        score += 1; // Solid expansion
      } else if (growth >= 0) {
        score += 0.5; // Consolidation
      } else {
        score -= 1.5; // Declining business model
      }
    }
    
    // 3. Evaluate EPS
    const epsVal = parseFloat(String(fundamentals.eps).replace(/[^0-9.-]/g, ""));
    if (!isNaN(epsVal)) {
      if (epsVal > 5) {
        score += 1.5; // Highly profitable
      } else if (epsVal > 0) {
        score += 0.5; // Profitable
      } else {
        score -= 1.5; // Operating at a loss
      }
    }
    
    // Verdict rules
    if (score >= 3) {
      return {
        decision: "POUR MONEY",
        verdict: "Strong fundamentals detected. High YoY revenue expansion, positive EPS accumulation, and excellent P/E parameters indicate a strong structural value alignment.",
        color: "var(--accent-green)",
        bg: "rgba(0, 255, 136, 0.04)",
        border: "rgba(0, 255, 136, 0.35)",
        shadow: "0 0 15px rgba(0, 255, 136, 0.15)",
        icon: "⚡"
      };
    } else if (score >= 1) {
      return {
        decision: "MODERATE INTEREST",
        verdict: "Consolidated metrics in force. Steady EPS profitability and standard valuations suggest defensive, gradual asset accumulation is appropriate.",
        color: "var(--accent-cyan)",
        bg: "rgba(0, 212, 255, 0.04)",
        border: "rgba(0, 212, 255, 0.35)",
        shadow: "0 0 15px rgba(0, 212, 255, 0.15)",
        icon: "🛡️"
      };
    } else {
      return {
        decision: "AVOID / PASS",
        verdict: "Weak fundamental signals observed. Declining revenue structures, highly extended valuation multiples, or operating losses warn of distribution risk.",
        color: "var(--accent-red)",
        bg: "rgba(255, 51, 102, 0.04)",
        border: "rgba(255, 51, 102, 0.35)",
        shadow: "0 0 15px rgba(255, 51, 102, 0.15)",
        icon: "⚠️"
      };
    }
  };

  const outcome = getFundamentalOutcome();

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
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              type: "spring",
              stiffness: 250,
              damping: 20,
              delay: idx * 0.05, // Staggered loading card slides!
            }}
            whileHover={{ 
              y: -4, 
              borderColor: "var(--border-glow)",
              boxShadow: "var(--glow-cyan)",
            }}
            whileTap={{ scale: 0.985 }}
            className="bg-surface border border-border-dim rounded-[4px] px-6 py-5 flex flex-col justify-between cursor-pointer transition-colors duration-200 hover:bg-elevated group"
          >
            <span className="font-inter text-[11px] font-bold text-text-secondary tracking-wider uppercase mb-2 group-hover:text-accent-cyan transition-colors duration-200">
              {m.label}
            </span>
            <span className="font-jetbrains font-bold text-xl text-text-primary tracking-wide">
              {m.value || "N/A"}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Fundamental Outcome Verdict Banner */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          type: "spring",
          stiffness: 250,
          damping: 22,
          delay: 0.35
        }}
        className="w-full rounded-[4px] border p-4.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-1.5 transition-all duration-200"
        style={{
          backgroundColor: outcome.bg,
          borderColor: outcome.border,
          boxShadow: outcome.shadow
        }}
      >
        <div className="flex items-start space-x-3.5">
          <span className="text-xl shrink-0 mt-0.5" style={{ color: outcome.color }}>
            {outcome.icon}
          </span>
          <div className="flex flex-col space-y-1">
            <span className="font-rajdhani text-[10px] font-bold text-text-secondary tracking-[0.2em] uppercase">
              QUANT OUTCOME SUMMARY
            </span>
            <p className="font-inter text-xs text-text-primary/90 leading-relaxed max-w-[580px]">
              {outcome.verdict}
            </p>
          </div>
        </div>

        {/* Outcome Decision Stamp */}
        <div className="flex flex-col items-start sm:items-end justify-center shrink-0">
          <span className="font-rajdhani text-[8px] font-bold text-text-secondary tracking-[0.18em] uppercase mb-1">
            FUNDAMENTALS POSTURE
          </span>
          <span
            className="font-orbitron font-bold text-[11.5px] px-3.5 py-1.5 rounded-[2px] tracking-widest border"
            style={{
              borderColor: outcome.border,
              color: outcome.color,
              backgroundColor: "rgba(2, 8, 16, 0.45)"
            }}
          >
            {outcome.decision}
          </span>
        </div>
      </motion.div>
    </div>
  );
}
