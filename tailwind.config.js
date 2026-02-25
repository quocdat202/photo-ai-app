/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#1A3A8A", light: "#2563EB", dark: "#0F2560" },
        secondary: "#3B82F6",
        surface: "#0A1128",
        border: "#1A2744",
      },
    },
  },
  plugins: [],
};
