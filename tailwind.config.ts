import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-playfair)', 'Georgia', 'serif'],
        body: ['var(--font-source-serif)', 'Georgia', 'serif'],
        mono: ['var(--font-jetbrains)', 'monospace'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50:  '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
          950: '#431407',
        },
        ink: {
          50:  '#f8f7f5',
          100: '#eeece8',
          200: '#dcd9d2',
          300: '#c4bfb4',
          400: '#a89e8f',
          500: '#8d8070',
          600: '#766a5a',
          700: '#60564a',
          800: '#4f4740',
          900: '#443e39',
          950: '#25201d',
        },
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: '100%',
            color: '#25201d',
            fontFamily: 'var(--font-source-serif)',
            lineHeight: '1.8',
            fontSize: '1.125rem',
            h2: { fontFamily: 'var(--font-playfair)', color: '#25201d', fontWeight: '700' },
            h3: { fontFamily: 'var(--font-playfair)', color: '#25201d' },
            a: { color: '#ea580c', textDecoration: 'underline', textUnderlineOffset: '3px' },
            strong: { color: '#25201d' },
            blockquote: {
              borderLeftColor: '#f97316',
              borderLeftWidth: '4px',
              fontStyle: 'italic',
              color: '#60564a',
              backgroundColor: '#fff7ed',
              padding: '1rem 1.5rem',
              borderRadius: '0 0.5rem 0.5rem 0',
            },
          },
        },
      },
      animation: {
        'slide-up': 'slideUp 0.5s ease-out',
        'fade-in': 'fadeIn 0.4s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

export default config
