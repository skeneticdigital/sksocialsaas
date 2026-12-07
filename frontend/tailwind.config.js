/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef3f9',
          100: '#d5e1f0',
          200: '#adc4e2',
          300: '#7da1d0',
          400: '#4b79ba',
          500: '#27579e',
          600: '#19407d',
          700: '#123163',
          800: '#0d2852',
          900: '#092143',
          950: '#05142b',
        },
        gold: {
          50: '#fffdf0',
          100: '#fff9cc',
          200: '#fff299',
          300: '#ffe75c',
          400: '#FFD700',
          500: '#e6be00',
          600: '#b89400',
          700: '#8a6d00',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        premium: '0 10px 35px -10px rgba(9, 33, 67, 0.14)',
        glow: '0 0 24px rgba(255, 215, 0, 0.25)',
      },
    },
  },
  plugins: [],
};
