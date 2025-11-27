import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(220 27% 7%)",
        surface: "hsl(222 35% 11%)",
        accent: {
          DEFAULT: "hsl(202 100% 52%)",
          foreground: "hsl(210 100% 97%)"
        }
      }
    }
  },
  plugins: []
};

export default config;
