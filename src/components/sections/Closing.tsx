import { useRef } from 'react';
import { StyleSheet, View, type HostInstance } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Controls';
import { Photo, Shade } from '@/components/ui/Photo';
import { Body, Title } from '@/components/ui/Type';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { scrollToSection } from '@/lib/scroll';
import { color, css } from '@/theme/tokens';

/** Everything goes quiet: one figure in the fog, and a frame that widens until it is the whole view. */
export function Closing() {
  const { isPhone, gutter } = useBreakpoint();
  const reduced = useReducedMotion();
  const box = useRef<HostInstance>(null);
  const entering = useScrollProgress(box, 'enter', !reduced);
  const frame = useAnimatedStyle(() => {
    const closed = 1 - Math.min(1, entering.value * 1.02);
    return { clipPath: `inset(${closed * 16}% ${closed * 30}%)`, transform: [{ scale: 1 + closed * 0.18 }] } as object;
  });

  return (
    <View dataSet={{ ground: 'dark', tone: 'dark' }} style={{ backgroundColor: color.ink }}>
      <View ref={box} role="region" aria-labelledby="closing-title" style={css({ minHeight: '100svh', alignItems: 'center', justifyContent: 'center', paddingHorizontal: gutter, paddingVertical: 110, overflow: 'hidden' })}>
        <Animated.View style={[StyleSheet.absoluteFill, frame]}>
          <Photo id="closing" sizes="100vw" alt="" style={{ flex: 1 }} />
          <Shade gradient="radial-gradient(ellipse at 50% 55%, rgba(20,18,15,.5), rgba(20,18,15,.12) 60%), linear-gradient(to top, rgba(20,18,15,1), rgba(20,18,15,0) 30%)" />
        </Animated.View>
        <View style={{ alignItems: 'center', gap: isPhone ? 22 : 28 }}>
          <Title id="closing-title" level={2} size="large" lines={['Your next great find', 'could be somewhere new.']} rise style={{ textAlign: 'center' }} />
          <Body large tint={color.ivory} style={{ textAlign: 'center' }}>Choose what you collect. We’ll help you find a direction.</Body>
          <Button label="Start planning" onPress={() => scrollToSection('plan')} style={{ alignSelf: 'center', marginTop: 8 }} />
        </View>
      </View>
      <Footer />
    </View>
  );
}
