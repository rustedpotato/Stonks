import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        void: "var(--bg-void)",
        surface: "var(--bg-surface)",
        elevated: "var(--bg-elevated)",
        'border-dim': "var(--border-dim)",
        'border-glow': "var(--border-glow)",
        'accent-cyan': "var(--accent-cyan)",
        'accent-green': "var(--accent-green)",
        'accent-red': "var(--accent-red)",
        'accent-amber': "var(--accent-amber)",
        'accent-violet': "var(--accent-violet)",
        'text-primary': "var(--text-primary)",
        'text-secondary': "var(--text-secondary)",
        'text-dim': "var(--text-dim)",
      },
      boxShadow: {
        'glow-cyan': "var(--glow-cyan)",
        'glow-green': "var(--glow-green)",
        'glow-red': "var(--glow-red)",
      },
      fontFamily: {
        orbitron: ["var(--font-orbitron)", "sans-serif"],
        rajdhani: ["var(--font-rajdhani)", "sans-serif"],
        jetbrains: ["var(--font-jetbrains)", "monospace"],
        inter: ["var(--font-inter)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
