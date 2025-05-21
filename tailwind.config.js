/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./index.html"],
  theme: {
    extend: {
      animation: {
        "refine-pulse": "pulse 0.5s infinite",
      },
    },
  },
  plugins: [],
};
