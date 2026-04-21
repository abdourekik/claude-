import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        vault: {
          50:  '#f0f4ff',
          100: '#dde7ff',
          200: '#c3d0ff',
          300: '#9db1ff',
          400: '#7488ff',
          500: '#4f62f8',
          600: '#3a44ed',
          700: '#2f34d4',
          800: '#272dab',
          900: '#262d87',
        },
      },
    },
  },
  plugins: [],
} satisfies Config
