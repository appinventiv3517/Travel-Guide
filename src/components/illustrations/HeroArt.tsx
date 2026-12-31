import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSharedValue, withSpring } from 'react-native-reanimated';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { DrawnPath } from '@/components/illustrations/DrawnPath';
import { StarIcon } from '@/components/illustrations/Icons';
import { ItemArt } from '@/components/illustrations/ItemArt';
import { Ambient, Parallax, Reveal } from '@/components/ui/Motion';
import { TagText } from '@/components/ui/Type';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useScrollY } from '@/hooks/useScrollY';
import { routePath, type Point } from '@/lib/path';
import { color, font, shadow } from '@/theme/tokens';

const canvas = { width: 640, height: 600 };

const pins: Point[] = [[70, 392], [168, 300], [262, 330], [330, 214], [438, 176], [470, 78]];

function MapSheet({ drawn }: { drawn: boolean }) {
  const route = useMemo(() => routePath(pins), []);
  return (
    <Svg width={540} height={470} viewBox="0 0 540 470" aria-hidden>
      <Rect width={540} height={470} fill={color.sky} />
      <Path d="M0 0h230c20 60-40 84-30 138s96 40 90 96-84 40-92 92 60 80 40 144H0z" fill={color.mint} />
      <Path d="M540 30c-70-4-112 38-104 84s62 40 58 92-86 46-88 100 70 60 134 52z" fill={color.mint} />
      <Path d="M300 470c-10-46 40-72 84-62s60 40 58 62z" fill={color.mint} />
      <G stroke={color.card} strokeWidth={7} fill="none" strokeLinecap="round">
        <Path d="M-10 90c70 10 130-30 210-20M40-10c10 120-30 250 20 490M-10 250c80-10 120 20 210 0" />
        <Path d="M450 60c30 40 70 40 100 40M430 330c40-20 80-10 120-30" />
      </G>
      {/* Contour marks */}
      <G stroke="#7FC29E" strokeWidth={2.5} fill="none">
        <Path d="M92 168c30-24 66-10 60 16s-54 30-66 14 0-24 6-30zM104 174c18-12 38-4 34 10s-32 16-38 8" />
        <Path d="M468 236c18-14 42-6 40 10s-34 22-44 10 0-16 4-20z" />
      </G>
      {/* Water ticks */}
      <Path d="M318 60q8-7 16 0t16 0M350 100q8-7 16 0t16 0M230 420q8-7 16 0t16 0M350 330q8-7 16 0t16 0" stroke={color.cobalt} strokeWidth={2.5} fill="none" opacity={0.55} />
      <Path d={route.d} fill="none" stroke={color.card} strokeWidth={13} strokeLinecap="round" />
      <Path d={route.d} fill="none" stroke={color.cobalt} strokeWidth={3} strokeDasharray="2 10" strokeLinecap="round" opacity={0.5} />
      <DrawnPath d={route.d} length={route.length} drawn={drawn ? route.length : 0} stroke={color.cobalt} strokeWidth={5.5} duration={2600} delay={700} />
      {pins.map(([x, y], index) => (
        <G key={x}>
          <Circle cx={x} cy={y} r={index === pins.length - 1 ? 17 : 10} fill={color.card} stroke={color.cobalt} strokeWidth={4.5} />
          {index === pins.length - 1 ? <Path d={`M${x} ${y - 11}l3 8 8 3-8 3-3 8-3-8-8-3 8-3z`} fill={color.cobalt} /> : null}
        </G>
      ))}
      {/* Fold shading */}
      <Rect x={134} width={2} height={470} fill={color.ink} opacity={0.1} />
      <Rect x={135} width={46} height={470} fill={color.ink} opacity={0.035} />
      <Rect x={269} width={2} height={470} fill={color.ink} opacity={0.1} />
      <Rect x={405} width={2} height={470} fill={color.ink} opacity={0.1} />
      <Rect x={360} width={46} height={470} fill={color.ink} opacity={0.035} />
      <Rect y={234} width={540} height={2} fill={color.ink} opacity={0.1} />
    </Svg>
  );
}

function TicketStub() {
  return (
    <View style={{ filter: 'drop-shadow(0 12px 14px rgba(20,33,63,.28))' as never }}>
      <View dataSet={{ cq: 'notch' }} style={styles.ticket}>
        <View style={{ flex: 1, padding: 16, paddingLeft: 22 }}>
          <TagText>Sample route</TagText>
          <TagText style={{ fontFamily: font.display, fontSize: 28, lineHeight: 32, letterSpacing: 0 }}>Tokyo</TagText>
          <TagText style={{ fontSize: 17 }}>Retro game trail</TagText>
        </View>
        <View style={styles.stub}>
          <Svg width={34} height={70} viewBox="0 0 34 70" aria-hidden>
            {[0, 6, 9, 16, 20, 23, 30, 36, 39, 46, 52, 55, 60, 66].map((y, i) => (
              <Rect key={y} y={y} width={34} height={i % 3 === 0 ? 4 : 2} fill={color.ink} />
            ))}
          </Svg>
        </View>
      </View>
    </View>
  );
}

function SuitcaseTag() {
  return (
    <View style={{ width: 128, height: 214 }}>
      <Svg width={128} height={214} viewBox="0 0 128 214" style={{ filter: 'drop-shadow(0 10px 10px rgba(20,33,63,.3))' } as object} aria-hidden>
        <Path d="M64 64C40 40 44 8 70 4s30 30-6 60" fill="none" stroke={color.ink} strokeWidth={4} />
        <Path d="M38 46h52l28 30v124a10 10 0 01-10 10H20a10 10 0 01-10-10V76z" fill={color.cobalt} />
        <Circle cx={64} cy={66} r={9} fill={color.manila} stroke={color.yellow} strokeWidth={4} />
        <Rect x={22} y={92} width={84} height={104} rx={4} fill={color.card} />
        <Path d="M32 164h64M32 180h40" stroke={color.ink} strokeWidth={2} opacity={0.35} />
      </Svg>
      <View style={{ position: 'absolute', left: 32, top: 100 }}>
        <TagText style={{ fontSize: 16 }}>If found,</TagText>
        <TagText style={{ fontFamily: font.display, fontSize: 18, lineHeight: 21, letterSpacing: 0 }}>keep{'\n'}looking</TagText>
      </View>
    </View>
  );
}

function ItemCard({ art, name, note, fill }: { art: 'robot' | 'clock' | 'records'; name: string; note: string; fill: string }) {
  return (
    <View style={styles.itemCard}>
      <View style={[styles.itemPicture, { backgroundColor: fill }]}>
        <ItemArt id={art} size={art === 'clock' ? 116 : 104} />
      </View>
      <TagText style={{ fontSize: 19, marginTop: 8 }}>{name}</TagText>
      <TagText tint={color.inkSoft} style={{ fontSize: 16 }}>{note}</TagText>
    </View>
  );
}

/** Layered desk of maps, tags and finds. Drawn on a fixed canvas and scaled to fit its column. */
export function HeroArt() {
  const reduced = useReducedMotion();
  const scrollY = useScrollY(!reduced);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const [width, setWidth] = useState(0);
  const [drawn, setDrawn] = useState(false);
  const scale = width / canvas.width;

  useEffect(() => {
    const frame = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (reduced || !window.matchMedia('(hover: hover)').matches) return;
    const follow = (event: PointerEvent) => {
      if (window.scrollY > window.innerHeight) return;
      x.set(withSpring(event.clientX / window.innerWidth - 0.5, { damping: 30, stiffness: 90 }));
      y.set(withSpring(event.clientY / window.innerHeight - 0.5, { damping: 30, stiffness: 90 }));
    };
    window.addEventListener('pointermove', follow, { passive: true });
    return () => window.removeEventListener('pointermove', follow);
  }, [reduced, x, y]);

  const layer = (depth: number) => ({ x, y, depth });

  return (
    <View
      role="img"
      aria-label="A folded route map covered with a ticket stub, a suitcase tag, and cards for a toy robot, a record, and a brass travel clock"
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{ width: '100%', aspectRatio: canvas.width / canvas.height }}
    >
      {width > 0 ? (
        <View style={{ ...canvas, transform: [{ scale }], transformOrigin: 'top left' }}>
          <Parallax scrollY={scrollY} speed={0.05} pointer={layer(-10)} style={{ position: 'absolute', left: 74, top: 58 }}>
            <Reveal from="grow" delay={150} duration={1000}>
              <View style={{ transform: [{ rotate: '4deg' }], boxShadow: shadow.lifted }}>
                <MapSheet drawn={drawn} />
              </View>
            </Reveal>
          </Parallax>

          <Parallax scrollY={scrollY} speed={-0.03} pointer={layer(14)} style={{ position: 'absolute', left: 60, top: 0 }}>
            <Reveal from="pin" delay={520}>
              <Ambient kind="sway" seconds={4.5} style={{ transformOrigin: '50% 0' }}><SuitcaseTag /></Ambient>
            </Reveal>
          </Parallax>

          <Parallax scrollY={scrollY} speed={-0.06} pointer={layer(22)} style={{ position: 'absolute', left: 0, top: 336 }}>
            <Reveal from="left" delay={700}>
              <View style={{ transform: [{ rotate: '-8deg' }] }}>
                <ItemCard art="robot" name="Hand-painted toy robot" note="Still looking" fill={color.yellow} />
              </View>
            </Reveal>
          </Parallax>

          <Parallax scrollY={scrollY} speed={-0.02} pointer={layer(10)} style={{ position: 'absolute', left: 214, top: 398 }}>
            <Reveal from="up" delay={840}>
              <View style={{ transform: [{ rotate: '5deg' }] }}>
                <ItemCard art="records" name="Mystery pressing" note="Found, sample trip" fill={color.sky} />
              </View>
            </Reveal>
          </Parallax>

          <Parallax scrollY={scrollY} speed={-0.09} pointer={layer(30)} style={{ position: 'absolute', left: 336, top: 8 }}>
            <Reveal from="right" delay={620}>
              <View style={{ transform: [{ rotate: '7deg' }] }}><TicketStub /></View>
            </Reveal>
          </Parallax>

          <Parallax scrollY={scrollY} speed={-0.13} pointer={layer(42)} style={{ position: 'absolute', left: 438, top: 300 }}>
            <Reveal from="up" delay={980}>
              <Ambient kind="float" seconds={3.8}>
                <ItemCard art="clock" name="A brass travel clock" note="On the wishlist" fill={color.mint} />
              </Ambient>
            </Reveal>
          </Parallax>

          {/* A star circling the last pin */}
          <Ambient kind="spin" seconds={16} style={{ position: 'absolute', left: 478, top: 116, width: 130, height: 130 }}>
            <View style={{ position: 'absolute', left: 54 }}><StarIcon size={22} tint={color.yellow} /></View>
            <View style={{ position: 'absolute', left: 60, bottom: 0 }}><StarIcon size={12} tint={color.cobalt} /></View>
          </Ambient>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  ticket: { width: 268, height: 104, borderRadius: 6, backgroundColor: color.yellow, flexDirection: 'row' },
  stub: {
    width: 66, alignItems: 'center', justifyContent: 'center', borderLeftWidth: 2, borderStyle: 'dashed', borderColor: color.ink,
  },
  itemCard: { width: 172, padding: 11, paddingBottom: 13, borderRadius: 8, backgroundColor: color.card, boxShadow: shadow.lifted },
  itemPicture: { height: 132, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
});
