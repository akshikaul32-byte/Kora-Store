import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Space Grotesk'", "system-ui", "sans-serif"],
        sans: ["'Manrope'", "system-ui", "sans-serif"],
      },
      colors: {
        canvas: "var(--color-canvas)",
        card: "var(--color-card)",
        studio: "var(--color-studio)",
        ink: {
          DEFAULT: "var(--color-ink)",
          secondary: "var(--color-ink-secondary)",
          muted: "var(--color-ink-muted)",
        },
        line: {
          DEFAULT: "var(--color-border)",
          strong: "var(--color-border-strong)",
          control: "var(--color-border-control)",
        },
        accent: {
          DEFAULT: "var(--color-accent)",
          aa: "var(--color-accent-aa)",
          hover: "var(--color-accent-hover)",
          soft: "var(--color-accent-soft)",
        },
        status: {
          success: "var(--color-success)",
          "success-bg": "var(--color-success-bg)",
          warning: "var(--color-warning)",
          "warning-bg": "var(--color-warning-bg)",
          danger: "var(--color-danger)",
          "danger-bg": "var(--color-danger-bg)",
        },
      },
      borderRadius: {
        bento: "1.5rem",
        card: "1.125rem",
        tag: "0.5rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(39,37,44,0.04), 0 8px 24px -12px rgba(39,37,44,0.08)",
        elevated: "0 4px 12px rgba(39,37,44,0.06), 0 24px 48px -20px rgba(39,37,44,0.14)",
        garment: "0 18px 28px -18px rgba(39,37,44,0.22)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
