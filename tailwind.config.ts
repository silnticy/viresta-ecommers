import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { 50: "#f1f9ec", 100: "#e0f2d3", 200: "#c3e6a9", 300: "#9dd475", 400: "#78bf47", 500: "#5aa52a", 600: "#44861e", 700: "#0f6a22", 800: "#0b5a1c", 900: "#0a3d17" },
        cream: "#f7f8f4",
      },
      keyframes: { fadeUp: { "0%": { opacity: "0", transform: "translateY(12px)" }, "100%": { opacity: "1", transform: "translateY(0)" } } },
      animation: { fadeUp: "fadeUp .5s ease-out both" },
    },
  },
  plugins: [],
};
export default config;
