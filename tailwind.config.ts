import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./dashboard/**/*.{ts,tsx}",
    "./quiz/**/*.{ts,tsx}",
    "./animations/**/*.{ts,tsx}",
    "./styles/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        clay: {
          900: "#1A0600",
          800: "#531500",
          700: "#8C2400",
          600: "#C53300",
          500: "#FF6B39",
          400: "#FF9672",
          300: "#FFC1AB",
          200: "#FFECE5"
        },
        ink: "#0f172a",
        mist: "#e2e8f0",
        aurora: "#36f3c3",
        cobalt: "#1f2a56",
        ember: "#ff7a59",
        glint: "#ffe7a8"
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"]
      },
      boxShadow: {
        glow: "0 20px 60px -30px rgba(54,243,195,0.6)"
      },
      backgroundImage: {
        "radial-aurora": "radial-gradient(circle at top left, rgba(54,243,195,0.45), transparent 60%)",
        "radial-ember": "radial-gradient(circle at 20% 20%, rgba(255,122,89,0.4), transparent 55%)",
        "mesh": "linear-gradient(120deg, rgba(15,23,42,0.9), rgba(31,42,86,0.9))"
      }
    }
  },
  plugins: []
};

export default config;
