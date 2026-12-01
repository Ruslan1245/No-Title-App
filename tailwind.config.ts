import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0A0906", "ink-2": "#100D08", bg: "#0C0A07", card: "#151209", surface2: "#1C1810",
        line: "rgba(203,176,120,.14)", line2: "rgba(203,176,120,.30)",
        tan: "#CBB084", "accent-ink": "#E2CD9A", "tan-deep": "#A98B52",
        cream: "#ECE6D7", "cream-dim": "#B7B0A0", muted: "#8B8474", muted2: "#6B6557",
        success: "#9CC07E", warning: "#E0B45E", error: "#E08375",
      },
      fontFamily: {
        display: ["var(--font-anton)", "Arial Narrow", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: { DEFAULT: "4px", sm: "3px", lg: "6px" },
      maxWidth: { wrap: "1180px" },
      keyframes: { mq: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } } },
      animation: { mq: "mq 32s linear infinite" },
    },
  },
  plugins: [],
};
export default config;
