import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, type HostInstance } from 'react-native';
import Animated, { interpolate, runOnJS, useAnimatedReaction, useAnimatedStyle } from 'react-native-reanimated';

import { Button, TextLink } from '@/components/ui/Controls';
import { Reveal } from '@/components/ui/Motion';
import { Photo, Shade } from '@/components/ui/Photo';
import { Container } from '@/components/ui/Section';
import { Body, Eyebrow, Title } from '@/components/ui/Type';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { scrollToSection } from '@/lib/scroll';
import { color, css } from '@/theme/tokens';

/** Scrolling pushes the camera in towards the trays of jewellery while the headline slips away. */
export function Hero() {
  const { isPhone, isDesktop } = useBreakpoint();
  const reduced = useReducedMotion();
  const box = useRef<HostInstance>(null);
  const progress = useScrollProgress(box, 'leave', !reduced);
  const [arrived, setArrived] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setArrived(true), 120);
    return () => clearTimeout(timer);
  }, []);

  const camera = useAnimatedStyle(() => ({
    transform: [{ translateY: `${progress.value * 22}%` as `${number}%` }, { scale: 1 + progress.value * 0.32 }],
  }));
  const words = useAnimatedStyle(() => ({ opacity: interpolate(progress.value, [0.35, 0.75], [1, 0], 'clamp') }));

  useAnimatedReaction(
    () => progress.value > 0.42,
    (gone, before) => {
      if (gone !== before) runOnJS(setLeaving)(gone);
    },
  );

  return (
    <View
      ref={box}
      id="top"
      role="region"
      aria-labelledby="hero-title"
      dataSet={{ tone: 'dark' }}
      style={css({ height: isPhone ? '90svh' : 'calc(100svh - 64px)', minHeight: isPhone ? 600 : 620, overflow: 'hidden', backgroundColor: color.ink })}
    >
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: isPhone ? '50% 60%' : '42% 62%' }, camera]}>
        <View
          style={[
            StyleSheet.absoluteFill,
            css({ transform: arrived || reduced ? 'scale(1)' : 'scale(1.14)', transition: 'transform 3.2s cubic-bezier(.16,1,.3,1)' }),
          ]}
        >
          <Photo id="hero" sizes="100vw" priority style={{ flex: 1 }} focus={isPhone ? '66% 30%' : '50% 28%'} />
        </View>
      </Animated.View>
      <Shade
        gradient={
          isPhone
            ? 'linear-gradient(to top, rgba(20,18,15,.94) 12%, rgba(20,18,15,.62) 48%, rgba(20,18,15,.08) 74%, rgba(20,18,15,.5))'
            : 'linear-gradient(to top, rgba(20,18,15,.86), rgba(20,18,15,.18) 58%, rgba(20,18,15,.45)), linear-gradient(to right, rgba(20,18,15,.55), rgba(20,18,15,0) 62%)'
        }
      />
      <Animated.View style={[{ flex: 1, justifyContent: 'flex-end' }, words]}>
        <Container style={{ paddingBottom: isPhone ? 76 : 108, gap: isPhone ? 18 : 24 }}>
          <Reveal show={arrived} from="still" delay={250}><Eyebrow tint={color.ivory}>A TRAVEL COMPANION FOR COLLECTORS</Eyebrow></Reveal>
          <Title id="hero-title" level={1} size="hero" tint={color.ivory} wait={350} rise={leaving ? 'gone' : arrived ? 'shown' : 'hidden'} style={{ maxWidth: isPhone ? 340 : 1000 }}>
            The hunt is the trip.
          </Title>
          <View style={{ flexDirection: isDesktop ? 'row' : 'column', alignItems: isDesktop ? 'flex-end' : 'stretch', justifyContent: 'space-between', gap: 24 }}>
            <Reveal show={arrived} delay={900}>
              <Body large tint={color.ivory} style={{ maxWidth: 470, fontSize: isPhone ? 17 : 19, lineHeight: isPhone ? 26 : 30 }}>
                Find the shops, markets, and events worth travelling for — then build a trip around what you love to collect.
              </Body>
            </Reveal>
            <Reveal show={arrived} delay={1080}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 28, rowGap: 8 }}>
                <Button label="Plan your collector trip" onPress={() => scrollToSection('plan')} />
                <TextLink label="Explore the collection trails" tint={color.ivory} onPress={() => scrollToSection('discover')} />
              </View>
            </Reveal>
          </View>
        </Container>
      </Animated.View>
    </View>
  );
}
