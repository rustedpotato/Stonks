"use client";

import React, { useEffect, useState } from "react";

interface LoadingOverlayProps {
  ticker: string;
}

export default function LoadingOverlay({ ticker }: LoadingOverlayProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [progress, setProgress] = useState(0);

  const steps = [
    `> INITIALIZING QUANT PIPELINE FOR [${ticker}]...`,
    `> FETCHING HISTORICAL OHLCV (6-MONTH)...`,
    `> INGESTING REAL-TIME FINANCIAL NEWS FEED...`,
    `> EXECUTING CLAUDE AI INTELLIGENCE SYNTHESIS...`,
    `> COMPILING ANALYSIS & RENDERING STAGE...`,
  ];

  useEffect(() => {
    // Sequence the terminal log lines
    const stepInterval = setInterval(() => {
      setActiveStep((prev) => {
        if (prev < 4) { // 5 total steps, so max index is 4
          return prev + 1;
        }
        clearInterval(stepInterval);
        return prev;
      });
    }, 600);

    // Smoothly animate progress bar
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        // Increment progress proportional to total loading time
        return prev + 2;
      });
    }, 60);

    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
    };
  }, []);

  return (
    <div className="fixed inset-0 w-full h-full bg-void z-[100] flex flex-col items-center justify-center px-4">
      {/* Decorative cyber grid overlay */}
      <div className="absolute inset-0 bg-repeat bg-[linear-gradient(to_right,#1A2F4A_1px,transparent_1px),linear-gradient(to_bottom,#1A2F4A_1px,transparent_1px)] bg-[size:40px_40px] opacity-5 pointer-events-none"></div>

      <div className="w-full max-w-[600px] bg-surface border border-border-dim rounded-[4px] p-8 md:p-10 relative flex flex-col shadow-[0_0_30px_rgba(0,0,0,0.8)]">
        {/* Neon corner accents */}
        <div className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-accent-cyan"></div>
        <div className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-accent-cyan"></div>
        <div className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-accent-cyan"></div>
        <div className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-accent-cyan"></div>

        {/* Console Header */}
        <div className="flex items-center justify-between border-b border-border-dim pb-4 mb-6">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-accent-red opacity-80"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-accent-amber opacity-80"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-accent-green opacity-80"></span>
          </div>
          <span className="font-rajdhani text-[10px] uppercase font-bold tracking-[0.2em] text-text-secondary">
            AI PIPELINE SYSTEM CONSOLE
          </span>
        </div>

        {/* Terminal Logs Container */}
        <div className="flex-1 font-jetbrains text-xs md:text-sm text-accent-cyan/90 min-h-[160px] flex flex-col justify-start space-y-3.5 mb-8">
          {steps.slice(0, activeStep + 1).map((step, index) => {
            const isLast = index === activeStep;
            const isCompleted = index < activeStep;
            return (
              <div key={index} className="flex items-center">
                <span className={isCompleted ? "text-accent-green" : "text-accent-cyan"}>
                  {step} {isCompleted && "✓"}
                </span>
                {isLast && index < steps.length - 1 && (
                  <span className="terminal-cursor"></span>
                )}
              </div>
            );
          })}
        </div>

        {/* Glowing Progress bar wrapper */}
        <div className="w-full flex flex-col space-y-2 mt-auto">
          <div className="flex justify-between font-rajdhani text-[11px] font-bold text-text-secondary tracking-[0.15em] uppercase">
            <span>PROCESSING INGESTION</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full h-1.5 bg-void border border-border-dim rounded-[1px] overflow-hidden">
            <div
              className="h-full bg-accent-cyan transition-all duration-100 ease-out shadow-glow-cyan"
              style={{
                width: `${progress}%`,
                boxShadow: "0 0 12px rgba(0, 212, 255, 0.8)",
              }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}
