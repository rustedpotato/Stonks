import type { Metadata } from "next";
import { Orbitron, Rajdhani, JetBrains_Mono, Inter } from "next/font/google";
import "./globals.css";

// Load Google Fonts and assign Tailwind CSS variables
const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-orbitron",
  display: "swap",
});

const rajdhani = Rajdhani({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-rajdhani",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ΣTOCKPULSE AI // Quantitative Financial Synthesis & Market Dashboards",
  description: "Institutional-grade retail market intelligence. Deploy custom AI synthesis pipelines to analyze OHLCV historical prices, daily technical indicators, and real-time news sentiment for any ticker symbol.",
  keywords: ["financial intelligence", "stock analysis", "AI stock dashboard", "quantitative finance", "Claude sonnet", "NEOFUTURE"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body
        className={`${orbitron.variable} ${rajdhani.variable} ${jetbrainsMono.variable} ${inter.variable} font-inter antialiased select-none bg-void text-text-primary`}
      >
        {children}
      </body>
    </html>
  );
}
