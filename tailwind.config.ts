import type { Config } from "tailwindcss";

/**
 * STRIKE XI brand tokens — single source of truth for palette & type scale.
 * Palette is exact per brand specification (see lib/content.ts for copy).
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#11100e",
        charcoal: "#1b1916",
        lime: "#d5f759",
        offwhite: "#f4f0e7",
        steel: "#94918a",
      },
      fontFamily: {
        display: ["var(--font-display)", "Arial Narrow", "sans-serif"],
        body: ["var(--font-body)", "Segoe UI", "sans-serif"],
        mono: ["var(--font-mono)", "Consolas", "monospace"],
      },
      screens: {
        xs: "420px",
      },
      letterSpacing: {
        tightest: "-0.04em",
        widest2: "0.35em",
      },
      transitionTimingFunction: {
        cinematic: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
