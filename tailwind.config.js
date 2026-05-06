/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'brand-primary': '#FF5C28',
        'brand-secondary': '#1A1A2E',
        'brand-accent': '#FFD166',
        'ui-background': '#F7F7F8',
        'ui-surface': '#FFFFFF',
        'ui-border': '#E8E8EC',
        'ui-muted': '#9394A5',
        'state-error': '#E63946',
        'state-success': '#2DC653',
        'state-warning': '#F4A261',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      fontSize: {
        xs: ['12px', { lineHeight: '1.4' }],
        sm: ['14px', { lineHeight: '1.5' }],
        base: ['16px', { lineHeight: '1.6' }],
        lg: ['18px', { lineHeight: '1.5' }],
        xl: ['24px', { lineHeight: '1.3' }],
        '2xl': ['30px', { lineHeight: '1.2' }],
        '3xl': ['36px', { lineHeight: '1.1' }],
      },
      spacing: {
        1: '4px',
        2: '8px',
        3: '12px',
        4: '16px',
        5: '20px',
        6: '24px',
        8: '32px',
        10: '40px',
        12: '48px',
      },
      borderRadius: {
        card: '8px',
        panel: '12px',
        pill: '9999px',
      },
      boxShadow: {
        subtle: '0 1px 3px rgba(0,0,0,0.06)',
        card: '0 4px 12px rgba(0,0,0,0.08)',
        raised: '0 8px 24px rgba(0,0,0,0.12)',
      },
      animation: {
        fadeIn: 'fadeIn 200ms ease forwards',
        bounceIn: 'bounceIn 300ms ease forwards',
        checkDraw: 'checkDraw 600ms ease forwards',
        spin: 'spin 1s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        bounceIn: {
          '0%': { transform: 'scale(0.5)', opacity: '0' },
          '60%': { transform: 'scale(1.2)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        checkDraw: {
          '0%': { strokeDashoffset: '100' },
          '100%': { strokeDashoffset: '0' },
        },
      },
    },
  },
  plugins: [],
};
