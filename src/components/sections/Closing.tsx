import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { DrawnPath } from '@/components/illustrations/DrawnPath';
import { NeedleIcon, StarIcon } from '@/components/illustrations/Icons';
import { ItemArt } from '@/components/illustrations/ItemArt';
import { Button } from '@/components/ui/Button';
import { Ambient, Reveal } from '@/components/ui/Motion';
import { Section } from '@/components/ui/Section';
import { Body, Heading } from '@/components/ui/Type';
import type { ArtId } from '@/data/samples';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { routePath } from '@/lib/path';
import { scrollToSection } from '@/lib/scroll';
import { color } from '@/theme/tokens';

const drifting: { id: ArtId; left?: string; right?: string; top: number; size: number; seconds: number }[] = [
  { id: 'robot', left: '3%', top: 70, size: 116, seconds: 5 },
  { id: 'records', right: '4%', top: 90, size: 128, seconds: 6 },
  { id: 'clock', left: '11%', top: 330, size: 104, seconds: 4.4 },
  { id: 'trading-cards', right: '12%', top: 340, size: 108, seconds: 5.4 },
];

/** A trail that ends at the button, with a star walking it. */
function LeadIn() {
  const [ref, seen] = useInView();
  const reduced = useReducedMotion();
  const route = useMemo(() => routePath([[10, 14], [90, 60], [170, 16], [238, 52], [176, 98], [128, 78], [130, 136]]), []);
  const walk = useMemo(
    () => Object.fromEntries(
      route.sample(25).map(([x, y], i) => [
        `${Math.round((i / 24) * 80)}%`,
        { transform: [{ translateX: x - 13 }, { translateY: y - 13 }], opacity: i === 0 ? 0 : 1 },
      ]).concat([['100%', { transform: [{ translateX: 117 }, { translateY: 134 }], opacity: 0 }]]),
    ),
    [route],
  );
  return (
    <View ref={ref} style={{ width: 260, height: 140 }} aria-hidden>
      <Svg width={260} height={140} viewBox="0 0 260 140">
        <Path d={route.d} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth={3.5} strokeDasharray="1 9" strokeLinecap="round" />
        <DrawnPath d={route.d} length={route.length} drawn={seen ? route.length : 0} stroke={color.yellow} strokeWidth={4.5} duration={2000} delay={400} />
        <Circle cx={10} cy={14} r={7} fill={color.yellow} />
      </Svg>
      {reduced ? null : (
        <Animated.View
          style={{
            position: 'absolute', left: 0, top: 0,
            animationName: walk as never,
            animationDuration: 5200, animationDelay: 2400, animationIterationCount: 'infinite', animationTimingFunction: 'linear', animationFillMode: 'backwards',
          }}
        >
          <StarIcon size={26} tint="#FFFFFF" />
        </Animated.View>
      )}
    </View>
  );
}

export function Closing() {
  const { isDesktop } = useBreakpoint();
  return (
    <Section labelledBy="closing-title" texture="drift" dark style={{ overflow: 'hidden' }} innerStyle={{ alignItems: 'center' }}>
      {isDesktop
        ? drifting.map(({ id, size, seconds, top, ...side }, index) => (
            <View key={id} style={[{ position: 'absolute', top }, side as object]} aria-hidden>
              <Reveal from="stamp" delay={index * 130}>
                <Ambient kind="float" seconds={seconds}>
                  <View style={[styles.disc, { width: size * 1.35, height: size * 1.35 }]}><ItemArt id={id} size={size} /></View>
                </Ambient>
              </Reveal>
            </View>
          ))
        : null}
      <View style={{ alignItems: 'center', gap: 22, maxWidth: 680 }}>
        <Reveal from="up">
          <Heading id="closing-title" level={2} size="hero" tint="#FFFFFF" style={{ textAlign: 'center' }}>
            Make your next trip a little more curious.
          </Heading>
        </Reveal>
        <Reveal from="up" delay={130}>
          <Body large tint="#FFFFFF" style={{ textAlign: 'center', maxWidth: 480 }}>
            Pick a collection, choose a direction, and see where the trail takes you.
          </Body>
        </Reveal>
        <View style={{ alignItems: 'center' }}>
          <LeadIn />
          <Reveal from="grow" delay={260}>
            <Button label="Start planning" variant="sunny" icon={<NeedleIcon size={20} tint={color.ink} />} onPress={() => scrollToSection('planner', 'destination')} />
          </Reveal>
        </View>
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  disc: { borderRadius: 200, alignItems: 'center', justifyContent: 'center', backgroundColor: color.sky },
});
