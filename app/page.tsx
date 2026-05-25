"use client";

import React, { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import { motion, AnimatePresence } from "framer-motion";
import Header from "../components/Header";
import LoadingOverlay from "../components/LoadingOverlay";
import CandlestickChart from "../components/CandlestickChart";
import AIBrainPanel from "../components/AIBrainPanel";
import FundamentalsGrid from "../components/FundamentalsGrid";
import NewsFeed from "../components/NewsFeed";
import PortfolioSandbox from "../components/PortfolioSandbox";
import { fetchStockData, StockDataPayload } from "./actions/fetchStockData";
import { AIAnalysisResult } from "./api/analyze/route";
// Price ticker count-up component using requestAnimationFrame (1.2s duration)
const PriceCountUp = ({ endValue }: { endValue: number }) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    let animationFrameId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / 1200, 1);
      setValue(progress * endValue);

      if (progress < 1) {
        animationFrameId = window.requestAnimationFrame(step);
      }
    };

    animationFrameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animationFrameId);
  }, [endValue]);

  return <span>₹{value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>;
};

// suggested stock data interface
interface SuggestedStockNode {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePct: number;
  sparkline: number[];
}

// Five default suggested stocks with realistic pricing and sparklines
const SUGGESTED_STOCKS: SuggestedStockNode[] = [
  {
    symbol: "NVDA",
    name: "NVIDIA Corp",
    price: 935.10,
    change: 37.52,
    changePct: 4.20,
    sparkline: [880, 892, 888, 905, 912, 908, 921, 915, 928, 935.10]
  },
  {
    symbol: "AAPL",
    name: "Apple Inc.",
    price: 189.43,
    change: 2.32,
    changePct: 1.24,
    sparkline: [186, 185.5, 187, 188.2, 186.5, 187.8, 188.1, 189.0, 188.4, 189.43]
  },
  {
    symbol: "TSLA",
    name: "Tesla Inc.",
    price: 177.20,
    change: -1.52,
    changePct: -0.85,
    sparkline: [182, 180, 179.5, 181, 178, 176.5, 178.2, 176.9, 178.5, 177.20]
  },
  {
    symbol: "MSFT",
    name: "Microsoft Corp",
    price: 415.60,
    change: 4.60,
    changePct: 1.12,
    sparkline: [408, 410, 409.5, 412, 411, 413.5, 414, 413, 414.8, 415.60]
  },
  {
    symbol: "RELIANCE.NS",
    name: "Reliance Industries",
    price: 2870.40,
    change: 26.20,
    changePct: 0.92,
    sparkline: [2820, 2840, 2835, 2855, 2842, 2860, 2858, 2865, 2862, 2870.40]
  }
];

// Three market indices tracked with visual sparklines
const MARKET_INDICES = [
  {
    symbol: "NASDAQ",
    price: "16,920.72",
    change: "+184.20",
    changePct: "+1.10%",
    isPositive: true,
    sparkline: [16600, 16720, 16680, 16810, 16790, 16880, 16840, 16910, 16880, 16920.72]
  },
  {
    symbol: "S&P 500",
    price: "5,304.72",
    change: "+36.85",
    changePct: "+0.70%",
    isPositive: true,
    sparkline: [5220, 5260, 5240, 5280, 5275, 5295, 5288, 5302, 5294, 5304.72]
  },
  {
    symbol: "NIFTY 50",
    price: "22,957.10",
    change: "+182.40",
    changePct: "+0.80%",
    isPositive: true,
    sparkline: [22650, 22780, 22720, 22850, 22810, 22910, 22890, 22940, 22920, 22957.10]
  }
];

// Glowing Neon SVG Sparkline Component
const Sparkline = ({ symbol, points, isPositive }: { symbol: string; points: number[]; isPositive: boolean }) => {
  const width = 120;
  const height = 30;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const spread = max - min === 0 ? 1 : max - min;
  
  // Coordinate calculations
  const coords = points.map((p, idx) => {
    const x = (idx / (points.length - 1)) * width;
    const y = height - ((p - min) / spread) * (height - 4) - 2;
    return { x, y };
  });
  
  const pathD = coords.reduce((acc, c, idx) => {
    return acc + `${idx === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`;
  }, "");
  
  const areaD = `${pathD} L ${width} ${height} L 0 ${height} Z`;
  const strokeColor = isPositive ? "#00FF88" : "#FF3366";
  const gradientId = `grad-${symbol.replace(".", "-")}`;
  
  return (
    <svg width={width} height={height} className="overflow-visible select-none pointer-events-none">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity={0.22} />
          <stop offset="100%" stopColor={strokeColor} stopOpacity={0.0} />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#${gradientId})`} />
      <path
        d={pathD}
        fill="none"
        stroke={strokeColor}
        strokeWidth={1.5}
        style={{
          filter: isPositive 
            ? "drop-shadow(0 0 2.5px rgba(0, 255, 136, 0.5))" 
            : "drop-shadow(0 0 2.5px rgba(255, 51, 102, 0.5))",
        }}
      />
    </svg>
  );
};

// Cybernetic circuit trace background SVGs
const CircuitTraces = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
      {/* Top Left Corner */}
      <svg className="absolute top-0 left-0 w-80 h-80 text-accent-cyan opacity-[0.08]" viewBox="0 0 200 200" fill="none">
        <path d="M10,10 H60 L80,30 H140 L160,50 V100 L180,120 V180" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
        <circle cx="10" cy="10" r="2" fill="currentColor" />
        <circle cx="80" cy="30" r="1.5" fill="currentColor" />
        <circle cx="140" cy="30" r="2" fill="currentColor" />
        <circle cx="180" cy="180" r="2.5" fill="currentColor" className="animate-pulse" />
      </svg>
      {/* Bottom Right Corner */}
      <svg className="absolute bottom-0 right-0 w-80 h-80 text-accent-cyan opacity-[0.08] rotate-180" viewBox="0 0 200 200" fill="none">
        <path d="M10,10 H60 L80,30 H140 L160,50 V100 L180,120 V180" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
        <circle cx="10" cy="10" r="2" fill="currentColor" />
        <circle cx="80" cy="30" r="1.5" fill="currentColor" />
        <circle cx="140" cy="30" r="2" fill="currentColor" />
        <circle cx="180" cy="180" r="2.5" fill="currentColor" className="animate-pulse" />
      </svg>
    </div>
  );
};

export default function Dashboard() {
  const [ticker, setTicker] = useState("");
  const [loading, setLoading] = useState(false);
  const [stockData, setStockData] = useState<StockDataPayload | null>(null);
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  
  // Error states
  const [headerError, setHeaderError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  // Live price fluctuation states (Idea 2)
  const [priceDirection, setPriceDirection] = useState<"UP" | "DOWN" | "STABLE">("STABLE");

  // Grid container reference for GSAP animation
  const gridContainerRef = useRef<HTMLDivElement>(null);

  // Local state search query in Hero state
  const [heroQuery, setHeroQuery] = useState("");

  // Search submission logic
  const handleSearchSubmit = async (symbol: string) => {
    const cleanSymbol = symbol.trim().toUpperCase();
    if (!cleanSymbol) return;

    // Reset error banners
    setHeaderError(null);
    setApiError(null);

    // 1. Check for custom test query triggers
    if (cleanSymbol === "INVALID" || cleanSymbol === "FAIL") {
      setLoading(true);
      setTicker(cleanSymbol);
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setHeaderError("TICKER_NOT_FOUND");
      setLoading(false);
      return;
    }

    if (cleanSymbol === "ERROR") {
      setLoading(true);
      setTicker(cleanSymbol);
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setApiError("AI PIPELINE FAILURE — connection terminated by host node");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setTicker(cleanSymbol);

      // A. Concurrently invoke data ingestion Server Action
      const data = await fetchStockData(cleanSymbol);
      setStockData(data);

      // B. Post variables to Claude AI synthesis route
      const aiResponse = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          symbol: data.symbol,
          candles: data.candles,
          fundamentals: data.fundamentals,
          news: data.news,
        }),
      });

      if (!aiResponse.ok) {
        throw new Error("AI Endpoint failed to compile synthesis");
      }

      const aiData = await aiResponse.json();
      setAiResult(aiData);

    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error("Dashboard error pipeline:", errMsg);
      setApiError("AI ENGINE COMPUTATIONAL FAILURE — check node status and retry");
    } finally {
      setLoading(false);
    }
  };

  // GSAP Entrance Animations
  useEffect(() => {
    if (!loading && stockData && aiResult && gridContainerRef.current) {
      const cards = gridContainerRef.current.querySelectorAll(".dashboard-card");
      if (cards.length > 0) {
        // Kill any ongoing gsap animations to prevent conflicts
        gsap.killTweensOf(cards);
        
        gsap.fromTo(
          cards,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.08,
            ease: "power2.out",
            clearProps: "transform", // Clean inline transforms post animation
          }
        );
      }
    }
  }, [loading, stockData, aiResult]);

  // GSAP Entrance Animations for Landing Page Overview Panels
  useEffect(() => {
    if (!stockData && !loading) {
      const panels = document.querySelectorAll(".landing-panel");
      if (panels.length > 0) {
        gsap.killTweensOf(panels);
        gsap.fromTo(
          panels,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.06,
            ease: "power2.out",
            clearProps: "transform",
          }
        );
      }
    }
  }, [stockData, loading]);

  // Live Ticking Ticker Feed (Idea 2)
  useEffect(() => {
    if (!stockData || loading) return;

    const interval = setInterval(() => {
      // Small random walk: -0.15% to +0.20% fluctuation
      const percentChange = -0.0015 + Math.random() * 0.0035;
      const priceDelta = stockData.currentPrice * percentChange;
      const nextPrice = Math.max(1, stockData.currentPrice + priceDelta);
      
      const nextPriceChange = stockData.priceChange + priceDelta;
      const nextPriceChangePct = (nextPriceChange / (stockData.currentPrice - stockData.priceChange)) * 100;

      // Update priceDirection state to trigger styling indicators
      const direction = priceDelta > 0 ? "UP" : "DOWN";
      setPriceDirection(direction);

      // Clear price direction after 800ms
      setTimeout(() => setPriceDirection("STABLE"), 800);

      setStockData((prev) => {
        if (!prev) return null;
        
        // Append this ticking close price directly to the latest historical candle close price to update indicators in real-time
        const updatedCandles = [...prev.candles];
        if (updatedCandles.length > 0) {
          const lastCandle = { ...updatedCandles[updatedCandles.length - 1] };
          lastCandle.close = Number(nextPrice.toFixed(2));
          lastCandle.high = Math.max(lastCandle.high, lastCandle.close);
          lastCandle.low = Math.min(lastCandle.low, lastCandle.close);
          updatedCandles[updatedCandles.length - 1] = lastCandle;
        }

        return {
          ...prev,
          currentPrice: Number(nextPrice.toFixed(2)),
          priceChange: Number(nextPriceChange.toFixed(2)),
          priceChangePercent: Number(nextPriceChangePct.toFixed(2)),
          candles: updatedCandles,
        };
      });

    }, 2800); // ticks every 2.8s

    return () => clearInterval(interval);
  }, [stockData, loading]);

  // Vintage Cathode CRT Screen Flash on Mount
  useEffect(() => {
    gsap.to("#boot-flash", {
      opacity: 0,
      duration: 0.65,
      ease: "power3.out",
      onComplete: () => {
        const flash = document.getElementById("boot-flash");
        if (flash) {
          flash.style.display = "none";
        }
      }
    });
  }, []);

  return (
    <div className="min-h-screen bg-void relative flex flex-col pt-14 z-10 select-none">
      {/* Cathode CRT Startup Screen Flash - High Intensity Visual */}
      <div
        id="boot-flash"
        className="fixed inset-0 bg-[#e8f4ff] z-[999999] pointer-events-none flex items-center justify-center shadow-[inset_0_0_150px_rgba(0,212,255,0.95)]"
      >
        {/* CRT central horizontal raster line */}
        <div className="w-full h-1 bg-accent-cyan shadow-[0_0_15px_#00d4ff,0_0_30px_#00d4ff]"></div>
      </div>
      
      {/* 1. Header Bar */}
      <Header onSearchSubmit={handleSearchSubmit} loading={loading} error={headerError} />

      {/* 2. Loading state Overlay */}
      {loading && <LoadingOverlay ticker={ticker} />}

      {/* 3. API Pipeline Failure Banner - Section 4 Specs */}
      {apiError && (
        <div className="w-full bg-accent-red/8 border-b border-accent-red px-6 py-2.5 font-rajdhani font-semibold text-xs text-accent-red tracking-[0.15em] uppercase text-center animate-pulse z-40">
          ⚠ {apiError}
        </div>
      )}

      {/* Main Viewport Container */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto p-6 md:p-8 flex flex-col relative z-20">
        
        <AnimatePresence mode="wait">
          {/* HERO / DEFAULT STATE (No stock searched yet) */}
          {!stockData && !loading && (
            <motion.div
              key="landing"
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: {
                    staggerChildren: 0.08,
                  },
                },
                exit: {
                  opacity: 0,
                  y: -15,
                  transition: { duration: 0.25, ease: "easeOut" },
                },
              }}
              className="flex-1 flex flex-col space-y-7 relative py-2 z-10 select-none"
            >
              <CircuitTraces />

              {/* Glowing Hero Title and Ingestion Search Deck */}
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 22 } },
                }}
                className="landing-panel text-center z-10 w-full max-w-[620px] mx-auto px-6 py-8 rounded-[4px] border border-border-dim/40 bg-surface/50 backdrop-blur-sm shadow-[0_0_30px_rgba(0,0,0,0.5)]"
              >
                <span className="w-3.5 h-3.5 mx-auto mb-3 bg-accent-cyan shadow-glow-cyan animate-pulse-glow block rounded-[1px]" style={{ boxShadow: 'var(--glow-cyan)' }}></span>
                
                <h1 className="font-orbitron font-bold text-[20px] tracking-[0.2em] text-accent-cyan uppercase mb-2">
                  ANALYZE. SYNTHESIZE. DECIDE.
                </h1>
                
                <p className="font-rajdhani text-[12px] font-semibold text-text-secondary tracking-[0.15em] uppercase mb-6">
                  DEPLOY THE AI PIPELINE ON ANY SYMBOL OR DIRECTLY SELECT SECURE NODES
                </p>

                {/* Central Search Form */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (heroQuery.trim()) handleSearchSubmit(heroQuery);
                  }}
                  className="w-full relative flex items-center"
                >
                  <input
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="ENTER SYMBOL (e.g. AAPL, TSLA, RELIANCE)..."
                    className="w-full bg-surface border border-border-dim focus:border-accent-cyan focus:outline-none rounded-[4px] py-3 pl-5 pr-20 text-text-primary placeholder:text-text-dim/60 font-jetbrains text-sm tracking-widest uppercase transition-all duration-300 focus:shadow-[0_0_15px_rgba(0,212,255,0.25)]"
                  />
                  <motion.button
                    whileHover={{ scale: 1.05, boxShadow: "0 0 10px rgba(0, 212, 255, 0.4)" }}
                    whileTap={{ scale: 0.95 }}
                    type="submit"
                    title="Search Ticker"
                    className="absolute right-2 bg-accent-cyan/10 border border-accent-cyan/40 hover:border-accent-cyan hover:bg-accent-cyan/20 text-accent-cyan font-rajdhani font-semibold text-[11px] tracking-[0.15em] uppercase px-4 py-1.5 rounded-[2px] transition-all duration-200"
                  >
                    DEPLOY
                  </motion.button>
                </form>
              </motion.div>

              {/* SUGGESTED STOCK NODES */}
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 22 } },
                }}
                className="landing-panel flex flex-col space-y-3 z-10"
              >
                <div className="flex items-center space-x-3">
                  <h2 className="font-rajdhani text-[11px] font-bold tracking-[0.2em] text-text-secondary uppercase whitespace-nowrap">
                    SUGGESTED INTEL NODES
                  </h2>
                  <div className="flex-1 h-[1px] bg-border-dim/55"></div>
                </div>

                {/* 5-Column suggested tickers grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5 w-full">
                  {SUGGESTED_STOCKS.map((stock, sIdx) => {
                    const isUp = stock.change >= 0;
                    return (
                      <motion.div
                        key={stock.symbol}
                        onClick={() => handleSearchSubmit(stock.symbol)}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          type: "spring",
                          stiffness: 260,
                          damping: 20,
                          delay: sIdx * 0.04,
                        }}
                        whileHover={{
                          y: -5,
                          scale: 1.012,
                          borderColor: "var(--border-glow)",
                          boxShadow: "var(--glow-cyan)",
                        }}
                        whileTap={{ scale: 0.985 }}
                        className="dashboard-card p-4.5 cursor-pointer group flex flex-col justify-between h-[155px]"
                      >
                        <div className="flex justify-between items-start">
                          <div className="min-w-0 pr-1">
                            <div className="font-orbitron font-semibold text-sm tracking-wide text-text-primary group-hover:text-accent-cyan transition-colors duration-200 truncate">
                              {stock.symbol}
                            </div>
                            <div className="font-rajdhani text-[10px] font-bold text-text-secondary tracking-wider truncate uppercase">
                              {stock.name}
                            </div>
                          </div>
                          {/* Glowing Change badge */}
                          <span className={`font-jetbrains text-[10px] font-bold px-1.5 py-0.5 rounded-[2px] bg-void border shrink-0 ${
                            isUp 
                              ? "border-accent-green/30 text-accent-green bg-accent-green/5" 
                              : "border-accent-red/30 text-accent-red bg-accent-red/5"
                          }`}>
                            {isUp ? "▲" : "▼"}{Math.abs(stock.changePct).toFixed(2)}%
                          </span>
                        </div>

                        {/* Mini SVG Sparkline Spark-graph */}
                        <div className="py-2.5 flex justify-center items-center h-10 overflow-hidden">
                          <Sparkline symbol={stock.symbol} points={stock.sparkline} isPositive={isUp} />
                        </div>

                        <div className="flex justify-between items-end border-t border-border-dim/40 pt-2 min-w-0">
                          <span className="font-jetbrains text-[13px] text-text-primary font-medium shrink-0">
                            ₹{stock.price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                          </span>
                          <span className="font-rajdhani text-[9px] font-semibold text-accent-cyan opacity-0 group-hover:opacity-100 tracking-[0.1em] uppercase transition-all duration-200 truncate pl-1">
                            DEPLOY CONSOLE ↵
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>

              {/* GLOBAL INDEX TELEMETRY */}
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 22 } },
                }}
                className="landing-panel flex flex-col space-y-3 z-10"
              >
                <div className="flex items-center space-x-3">
                  <h2 className="font-rajdhani text-[11px] font-bold tracking-[0.2em] text-text-secondary uppercase whitespace-nowrap">
                    GLOBAL TELEMETRY PULSE
                  </h2>
                  <div className="flex-1 h-[1px] bg-border-dim/55"></div>
                </div>

                {/* 3-Column index grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 w-full">
                  {MARKET_INDICES.map((idx, mIdx) => (
                    <motion.div
                      key={idx.symbol}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 20,
                        delay: mIdx * 0.05,
                      }}
                      whileHover={{
                        y: -4,
                        scale: 1.01,
                        borderColor: "var(--border-glow)",
                        boxShadow: "var(--glow-cyan)",
                      }}
                      whileTap={{ scale: 0.99 }}
                      className="bg-surface/60 border border-border-dim rounded-[4px] px-5 py-4 flex items-center justify-between cursor-pointer transition-colors duration-200 hover:bg-elevated/40"
                    >
                      <div>
                        <div className="font-rajdhani text-[10px] font-bold text-text-secondary tracking-[0.15em] uppercase">
                          {idx.symbol}
                        </div>
                        <div className="font-jetbrains font-semibold text-[15px] text-text-primary mt-0.5">
                          {idx.price}
                        </div>
                      </div>
                      
                      {/* Sparkline & Badge inline */}
                      <div className="flex items-center space-x-4">
                        <Sparkline symbol={idx.symbol} points={idx.sparkline} isPositive={idx.isPositive} />
                        <div className="flex flex-col text-right">
                          <span className="font-jetbrains font-semibold text-xs text-accent-green">
                            {idx.change}
                          </span>
                          <span className="font-rajdhani text-[9px] text-text-secondary uppercase tracking-wider">
                            {idx.changePct}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

            </motion.div>
          )}

          {/* ACTIVE DASHBOARD RENDER STAGE */}
          {stockData && aiResult && !loading && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: "easeInOut" }}
              ref={gridContainerRef}
              className="w-full flex flex-col space-y-6"
            >
              
              {/* STAGE HEADER (Stock Name & Info) */}
              <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-border-dim pb-4 space-y-2 md:space-y-0 select-none">
                <div>
                  <div className="flex items-center space-x-3">
                    <h1 className="font-orbitron font-semibold text-[26px] tracking-wide text-text-primary">
                      {stockData.companyName.toUpperCase()}
                    </h1>
                    <span className="font-rajdhani text-[10px] font-bold text-text-secondary tracking-[0.15em] border border-border-dim px-2.5 py-0.5 rounded-[2px] uppercase select-none">
                      {stockData.exchange}:{stockData.symbol}
                    </span>
                  </div>
                  
                  {/* Live Count-Up Price Display */}
                  <div className="flex items-baseline space-x-3 mt-1">
                    <span className={`font-jetbrains font-bold text-[38px] tracking-tighter transition-all duration-300 ${
                      priceDirection === "UP"
                        ? "text-accent-green"
                        : priceDirection === "DOWN"
                        ? "text-accent-red"
                        : "text-text-primary"
                    }`}>
                      <PriceCountUp endValue={stockData.currentPrice} />
                    </span>
                    
                    {/* Delta indicator */}
                    <span className={`font-jetbrains font-semibold text-lg flex items-center ${
                      stockData.priceChange >= 0 ? "text-accent-green" : "text-accent-red"
                    }`}>
                      {stockData.priceChange >= 0 ? "▲" : "▼"}{stockData.priceChange >= 0 ? "+" : ""}{stockData.priceChange.toFixed(2)} ({stockData.priceChangePercent >= 0 ? "+" : ""}{stockData.priceChangePercent.toFixed(2)}%)
                    </span>
                  </div>
                </div>

                {/* Status stamp */}
                <div className="font-rajdhani text-[11px] font-bold tracking-[0.18em] text-text-dim text-right uppercase">
                  QUANT FEED STATUS: ONLINE
                </div>
              </div>

              {/* 70/30 GRID COLUMN SPLIT LAYOUT */}
              <div className="grid grid-cols-1 xl:grid-cols-[1fr_0.43fr] gap-4 items-start w-full">
                
                {/* LEFT COLUMN: Candlestick price chart */}
                <div className="w-full flex flex-col">
                  <CandlestickChart
                    candles={stockData.candles}
                    support={aiResult.support}
                    resistance={aiResult.resistance}
                  />
                </div>

                {/* RIGHT COLUMN: AI Brain Panel summary card stack */}
                <div className="w-full">
                  <AIBrainPanel aiResult={aiResult} />
                </div>

              </div>

              {/* WHAT-IF STRESS PORTFOLIO SANDBOX PANEL (Idea 5) */}
              <div className="w-full pt-2">
                <PortfolioSandbox
                  symbol={stockData.symbol}
                  fundamentals={stockData.fundamentals}
                />
              </div>

              {/* BOTTOM CONTEXT SECTION (Fundamentals & News stacks) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full pt-4 pb-10 border-t border-border-dim/40">
                {/* Fundamentals Grid */}
                <FundamentalsGrid fundamentals={stockData.fundamentals} />
                
                {/* Recent news stack */}
                <NewsFeed news={stockData.news} />
              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </main>
    </div>
  );
}
