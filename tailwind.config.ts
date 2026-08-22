import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#10231b",
        moss: "#184f2c",
        "moss-bright": "#2f6b40",
        rust: "#bb491c",
        chalk: "#fcfdf9",
        celery: "#eef3e8",
        line: "#d7ddd4",
        lake: "#245a6a"
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Arial", "sans-serif"]
      },
      boxShadow: {
        float: "0 24px 70px rgba(16, 35, 27, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
