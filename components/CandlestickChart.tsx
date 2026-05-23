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
      {/* Interactive Candlestick Chart Window */}
      <div 
        className="w-full h-[360px] bg-elevated border border-border-dim rounded-[4px] p-4 relative chart-container-crosshair"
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
              tick={{ fill: "var(--text-secondary)", fontSize: 10, fontFamily: "JetBrains Mono" }}
            />
            
            {/* Primary YAxis (Price) */}
            <YAxis
              yAxisId="price"
              domain={[domainMin, domainMax]}
              stroke="var(--text-secondary)"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--text-secondary)", fontSize: 10, fontFamily: "JetBrains Mono" }}
            />

            {/* Secondary YAxis (Volume, hidden) */}
            <YAxis
              yAxisId="volume"
              orientation="right"
              domain={[0, maxVolume * 3.3]} // Set volume maximum domain high to push volume bars down
              display="none"
            />

            {/* Custom Tooltip */}
            <Tooltip content={<CustomTooltip />} />

            {/* 1. Candlestick series */}
            <Bar
              yAxisId="price"
              dataKey="close" // Passed for tooltip mapping and general coordinate binding
              shape={<CandlestickBar />}
            />

            {/* 2. Volume series (translucent bottom bars) */}
            <Bar
              yAxisId="volume"
              dataKey="volume"
              fill="var(--accent-cyan)"
              opacity={0.15}
              barSize={6}
            />

            {/* 3. AI Support Level Reference Line */}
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

            {/* 4. AI Resistance Level Reference Line */}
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
      <div className="flex items-center space-x-2">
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
