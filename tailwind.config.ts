import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#F9FBF9",
        cheum: {
          DEFAULT: "#0F766E",
          50: "#F0FDF9",
          100: "#CCFBF1",
          200: "#99F6E4",
          500: "#14B8A6",
          600: "#0D9488",
          700: "#0F766E",
          800: "#115E59",
          900: "#134E4A",
        },
        leaf: {
          DEFAULT: "#10B981",
          50: "#ECFDF5",
          100: "#D1FAE5",
          500: "#10B981",
          600: "#059669",
        },
      },
      fontFamily: {
        sans: [
          "Pretendard Variable",
          "Pretendard",
          "-apple-system",
          "BlinkMacSystemFont",
          "system-ui",
          "Roboto",
          "Helvetica Neue",
          "Segoe UI",
          "Apple SD Gothic Neo",
          "Noto Sans KR",
          "Malgun Gothic",
          "sans-serif",
        ],
      },
      boxShadow: {
        bento: "0 2px 10px -2px rgba(15, 118, 110, 0.05), 0 1px 3px -1px rgba(17, 24, 39, 0.03)",
        "bento-hover": "0 14px 30px -6px rgba(15, 118, 110, 0.12), 0 4px 12px -2px rgba(17, 24, 39, 0.05)",
        glass: "inset 0 1px 0 0 rgba(255, 255, 255, 0.85), 0 8px 24px -4px rgba(15, 118, 110, 0.08)",
      },
    },
  },
  plugins: [],
};
export default config;
