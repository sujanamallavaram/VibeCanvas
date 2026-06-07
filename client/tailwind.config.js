/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        vibe: {
          pink: '#FF006E',
          blue: '#3A86FF',
          green: '#06D6A0',
          orange: '#FB5607',
          purple: '#8338EC',
          yellow: '#FFBE0B',
          cyan: '#00F5FF',
          dark: '#0D0D0D',
          surface: '#1A1A2E',
          card: '#16213E',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'system-ui', 'sans-serif'],
      },
      animation: {
        'float-up': 'floatUp 1.5s ease-out forwards',
        'pulse-ring': 'pulseRing 1.5s ease-out infinite',
        'slide-in': 'slideIn 0.2s ease-out',
        'bounce-in': 'bounceIn 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        'fade-in': 'fadeIn 0.2s ease-out',
      },
      keyframes: {
        floatUp: {
          '0%': { opacity: 1, transform: 'translateY(0) scale(1)' },
          '100%': { opacity: 0, transform: 'translateY(-80px) scale(1.4)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(1)', opacity: 0.8 },
          '100%': { transform: 'scale(2)', opacity: 0 },
        },
        slideIn: {
          from: { opacity: 0, transform: 'translateY(-8px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        bounceIn: {
          from: { opacity: 0, transform: 'scale(0.6)' },
          to: { opacity: 1, transform: 'scale(1)' },
        },
        fadeIn: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
