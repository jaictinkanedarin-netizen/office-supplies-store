/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        slate: { 900: "#0F172A", 800: "#1E293B", 500: "#64748B", 100: "#F1F5F9" },
        amber: { 500: "#F59E0B", 600: "#D97706" }
      }
    }
  },
  plugins: []
};