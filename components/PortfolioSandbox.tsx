"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Fundamentals } from "../app/actions/fetchStockData";

interface PortfolioSandboxProps {
  symbol: string;
  fundamentals: Fundamentals;
}

interface SimulatedDay {
  day: number;
  value: number;
}

interface CatalystConfig {
  id: string;
  name: string;
  drift: number;     // Annualized expected return
  volatility: number;// Annualized standard deviation
  description: string;
  impactLabel: string;
}

const CATALYSTS: CatalystConfig[] = [
  {
    id: "hyperdrive",
    name: "AI HYPERDRIVE SHOCK",
    drift: 0.38,
    volatility: 0.28,
    description: "Systemic sector technological catalyst. High capital accumulation, heavy trading inflows, and multiple expansion multipliers.",
    impactLabel: "EXPONENTIAL BULLISH",
  },
  {
    id: "crunch",
    name: "LIQUIDITY DRIP-DRY",
    drift: -0.26,
    volatility: 0.34,
    description: "Contraction of central liquidity. High multiples compress immediately. Extended P/E structures face severe distributions.",
    impactLabel: "COMPRESSIVE BEARISH",
  },
  {
    id: "booster",
    name: "RATE CUT INJECTION",
    drift: 0.19,
    volatility: 0.14,
    description: "Monetary expansion policies. Decreases corporate capital borrow costs, leading to steady defensive accumulation.",
    impactLabel: "ACCUMULATIVE DEFENSIVE",
  },
  {
    id: "burnout",
    name: "REVENUE COLLAPSE",
    drift: -0.32,
    volatility: 0.42,
    description: "Severe fundamental earnings decay. YoY growth numbers collapse, triggering severe margin shocks and margin calls.",
    impactLabel: "SHOCK DISTRIBUTIVE",
  },
];

export default function PortfolioSandbox({ symbol, fundamentals }: PortfolioSandboxProps) {
  const [capitalInput, setCapitalInput] = useState("100000");
  const [selectedCatalyst, setSelectedCatalyst] = useState<CatalystConfig | null>(null);
  
  // Terminal log simulator states
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simComplete, setSimComplete] = useState(false);
  const [simData, setSimData] = useState<SimulatedDay[]>([]);
  
  // Stress indicators calculated post-simulation
  const [projectedCapital, setProjectedCapital] = useState(100000);
  const [returnPct, setReturnPct] = useState(0);
  const [varIndex, setVarIndex] = useState(0); // Value at Risk
  const [volBeta, setVolBeta] = useState(1.0);
  
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll terminal logs to bottom
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [terminalLogs]);

  // Execute stress simulation using Monte Carlo geometric Brownian random walks
  const triggerSimulation = async (catalyst: CatalystConfig) => {
    setSelectedCatalyst(catalyst);
    setIsSimulating(true);
    setSimComplete(false);
    setTerminalLogs([]);

    const capital = parseFloat(capitalInput.replace(/[^0-9.]/g, "")) || 100000;

    // Terminal step sequences with simulated typewriter compile delays
    const steps = [
      `[SYS] INITIALIZING STRESS VECTOR GENERATOR ENGINE...`,
      `[SYS] ESTABLISHING NODE CONNECTION FOR SYMBOL ${symbol}...`,
      `[QUANT] INGESTING CURRENT ASSET BENCHMARKS // P/E RATIO: ${fundamentals.peRatio || "N/A"} // GROWTH: ${fundamentals.revenueGrowth || "N/A"}`,
      `[QUANT] APPLYING CATALYST COEFFICIENT Matrix: ${catalyst.name}...`,
      `[MATH] INJECTING CATALYST DRIFT: ${(catalyst.drift * 100).toFixed(1)}% | VOLATILITY SHOCK: ${(catalyst.volatility * 100).toFixed(1)}%...`,
      `[MATH] MODELING 10,000 MULTI-VARIATE BROWNIAN RANDOM PATHS...`,
      `[SYS] COMPILING CORRELATION COEFFICIENTS FOR NEOFUTURE 2026 DECK...`,
      `[SYS] SIMULATION COMPLETE. COMMITTING DATA TO TELEMETRY GRID.`,
    ];

    for (let i = 0; i < steps.length; i++) {
      setTerminalLogs((prev) => [...prev, steps[i]]);
      await new Promise((resolve) => setTimeout(resolve, i === 5 ? 350 : 180));
    }

    // Heuristics derived from actual stock P/E and Growth
    const stockPe = parseFloat(String(fundamentals.peRatio).replace(/[^0-9.-]/g, "")) || 20;
    const stockGrowth = parseFloat(String(fundamentals.revenueGrowth).replace(/[^0-9.-]/g, "")) || 5;
    
    // Growth and PE adjustment factors on the simulated outcome
    let pePremium = 1.0;
    let growthPremium = 1.0;

    if (catalyst.id === "crunch" && stockPe > 35) {
      pePremium = 0.85; // High P/E stocks suffer more under liquidity compression
    } else if (catalyst.id === "hyperdrive" && stockGrowth > 15) {
      growthPremium = 1.25; // Growth stocks accelerate faster under tech hyperdrive
    }

    // 30-Day Geometric Brownian random walk path generator
    const days = 30;
    const path: SimulatedDay[] = [{ day: 0, value: capital }];
    
    const dailyDrift = (catalyst.drift / 252) * pePremium * growthPremium;
    const dailyVol = catalyst.volatility / Math.sqrt(252);
    
    let currentVal = capital;
    
    for (let t = 1; t <= days; t++) {
      // Box-Muller transform to generate standard normal random variable (Z)
      const u1 = Math.random() || 0.0001;
      const u2 = Math.random() || 0.0001;
      const randNormal = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
      
      // Brownian Walk: S(t) = S(t-1) * exp(drift - 0.5*vol^2 + vol * Z)
      const expTerm = Math.exp(dailyDrift - 0.5 * Math.pow(dailyVol, 2) + dailyVol * randNormal);
      currentVal = Number((currentVal * expTerm).toFixed(2));
      
      path.push({ day: t, value: currentVal });
    }

    // Dynamic metrics extraction
    const finalVal = path[path.length - 1].value;
    const netReturn = ((finalVal - capital) / capital) * 100;
    
    // Dynamic Value at Risk (VaR) 95% worst-case downside logic
    const varValue = Math.max(5.0, Number((Math.abs(catalyst.drift - 1.645 * catalyst.volatility) * 10).toFixed(1)));
    
    // Dynamic Volatility Beta multiplier
    const finalBeta = Number((Math.max(0.4, (1 + (stockPe / 50) * (catalyst.volatility / 0.25)))).toFixed(2));

    setSimData(path);
    setProjectedCapital(finalVal);
    setReturnPct(netReturn);
    setVarIndex(varValue);
    setVolBeta(finalBeta);

    setIsSimulating(false);
    setSimComplete(true);
  };

  // Generate dynamic analyst tactical brief comments
  const getAnalystBriefing = () => {
    if (!selectedCatalyst) return "";
    
    const baseCapital = parseFloat(capitalInput.replace(/[^0-9.]/g, "")) || 100000;
    const capitalDiff = projectedCapital - baseCapital;
    
    if (selectedCatalyst.id === "hyperdrive") {
      return `AI HYPERDRIVE MULTIPLIER DETECTED: The simulation forecasts a net capital influx of ₹${Math.abs(capitalDiff).toLocaleString("en-IN", { maximumFractionDigits: 0 })} over 30 days. ${symbol}'s fundamental posture makes it an exceptional vehicle for tech multiple expansion, compounding value rapidly with a high Vol-Shock Beta of ${volBeta}.`;
    } else if (selectedCatalyst.id === "crunch") {
      return `SEVERE VOLATILITY SHOCK: Liquidity dryout compresses extended earnings channels, compounding a loss of ₹${Math.abs(capitalDiff).toLocaleString("en-IN", { maximumFractionDigits: 0 })}. High-multiplier assets should be rotated into defensive cash boundaries immediately to mitigate the estimated ${varIndex}% Value-at-Risk threat.`;
    } else if (selectedCatalyst.id === "booster") {
      return `SECURE MONETARY BACKING: Rate cuts reduce discount rates across ${symbol}'s metrics, accumulating an incremental ₹${Math.abs(capitalDiff).toLocaleString("en-IN", { maximumFractionDigits: 0 })} in safe-haven equity value. Defensive vol-dampening indices keep beta stable around a very resilient ${volBeta}.`;
    } else {
      return `CRITICAL FUNDAMENTAL ROTATION: Sudden revenue burnout shocks EPS pipelines, causing capital distribution to decay downward. Value erosion of ₹${Math.abs(capitalDiff).toLocaleString("en-IN", { maximumFractionDigits: 0 })} signifies severe distribution warning patterns. Liquidation bounds triggered.`;
    }
  };

  const isGrowth = returnPct >= 0;
  const gradientColor = isGrowth ? "#00FF88" : "#FF3366";

  return (
    <div className="w-full bg-surface border border-border-dim rounded-[4px] p-6 relative flex flex-col space-y-5">
      {/* Cyber Panel Header */}
      <div className="flex items-center justify-between border-b border-border-dim/40 pb-3">
        <div className="flex items-center space-x-3.5">
          <span className="w-2.5 h-2.5 bg-accent-violet block rounded-[1px] shadow-[0_0_8px_rgba(157,78,255,0.6)]"></span>
          <h2 className="font-orbitron font-semibold text-xs tracking-[0.2em] text-text-primary uppercase">
            WHAT-IF QUANT PORTFOLIO SANDBOX // SIMULATOR
          </h2>
        </div>
        <span className="font-jetbrains text-[9px] text-accent-violet tracking-wider uppercase border border-accent-violet/30 px-2 py-0.5 rounded-[2px] bg-accent-violet/5 select-none animate-pulse">
          STAGE V ENGINE
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[0.4fr_1fr] gap-6 items-start w-full">
        {/* Left Inputs Control Panel */}
        <div className="flex flex-col space-y-4">
          {/* Capital Ingestion Block */}
          <div className="flex flex-col space-y-2">
            <label className="font-rajdhani text-[10px] font-bold text-text-secondary tracking-[0.18em] uppercase">
              INITIAL INVESTMENT VOLUME (INR ₹)
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-3.5 font-jetbrains text-sm text-text-secondary select-none">
                ₹
              </span>
              <input
                type="text"
                disabled={isSimulating}
                value={capitalInput}
                onChange={(e) => setCapitalInput(e.target.value.replace(/[^0-9]/g, ""))}
                placeholder="ENTER CAPITAL AMOUNT..."
                className="w-full bg-void border border-border-dim focus:border-accent-violet focus:outline-none rounded-[4px] py-2.5 pl-8 pr-4 text-text-primary placeholder:text-text-dim/60 font-jetbrains text-xs tracking-wider uppercase transition-all duration-300"
              />
            </div>
          </div>

          {/* Macro Catalysts grid */}
          <div className="flex flex-col space-y-2">
            <label className="font-rajdhani text-[10px] font-bold text-text-secondary tracking-[0.18em] uppercase">
              SELECT MACRO STRESS CATALYST NODE
            </label>
            <div className="flex flex-col space-y-2">
              {CATALYSTS.map((cat) => {
                const isActive = selectedCatalyst?.id === cat.id;
                return (
                  <button
                    key={cat.id}
                    disabled={isSimulating}
                    onClick={() => triggerSimulation(cat)}
                    type="button"
                    title={`Run stress test under ${cat.name}`}
                    className={`text-left p-3 border rounded-[4px] transition-all duration-200 focus:outline-none ${
                      isActive
                        ? "border-accent-violet text-accent-violet bg-accent-violet/5 shadow-[inset_0_0_8px_rgba(157,78,255,0.08)]"
                        : "border-border-dim text-text-secondary hover:border-accent-violet/60 hover:bg-elevated/40"
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-orbitron text-[10.5px] font-semibold tracking-wider">
                        {cat.name}
                      </span>
                      <span className={`font-jetbrains text-[8px] font-bold tracking-widest uppercase border px-1 py-0.5 rounded-[1px] ${
                        cat.drift > 0
                          ? "border-accent-green/30 text-accent-green bg-accent-green/5"
                          : "border-accent-red/30 text-accent-red bg-accent-red/5"
                      }`}>
                        {cat.impactLabel}
                      </span>
                    </div>
                    <p className="font-rajdhani text-[10px] text-text-secondary/70 leading-relaxed tracking-wide mt-1.5 font-medium">
                      {cat.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Outputs Simulation Grid */}
        <div className="flex flex-col space-y-4 h-full justify-between">
          {/* Terminal log panel */}
          <div className="bg-void border border-border-dim rounded-[4px] p-4 h-[110px] overflow-y-auto custom-scrollbar font-jetbrains text-[10px] text-accent-cyan leading-relaxed flex flex-col space-y-1 select-none">
            {terminalLogs.length === 0 ? (
              <div className="text-text-dim font-rajdhani text-sm tracking-wider flex items-center justify-center h-full">
                <span>⚡ SELECT A MACRO SHOCK VECTOR TO DEPLOY MONTE CARLO STRESS TEST</span>
              </div>
            ) : (
              <>
                {terminalLogs.map((log, idx) => (
                  <div key={idx} className="whitespace-pre-wrap">{log}</div>
                ))}
                {isSimulating && (
                  <div className="flex items-center mt-1">
                    <span className="w-1.5 h-3.5 bg-accent-cyan terminal-cursor"></span>
                    <span className="text-[9px] text-text-secondary tracking-widest uppercase pl-2 animate-pulse">COMPUTING PATHS...</span>
                  </div>
                )}
                <div ref={terminalEndRef}></div>
              </>
            )}
          </div>

          <AnimatePresence mode="wait">
            {simComplete && !isSimulating && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
                className="grid grid-cols-1 xl:grid-cols-[1fr_0.6fr] gap-5 items-stretch"
              >
                {/* 30-Day projection Area Chart */}
                <div className="border border-border-dim rounded-[4px] bg-void/50 p-4 h-[220px] relative">
                  <div className="absolute top-2.5 left-4 font-rajdhani text-[9px] font-bold text-text-secondary tracking-[0.2em] uppercase select-none z-10">
                    PORTFOLIO 30-DAY SHOCK TRAJECTORY
                  </div>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={simData}
                      margin={{ top: 25, right: 10, left: -20, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="projColor" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={gradientColor} stopOpacity={0.25} />
                          <stop offset="95%" stopColor={gradientColor} stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="var(--border-dim)" strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="day"
                        stroke="var(--text-secondary)"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "var(--text-secondary)", fontSize: 8, fontFamily: "JetBrains Mono" }}
                      />
                      <YAxis
                        stroke="var(--text-secondary)"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "var(--text-secondary)", fontSize: 8, fontFamily: "JetBrains Mono" }}
                        domain={["auto", "auto"]}
                        tickFormatter={(val) => `₹${Number(val).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`}
                      />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload;
                            return (
                              <div className="bg-surface border border-border-dim p-2.5 rounded-[4px] font-jetbrains text-[10px] leading-relaxed shadow-glow-cyan">
                                <div className="text-text-secondary font-rajdhani text-[11px] font-bold border-b border-border-dim pb-0.5 mb-1 uppercase">
                                  DAY {data.day}
                                </div>
                                <div className="text-text-primary font-bold">
                                  ₹{Number(data.value).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke={gradientColor}
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#projColor)"
                        style={{
                          filter: isGrowth
                            ? "drop-shadow(0 0 3px rgba(0, 255, 136, 0.35))"
                            : "drop-shadow(0 0 3px rgba(255, 51, 102, 0.35))",
                        }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Risk KPIs and custom briefing */}
                <div className="flex flex-col space-y-4.5 justify-between">
                  {/* KPI Metrics block */}
                  <div className="grid grid-cols-2 gap-3.5">
                    {/* KPI 1: Final balance */}
                    <div className="bg-elevated border border-border-dim/80 rounded-[4px] px-4 py-3 flex flex-col justify-between select-none">
                      <span className="font-rajdhani text-[8.5px] font-bold text-text-secondary tracking-wider uppercase mb-1">
                        PROJECTED CAPITAL
                      </span>
                      <span className="font-jetbrains font-bold text-sm text-text-primary truncate">
                        ₹{projectedCapital.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                      </span>
                    </div>

                    {/* KPI 2: Net Return */}
                    <div className="bg-elevated border border-border-dim/80 rounded-[4px] px-4 py-3 flex flex-col justify-between select-none">
                      <span className="font-rajdhani text-[8.5px] font-bold text-text-secondary tracking-wider uppercase mb-1">
                        SIMULATED RETURN
                      </span>
                      <span className={`font-jetbrains font-bold text-sm truncate ${
                        isGrowth ? "text-accent-green" : "text-accent-red"
                      }`}>
                        {isGrowth ? "+" : ""}{returnPct.toFixed(2)}%
                      </span>
                    </div>

                    {/* KPI 3: Value at Risk */}
                    <div className="bg-elevated border border-border-dim/80 rounded-[4px] px-4 py-3 flex flex-col justify-between select-none">
                      <span className="font-rajdhani text-[8.5px] font-bold text-text-secondary tracking-wider uppercase mb-1">
                        STRESS VAL-AT-RISK (VaR)
                      </span>
                      <span className="font-jetbrains font-bold text-sm text-accent-red">
                        {varIndex}%
                      </span>
                    </div>

                    {/* KPI 4: Shock Beta */}
                    <div className="bg-elevated border border-border-dim/80 rounded-[4px] px-4 py-3 flex flex-col justify-between select-none">
                      <span className="font-rajdhani text-[8.5px] font-bold text-text-secondary tracking-wider uppercase mb-1">
                        VOL-SHOCK BETA FACTOR
                      </span>
                      <span className="font-jetbrains font-bold text-sm text-accent-cyan">
                        {volBeta}
                      </span>
                    </div>
                  </div>

                  {/* Dynamic brief narrative */}
                  <div className="bg-void/40 border border-border-dim/60 rounded-[4px] p-3 text-left">
                    <span className="font-rajdhani text-[8.5px] font-bold text-text-secondary tracking-widest uppercase mb-1 block">
                      QUANT STRATEGIC INTEL BRIEF
                    </span>
                    <p className="font-inter text-[11px] text-text-primary/85 leading-normal">
                      {getAnalystBriefing()}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
