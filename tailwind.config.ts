import type { Config } from "tailwindcss";

export default {
  content: ["./src/renderer/**/*.{ts,tsx,html}"],
  theme: {
    extend: {
      colors: {
        ink: "#17211f",
        mist: "#f4f7f6",
        moss: "#52695f",
        leaf: "#2f6f4e",
        flax: "#f3ca6a",
        clay: "#b96747"
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif"
        ]
      },
      boxShadow: {
        panel: "0 14px 40px rgb(23 33 31 / 0.08)"
      }
    }
  },
  plugins: []
} satisfies Config;
