import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        void: '#0A0A0B',
        panel: '#121316',
        inset: '#060607',
        primary: '#E8E8E3',
        dim: '#6B6E76',
        phos: '#4DF08A',
        coin: '#FFB627',
        alert: '#FF4D4D',
      },
      fontFamily: {
        display: ['var(--font-display)', 'monospace'],
        mono: ['var(--font-body)', 'monospace'],
      },
      boxShadow: {
        phos: '0 0 12px rgba(77,240,138,0.35)',
        coin: '0 0 12px rgba(255,182,39,0.30)',
      },
      keyframes: {
        blink: { '0%,49%': { opacity: '1' }, '50%,100%': { opacity: '0' } },
        flicker: {
          '0%,100%': { opacity: '1' },
          '8%': { opacity: '0.4' },
          '12%': { opacity: '1' },
          '20%': { opacity: '0.7' },
          '24%': { opacity: '1' },
        },
        sweep: { '0%': { transform: 'translateY(-100%)' }, '100%': { transform: 'translateY(200%)' } },
      },
      animation: {
        blink: 'blink 1s steps(1) infinite',
        flicker: 'flicker 0.6s ease-in-out',
        sweep: 'sweep 0.7s ease-out',
      },
    },
  },
  plugins: [],
};
export default config;
