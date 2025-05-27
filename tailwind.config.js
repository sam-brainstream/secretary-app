/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./index.html"],
  theme: {
    extend: {
      animation: {
        "refine-pulse": "pulse 0.5s infinite",
        "pulse-fade": "pulseFade 2s infinite",
        "pulse-fade-delay": "pulseFade 2s infinite 0.5s",
      },
      keyframes: {
        pulseFade: {
          '0%': { opacity: 0.1, transform: 'scale(0.97)' },
          '50%': { opacity: 0.6, transform: 'scale(1.03)' },
          '100%': { opacity: 0.1, transform: 'scale(0.97)' },
        },
      },
    },
  },
  plugins: [],
};
