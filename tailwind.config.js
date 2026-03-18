/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Playfair Display'", "serif"],
        body: ["'DM Sans'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        cream: "#faf7f2",
        parchment: "#f0e8d8",
        rust: "#c4522a",
        forest: "#2d5a3d",
        cobalt: "#1a3a6b",
        gold: "#d4a843",
        ink: "#1a1208",
      },
    },
  },
  plugins: [],
};

