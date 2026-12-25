/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: '#FFFFFF',
          100: '#FAF9F5',
          200: '#F2F0E8',
          300: '#E6E2D5',
          400: '#D4CEBC',
        },
        forest: {
          50: '#EEF5F1',
          100: '#D7E8DE',
          200: '#B0D1BE',
          300: '#7FB296',
          400: '#4F8F6E',
          500: '#2D6A4F',
          600: '#1F513B',
          700: '#1B4332',
          800: '#133024',
          900: '#0C1F17',
        },
        saffron: {
          50: '#FFF8EB',
          100: '#FEEDCA',
          200: '#FCD890',
          300: '#F9BD4E',
          400: '#F0A01F',
          500: '#D97706',
          600: '#B45309',
          700: '#8F3F08',
        },
        slateink: {
          50: '#F4F6F5',
          100: '#E5EAE7',
          200: '#CBD4CF',
          300: '#A3B1A9',
          400: '#6F8077',
          500: '#4D5D55',
          600: '#394640',
          700: '#28332E',
          800: '#1C2420',
          900: '#111613',
        },
      },
      fontFamily: {
        display: ['"Outfit"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Devanagari"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -6px rgba(27, 67, 50, 0.08)',
        elevated: '0 14px 40px -12px rgba(27, 67, 50, 0.16)',
        card: '0 1px 3px rgba(28, 36, 32, 0.05), 0 4px 12px -4px rgba(28, 36, 32, 0.06)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
        'slide-in-right': 'slide-in-right 0.28s cubic-bezier(0.16, 1, 0.3, 1) both',
        'fade-in': 'fade-in 0.2s ease-out both',
      },
    },
  },
  plugins: [],
};
