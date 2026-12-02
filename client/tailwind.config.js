/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#1F3D36',
          hover: '#17302A',
          light: '#EBF2F0',
        },
        brand: {
          50: '#f0f7f5',
          100: '#daebe6',
          200: '#b8d8d0',
          300: '#8cbeb3',
          400: '#5a9c8e',
          500: '#1F3D36', // Deep forest green
          600: '#17302A',
          700: '#132722',
          800: '#0E1F1B',
          900: '#0A1613',
          accent: '#D97706', // Warm amber accent
          amber: '#F59E0B',
        },
        cream: {
          50: '#FDFBF7',
          100: '#FAF7F2', // Main warm cream background surface
          200: '#F2ECE1', // Subtle segmented/card surface
          300: '#E5DEC9',
          400: '#D4C9AD',
        },
        charcoal: {
          50: '#f6f6f6',
          100: '#e7e7e7',
          200: '#d1d1d1',
          300: '#b0b0b0',
          400: '#888888',
          500: '#6d6d6d',
          600: '#525252',
          700: '#3f3f3f',
          800: '#2a2a2a',
          900: '#1A1A1A', // Primary dark text
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Outfit', '"Plus Jakarta Sans"', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
