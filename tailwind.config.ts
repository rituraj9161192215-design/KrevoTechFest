import type { Config } from "tailwindcss";

/**
 * Tailwind v3 config (typed).
 * NOTE: `content` scans the .ts files too, so every utility class used inside
 * template literals in src/lib/render.ts is picked up at build time.
 * Class names must therefore always be written out in full in the data file
 * (e.g. "bg-sky-100 text-sky-800") — never built by string concatenation
 * like `bg-${color}-100`, which Tailwind cannot see and would purge.
 */
export default {
  content: ["./index.html", "./src/**/*.{ts,css}"],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: "#0284c7",
          indigo: "#4f46e5",
          purple: "#7c3aed",
          cyan: "#0284c7",
          amber: "#d97706",
          emerald: "#059669",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
