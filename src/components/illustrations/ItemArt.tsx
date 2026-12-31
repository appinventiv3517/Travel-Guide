import type { ReactNode } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import type { ArtId } from '@/data/samples';
import { color } from '@/theme/tokens';

const { ink, cobalt, yellow, mint, sky, card } = color;
const s = { stroke: ink, strokeWidth: 3.2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

const art: Record<ArtId, ReactNode> = {
  'trading-cards': (
    <>
      <Rect x={22} y={22} width={54} height={76} rx={6} fill={cobalt} transform="rotate(-13 49 60)" {...s} />
      <G transform="rotate(8 68 60)">
        <Rect x={40} y={20} width={56} height={80} rx={6} fill={card} {...s} />
        <Rect x={47} y={28} width={42} height={48} rx={2} fill={yellow} {...s} strokeWidth={2.6} />
        <Path d="M68 35l4.3 11 11.7 4.2-11.7 4.300L68 66l-4.3-11.500L52 50.2 63.7 46z" fill={ink} />
        <Path d="M49 85h26M49 92h16" {...s} strokeWidth={3} />
      </G>
    </>
  ),
  comics: (
    <G transform="rotate(-5 60 60)">
      <Path d="M30 16h62v88H30z" fill={sky} {...s} />
      <Path d="M24 14h62v90H24z" fill={yellow} {...s} />
      <Rect x={24} y={14} width={62} height={17} fill={cobalt} {...s} />
      <Path d="M31 22.500h28" stroke={card} strokeWidth={4.5} strokeLinecap="round" />
      <Path d="M55 40l6 12 13-5-4 13 12 7-13 5 3 14-13-6-9 11-4-13-14 2 7-12-11-8 14-3-2-13 11 7z" fill={card} {...s} />
      <Path d="M55 56l-4 12h9l-4 11" fill="none" stroke={cobalt} strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" />
    </G>
  ),
  'vintage-toys': (
    <>
      <Path d="M20 78l10-30h38l12 18h14a8 8 0 018 8v12H20z" fill={cobalt} {...s} />
      <Path d="M36 54h26l8 13H31z" fill={sky} {...s} />
      <Path d="M49 54v13" {...s} />
      <Circle cx={40} cy={87} r={12} fill={yellow} {...s} />
      <Circle cx={82} cy={87} r={12} fill={yellow} {...s} />
      <Circle cx={40} cy={87} r={3} fill={ink} />
      <Circle cx={82} cy={87} r={3} fill={ink} />
      <Path d="M49 48V34" {...s} />
      <Path d="M49 34c-16-14-22 4 0 0 22 4 16-14 0 0z" fill={mint} {...s} />
    </>
  ),
  'retro-games': (
    <G transform="rotate(6 60 60)">
      <Path d="M36 12h48a8 8 0 018 8v68a20 20 0 01-20 20H36a8 8 0 01-8-8V20a8 8 0 018-8z" fill={mint} {...s} />
      <Rect x={37} y={22} width={46} height={36} rx={4} fill={ink} />
      <Path d="M57 29h6v5h5v5h5v6h-5v-1h-5v6h-6v-6h-5v1h-5v-6h5v-5h5z" fill={yellow} />
      <Path d="M44 69h7v6h6v7h-6v6h-7v-6h-6v-7h6z" fill={ink} />
      <Circle cx={80} cy={71} r={5.5} fill={cobalt} {...s} strokeWidth={2.6} />
      <Circle cx={68} cy={80} r={5.5} fill={cobalt} {...s} strokeWidth={2.6} />
      <Path d="M52 98h8" {...s} />
    </G>
  ),
  records: (
    <>
      <Circle cx={72} cy={60} r={38} fill={ink} />
      <Circle cx={72} cy={60} r={29} fill="none" stroke="#46506B" strokeWidth={1.5} />
      <Circle cx={72} cy={60} r={22} fill="none" stroke="#46506B" strokeWidth={1.5} />
      <Circle cx={72} cy={60} r={13} fill={yellow} />
      <Circle cx={72} cy={60} r={3} fill={ink} />
      <Rect x={12} y={20} width={62} height={80} rx={3} fill={cobalt} {...s} />
      <Path d="M12 82a30 30 0 0131-31 31 31 0 0131 31" fill={yellow} {...s} />
      <Path d="M24 82a19 19 0 0138 0" fill={card} {...s} />
      <Path d="M12 82h62" {...s} />
      <Path d="M20 91h24" stroke={card} strokeWidth={3.5} strokeLinecap="round" />
    </>
  ),
  antiques: (
    <>
      <Path d="M41 38c-22-8-26 22 2 28M79 38c22-8 26 22-2 28" fill="none" {...s} strokeWidth={4.5} />
      <Path d="M46 18h28l-4 14c22 14 22 44 0 58H50c-22-14-22-44 0-58z" fill={cobalt} {...s} />
      <Path d="M35 56c8-6 16 6 25 0s17 6 25 0v14c-8 6-16-6-25 0s-17-6-25 0z" fill={yellow} {...s} strokeWidth={2.6} />
      <Path d="M44 90h32l5 13H39z" fill={mint} {...s} />
      <Path d="M42 18h36" {...s} strokeWidth={5} />
    </>
  ),
  watches: (
    <>
      <Path d="M44 40l3-28h26l3 28zM44 80l3 28h26l3-28z" fill={cobalt} {...s} />
      <Path d="M60 90v3M60 99v2M60 18v4" stroke={card} strokeWidth={3.5} strokeLinecap="round" />
      <Rect x={86} y={55} width={9} height={10} rx={2} fill={yellow} {...s} />
      <Circle cx={60} cy={60} r={28} fill={yellow} {...s} />
      <Circle cx={60} cy={60} r={20} fill={card} {...s} strokeWidth={2.6} />
      <Path d="M60 47v13l9 5" fill="none" {...s} strokeWidth={3.6} />
    </>
  ),
  unexpected: (
    <>
      <Path d="M60 6l6.5 17L84 29.5 66.5 36 60 53l-6.5-17L36 29.5 53.5 23z" fill={yellow} {...s} />
      <Path d="M24 62h72v42H24z" fill={cobalt} {...s} />
      <Path d="M24 62L12 48h34l14 14zM96 62l12-14H74L60 62z" fill={mint} {...s} />
      <Path d="M60 62v42" {...s} />
      <Circle cx={90} cy={30} r={3.5} fill={cobalt} />
      <Circle cx={28} cy={22} r={3.5} fill={cobalt} />
    </>
  ),
  clock: (
    <>
      <Path d="M20 96l12-70h20v70z" fill={cobalt} {...s} />
      <Path d="M36 98V48a30 30 0 0160 0v50z" fill={yellow} {...s} />
      <Circle cx={66} cy={52} r={21} fill={card} {...s} />
      <Path d="M66 37v2M66 65v2M51 52h2M79 52h2" {...s} strokeWidth={3} />
      <Path d="M66 42v10l8 6" fill="none" {...s} strokeWidth={3.6} />
      <Path d="M48 85h36" {...s} strokeWidth={3} />
      <Path d="M58 18v-6h16v6" fill="none" {...s} />
      <Path d="M30 98h74" {...s} strokeWidth={5} />
    </>
  ),
  book: (
    <G transform="rotate(-7 60 60)">
      <Path d="M32 90h58v14H32a7 7 0 010-14z" fill={card} {...s} />
      <Path d="M25 97V24a10 10 0 0110-10h55v76H32a7 7 0 00-7 7z" fill={cobalt} {...s} />
      <Path d="M36 14v76" {...s} strokeWidth={2.6} />
      <Path d="M70 32a19 19 0 100 36 15 15 0 010-36z" fill={yellow} {...s} strokeWidth={2.6} />
      <Path d="M76 42l2.5 6 6 2.2-6 2.3-2.5 6-2.5-6-6-2.3 6-2.200z" fill={card} />
      <Path d="M45 97h38" {...s} strokeWidth={2} />
    </G>
  ),
  robot: (
    <>
      <Path d="M60 18V8" {...s} />
      <Circle cx={60} cy={8} r={4} fill={yellow} {...s} strokeWidth={2.6} />
      <Path d="M30 54H18v24M90 54h12v24" fill="none" {...s} strokeWidth={6} />
      <Path d="M13 78h10v8H13zM97 78h10v8H97z" fill={yellow} {...s} strokeWidth={2.6} />
      <Path d="M40 86h14v20H36zM66 86h14l4 20H66z" fill={mint} {...s} />
      <Rect x={38} y={18} width={44} height={28} rx={5} fill={yellow} {...s} />
      <Circle cx={51} cy={30} r={5} fill={card} {...s} strokeWidth={2.6} />
      <Circle cx={69} cy={30} r={5} fill={card} {...s} strokeWidth={2.6} />
      <Path d="M52 40h16" {...s} strokeWidth={2.6} />
      <Rect x={30} y={46} width={60} height={42} rx={6} fill={cobalt} {...s} />
      <Circle cx={48} cy={64} r={9} fill={card} {...s} strokeWidth={2.6} />
      <Path d="M48 64l4-5" {...s} strokeWidth={2.6} />
      <Ellipse cx={73} cy={59} rx={4} ry={4} fill={yellow} />
      <Path d="M66 73h16" stroke={mint} strokeWidth={4.5} strokeLinecap="round" />
    </>
  ),
};

/** The one-page catalogue of drawn collectibles used across the site. Decorative by default. */
export function ItemArt({ id, size = 72 }: { id: ArtId; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" aria-hidden>
      {art[id]}
    </Svg>
  );
}
