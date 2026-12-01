
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#F0F7F3',
          100: '#DDEFE7',
          200: '#C4E2D4',
          300: '#A1CEB8',
          400: '#78B395',
          500: '#66b890',
          600: '#477C6B',
          700: '#386456',
          800: '#26453b',
          900: '#1c352e',
        },
        saffron: {
          400: '#d6a1ab',
          500: '#b49aa0',
          600: '#eb7a96',
        },
        blush: {
          50: '#FFF7F8',
          100: '#FCEEF0',
          200: '#F8E4E8',
          300: '#c78a98',
          400: '#633943',
        },
        cream: '#423e33',
      },
      boxShadow: {
        card: '0 3px 18px rgba(53, 68, 61, 0.06)',
        soft: '0 8px 28px rgba(71, 124, 107, 0.10)',
      },
    },
  },
  plugins: [],
};

