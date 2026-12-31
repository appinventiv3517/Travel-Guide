export const color = {
  paper: '#FBF4E2',
  manila: '#F1E3C2',
  card: '#FFFCF4',
  ink: '#14213F',
  inkSoft: '#46506B',
  cobalt: '#2340E0',
  cobaltDeep: '#172FB4',
  sky: '#DCE4FC',
  yellow: '#F8C537',
  mint: '#A6DBBF',
  line: 'rgba(20, 33, 63, 0.18)',
  onInkSoft: '#C3CBE2',
  onInkLine: 'rgba(251, 244, 226, 0.22)',
} as const;

export const font = {
  display: 'Caprasimo_400Regular',
  body: 'HankenGrotesk_400Regular',
  bodyMedium: 'HankenGrotesk_500Medium',
  bodyBold: 'HankenGrotesk_700Bold',
  tag: 'SofiaSansExtraCondensed_600SemiBold',
  hand: 'ReenieBeanie_400Regular',
} as const;

export const space = (n: number) => n * 4;

export const shadow = {
  paper: '0 1px 1px rgba(20,33,63,.10), 0 10px 24px -10px rgba(20,33,63,.28)',
  lifted: '0 2px 2px rgba(20,33,63,.10), 0 28px 44px -18px rgba(20,33,63,.42)',
} as const;

export const ease = {
  out: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
  spring: 'cubic-bezier(0.34, 1.5, 0.5, 1)',
  inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
} as const;

export const pageMax = 1240;
