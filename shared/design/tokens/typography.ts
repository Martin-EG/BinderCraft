export const typography = {
  family: {
    body: "'Figtree Variable', system-ui, sans-serif",
    display: "'Bricolage Grotesque Variable', 'Figtree Variable', system-ui, sans-serif",
  },
  size: {
    caption: '0.8125rem',
    body: '1rem',
    subtitle: '1.1875rem',
    title: '1.625rem',
    display: 'clamp(2rem, 5vw, 3rem)',
    pocket: 'clamp(0.5rem, 11cqi, 0.9375rem)',
    pocketDisplay: 'clamp(2rem, 62cqi, 6rem)',
  },
  weight: { regular: '400', medium: '550', bold: '700' },
  lineHeight: { tight: '1.15', body: '1.5' },
} as const;
