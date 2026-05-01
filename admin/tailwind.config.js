/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#E8622A',
          hover: '#D4521A',
          light: '#FFF0E8',
        },
        surface: '#FFFFFF',
        background: '#FFF8F2',
        border: {
          DEFAULT: '#F0E8E0',
          hover: '#D4B8A8',
        },
        text: {
          primary: '#1A1A1A',
          secondary: '#6B6B6B',
          muted: '#9B9B9B',
        },
      },
      borderRadius: {
        xl: '0.875rem',
        lg: '0.625rem',
      },
    },
  },
  plugins: [],
}
