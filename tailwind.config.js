/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"IBM Plex Sans Arabic"',
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
      },
      colors: {
        main: {
          100: "#64BAC7",
          200: "#B84365",
          300: "#16151C",
          400: "#1F1E28",
        },
        surface: {
          base: "#131218",
          card: "#1D1C26",
          elevated: "#272532",
          border: "#353244",
        },
        ink: {
          primary: "#F4F4F7",
          secondary: "#ABA8BC",
        },
      },
    },
  },
  plugins: [],
};
