import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#071b3a",
        cobalt: "#103c8f",
        electric: "#1b79e8",
        sky: "#38bdf8",
        mist: "#f4f7fb",
        line: "#dbe5f1",
      },
      fontFamily: {
        sans: ["var(--font-manrope)", "sans-serif"],
        display: ["var(--font-jakarta)", "sans-serif"],
      },
      boxShadow: {
        card: "0 24px 70px rgba(16, 60, 143, 0.10)",
        soft: "0 12px 40px rgba(7, 27, 58, 0.08)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
} satisfies Config;
