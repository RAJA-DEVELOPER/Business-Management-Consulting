/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./*.html", "./assets/js/**/*.js"],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#060E1A',
          900: '#0B192C',
          800: '#10243E',
          700: '#1A3456',
          600: '#24456E',
        },
        steel: {
          800: '#223A58',
          700: '#2F4D73',
          600: '#3B5E8C',
          500: '#4F74A6',
          400: '#7494BE',
          200: '#C8D6E8',
          100: '#EBF0F7',
          50: '#F5F8FC',
        },
        gold: {
          700: '#8E6D2F',
          600: '#A6823D',
          500: '#C5A059',
          400: '#D4B372',
          300: '#E5CE9E',
          100: '#F8F2E4',
          50: '#FCF9F2',
        },
        coolgrey: {
          900: '#0F172A',
          800: '#1E293B',
          700: '#334155',
          600: '#475569',
          500: '#64748B',
          400: '#94A3B8',
          300: '#CBD5E1',
          200: '#E2E8F0',
          100: '#F1F5F9',
          50: '#F8FAFC',
        },
      },
      fontFamily: {
        heading: ['Manrope', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        'corporate': '0 10px 30px -10px rgba(11, 25, 44, 0.08), 0 4px 10px -4px rgba(11, 25, 44, 0.04)',
        'corporate-lg': '0 24px 48px -12px rgba(11, 25, 44, 0.14), 0 12px 24px -8px rgba(11, 25, 44, 0.06)',
        'gold-glow': '0 10px 28px -6px rgba(197, 160, 89, 0.28)',
      },
      borderRadius: {
        'corporate': '0.875rem',
      },
      letterSpacing: {
        'editorial': '-0.025em',
        'kicker': '0.14em',
      },
      maxWidth: {
        'site': '82rem',
      },
    },
  },
  plugins: [],
};
