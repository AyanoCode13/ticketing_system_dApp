import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        venue: {
          bg: "#12100e",
          raised: "#1c1814",
          card: "#241f1a",
          line: "#3a3228",
          gold: "#e0b15a",
          "gold-bright": "#f0c878",
          cream: "#f6efe4",
          muted: "#b7aa98",
          danger: "#d36b5a",
          taken: "#5a463c",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        gold: "0 0 0 1px rgba(224, 177, 90, 0.35), 0 18px 40px rgba(0, 0, 0, 0.35)",
      },
      gridTemplateColumns: {
        seats: "repeat(auto-fill, minmax(2.25rem, 1fr))",
      },
    },
  },
  plugins: [],
};

export default config;
