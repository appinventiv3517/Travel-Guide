import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View, type HostInstance, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { photos, photoSrc, photoSrcSet, type PhotoId } from '@/data/photos';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { css, ease } from '@/theme/tokens';

type Props = {
  id: PhotoId;
  /** Rendered width, as in the HTML `sizes` attribute. */
  sizes: string;
  /** Pass an empty string when nearby text already says it. */
  alt?: string;
  focus?: [number, number];
  priority?: boolean;
  /** Fraction of its height the picture drifts by as it crosses the screen. */
  drift?: number;
  /** Eases in closer, for hover and focus. */
  near?: boolean;
  onReady?: () => void;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

/** Fills its box with a photograph. Until it loads, or if it fails, a dark tone from the picture stands in. */
export function Photo({ id, sizes, alt, focus, priority, drift = 0, near, onReady, style, children }: Props) {
  const photo = photos[id];
  const reduced = useReducedMotion();
  const box = useRef<HostInstance>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const progress = useScrollProgress(box, 'pass', drift > 0 && !reduced);
  const moving = useAnimatedStyle(() => ({ transform: [{ translateY: `${(progress.value - 0.5) * drift * 100}%` }] }));

  // A cached image can finish before React attaches onLoad.
  const attach = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth > 0) setState('ready');
  }, []);
  const [x, y] = focus ?? photo.focus;

  // A failed picture counts too: its dark tone is what there is to show.
  useEffect(() => {
    if (state !== 'loading') onReady?.();
  }, [state, onReady]);

  return (
    <View ref={box} style={[{ overflow: 'hidden', backgroundColor: photo.color }, style]}>
      <View style={[StyleSheet.absoluteFill, css({ backgroundImage: 'linear-gradient(160deg, rgba(243,238,228,.12), rgba(20,18,15,.5))' })]} />
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, top: `${-drift * 50}%`, bottom: `${-drift * 50}%` }, moving]}>
        {state === 'failed' ? null : (
          <img
            ref={attach}
            src={photoSrc(id)}
            srcSet={photoSrcSet(id)}
            sizes={sizes}
            alt={alt ?? photo.alt}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            onLoad={() => setState('ready')}
            onError={() => setState('failed')}
            style={{
              width: '100%',
              height: '100%',
              display: 'block',
              objectFit: 'cover',
              objectPosition: `${x}% ${y}%`,
              opacity: state === 'ready' ? 1 : 0,
              transform: near ? 'scale(1.05)' : 'scale(1)',
              transition: `opacity .9s ease, transform 1.4s ${ease.out}`,
            }}
          />
        )}
      </Animated.View>
      {children}
    </View>
  );
}

/** Darkens a photograph so the text over it stays readable. */
export function Shade({ gradient }: { gradient: string }) {
  return <View style={[StyleSheet.absoluteFill, css({ backgroundImage: gradient, pointerEvents: 'none' })]} />;
}
