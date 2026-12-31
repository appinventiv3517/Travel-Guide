import Svg, { Circle, Path } from 'react-native-svg';

import { color } from '@/theme/tokens';

type IconProps = { size?: number; tint?: string };

const star = 'M12 1.5l2.7 7.8 7.8 2.7-7.8 2.7L12 22.5l-2.7-7.8L1.5 12l7.8-2.7z';

export function StarIcon({ size = 16, tint = color.yellow }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d={star} fill={tint} />
    </Svg>
  );
}

/** Compass needle, used on buttons and while a route is being shaped. */
export function NeedleIcon({ size = 18, tint = '#FFFFFF' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Circle cx={12} cy={12} r={10} fill="none" stroke={tint} strokeWidth={2.2} />
      <Path d="M16.8 7.2l-3 6.6-6.6 3 3-6.6z" fill={tint} strokeLinejoin="round" />
    </Svg>
  );
}

const line = { fill: 'none', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export function CloseIcon({ size = 18, tint = color.ink }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d="M5 5l14 14M19 5L5 19" stroke={tint} {...line} strokeWidth={3} />
    </Svg>
  );
}

export function PlusIcon({ size = 18, tint = color.ink }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d="M12 4v16M4 12h16" stroke={tint} {...line} strokeWidth={3} />
    </Svg>
  );
}

export function CheckIcon({ size = 18, tint = color.ink }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d="M4.5 12.5l5 5 10-11" stroke={tint} {...line} strokeWidth={3.2} />
    </Svg>
  );
}

export function ChevronIcon({ size = 18, tint = color.ink }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d="M5 9l7 7 7-7" stroke={tint} {...line} strokeWidth={2.8} />
    </Svg>
  );
}

export function PinIcon({ size = 20, tint = color.cobalt }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d="M12 22.5S4 15 4 9.5a8 8 0 0116 0c0 5.5-8 13-8 13z" fill={tint} />
      <Circle cx={12} cy={9.5} r={3} fill={color.paper} />
    </Svg>
  );
}

export function CalendarIcon({ size = 20, tint = color.cobalt }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d="M4 6h16v14H4zM4 11h16M8 3v5M16 3v5" stroke={tint} {...line} />
    </Svg>
  );
}

export function TagIcon({ size = 20, tint = color.cobalt }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d="M3 12l7-7h11v14H10z" stroke={tint} {...line} />
      <Circle cx={10.5} cy={12} r={1.7} fill={tint} />
    </Svg>
  );
}
