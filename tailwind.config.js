/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        carbon: {
          950: '#07080A',
          900: '#0B0C0E',
          800: '#121418',
          700: '#1B1E24',
          600: '#272B33',
        },
        titanium: {
          100: '#F4F6F9',
          200: '#E4E7EC',
          400: '#98A2B3',
          500: '#667085',
        },
        motorsport: {
          red: '#E11D2E',
          crimson: '#B91524',
          glow: '#FF2A3C',
        },
      },
      fontFamily: {
        display: ['"Oswald"', '"Barlow Condensed"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        telemetry: '0.22em',
      },
    },
  },
  plugins: [],
};
