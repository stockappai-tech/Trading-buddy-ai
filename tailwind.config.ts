import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./types/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        background: "rgb(var(--color-bg) / <alpha-value>)",
        foreground: "rgb(var(--color-fg) / <alpha-value>)",
        panel: "rgb(var(--color-panel) / <alpha-value>)",
        panelElevated: "rgb(var(--color-panel-elevated) / <alpha-value>)",
        border: "rgb(var(--color-border) / <alpha-value>)",
        accent: "rgb(var(--color-accent) / <alpha-value>)",
        accentForeground: "rgb(var(--color-accent-foreground) / <alpha-value>)",
        muted: "rgb(var(--color-muted) / <alpha-value>)",
        chartPositive: "rgb(var(--color-positive) / <alpha-value>)",
        chartNegative: "rgb(var(--color-negative) / <alpha-value>)",
        warning: "rgb(var(--color-warning) / <alpha-value>)",
        glassWhite: "rgb(var(--glass-white) / <alpha-value>)",
        glassHighlight: "rgb(var(--glass-highlight) / <alpha-value>)",
        glassShadow: "rgb(var(--glass-shadow) / <alpha-value>)"
      },
      borderRadius: {
        card: "var(--radius-card)",
        panel: "var(--radius-panel)",
        control: "var(--radius-control)",
        pill: "999px"
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular"]
      },
      boxShadow: {
        panel: "var(--shadow-panel)",
        glass: "var(--shadow-glass)",
        float: "var(--shadow-float)"
      },
      backdropBlur: {
        glass: "20px",
        dock: "28px"
      },
      backgroundImage: {
        "app-ambient":
          "radial-gradient(circle at top left, rgba(143, 211, 255, 0.14), transparent 22%), radial-gradient(circle at top right, rgba(126, 231, 216, 0.12), transparent 24%), linear-gradient(180deg, rgba(9, 14, 22, 0.92), rgba(7, 11, 18, 1))",
        "glass-sheen":
          "linear-gradient(180deg, rgba(255,255,255,0.16), rgba(255,255,255,0.02))",
        "glass-stroke":
          "linear-gradient(180deg, rgba(255,255,255,0.22), rgba(255,255,255,0.04))"
      },
      transitionTimingFunction: {
        apple: "cubic-bezier(0.2, 0.8, 0.2, 1)"
      }
    }
  },
  plugins: []
};

export default config;
