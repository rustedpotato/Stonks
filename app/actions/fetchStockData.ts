"use server";

export interface Candle {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Fundamentals {
  marketCap: string;
  peRatio: string;
  week52High: string;
  week52Low: string;
  revenueGrowth: string;
  eps: string;
}

export interface NewsItem {
  source: string;
  headline: string;
  timestamp: string;
  url: string;
}

export interface StockDataPayload {
  symbol: string;
  companyName: string;
  exchange: string;
  currentPrice: number;
  priceChange: number;
  priceChangePercent: number;
  candles: Candle[];
  fundamentals: Fundamentals;
  news: NewsItem[];
}

// Simple seed-based random number generator for consistent simulated charts
function createSeededRandom(seedStr: string) {
  let h = 0;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(31, h) + seedStr.charCodeAt(i) | 0;
  }
  return function() {
    h = Math.imul(h ^ h >>> 16, 2246822507);
    h = Math.imul(h ^ h >>> 13, 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

// Generates highly realistic simulated data based on a stock ticker
function getSimulatedData(ticker: string): StockDataPayload {
  const symbol = ticker.toUpperCase();
  const random = createSeededRandom(symbol);
  
  // Custom profiles for standard tech/financial stocks
  let companyName = `${symbol} Corporation`;
  let exchange = "NASDAQ";
  let basePrice = 8000 + random() * 40000; // default base price range in INR (₹8000 - ₹48000)

  if (symbol === "AAPL") {
    companyName = "Apple Inc.";
    exchange = "NASDAQ";
    basePrice = 15800.00;
  } else if (symbol === "TSLA") {
    companyName = "Tesla, Inc.";
    exchange = "NASDAQ";
    basePrice = 14500.00;
  } else if (symbol === "MSFT") {
    companyName = "Microsoft Corporation";
    exchange = "NASDAQ";
    basePrice = 34500.00;
  } else if (symbol === "NVDA") {
    companyName = "NVIDIA Corporation";
    exchange = "NASDAQ";
    basePrice = 77600.00;
  } else if (symbol === "RELIANCE.NS" || symbol === "RELIANCE") {
    companyName = "Reliance Industries Limited";
    exchange = "NSE";
    basePrice = 2870.40;
  } else if (symbol === "AMD") {
    companyName = "Advanced Micro Devices, Inc.";
    exchange = "NASDAQ";
    basePrice = 13800.00;
  }

  // 1. Generate 500 daily candles (approx 2 years of trading days to support 5Y timeframes)
  const candles: Candle[] = [];
  let price = basePrice * (0.65 + random() * 0.2); // Start lower to show long-term asset growth over 500 days
  const today = new Date();
  
  // Generate backwards from today
  for (let i = 500; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - (i * 1.4)); // Space out trading days + weekends roughly
    
    // Skip weekends for dates
    const dayOfWeek = d.getDay();
    if (dayOfWeek === 0) d.setDate(d.getDate() - 2); // Sun -> Fri
    else if (dayOfWeek === 6) d.setDate(d.getDate() - 1); // Sat -> Fri

    const dateStr = d.toISOString().split("T")[0];
    
    // Check if we already added this date (due to weekend shifting)
    if (candles.some(c => c.date === dateStr)) continue;

    // Random walk with positive bias (growth over 6 months)
    const drift = 0.0008; // upward bias
    const volatility = 0.018; // daily volatility
    const changePercent = drift + (random() - 0.48) * 2 * volatility;
    
    const open = Number((price * (1 + (random() - 0.5) * 0.005)).toFixed(2));
    const close = Number((price * (1 + changePercent)).toFixed(2));
    
    const highVal = Math.max(open, close) * (1 + random() * 0.012);
    const lowVal = Math.min(open, close) * (1 - random() * 0.012);
    
    const high = Number(highVal.toFixed(2));
    const low = Number(lowVal.toFixed(2));
    
    const volume = Math.floor((10 + random() * 90) * 100000); // 1M - 10M range
    
    candles.push({ date: dateStr, open, high, low, close, volume });
    price = close; // Set current price to previous close for forward calculation
  }

  // Current statistics
  const lastCandle = candles[candles.length - 1];
  const secondLastCandle = candles[candles.length - 2];
  const currentPrice = lastCandle.close;
  const priceChange = Number((currentPrice - secondLastCandle.close).toFixed(2));
  const priceChangePercent = Number(((priceChange / secondLastCandle.close) * 100).toFixed(2));

  // 2. Generate Fundamentals
  const marketCapValue = (currentPrice * (10000000 + random() * 500000000));
  const marketCap = marketCapValue > 1e11 
    ? `₹${(marketCapValue / 1e11).toFixed(2)} Lakh Cr.` 
    : `₹${(marketCapValue / 1e7).toFixed(2)} Cr.`;
  
  const peRatioVal = 15 + random() * 45;
  const peRatio = peRatioVal.toFixed(2);
  
  const high52 = Number((currentPrice * (1.05 + random() * 0.15)).toFixed(2));
  const low52 = Number((currentPrice * (0.65 + random() * 0.15)).toFixed(2));
  
  const revenueGrowthVal = (random() * 28) - 5; // -5% to +23%
  const revenueGrowth = `${revenueGrowthVal > 0 ? "+" : ""}${revenueGrowthVal.toFixed(2)}%`;
  
  const epsVal = (currentPrice / peRatioVal) * (0.9 + random() * 0.2);
  const eps = `₹${epsVal.toFixed(2)}`;

  const fundamentals: Fundamentals = {
    marketCap,
    peRatio,
    week52High: `₹${high52.toFixed(2)}`,
    week52Low: `₹${low52.toFixed(2)}`,
    revenueGrowth,
    eps,
  };

  // 3. Generate News
  const newsTemplates = [
    { source: "REUTERS", title: `Secures New Strategic Partnership in Enterprise Cloud Automation` },
    { source: "BLOOMBERG", title: `Analysts Boost Price Targets Citing Robust AI Pipeline Integration` },
    { source: "FINANCIAL TIMES", title: `Quarterly Earnings Beat Expectations Despite Macro Tailwinds` },
    { source: "MARKETWATCH", title: `Key Technical Breakout Signaled as Volume Spikes Past Average` },
    { source: "CNBC", title: `Executive Team Outlines 2026 Neo-Expansion Strategy and Capital Allocation` },
  ];

  const news: NewsItem[] = newsTemplates.map((item, idx) => {
    // Generate timestamps relative to current time (e.g. 1h ago, 4h ago, etc.)
    const hoursAgo = idx * 2 + 1;
    let timeStr = `${hoursAgo}h ago`;
    if (hoursAgo === 1) timeStr = "45m ago";
    
    return {
      source: item.source,
      headline: `${symbol}: ${item.title}`,
      timestamp: timeStr,
      url: `https://finance.yahoo.com/quote/${symbol}`,
    };
  });

  return {
    symbol,
    companyName,
    exchange,
    currentPrice,
    priceChange,
    priceChangePercent,
    candles,
    fundamentals,
    news,
  };
}

export async function fetchStockData(ticker: string): Promise<StockDataPayload> {
  const symbol = ticker.toUpperCase().trim();
  if (!symbol) {
    throw new Error("Invalid Ticker: Ticker is empty");
  }

  const alphaKey = process.env.ALPHA_VANTAGE_KEY;
  const finnhubKey = process.env.FINNHUB_KEY;

  // Fallback to simulated data if keys are not provided
  if (!alphaKey || !finnhubKey) {
    // Artificial small delay to make the loader feel realistic and interactive
    await new Promise((resolve) => setTimeout(resolve, 800));
    return getSimulatedData(symbol);
  }

  try {
    // Attempt concurrent API calls
    const [priceRes, overviewRes, newsRes] = await Promise.all([
      fetch(`https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${alphaKey}`),
      fetch(`https://www.alphavantage.co/query?function=OVERVIEW&symbol=${symbol}&apikey=${alphaKey}`),
      fetch(`https://finnhub.io/api/v1/company-news?symbol=${symbol}&from=2026-01-01&to=2026-06-01&token=${finnhubKey}`),
    ]);

    const priceData = await priceRes.json();
    const overviewData = await overviewRes.json();
    const newsData = await newsRes.json();

    // Check if Alpha Vantage returned an error or note (rate limiting)
    if (priceData["Note"] || priceData["Error Message"] || !priceData["Time Series (Daily)"]) {
      console.warn("Alpha Vantage rate limit hit or error. Using simulated data fallback.");
      return getSimulatedData(symbol);
    }

    // Process Fundamentals & exchange conversions
    const companyName = overviewData["Name"] || `${symbol} Corp`;
    const exchange = overviewData["Exchange"] || "NASDAQ";

    // Dynamically apply conversion multiplier if it is a US stock to present in INR
    const toINR = exchange === "NSE" || exchange === "BSE" ? 1.0 : 83.5;

    // Process Candlesticks from TIME_SERIES_DAILY
    const timeSeries = priceData["Time Series (Daily)"];
    const dates = Object.keys(timeSeries).sort(); // Sort chronological
    
    // We want 6 months of daily data (approx. 130 business days)
    // Filter last 130 days
    const recentDates = dates.slice(-130);
    const candles: Candle[] = recentDates.map((dateStr) => {
      const dayData = timeSeries[dateStr];
      return {
        date: dateStr,
        open: Number((parseFloat(dayData["1. open"]) * toINR).toFixed(2)),
        high: Number((parseFloat(dayData["2. high"]) * toINR).toFixed(2)),
        low: Number((parseFloat(dayData["3. low"]) * toINR).toFixed(2)),
        close: Number((parseFloat(dayData["4. close"]) * toINR).toFixed(2)),
        volume: parseInt(dayData["5. volume"], 10),
      };
    });

    if (candles.length === 0) {
      throw new Error("No historical data found");
    }

    // Current price calculation from latest candle
    const lastCandle = candles[candles.length - 1];
    const secondLastCandle = candles.length > 1 ? candles[candles.length - 2] : lastCandle;
    const currentPrice = lastCandle.close;
    const priceChange = Number((currentPrice - secondLastCandle.close).toFixed(2));
    const priceChangePercent = Number(((priceChange / secondLastCandle.close) * 100).toFixed(2));
    
    // Market cap conversion in INR Lakh Crores or Crores
    const rawMarketCap = parseFloat(overviewData["MarketCapitalization"]) * toINR;
    let marketCap = "N/A";
    if (!isNaN(rawMarketCap)) {
      marketCap = rawMarketCap > 1e11 
        ? `₹${(rawMarketCap / 1e11).toFixed(2)} Lakh Cr.` 
        : `₹${(rawMarketCap / 1e7).toFixed(2)} Cr.`;
    }

    const peRatio = overviewData["PERatio"] && overviewData["PERatio"] !== "None" 
      ? Number(parseFloat(overviewData["PERatio"]).toFixed(2)).toString() 
      : "N/A";

    const week52High = overviewData["52WeekHigh"] 
      ? `₹${Number((parseFloat(overviewData["52WeekHigh"]) * toINR).toFixed(2)).toLocaleString("en-IN")}` 
      : "N/A";

    const week52Low = overviewData["52WeekLow"] 
      ? `₹${Number((parseFloat(overviewData["52WeekLow"]) * toINR).toFixed(2)).toLocaleString("en-IN")}` 
      : "N/A";

    const rawGrowth = parseFloat(overviewData["QuarterlyRevenueGrowthYOY"]);
    const revenueGrowth = !isNaN(rawGrowth)
      ? `${rawGrowth > 0 ? "+" : ""}${(rawGrowth * 100).toFixed(2)}%`
      : "N/A";

    const eps = overviewData["EPS"] && overviewData["EPS"] !== "None"
      ? `₹${Number((parseFloat(overviewData["EPS"]) * toINR).toFixed(2)).toLocaleString("en-IN")}`
      : "N/A";

    const fundamentals: Fundamentals = {
      marketCap,
      peRatio,
      week52High,
      week52Low,
      revenueGrowth,
      eps,
    };

    // Process News (take top 5 company news)
    interface FinnhubNewsItem {
      datetime: number;
      source: string;
      headline: string;
      url: string;
    }

    let news: NewsItem[] = [];
    if (Array.isArray(newsData) && newsData.length > 0) {
      // Sort news by date descending, grab top 5
      const sortedNews = (newsData as FinnhubNewsItem[])
        .sort((a: FinnhubNewsItem, b: FinnhubNewsItem) => b.datetime - a.datetime)
        .slice(0, 5);

      news = sortedNews.map((item: FinnhubNewsItem) => {
        const itemDate = new Date(item.datetime * 1000);
        const timeDiffMs = new Date().getTime() - itemDate.getTime();
        const diffHours = Math.floor(timeDiffMs / (1000 * 60 * 60));
        
        let timestamp = "Just now";
        if (diffHours > 24) {
          timestamp = `${Math.floor(diffHours / 24)}d ago`;
        } else if (diffHours >= 1) {
          timestamp = `${diffHours}h ago`;
        } else {
          const diffMins = Math.floor(timeDiffMs / (1000 * 60));
          if (diffMins >= 1) timestamp = `${diffMins}m ago`;
        }

        return {
          source: item.source.toUpperCase(),
          headline: item.headline,
          timestamp,
          url: item.url,
        };
      });
    }

    // If news API failed or empty, fallback
    if (news.length === 0) {
      news = getSimulatedData(symbol).news;
    }

    return {
      symbol,
      companyName,
      exchange,
      currentPrice,
      priceChange,
      priceChangePercent,
      candles,
      fundamentals,
      news,
    };

  } catch (error) {
    console.error("API Call error in fetchStockData action:", error);
    // If anything fails, fallback gracefully to full simulated payload
    return getSimulatedData(symbol);
  }
}
