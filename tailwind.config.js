const c = (v) => `rgb(var(--${v}) / <alpha-value>)`;
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"IBM Plex Sans Arabic"', 'system-ui', 'Segoe UI', 'Tahoma', 'sans-serif'] },
      colors: {
        bg: c('bg'), surface: c('surface'), raised: c('raised'), edge: c('edge'),
        ink: c('ink'), mute: c('mute'),
        brand: c('brand'), cyan: c('cyan'),
        ok: c('ok'), warn: c('warn'), crit: c('crit'), info: c('info'),
      },
      boxShadow: { card: 'var(--shadow)' },
      keyframes: {
        pulseRing: { '0%': { transform: 'scale(.8)', opacity: '.7' }, '100%': { transform: 'scale(2.2)', opacity: '0' } },
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
        shake: { '0%,100%': { transform: 'translateX(0)' }, '25%': { transform: 'translateX(-3px)' }, '75%': { transform: 'translateX(3px)' } },
      },
      animation: { pulseRing: 'pulseRing 1.8s ease-out infinite', floaty: 'floaty 4s ease-in-out infinite', shake: 'shake .4s ease-in-out 2' },
    },
  },
  plugins: [],
};
