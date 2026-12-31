import type { ReactNode } from 'react';
import Svg, { Path } from 'react-native-svg';

import { color } from '@/theme/tokens';

const line = { fill: 'none', stroke: color.ink, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const icons: Record<string, ReactNode> = {
  start: <Path d="M12 2l2.8 7.200L22 12l-7.2 2.800L12 22l-2.8-7.200L2 12l7.2-2.800z" fill={color.ink} />,
  market: <Path d="M3 9l2-5h14l2 5M3 9c0 3.5 4.5 3.5 4.5 0 0 3.5 4.5 3.5 4.5 0 0 3.5 4.5 3.5 4.5 0 0 3.5 4.5 3.5 4.5 0M5 13v7h14v-7" {...line} />,
  shop: <Path d="M4 21V9l8-6 8 6v12zM10 21v-7h4v7" {...line} />,
  coffee: <Path d="M4 9h12v6a5 5 0 01-5 5H9a5 5 0 01-5-5zM16 10h2a2.5 2.5 0 010 5h-2M8 3v2.500M12 3v2.5" {...line} />,
  final: <Path d="M6 22V3M6 4h12l-3 4 3 4H6" {...line} />,
};

export function StopIcon({ id, size = 24 }: { id: string; size?: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>{icons[id]}</Svg>;
}
