/**
 * Design Tokens
 *
 * Typed constants mirroring the CSS custom properties in app.css.
 * Used in Framer Motion configs and programmatic theming.
 */

export const colors = {
  forest:  '#0B3D2E',
  leaf:    '#1E6F4A',
  leafLight: '#2A8A5C',
  mint:    '#A7E4B5',
  mintLight: '#C8EED2',
  cream:   '#F5F1E8',
  creamDark: '#EDE8DC',
  ink:     '#0A0A0A',
  inkMuted: '#3D3D3D',
  white:   '#FFFFFF',

  // Semantic
  success: '#22C55E',
  warning: '#F59E0B',
  error:   '#EF4444',
  info:    '#3B82F6',

  // Tier colors
  bronze:   '#CD7F32',
  silver:   '#9E9E9E',
  gold:     '#F9A825',
  platinum: '#00BCD4',

  // Chart palette (accessible, distinct)
  chart: {
    transport:   '#1E6F4A',
    electricity: '#A7E4B5',
    food:        '#F9A825',
    shopping:    '#3B82F6',
    waste:       '#EF4444',
    benchmark:   '#9E9E9E',
    eco:         '#22C55E',
    paris:       '#8B5CF6',
  },
} as const;

export const fonts = {
  display: '"Instrument Serif", Georgia, serif',
  body:    '"Inter", "Work Sans", system-ui, sans-serif',
} as const;

export const spacing = {
  xs:  '0.25rem',
  sm:  '0.5rem',
  md:  '1rem',
  lg:  '1.5rem',
  xl:  '2rem',
  '2xl': '3rem',
  '3xl': '4rem',
} as const;

export const borderRadius = {
  sm:   '0.375rem',
  md:   '0.5rem',
  lg:   '0.75rem',
  xl:   '1rem',
  full: '9999px',
} as const;

/** Framer Motion ease presets */
export const easings = {
  spring: { type: 'spring', stiffness: 300, damping: 30 } as const,
  smooth: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
  sharp:  [0.25, 0.1, 0.25, 1.0] as [number, number, number, number],
} as const;

/** Framer Motion standard transition durations (seconds) */
export const durations = {
  fast:   0.15,
  normal: 0.25,
  slow:   0.4,
  xslow:  0.7,
} as const;

/** Standard animation variants */
export const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: durations.normal, ease: easings.smooth },
  },
} as const;

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: durations.normal },
  },
} as const;

export const staggerContainer = (staggerChildren = 0.07, delayChildren = 0) => ({
  hidden: {},
  visible: {
    transition: { staggerChildren, delayChildren },
  },
});

export const slideInLeft = {
  hidden: { opacity: 0, x: -30 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: durations.normal, ease: easings.smooth },
  },
} as const;

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: durations.normal, ease: easings.smooth },
  },
} as const;
