import Svg, { Path } from 'react-native-svg';

import { color } from '@/theme/tokens';

const shapes = {
  close: 'M5 5l14 14M19 5L5 19',
  plus: 'M12 4.5v15M4.5 12h15',
  check: 'M5 12.500l4.5 4.500L19 7',
  chevron: 'M6 9.500l6 6 6-6',
  back: 'M14.5 5.500L8 12l6.5 6.5',
  next: 'M9.5 5.500L16 12l-6.5 6.5',
  bookmark: 'M6.5 4h11v16.500L12 16l-5.5 4.500z',
} as const;

type Props = { name: keyof typeof shapes; size?: number; tint?: string; filled?: boolean };

/** A small set of hairline icons, all drawn on the same 24px grid. */
export function Icon({ name, size = 20, tint = color.ink, filled }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d={shapes[name]} fill={filled ? tint : 'none'} stroke={tint} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
