/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { night: '#120a06', ivory: '#f6ecd9', gold: '#d6a842' },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        body: ['Jost', 'system-ui', 'sans-serif'],
      },
      keyframes: { flame: { '0%,100%': { transform: 'scaleY(1) scaleX(1)' }, '50%': { transform: 'scaleY(1.18) scaleX(0.85)' } } },
      animation: { flame: 'flame 0.9s ease-in-out infinite' },
    },
  },
  plugins: [],
};
