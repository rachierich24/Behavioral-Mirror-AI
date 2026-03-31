import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: { DEFAULT: "#050B18", card: "#0D1526", border: "#1A2744" },
        indigo: { 400: "#818CF8", 500: "#6366F1", 600: "#4F46E5" },
        cyan: { 400: "#22D3EE", 500: "#06B6D4" },
        amber: { 400: "#FBBF24", 500: "#F59E0B" },
        rose: { 400: "#FB7185", 500: "#F43F5E" },
        emerald: { 400: "#34D399", 500: "#10B981" },
        violet: { 400: "#A78BFA", 500: "#8B5CF6" },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Syne", "Inter", "sans-serif"],
      },
      backgroundImage: {
        "glow-indigo": "radial-gradient(ellipse at center, rgba(99,102,241,0.15) 0%, transparent 70%)",
        "glow-rose": "radial-gradient(ellipse at center, rgba(244,63,94,0.15) 0%, transparent 70%)",
        "glow-emerald": "radial-gradient(ellipse at center, rgba(16,185,129,0.15) 0%, transparent 70%)",
        "glow-amber": "radial-gradient(ellipse at center, rgba(245,158,11,0.15) 0%, transparent 70%)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4,0,0.6,1) infinite",
        "pulse-fast": "pulse 0.8s cubic-bezier(0.4,0,0.6,1) infinite",
        "spin-slow": "spin 8s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
