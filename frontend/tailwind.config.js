/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: "#f46036",
          hover: "#e04e24",
          light: "#ffe9d8",
        },
        obsidian: {
          50: "#f6f6f7",
          100: "#eef0f2",
          200: "#dadfe5",
          300: "#b9c3cf",
          400: "#93a2b4",
          500: "#75869a",
          600: "#5e6d80",
          700: "#4c5868",
          800: "#414b57",
          900: "#383f4a",
          950: "#181a1f", // deep obsidian
        }
      },
      fontFamily: {
        sans: ["var(--font-sans)", "IBM Plex Sans", "Segoe UI", "sans-serif"],
      },
    },
  },
  plugins: [],
}
