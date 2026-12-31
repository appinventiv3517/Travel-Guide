import { useRef, useState } from 'react';
import { View, type HostInstance } from 'react-native';
import Animated, { runOnJS, useAnimatedReaction, useAnimatedStyle } from 'react-native-reanimated';

import { Button } from '@/components/ui/Controls';
import { Reveal } from '@/components/ui/Motion';
import { Body, Eyebrow, Title } from '@/components/ui/Type';
import { StreetWalk } from '@/film/StreetWalk';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { useCollector } from '@/state/CollectorContext';
import { color, css } from '@/theme/tokens';

/** The one place the page stops and walks. Scrolling takes the visitor down the lane. */
export function Journey() {
  const { isPhone, gutter } = useBreakpoint();
  const reduced = useReducedMotion();
  const { setOpenTripId } = useCollector();
  const box = useRef<HostInstance>(null);
  const [arrived, setArrived] = useState(false);
  const entering = useScrollProgress(box, 'enter', !reduced);
  const held = useScrollProgress(box, 'pin', !reduced);
  useAnimatedReaction(() => entering.value > 0.55, (now, before) => {
    if (now !== before) runOnJS(setArrived)(now);
  });
  const present = reduced || arrived;
  const line = useAnimatedStyle(() => ({ transform: [{ scaleX: held.value }] }));

  return (
    <View ref={box} role="region" aria-labelledby="journey-title" dataSet={{ ground: 'dark', tone: 'dark' }} style={css({ height: reduced ? 'auto' : isPhone ? '210svh' : '250svh', backgroundColor: color.ink })}>
      <View style={css({ position: 'sticky', top: 0, minHeight: '100svh', justifyContent: 'space-between', overflow: 'hidden', gap: 28, paddingHorizontal: gutter, paddingTop: isPhone ? 96 : 116, paddingBottom: isPhone ? 40 : 52 })}>
        <StreetWalk photo="lyon" progress={held} />
        <Reveal show={present} from="still"><Eyebrow>A SAMPLE COLLECTOR JOURNEY</Eyebrow></Reveal>
        <Title id="journey-title" level={2} size="giant" split lines={['Take the long', 'way to your', 'next find.']} rise={present ? 'shown' : 'hidden'} />
        <View style={{ flexDirection: isPhone ? 'column' : 'row', alignItems: isPhone ? 'flex-start' : 'center', justifyContent: 'space-between', gap: 24 }}>
          <Reveal show={present} delay={360}>
            <Body large tint={color.ivory}>Build a route around the places, people, and objects that make a destination memorable.</Body>
          </Reveal>
          <Reveal show={present} delay={480}><Button label="Explore this journey" onPress={() => setOpenTripId('lyon')} /></Reveal>
        </View>
        <Animated.View aria-hidden style={[css({ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: color.accent, transformOrigin: 'left' }), line]} />
      </View>
    </View>
  );
}
