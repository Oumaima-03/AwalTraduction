/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        cream: "#F5EFE6",
        accent: "#9A6A4C",
        "accent-dark": "#7A5038",
        "text-main": "#2F2F2F",
        "gray-sec": "#6B7280",
        "dark-bg": "#1a1a2e",
        "dark-card": "#16213e",
        "dark-accent": "#c9956b",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        arabic: ["Noto Sans Arabic", "Amiri", "serif"],
        tifinagh: ["Noto Sans Tifinagh", "sans-serif"],
      },
    },
  },
  plugins: [],
};
