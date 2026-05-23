"use client";

import React from "react";
import { motion } from "framer-motion";
import { NewsItem } from "../app/actions/fetchStockData";

interface NewsFeedProps {
  news: NewsItem[];
}

export default function NewsFeed({ news }: NewsFeedProps) {
  // Enforce showing max 5 articles (reduced to 3 on mobile layout as per responsive specs)
  const displayNews = news.slice(0, 5);

  return (
    <div className="w-full flex flex-col space-y-4">
      {/* Ruled Cyber Header */}
      <div className="flex items-center space-x-4">
        <h2 className="font-rajdhani text-[11px] font-bold tracking-[0.2em] text-text-secondary uppercase whitespace-nowrap">
          RECENT NEWS FEED
        </h2>
        <div className="flex-1 h-[1px] bg-border-dim"></div>
      </div>

      {/* news stack */}
      <div className="flex flex-col space-y-3">
        {displayNews.length > 0 ? (
          displayNews.map((item, idx) => {
            const isMobileHidden = idx >= 3; // mobile viewport limits feed to 3 items
            return (
              <motion.a
                key={idx}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                title={`Open news from ${item.source} in a new tab`}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 22,
                  delay: idx * 0.06, // Staggered list glide in!
                }}
                className={`flex items-center justify-between border-l-4 border-border-dim hover:border-accent-cyan bg-transparent py-3.5 pl-4 pr-2 transition-all duration-200 cursor-pointer group ${
                  isMobileHidden ? "hidden md:flex" : "flex"
                }`}
              >
                {/* News content info */}
                <div className="flex flex-col md:flex-row md:items-center space-y-2 md:space-y-0 md:space-x-4 min-w-0 flex-1 pr-6">
                  {/* Source Badge */}
                  <span className="font-inter text-[10px] font-bold tracking-widest text-accent-cyan px-2 py-0.5 border border-border-dim rounded-[2px] bg-transparent group-hover:border-accent-cyan/60 group-hover:bg-accent-cyan/5 transition-all duration-200 uppercase whitespace-nowrap select-none w-fit">
                    {item.source}
                  </span>

                  {/* Wrapped Headline with better contrast and spacing */}
                  <h3 className="font-inter font-medium text-[14px] text-text-primary group-hover:text-accent-cyan transition-colors duration-200 line-clamp-2 leading-relaxed flex-1">
                    {item.headline}
                  </h3>
                </div>

                {/* Right-aligned Relative timestamp */}
                <span className="font-inter text-[11px] font-semibold text-text-secondary group-hover:text-text-primary transition-colors duration-200 whitespace-nowrap select-none">
                  {item.timestamp}
                </span>
              </motion.a>
            );
          })
        ) : (
          /* Shimmer skeletons if news is loading or unavailable */
          <div className="flex flex-col space-y-3.5 mt-2">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center justify-between border-l-4 border-border-dim py-3.5 pl-4 pr-2">
                <div className="flex items-center space-x-4 w-full max-w-[80%]">
                  <div className="w-14 h-5 bg-border-dim/40 rounded-[2px] shimmer"></div>
                  <div className="h-4 bg-border-dim/40 rounded-[2px] w-[70%] shimmer"></div>
                </div>
                <div className="w-10 h-4 bg-border-dim/40 rounded-[2px] shimmer"></div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
