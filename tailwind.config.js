/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        palette: {
          mauve: '#866379',
          rose: '#AA514A',
          burgundy: '#59090D',
          red: '#D40B01',
          amber: '#E49A1A',
          champagne: '#FBD58A',
        },
        cinema: {
          bg: '#0A0608',
          surface: '#150D10',
          card: '#1F1216',
          border: 'rgba(170, 81, 74, 0.25)',
          muted: '#A58E97',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Cinzel', 'Cabinet Grotesk', 'sans-serif'],
      },
      boxShadow: {
        'glow-red': '0 0 25px rgba(212, 11, 1, 0.45)',
        'glow-amber': '0 0 20px rgba(228, 154, 26, 0.35)',
        'glow-subtle': '0 10px 30px -10px rgba(89, 9, 13, 0.6)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2.5s infinite linear',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        }
      }
    },
  },
  plugins: [],
}
