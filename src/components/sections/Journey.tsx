import { useRef, useState } from 'react';
import { StyleSheet, View, type HostInstance } from 'react-native';
import Animated, { interpolate, runOnJS, useAnimatedReaction, useAnimatedStyle, useDerivedValue } from 'react-native-reanimated';

import { Button } from '@/components/ui/Controls';
import { Reveal } from '@/components/ui/Motion';
import { Shade } from '@/components/ui/Photo';
import { Container } from '@/components/ui/Section';
import { Body, Eyebrow, Label, Title } from '@/components/ui/Type';
import { WalkThrough } from '@/components/ui/WalkThrough';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { useCollector } from '@/state/CollectorContext';
import { color, css } from '@/theme/tokens';

/**
 * The page's one big set piece. The photograph opens to fill the screen, holds there, and scrolling
 * walks the visitor down the street. Under reduced motion it is a single still screen.
 */
export function Journey() {
  const { isPhone } = useBreakpoint();
  const reduced = useReducedMotion();
  const { setOpenTripId } = useCollector();
  const box = useRef<HostInstance>(null);
  const passing = useScrollProgress(box, 'pass', !reduced);
  const pinned = useScrollProgress(box, 'pin', !reduced);
  const [started, setStarted] = useState(false);
  const length = isPhone ? 2.4 : 3;

  // How much of the first screenful has arrived: "pass" covers the section's height plus one screen.
  const opening = useDerivedValue(() => Math.min(1, passing.value * (length + 1)));
  const frame = useAnimatedStyle(() => ({
    transform: [{ scale: reduced ? 1 : interpolate(opening.value, [0.25, 1], [0.78, 1], 'clamp') }],
  }));
  const track = useAnimatedStyle(() => ({ transform: [{ scaleX: pinned.value }] }));
  const hint = useAnimatedStyle(() => ({ opacity: interpolate(pinned.value, [0.05, 0.25], [1, 0], 'clamp') }));

  useAnimatedReaction(
    () => opening.value > 0.8,
    (now, before) => {
      if (now && now !== before) runOnJS(setStarted)(true);
    },
  );
  const shown = started || reduced;

  return (
    <View ref={box} role="region" aria-labelledby="journey-title" dataSet={{ tone: 'dark' }} style={css({ height: reduced ? '100svh' : `${length * 100}svh`, backgroundColor: color.ink })}>
      <View style={css({ position: 'sticky', top: 0, height: '100svh', minHeight: 560, overflow: 'hidden' })}>
        <Animated.View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }, frame]}>
          <WalkThrough id="lyon" vanish={[0.52, 0.6]} progress={pinned} enabled={!reduced} />
          <Shade gradient="linear-gradient(to top, rgba(20,18,15,.88), rgba(20,18,15,.12) 60%, rgba(20,18,15,.4))" />
        </Animated.View>
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <Container style={{ paddingBottom: isPhone ? 72 : 84, gap: isPhone ? 18 : 24 }}>
            <Reveal show={shown} from="still"><Eyebrow tint={color.ivory}>A SAMPLE COLLECTOR JOURNEY</Eyebrow></Reveal>
            <Title id="journey-title" level={2} size="display" tint={color.ivory} rise={shown ? 'shown' : 'hidden'} style={{ maxWidth: 1040 }}>
              Take the long way to your next find.
            </Title>
            <Reveal show={shown} delay={420}>
              <View style={{ flexDirection: isPhone ? 'column' : 'row', alignItems: isPhone ? 'flex-start' : 'flex-end', justifyContent: 'space-between', gap: 22 }}>
                <Body large tint={color.ivory} style={{ maxWidth: 460 }}>
                  Build a route around the places, people, and objects that make a destination memorable.
                </Body>
                <Button label="Explore this journey" onPress={() => setOpenTripId('lyon')} />
              </View>
            </Reveal>
          </Container>
        </View>
        {reduced ? null : (
          <Container style={{ position: 'absolute', left: 0, right: 0, bottom: 26 }}>
            <Animated.View style={[{ position: 'absolute', right: isPhone ? 20 : 56, bottom: 12 }, hint]}>
              <Label tint={color.ash}>Keep scrolling to walk on</Label>
            </Animated.View>
            <View style={{ height: 1, backgroundColor: color.lineLight }}>
              <Animated.View style={[{ height: 1, backgroundColor: color.ivory, transformOrigin: 'left' }, track]} />
            </View>
          </Container>
        )}
      </View>
    </View>
  );
}
