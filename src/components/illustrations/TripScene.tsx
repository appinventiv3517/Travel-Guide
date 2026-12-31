import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { smooth } from '@/components/ui/Motion';
import type { TripId } from '@/data/trips';
import { color } from '@/theme/tokens';

const { ink, cobalt, cobaltDeep, yellow, mint, sky, card, manila } = color;
const night = '#10248A';
const s = { stroke: ink, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

const windows = (x: number, y: number, columns: number, rows: number, gap: number, fill: string, w = 8, h = 10) =>
  Array.from({ length: columns * rows }, (_, i) => (
    <Rect key={`${x}-${y}-${i}`} x={x + (i % columns) * gap} y={y + Math.floor(i / columns) * (gap + 3)} width={w} height={h} fill={fill} />
  ));

type Scene = { ground: string; back: ReactNode; mid: ReactNode; front: ReactNode };

const scenes: Record<TripId, Scene> = {
  tokyo: {
    ground: cobaltDeep,
    back: (
      <>
        <Circle cx={284} cy={98} r={62} fill={yellow} />
        <Path d="M96 250l26-150 5-44 5 44 26 150z" fill={night} />
        <Path d="M108 180h38M114 146h26M119 112h16" stroke={cobaltDeep} strokeWidth={5} />
        <Path d="M0 210h50v-34h40v50h60v-60h54v40h50v-52h64v70h82v90H0z" fill={night} />
        {[[40, 44], [186, 38], [360, 34], [70, 100], [210, 92]].map(([x, y]) => (
          <Circle key={x} cx={x} cy={y} r={2.5} fill={card} />
        ))}
      </>
    ),
    mid: (
      <>
        <Rect x={-10} y={112} width={104} height={200} fill={ink} />
        <Rect x={300} y={92} width={120} height={220} fill={ink} />
        {windows(10, 130, 3, 5, 24, mint, 13, 15)}
        {windows(346, 112, 2, 6, 28, sky, 15, 17)}
        {/* Hanging signs with invented pixel marks rather than real lettering */}
        <Rect x={86} y={118} width={34} height={104} rx={5} fill={yellow} {...s} />
        <Path d="M97 132h12v12H97zM97 156h6v6h6v6H97zM103 182h6v12H97v-6h6z" fill={ink} />
        <Rect x={278} y={104} width={36} height={118} rx={5} fill={mint} {...s} />
        <Path d="M290 118h12v6h-6v6h6v6h-12zM290 150h12v12h-12zM290 176h6v6h6v12h-6v-6h-6z" fill={ink} />
        <Rect x={150} y={170} width={104} height={60} fill={ink} />
        <Path d="M144 170h116l-10-20h-96z" fill={yellow} {...s} />
        <Path d="M166 186h72v10h-72z" fill={mint} />
      </>
    ),
    front: (
      <>
        <Path d="M-10 262h420v50H-10z" fill={manila} />
        <Path d="M-10 262h420" {...s} />
        <G transform="translate(150 128)">
          <Path d="M8 164V74l14-26V14h76v34l8 26v90z" fill={mint} {...s} />
          <Path d="M22 14h76v18H22z" fill={yellow} {...s} />
          <Path d="M36 23h48" stroke={ink} strokeWidth={5} strokeLinecap="round" />
          <Path d="M30 40h60v40H26z" fill={ink} />
          <Path d="M54 48h12v6h6v12h-6v6H54v-6h-6V54h6z" fill={yellow} />
          <Path d="M8 88h98l6 16H2z" fill={card} {...s} />
          <Path d="M32 96V80" {...s} strokeWidth={5} />
          <Circle cx={32} cy={77} r={7} fill={cobalt} {...s} />
          <Circle cx={72} cy={95} r={5} fill={yellow} {...s} />
          <Circle cx={90} cy={95} r={5} fill={cobalt} {...s} />
          <Rect x={42} y={118} width={30} height={26} rx={3} fill={cobalt} {...s} />
        </G>
      </>
    ),
  },
  paris: {
    ground: yellow,
    back: (
      <>
        <Circle cx={92} cy={86} r={44} fill={card} />
        <Path d="M250 250c26-44 34-110 38-196h6c4 86 12 152 38 196h-24c-6-20-10-30-17-30s-11 10-17 30z" fill="#E5AC1E" />
        <Path d="M264 180h54M274 128h34" stroke="#E5AC1E" strokeWidth={10} />
        <Path d="M150 74q8-9 15 0 7-9 15 0M186 54q6-7 12 0 6-7 12 0" fill="none" {...s} strokeWidth={2.5} />
      </>
    ),
    mid: (
      <>
        <Path d="M-10 142h122v170H-10z" fill={card} {...s} />
        <Path d="M-10 142l12-46h98l14 46z" fill={cobalt} {...s} />
        <Path d="M18 134v-24a10 10 0 0120 0v24zM62 134v-24a10 10 0 0120 0v24z" fill={sky} {...s} />
        <Path d="M20 96V74h16v22M74 96V80h12v16" fill={manila} {...s} />
        {[8, 44, 80].map((x) => (
          <Rect key={x} x={x} y={158} width={20} height={44} fill={sky} {...s} />
        ))}
        <Path d="M4 192h28M40 192h28M76 192h28" {...s} strokeWidth={4} />
        <Path d="M318 164h100v150H318z" fill={mint} {...s} />
        <Path d="M314 164l10-40h100v40z" fill={ink} {...s} />
        <Path d="M340 158v-18a8 8 0 0116 0v18z" fill={yellow} {...s} />
        <Rect x={334} y={182} width={20} height={40} fill={card} {...s} />
        <Rect x={372} y={182} width={20} height={40} fill={card} {...s} />
      </>
    ),
    front: (
      <>
        <Path d="M-10 268h420v44H-10z" fill={manila} />
        <Path d="M-10 268h420" {...s} />
        <Path d="M108 172v118M302 172v118" {...s} strokeWidth={5} />
        <Path d="M96 174l18-40h182l18 40z" fill={card} {...s} />
        <Path d="M114 134h26l-6 40H96zM168 134h26v40h-28zM222 134h26l6 40h-28zM276 134h20l18 40h-30z" fill={cobalt} {...s} />
        <Path d="M96 174q19 20 37 0 18 20 36 0 18 20 36 0 18 20 36 0 18 20 36 0 18 20 37 0" fill={card} {...s} />
        <Rect x={100} y={238} width={210} height={46} fill={cobaltDeep} {...s} />
        <Path d="M94 238h222" {...s} strokeWidth={6} />
        <G transform="translate(118 190) scale(.42)">
          <Path d="M46 18h28l-4 14c22 14 22 44 0 58H50c-22-14-22-44 0-58z" fill={mint} {...s} strokeWidth={7} />
          <Path d="M40 100h40V90H40z" fill={mint} {...s} strokeWidth={7} />
        </G>
        <G transform="translate(172 186) scale(.44)">
          <Path d="M36 110V58a30 30 0 0160 0v52z" fill={yellow} {...s} strokeWidth={7} />
          <Circle cx={66} cy={62} r={18} fill={card} {...s} strokeWidth={7} />
          <Path d="M66 52v10l7 4" fill="none" {...s} strokeWidth={6} />
        </G>
        <Path d="M240 236v-26h14v26zM256 236v-34h12v34zM270 236v-22h16v22z" fill={yellow} {...s} />
        <Path d="M256 210h12" {...s} />
      </>
    ),
  },
  'new-york': {
    ground: mint,
    back: (
      <>
        <Circle cx={118} cy={92} r={54} fill={yellow} />
        <Path d="M0 180h40v-60h44v40h30V84h18V58h10v26h18v90h40v-50h48v36h34V96h46v60h44v-28h40v190H0z" fill="#83C5A2" />
      </>
    ),
    mid: (
      <>
        <Rect x={-10} y={120} width={116} height={200} fill={cobalt} {...s} />
        {windows(10, 140, 3, 4, 32, yellow, 17, 22)}
        <Path d="M-4 176h104M-4 211h104M8 176l24 35M44 211l24 34" {...s} strokeWidth={3.5} />
        <Path d="M30 120l5-20M80 120l-5-20M55 120v-20" {...s} strokeWidth={4} />
        <Path d="M28 100V68h54v32z" fill={manila} {...s} />
        <Path d="M24 68l31-22 31 22zM28 84h54" fill={ink} {...s} />
        <Rect x={296} y={84} width={120} height={230} fill={ink} />
        {windows(316, 104, 3, 5, 32, sky, 15, 20)}
      </>
    ),
    front: (
      <>
        <Path d="M-10 268h420v44H-10z" fill={manila} />
        <Path d="M-10 268h420" {...s} />
        <Rect x={104} y={150} width={196} height={134} fill={yellow} {...s} />
        <Path d="M90 152l16-34h192l16 34z" fill={cobalt} {...s} />
        <Path d="M134 135h54M200 135h26M238 135h30" stroke={card} strokeWidth={6} strokeLinecap="round" />
        <Rect x={118} y={166} width={168} height={66} fill={ink} />
        {[126, 158, 190, 222, 254].map((x, i) => (
          <G key={x}>
            <Rect x={x} y={174} width={25} height={36} fill={[card, mint, cobalt, yellow, sky][i]} stroke={card} strokeWidth={2} />
            <Path
              d={`M${x + 12.5} 180l3 7 7 3-7 3-3 7-3-7-7-3 7-3z`}
              fill={[cobalt, ink, yellow, cobalt, ink][i]}
            />
          </G>
        ))}
        <Path d="M118 216h168" stroke={yellow} strokeWidth={4} />
        <Rect x={112} y={238} width={180} height={40} fill={card} {...s} />
        <Path d="M126 238v-8h14v8M146 238v-12h14v12M166 238v-6h14v6" fill={mint} {...s} strokeWidth={2.5} />
        <Path d="M128 258h70M212 258h44" {...s} />
      </>
    ),
  },
};

type Props = { id: TripId; /** Slides the layers apart, for hover and focus. */ active?: boolean };

/** An illustrated, invented street in three layers that drift at different speeds. */
export function TripScene({ id, active = false }: Props) {
  const scene = scenes[id];
  const layers: [string, ReactNode, number][] = [
    ['back', scene.back, -10],
    ['mid', scene.mid, 5],
    ['front', scene.front, 14],
  ];
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: scene.ground, overflow: 'hidden' }]} aria-hidden>
      {layers.map(([name, shapes, shift], index) => (
        <Animated.View
          key={name}
          style={[
            StyleSheet.absoluteFill,
            {
              transform: [{ translateX: active ? shift : 0 }, { translateY: active ? -index * 3 : 0 }, { scale: active ? 1.06 : 1.01 }],
              transitionProperty: 'transform',
              transitionDuration: 700,
              transitionTimingFunction: smooth,
            },
          ]}
        >
          <Svg width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
            {shapes}
          </Svg>
        </Animated.View>
      ))}
    </View>
  );
}
