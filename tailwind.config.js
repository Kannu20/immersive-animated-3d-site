/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // Deep cosmos color palette
      colors: {
        void:     '#020408',
        deep:     '#050d18',
        abyss:    '#0a1628',
        cyan:     '#00e5ff',
        teal:     '#00b4d8',
        gold:     '#ffd60a',
        plasma:   '#a855f7',
        aurora:   '#00f5a0',
      },
      fontFamily: {
        display: ['var(--font-display)', 'monospace'],
        body:    ['var(--font-body)', 'sans-serif'],
        mono:    ['var(--font-mono)', 'monospace'],
      },
      // Custom animation timings
      transitionTimingFunction: {
        'expo-out': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'expo-in':  'cubic-bezier(0.7, 0, 0.84, 0)',
        'spring':   'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [],
};
