/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a', // Primary Green
          700: '#15803d', // Dark Primary Green
          800: '#166534',
          900: '#14532d',
          accent: '#84cc16', // Eco Lime Green (#84cc16)
          accentHover: '#65a30d',
        },
      },
    },
  },
  plugins: [],
};
