"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
  ReferenceLine,
  CartesianGrid,
  Line,
} from "recharts";
import { Candle } from "../app/actions/fetchStockData";

interface CandlestickChartProps {
  candles: Candle[];
  support?: number;
  resistance?: number;
}

interface CandlestickBarProps {
  x?: number;
  y?: number;
  width?: number;
  payload?: Candle;
  yAxis?: {
    scale: (value: number) => number;
  };
}

// Custom Candlestick SVG Drawing Component
const CandlestickBar = (props: CandlestickBarProps) => {
  const { x, y, width, payload, yAxis } = props;
  if (!payload || !yAxis || x === undefined || y === undefined || width === undefined) return null;

  const { open, close, high, low } = payload;
  const scale = yAxis.scale;

  // Map financial values to pixel coordinates
  const yOpen = scale(open);
  const yClose = scale(close);
  const yHigh = scale(high);
  const yLow = scale(low);

  const isBullish = close >= open;
  const strokeColor = isBullish ? "var(--accent-green)" : "var(--accent-red)";
  const fillColor = isBullish ? "rgba(0, 255, 136, 0.15)" : "rgba(255, 51, 102, 0.15)";

  const centerX = x + width / 2;

  return (
    <g>
      {/* 1. Wick (Vertical thin line from high to low) */}
      <line
        x1={centerX}
        y1={yHigh}
        x2={centerX}
        y2={yLow}
        stroke={strokeColor}
        strokeWidth={1.5}
      />
      {/* 2. Body (Thicker rectangle from open to close) */}
      <rect
        x={x}
        y={Math.min(yOpen, yClose)}
        width={width}
        height={Math.max(Math.abs(yOpen - yClose), 1.5)} // Ensure body is always visible
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth={1}
      />
    </g>
  );
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: Candle }>;
}

// Custom Tooltip Component
const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const isUp = data.close >= data.open;
    const diff = data.close - data.open;
    const pct = (diff / data.open) * 100;

    return (
      <div className="bg-surface border border-accent-cyan p-4 rounded-[4px] font-jetbrains text-[11px] leading-relaxed shadow-glow-cyan">
        <div className="font-rajdhani text-xs font-bold text-text-secondary tracking-wider mb-2 border-b border-border-dim pb-1 uppercase">
          {data.date}
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
          <span className="text-text-secondary">OPEN:</span>
          <span className="text-text-primary text-right font-medium">₹{data.open.toFixed(2)}</span>
          
          <span className="text-text-secondary">HIGH:</span>
          <span className="text-text-primary text-right font-medium">₹{data.high.toFixed(2)}</span>
          
          <span className="text-text-secondary">LOW:</span>
          <span className="text-text-primary text-right font-medium">₹{data.low.toFixed(2)}</span>
          
          <span className="text-text-secondary">CLOSE:</span>
          <span className="text-text-primary text-right font-medium">₹{data.close.toFixed(2)}</span>
          
          <span className="text-text-secondary">VOLUME:</span>
          <span className="text-text-primary text-right font-medium">{(data.volume / 1e6).toFixed(2)}M</span>

          <span className="text-text-secondary">CHANGE:</span>
          <span className={`text-right font-bold ${isUp ? "text-accent-green" : "text-accent-red"}`}>
            {isUp ? "▲" : "▼"} {diff > 0 ? "+" : ""}{diff.toFixed(2)} ({pct > 0 ? "+" : ""}{pct.toFixed(2)}%)
          </span>
        </div>
      </div>
    );
  }
  return null;
};

export default function CandlestickChart({ candles, support, resistance }: CandlestickChartProps) {
  const [timeframe, setTimeframe] = useState("6M");

  // Timeframe filtering options
  const filterCandlesByTimeframe = () => {
    switch (timeframe) {
      case "1D":
        return candles.slice(-2);
      case "1W":
        return candles.slice(-5);
      case "1M":
        return candles.slice(-22);
      case "6M":
        return candles.slice(-130);
      case "1Y":
        return candles.slice(-262); // ~262 trading days in a year
      case "5Y":
      default:
        return candles; // Return all 500+ candles for 5Y long-term trend
    }
  };

  const filteredData = filterCandlesByTimeframe();

  // Find max volume to scale volume bars correctly in secondary YAxis
  const maxVolume = Math.max(...filteredData.map((c) => c.volume), 1000000);

  // Find min/max price for the domain scale
  const prices = filteredData.flatMap((c) => [c.low, c.high, support || c.low, resistance || c.high]);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  
  // Pad the chart domain slightly
  const domainMin = Math.max(0, minPrice * 0.97);
  const domainMax = maxPrice * 1.03;

  const timeframes = ["1D", "1W", "1M", "6M", "1Y", "5Y"];

  return (
    <div className="w-full flex flex-col space-y-4">
      
      {/* Primary Chart Title */}
      <div className="flex items-center justify-between border-b border-border-dim/40 pb-2">
        <span className="font-rajdhani text-[10px] font-bold text-text-secondary tracking-[0.2em] uppercase">
          PRIMARY PRICE TREND (LINE) & VOLUME (BAR)
        </span>
        <span className="font-jetbrains text-[9px] text-accent-cyan tracking-wider uppercase select-none">
          MAIN CONSOLE
        </span>
      </div>

      {/* Primary Indicator Chart Window (Close Price Line + Volume Bar) */}
      <div 
        className="w-full h-[320px] bg-elevated border border-border-dim rounded-[4px] p-4 relative chart-container-crosshair"
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={filteredData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <CartesianGrid stroke="var(--border-dim)" strokeDasharray="3 3" vertical={false} />
            
            <XAxis
              dataKey="date"
              stroke="var(--text-secondary)"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--text-secondary)", fontSize: 10, fontFamily: "JetBrains Mono" }}
            />
            
            {/* Price YAxis */}
            <YAxis
              yAxisId="price"
              domain={[domainMin, domainMax]}
              stroke="var(--text-secondary)"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--text-secondary)", fontSize: 10, fontFamily: "JetBrains Mono" }}
            />

            {/* Volume YAxis */}
            <YAxis
              yAxisId="volume"
              orientation="right"
              domain={[0, maxVolume]}
              stroke="var(--text-secondary)"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--text-secondary)", fontSize: 10, fontFamily: "JetBrains Mono" }}
              tickFormatter={(val) => `${(val / 1e6).toFixed(1)}M`}
            />

            <Tooltip content={<CustomTooltip />} />

            {/* Volume Bars */}
            <Bar
              yAxisId="volume"
              dataKey="volume"
              fill="rgba(0, 212, 255, 0.25)"
              stroke="rgba(0, 212, 255, 0.55)"
              strokeWidth={1}
              barSize={6}
            />

            {/* Close Price Line */}
            <Line
              yAxisId="price"
              type="monotone"
              dataKey="close"
              stroke="var(--accent-cyan)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, stroke: "var(--bg-void)", strokeWidth: 1.5 }}
              style={{
                filter: "drop-shadow(0 0 4px rgba(0, 212, 255, 0.45))",
              }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Secondary Chart Title */}
      <div className="flex items-center justify-between border-b border-border-dim/40 pb-2 pt-2">
        <span className="font-rajdhani text-[10px] font-bold text-text-secondary tracking-[0.2em] uppercase">
          SECONDARY OHLCV PRICE ACTION (CANDLESTICKS)
        </span>
        <span className="font-jetbrains text-[9px] text-accent-cyan tracking-wider uppercase select-none">
          SYNCHRONIZED
        </span>
      </div>

      {/* Secondary Candlestick Chart Window */}
      <div 
        className="w-full h-[180px] bg-elevated border border-border-dim rounded-[4px] p-4 relative chart-container-crosshair animate-fade-in"
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={filteredData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <CartesianGrid stroke="var(--border-dim)" strokeDasharray="3 3" vertical={false} />
            
            {/* Primary XAxis */}
            <XAxis
              dataKey="date"
              stroke="var(--text-secondary)"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--text-secondary)", fontSize: 9, fontFamily: "JetBrains Mono" }}
            />
            
            {/* Primary YAxis (Price) */}
            <YAxis
              yAxisId="price"
              domain={[domainMin, domainMax]}
              stroke="var(--text-secondary)"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--text-secondary)", fontSize: 9, fontFamily: "JetBrains Mono" }}
            />

            {/* Custom Tooltip */}
            <Tooltip content={<CustomTooltip />} />

            {/* 1. Candlestick series */}
            <Bar
              yAxisId="price"
              dataKey="close" // Passed for tooltip mapping and general coordinate binding
              shape={<CandlestickBar />}
            />

            {/* 2. AI Support Level Reference Line */}
            {support && (
              <ReferenceLine
                yAxisId="price"
                y={support}
                stroke="var(--accent-green)"
                strokeDasharray="4 4"
                label={{
                  value: `AI SUPPORT: ₹${support.toFixed(2)}`,
                  fill: "var(--accent-green)",
                  fontFamily: "Rajdhani",
                  fontSize: 10,
                  fontWeight: 600,
                  position: "right",
                  dy: -8,
                }}
              />
            )}

            {/* 3. AI Resistance Level Reference Line */}
            {resistance && (
              <ReferenceLine
                yAxisId="price"
                y={resistance}
                stroke="var(--accent-violet)"
                strokeDasharray="4 4"
                label={{
                  value: `AI RESISTANCE: ₹${resistance.toFixed(2)}`,
                  fill: "var(--accent-violet)",
                  fontFamily: "Rajdhani",
                  fontSize: 10,
                  fontWeight: 600,
                  position: "right",
                  dy: 8,
                }}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Timeframe selector controls */}
      <div className="flex items-center space-x-2 pt-1.5">
        {timeframes.map((tf) => {
          const isActive = timeframe === tf;
          return (
            <button
              key={tf}
              type="button"
              title={`View ${tf} Timeframe`}
              onClick={() => setTimeframe(tf)}
              className={`font-rajdhani text-[11px] font-semibold tracking-[0.15em] uppercase py-1.5 px-3.5 border transition-all duration-200 focus:outline-none rounded-[2px] ${
                isActive
                  ? "border-accent-cyan text-accent-cyan bg-accent-cyan/8 shadow-glow-cyan"
                  : "border-border-dim text-text-secondary bg-transparent hover:border-accent-cyan hover:text-accent-cyan"
              }`}
            >
              {tf === timeframe ? `• ${tf}` : tf}
            </button>
          );
        })}
      </div>
    </div>
  );
}
