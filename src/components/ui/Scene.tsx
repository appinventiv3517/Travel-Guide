import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View, type HostInstance, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { interpolate, runOnJS, useAnimatedReaction, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Camera } from '@/components/ui/Camera';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Motion';
import { Photo, Shade } from '@/components/ui/Photo';
import { Body, Eyebrow, Title } from '@/components/ui/Type';
import type { PhotoId } from '@/data/photos';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import type { SectionId } from '@/lib/scroll';
import { color, css } from '@/theme/tokens';

type LayerProps = { id: PhotoId; focus?: [number, number]; progress: SharedValue<number>; moving: boolean; priority?: boolean; fadeIn: boolean };

function Layer({ id, focus, progress, moving, priority, fadeIn }: LayerProps) {
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  return (
    <View style={[StyleSheet.absoluteFill, css({ opacity: ready || !fadeIn ? 1 : 0, transition: 'opacity 1.1s ease' })]}>
      <Photo id={id} sizes="100vw" alt="" focus={focus} priority={priority} onReady={onReady} style={{ flex: 1 }} />
      {moving ? <Camera id={id} focus={focus} progress={progress} /> : null}
    </View>
  );
}

type SceneProps = {
  id?: SectionId;
  /** Names the scene as a landmark. Leave out when it is part of a larger section. */
  labelledBy?: string;
  /** Changing this dissolves to the new photograph. */
  photo: PhotoId;
  focus?: [number, number];
  /** Evenly darkens brighter photographs, 0 to 1. */
  veil?: number;
  /** Darkens further once working content scrolls over the photograph. */
  dim?: number;
  /** In place when the page loads, and stacked above the next scene so the search menus can hang over it. */
  opening?: boolean;
  shade?: string;
  children: ReactNode;
};

const defaultShade = 'linear-gradient(to top, rgba(20,18,15,.88), rgba(20,18,15,.14) 62%, rgba(20,18,15,.42))';

/**
 * One full-screen photograph that opens up, holds still, and is moved into as its content scrolls past.
 * Every part of the homepage is built from these.
 */
export function Scene({ id, labelledBy, photo, focus, veil = 0, dim = 0, opening, shade = defaultShade, children }: SceneProps) {
  const reduced = useReducedMotion();
  const box = useRef<HostInstance>(null);
  const entering = useScrollProgress(box, 'enter', !reduced);
  const progress = useScrollProgress(box, 'pin', !reduced);
  const [near, setNear] = useState(false);
  const [layers, setLayers] = useState([photo]);

  if (layers[layers.length - 1] !== photo) setLayers([...layers.filter((layer) => layer !== photo).slice(-1), photo]);

  // Once the new photograph has dissolved in, the old one can go.
  useEffect(() => {
    if (layers.length < 2) return;
    const timer = setTimeout(() => setLayers((current) => current.slice(-1)), 2400);
    return () => clearTimeout(timer);
  }, [layers]);

  // Browsers allow only a few live cameras, so each exists just while its scene is close.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: '45% 0px' });
    observer.observe(box.current as unknown as Element);
    return () => observer.disconnect();
  }, []);

  const frame = useAnimatedStyle(() => ({
    transform: [{ scale: opening ? 1 : interpolate(entering.value, [0.2, 1], [0.8, 1], 'clamp') }],
  }));
  const dimmer = useAnimatedStyle(() => ({ opacity: veil + interpolate(progress.value, [0.12, 0.5], [0, dim], 'clamp') }));
  const track = useAnimatedStyle(() => ({ transform: [{ scaleX: progress.value }] }));

  return (
    <View ref={box} id={id} role={labelledBy ? 'region' : undefined} aria-labelledby={labelledBy} dataSet={{ tone: 'dark' }} style={{ backgroundColor: color.ink, zIndex: opening ? 1 : 0 }}>
      <View aria-hidden style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
        <View style={css({ position: 'sticky', top: 0, height: '100lvh', overflow: 'hidden' })}>
          <Animated.View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }, frame]}>
            {layers.map((layer) => (
              <Layer key={layer} id={layer} focus={focus} progress={progress} moving={near && !reduced} priority={opening} fadeIn={layers.length > 1} />
            ))}
            <Shade gradient={shade} />
            <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: color.ink }, dimmer]} />
          </Animated.View>
          {reduced ? null : (
            <Container style={css({ position: 'absolute', left: 0, right: 0, top: 'calc(100svh - 26px)' })}>
              <View style={{ height: 1, backgroundColor: color.lineLight }}>
                <Animated.View style={[{ height: 1, backgroundColor: color.ivory, transformOrigin: 'left' }, track]} />
              </View>
            </Container>
          )}
        </View>
      </View>
      {children}
    </View>
  );
}

type Stage = 'hidden' | 'shown' | 'gone';
const StageContext = createContext<Stage>('shown');

type ActProps = {
  /** How many screens of scrolling the content is held for. 1 does not hold. */
  length?: number;
  /** Clears its words away before the next act of the same scene arrives. */
  clears?: boolean;
  /** Take the height from `style` instead of filling the screen. */
  fit?: boolean;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Holds its content on screen while the camera moves, then lets it go. */
export function Act({ length = 1, clears, fit, children, style }: ActProps) {
  const { isPhone } = useBreakpoint();
  const reduced = useReducedMotion();
  const box = useRef<HostInstance>(null);
  const entering = useScrollProgress(box, 'enter', !reduced);
  const held = useScrollProgress(box, 'pin', !reduced);
  const [stage, setStage] = useState<Stage>('hidden');
  const holds = length > 1 && !reduced;
  const screens = holds ? 1 + (length - 1) * (isPhone ? 0.8 : 1) : 1;

  useAnimatedReaction(
    (): Stage => (entering.value < 0.62 ? 'hidden' : clears && holds && held.value > 0.9 ? 'gone' : 'shown'),
    (now, before) => {
      if (now !== before) runOnJS(setStage)(now);
    },
    [holds, clears],
  );

  return (
    <StageContext value={reduced ? 'shown' : stage}>
      <View ref={box} style={fit ? undefined : css({ minHeight: `${screens * 100}svh` })}>
        <View inert={stage === 'gone' && !reduced} style={[css({ position: 'sticky', top: 0, minHeight: '100svh', justifyContent: 'flex-end' }), style]}>{children}</View>
      </View>
    </StageContext>
  );
}

type WordsProps = {
  id: string;
  title: string;
  level?: 1 | 2 | 3;
  size?: 'hero' | 'display' | 'section';
  eyebrow?: string;
  text?: string;
  children?: ReactNode;
  /** Which side of the screen the words stand on. */
  side?: 'left' | 'right';
  wait?: number;
};

/** The headline block of a scene: words rise in from behind a mask, one after another. */
export function Words({ id, title, level = 2, size = 'display', eyebrow, text, children, side = 'left', wait = 0 }: WordsProps) {
  const { isDesktop, isPhone } = useBreakpoint();
  const stage = use(StageContext);
  const present = stage === 'shown';
  const right = side === 'right' && isDesktop;
  return (
    <Container style={{ paddingTop: 96, paddingBottom: isPhone ? 64 : 78 }}>
      <View style={[{ gap: isPhone ? 18 : 24 }, right && { width: '58%', alignSelf: 'flex-end' }]}>
        {eyebrow ? <Reveal show={present} from="still" delay={wait}><Eyebrow tint={color.ivory}>{eyebrow}</Eyebrow></Reveal> : null}
        <Title id={id} level={level} size={size} tint={color.ivory} wait={wait} rise={stage} style={{ maxWidth: size === 'hero' ? 1160 : 1060 }}>{title}</Title>
        {text || children ? (
          <View style={{ flexDirection: isDesktop && !right ? 'row' : 'column', alignItems: isDesktop && !right ? 'flex-end' : 'flex-start', justifyContent: 'space-between', gap: 24 }}>
            {text ? (
              <Reveal show={present} delay={wait + 320}>
                <Body large tint={color.ivory} style={{ maxWidth: 480, fontSize: isPhone ? 17 : 19, lineHeight: isPhone ? 26 : 30 }}>{text}</Body>
              </Reveal>
            ) : null}
            {children ? <Reveal show={present} delay={wait + 440}>{children}</Reveal> : null}
          </View>
        ) : null}
      </View>
    </Container>
  );
}
