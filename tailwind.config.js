/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        canvas: '#EEF2EE',
        forest: '#1E4D2B',
        'tag-bg': '#E2EFDA',
        'frame-dark': '#202420',
        'winner-bg': '#FFF8E6',
        'alert-bg': '#FFF3EC',
      },
    },
  },
  plugins: [],
};