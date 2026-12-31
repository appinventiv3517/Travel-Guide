import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { StyleSheet, View, type HostInstance } from 'react-native';
import { useAnimatedReaction } from 'react-native-reanimated';

import { Button, TextLink } from '@/components/ui/Controls';
import { Reveal } from '@/components/ui/Motion';
import { Shade } from '@/components/ui/Photo';
import { Body, Eyebrow, Title } from '@/components/ui/Type';
import { photos, photoSrc, photoSrcSet } from '@/data/photos';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { scrollToSection } from '@/lib/scroll';
import { color, css, font } from '@/theme/tokens';

const picture = photos.hero;
const frontSet = picture.widths.map((width) => `/photos/hero-front-${width}.webp ${width}w`).join(', ');

/** The headline stands inside the photograph: behind the woman, in front of the market. */
export function Hero() {
  const { width, height, isPhone, isDesktop, gutter } = useBreakpoint();
  const reduced = useReducedMotion();
  const box = useRef<HostInstance>(null);
  const [ready, setReady] = useState(false);
  const progress = useScrollProgress(box, 'pass', !reduced);

  // The opening waits for the photograph, but never for long.
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 1800);
    return () => clearTimeout(timer);
  }, []);

  // Portrait screens put the photograph under the words instead of beside them.
  const upright = isPhone || height > width;

  // The words walk off behind her as the page moves on.
  const drift = (value: number) => {
    (box.current as unknown as HTMLElement | null)?.style.setProperty('--run', String(Math.max(0, value - 0.5) * 2));
  };
  useAnimatedReaction(() => progress.value, (value) => drift(value));

  const ratio = picture.width / picture.height;
  const plateWidth = upright ? height * 0.62 * ratio : Math.max(width * (isDesktop ? 1.14 : 1.3), height * 1.03 * ratio);
  // Her head sits at 63% across the picture. Keep it on the right of the screen, where the headline ends.
  const wanted = width * 0.6 - plateWidth * 0.63;
  const plate: CSSProperties = {
    position: 'absolute', top: upright ? height * 0.33 : 0, left: Math.min(0, Math.max(width - plateWidth, wanted)), width: plateWidth, height: plateWidth / ratio, maxWidth: 'none',
  };
  // What is left between the header and the words and search panel at the foot.
  const size = upright ? Math.min(width * 0.345, height * 0.2) : Math.min(width * 0.225, (Math.max(height, 620) - (isDesktop ? 380 : 420)) / 1.86);

  return (
    <View id="top" ref={box} role="region" aria-labelledby="hero-title" dataSet={{ ground: 'dark', tone: 'dark' }} style={{ backgroundColor: color.ink }}>
      <View dataSet={{ cq: 'opening', ready: ready ? 'yes' : 'no' }} style={css({ minHeight: isPhone ? '100svh' : 'max(100svh, 620px)', overflow: 'hidden', backgroundColor: color.ink })}>
        <img src={photoSrc('hero')} srcSet={photoSrcSet('hero')} sizes={`${Math.round(plateWidth)}px`} alt={picture.alt} fetchPriority="high" onLoad={() => setReady(true)} onError={(event) => { event.currentTarget.style.visibility = 'hidden'; setReady(true); }} style={{ ...plate, maskImage: upright ? 'linear-gradient(transparent, #000 20%)' : undefined }} />
        <Shade gradient="linear-gradient(rgba(20,18,15,.62), rgba(20,18,15,.2) 38%, rgba(20,18,15,.1) 60%), linear-gradient(to right, rgba(20,18,15,.6), rgba(20,18,15,0) 70%)" />
        <Shade gradient={`linear-gradient(to top, rgba(20,18,15,${upright ? 1 : 0.92}) ${upright ? 20 : 16}%, rgba(20,18,15,0) ${upright ? 56 : 60}%)`} />
        <View dataSet={{ cq: 'run' }} style={{ position: 'absolute', left: gutter - size * 0.02, right: 0, top: isPhone ? 114 : 122 }}>
          <Title
            id="hero-title"
            level={1}
            size="giant"
            exact
            rise={ready ? 'shown' : 'hidden'}
            wait={500}
            lines={['The hunt', 'is the trip.']}
            style={{ fontFamily: font.tall, fontSize: size, lineHeight: size * 0.86, letterSpacing: size * -0.012 }}
          />
        </View>
        <img src="/photos/hero-front-900.webp" srcSet={frontSet} sizes={`${Math.round(plateWidth)}px`} alt="" onError={(event) => { event.currentTarget.style.visibility = 'hidden'; }} style={{ ...plate, pointerEvents: 'none', maskImage: `linear-gradient(#000 ${upright ? 30 : 42}%, transparent ${upright ? 66 : 70}%)` }} />

        <View style={[StyleSheet.absoluteFill, { paddingHorizontal: gutter, paddingTop: isPhone ? 84 : 94, paddingBottom: isPhone ? 80 : isDesktop ? 184 : 92, justifyContent: 'space-between', pointerEvents: 'box-none' }]}>
          <Reveal show={ready} from="still" delay={900}><Eyebrow>A TRAVEL COMPANION FOR COLLECTORS</Eyebrow></Reveal>
          <View style={{ flexDirection: isDesktop ? 'row' : 'column', alignItems: isDesktop ? 'center' : 'flex-start', gap: isDesktop ? 40 : 20 }}>
            <Reveal show={ready} delay={1000} style={{ flexShrink: 1 }}>
              <Body large tint={color.ivory} style={{ maxWidth: isDesktop ? 560 : 470, fontSize: isPhone ? 17 : 19, lineHeight: isPhone ? 25 : 28 }}>
                Find the shops, markets, and events worth travelling for — then build a trip around what you love to collect.
              </Body>
            </Reveal>
            <Reveal show={ready} delay={1120} style={{ flexDirection: isPhone ? 'column' : 'row', alignItems: isPhone ? 'flex-start' : 'center', gap: isPhone ? 6 : 28 }}>
              <Button label="Plan your collector trip" onPress={() => scrollToSection('plan')} />
              <TextLink label="Explore the collection trails" tint={color.ivory} onPress={() => scrollToSection('discover')} style={isPhone ? undefined : { alignSelf: 'center' }} />
            </Reveal>
          </View>
        </View>
      </View>
    </View>
  );
}
