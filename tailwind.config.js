/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Inter Tight"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace']
      },
      colors: {
        ink: {
          950: '#0a0a0a',
          900: '#111111',
          800: '#1a1a1a',
          700: '#262626',
          600: '#404040'
        },
        paper: {
          50: '#fafaf7',
          100: '#f5f4ee',
          200: '#e8e6dd'
        },
        accent: {
          DEFAULT: '#c9a961',
          dark: '#a88a47'
        }
      }
    }
  },
  plugins: []
}
