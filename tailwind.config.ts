import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Vazirmatn", "system-ui", "sans-serif"],
      },
      borderRadius: {
        glass: "28px",
        card: "24px",
        xl2: "32px",
      },
      backdropBlur: {
        xs: "4px",
        "4xl": "72px",
      },
    },
  },
  plugins: [],
};

export default config;
