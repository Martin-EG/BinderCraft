export const motion = {
  duration: {
    none: '0s',
    fast: '120ms',
    regular: '200ms',
    pulse: '1400ms',
    spin: '800ms',
    pageTurn: '1600ms',
  },
  delay: { pageTurn: '900ms' },
  easing: { standard: 'cubic-bezier(0.2, 0, 0, 1)' },
} as const;
