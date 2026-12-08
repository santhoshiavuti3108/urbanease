/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        lavender: {
          50: '#F3E8FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C5DFA',
          700: '#6D28D9',
          800: '#5B21B6',
        },
        charcoal: {
          500: '#52526B',
          600: '#3F3F52',
          700: '#27273A',
          800: '#1E1E2E',
          900: '#161622',
        },
        pale: {
          50: '#FAFAFC',
          100: '#F8F9FB',
          200: '#F1F2F6',
          border: '#E5E7EB',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
