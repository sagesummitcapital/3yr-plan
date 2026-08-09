import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        limestone: "#F2F4F1",
        surface: "#FFFFFF",
        ink: "#1E2A26",
        mist: "#68766E",
        line: "#DDE3DC",
        navy: "#22314E",
        cypress: { DEFAULT: "#256D51", deep: "#174534", soft: "#E7F0E9" },
        clay: { DEFAULT: "#A34A2A", soft: "#F6E7DF" },
        honey: { DEFAULT: "#B98A1F", soft: "#FBF3DC", line: "#E8D8A8" }
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"]
      },
      boxShadow: {
        card: "0 1px 2px rgba(30,42,38,0.06), 0 4px 16px rgba(30,42,38,0.05)"
      }
    }
  },
  plugins: []
};
export default config;
