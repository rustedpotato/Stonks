"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface AIResult {
  summary: string;
  sentiment: "Highly Bullish" | "Bullish" | "Neutral" | "Bearish" | "Highly Bearish";
  confidence: number;
  support: number;
  resistance: number;
  recommendation: "YES" | "NO";
}

interface AIBrainPanelProps {
  aiResult: AIResult;
}

// 1. Math Count-Up Animation Component using requestAnimationFrame
interface CountUpProps {
  endValue: number;
  duration?: number;
}

const CountUp = ({ endValue, duration = 1200 }: CountUpProps) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    let animationFrameId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setValue(progress * endValue);

      if (progress < 1) {
        animationFrameId = window.requestAnimationFrame(step);
      }
    };

    animationFrameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animationFrameId);
  }, [endValue, duration]);

  return <span>₹{value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>;
};

// 2. Typewriter Text Streaming Animation Component
interface TypewriterProps {
  text: string;
  speed?: number;
}

const TypewriterText = ({ text, speed = 25 }: TypewriterProps) => {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    setDisplayedText(""); // Reset text on active value change
    if (!text) return;

    let index = 0;
    const interval = setInterval(() => {
      setDisplayedText((prev) => prev + text.charAt(index));
      index++;
      if (index >= text.length) {
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  return <div className="leading-[1.7] whitespace-pre-wrap">{displayedText}</div>;
};

// 3. Main AIBrainPanel component
export default function AIBrainPanel({ aiResult }: AIBrainPanelProps) {
  const { summary, sentiment, confidence, support, resistance, recommendation } = aiResult;

  // Retrieve sentiment configuration for LED gauge and glows
  const getSentimentConfig = (sent: string) => {
    switch (sent) {
      case "Highly Bullish":
        return {
          dots: 5,
          color: "#00FF88",
          textColor: "text-accent-green",
          label: "HIGHLY BULLISH",
          glowAnim: "pulse-glow-green",
        };
      case "Bullish":
        return {
          dots: 4,
          color: "#00FF88",
          textColor: "text-accent-green",
          label: "BULLISH",
          glowAnim: "pulse-glow-green",
        };
      case "Neutral":
        return {
          dots: 3,
          color: "#FFB800",
          textColor: "text-accent-amber",
          label: "NEUTRAL",
          glowAnim: "pulse-glow-amber",
        };
      case "Bearish":
        return {
          dots: 2,
          color: "#FF3366",
          textColor: "text-accent-red",
          label: "BEARISH",
          glowAnim: "pulse-glow-red",
        };
      case "Highly Bearish":
        return {
          dots: 1,
          color: "#FF3366",
          textColor: "text-accent-red",
          label: "HIGHLY BEARISH",
          glowAnim: "pulse-glow-red",
        };
      default:
        return {
          dots: 3,
          color: "#FFB800",
          textColor: "text-accent-amber",
          label: "NEUTRAL",
          glowAnim: "pulse-glow-amber",
        };
    }
  };

  const config = getSentimentConfig(sentiment);

  return (
    <div className="flex flex-col space-y-3.5 w-full">
      
      {/* CARD 1: AI Sentiment Score */}
      <div
        className="dashboard-card p-5 pl-6 border-l-[3px] flex flex-col justify-between"
        style={{
          borderLeftColor: config.color,
          animation: `${config.glowAnim} 3s ease-in-out infinite`,
        }}
      >
        <h2 className="font-rajdhani text-[11px] font-bold tracking-[0.2em] text-text-secondary uppercase mb-3">
          AI SENTIMENT VERDICT
        </h2>
        
        <div className="flex items-center justify-between">
          {/* LED dots gauge */}
          <div className="flex items-center space-x-1.5">
            {[1, 2, 3, 4, 5].map((dotIndex) => {
              const isFilled = dotIndex <= config.dots;
              return (
                <motion.svg
                  key={dotIndex}
                  width="10"
                  height="10"
                  viewBox="0 0 10 10"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 350,
                    damping: 15,
                    delay: dotIndex * 0.07, // Staggered spring popup pops!
                  }}
                >
                  <circle
                    cx="5"
                    cy="5"
                    r="4.5"
                    fill={isFilled ? config.color : "transparent"}
                    stroke={config.color}
                    strokeWidth={1}
                    className="transition-colors duration-300"
                  />
                </motion.svg>
              );
            })}
            <span className={`font-orbitron font-semibold text-[15px] pl-3 tracking-wide ${config.textColor}`}>
              {config.label}
            </span>
          </div>

          {/* Glowing Decision Badge */}
          <div className="flex flex-col items-end shrink-0 pl-4">
            <span className="font-rajdhani text-[8px] font-bold text-text-secondary tracking-widest uppercase mb-1">
              DECISION
            </span>
            <span className={`font-orbitron font-bold text-[11px] px-2.5 py-1 rounded-[2px] border tracking-wider ${
              recommendation === "YES"
                ? "border-accent-green/50 text-accent-green bg-accent-green/10 shadow-[0_0_10px_rgba(0,255,136,0.15)]"
                : "border-accent-red/50 text-accent-red bg-accent-red/10 shadow-[0_0_10px_rgba(255,51,102,0.15)]"
            }`}>
              {recommendation === "YES" ? "YES // INVEST" : "NO // AVOID"}
            </span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-border-dim/40 flex items-center justify-between">
          <span className="font-rajdhani text-[10px] tracking-wider text-text-secondary uppercase">
            CONFIDENCE SCORE:
          </span>
          <span className="font-jetbrains font-bold text-xs text-text-primary">
            {confidence}%
          </span>
        </div>
      </div>

      {/* CARD 2: AI Market Summary */}
      <div className="dashboard-card p-5 pl-6 flex flex-col relative">
        <h2 className="font-rajdhani text-[11px] font-bold tracking-[0.2em] text-text-secondary uppercase mb-3">
          AI ANALYSIS SYNTHESIS
        </h2>
        <div className="w-full h-[1px] bg-border-dim mb-4"></div>

        {/* Scrollable text box */}
        <div className="font-inter text-[13px] text-text-primary/95 max-h-[220px] overflow-y-auto custom-scrollbar pr-2 mb-6">
          <TypewriterText text={summary} />
        </div>

        {/* Brand stamp footer */}
        <div className="absolute bottom-3 right-5 font-rajdhani text-[10px] font-semibold text-text-dim/80 tracking-wider flex items-center space-x-1 uppercase">
          <span>Powered by Claude Sonnet</span>
          <span className="text-accent-cyan animate-pulse">⚡</span>
        </div>
      </div>

      {/* CARD 3: Key Technical Levels */}
      <div className="dashboard-card p-5 pl-6 flex flex-col">
        <h2 className="font-rajdhani text-[11px] font-bold tracking-[0.2em] text-text-secondary uppercase mb-3">
          KEY TECHNICAL LEVELS
        </h2>
        <div className="w-full h-[1px] bg-border-dim mb-4"></div>

        <div className="flex flex-col space-y-4">
          {/* Support Level */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-accent-green font-bold text-xs select-none">▼</span>
              <span className="font-rajdhani text-[11px] font-bold text-text-secondary tracking-[0.15em] uppercase">
                AI SUPPORT
              </span>
            </div>
            <div className="font-jetbrains font-bold text-[17px] text-accent-green tracking-wide">
              <CountUp endValue={support} />
            </div>
          </div>

          {/* Resistance Level */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-accent-violet font-bold text-xs select-none">▲</span>
              <span className="font-rajdhani text-[11px] font-bold text-text-secondary tracking-[0.15em] uppercase">
                AI RESISTANCE
              </span>
            </div>
            <div className="font-jetbrains font-bold text-[17px] text-accent-violet tracking-wide">
              <CountUp endValue={resistance} />
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
