export const color = {
  ink: '#14120F',
  coal: '#1F1C18',
  ivory: '#F3EEE4',
  paper: '#FAF7F0',
  sand: '#E2D9C9',
  stone: '#6A6257',
  ash: '#B9B0A2',
  /** Verdigris, the green that grows on old brass. The only accent. */
  accent: '#8FB3A4',
  accentDeep: '#2F5A4C',
  lineDark: 'rgba(20, 18, 15, 0.16)',
  lineLight: 'rgba(243, 238, 228, 0.2)',
  danger: '#9A2E1F',
} as const;

export const font = {
  regular: 'SchibstedGrotesk_400Regular',
  medium: 'SchibstedGrotesk_500Medium',
} as const;

export const ease = {
  out: 'cubic-bezier(0.16, 1, 0.3, 1)',
  inOut: 'cubic-bezier(0.7, 0, 0.2, 1)',
} as const;

export const radius = 3;
export const pageMax = 1320;
export const headerHeight = 72;

/** Browser-only CSS (clip paths, svh units, filters) that React Native's style types do not list. */
export const css = (style: Record<string, unknown>) => style as object;
