/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        vastu: {
          gold: "#D4AF37",
          darkgold: "#AA820A",
          ruby: "#9B111E",
          emerald: "#097969",
          slate: "#1E293B",
          dark: "#0F172A",
          card: "#1E293B",
          accent: "#F59E0B",
        }
      }
    },
  },
  plugins: [],
};
