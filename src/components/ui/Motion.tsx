import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';

import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ease } from '@/theme/tokens';

type Entrance = 'up' | 'left' | 'right' | 'grow' | 'pin' | 'stamp';

const hidden: Record<Entrance, ViewStyle['transform']> = {
  up: [{ translateX: 0 }, { translateY: 34 }, { rotate: '0deg' }, { scale: 1 }],
  left: [{ translateX: -44 }, { translateY: 0 }, { rotate: '0deg' }, { scale: 1 }],
  right: [{ translateX: 44 }, { translateY: 0 }, { rotate: '0deg' }, { scale: 1 }],
  grow: [{ translateX: 0 }, { translateY: 0 }, { rotate: '0deg' }, { scale: 0.86 }],
  pin: [{ translateX: 0 }, { translateY: -26 }, { rotate: '-7deg' }, { scale: 1.04 }],
  stamp: [{ translateX: 0 }, { translateY: 0 }, { rotate: '14deg' }, { scale: 1.7 }],
};

const resting: ViewStyle['transform'] = [{ translateX: 0 }, { translateY: 0 }, { rotate: '0deg' }, { scale: 1 }];

type RevealProps = {
  children?: ReactNode;
  from?: Entrance;
  delay?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
  /** Take control instead of waiting for scroll. */
  show?: boolean;
};

/** One-time entrance when the element scrolls into view. Shown at once under reduced motion. */
export function Reveal({ children, from = 'up', delay = 0, duration = 750, style, show }: RevealProps) {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<Animated.View>();
  const visible = reduced || (show ?? inView);
  return (
    <Animated.View
      ref={ref}
      style={[
        style,
        {
          opacity: visible ? 1 : 0,
          transform: visible ? resting : hidden[from],
          transitionProperty: ['opacity', 'transform'],
          transitionDuration: reduced ? 0 : duration,
          transitionDelay: visible && !reduced ? delay : 0,
          transitionTimingFunction: from === 'pin' || from === 'stamp' || from === 'grow' ? springy : smooth,
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export const smooth = ease.out as never;
export const springy = ease.spring as never;

const loops = {
  float: { '0%': { transform: [{ translateY: 0 }, { rotate: '0deg' }] }, '100%': { transform: [{ translateY: -14 }, { rotate: '2deg' }] } },
  sway: { '0%': { transform: [{ rotate: '-3deg' }] }, '100%': { transform: [{ rotate: '3deg' }] } },
  spin: { '0%': { transform: [{ rotate: '0deg' }] }, '100%': { transform: [{ rotate: '360deg' }] } },
  seek: {
    '0%': { transform: [{ rotate: '-24deg' }] },
    '30%': { transform: [{ rotate: '18deg' }] },
    '55%': { transform: [{ rotate: '-8deg' }] },
    '100%': { transform: [{ rotate: '30deg' }] },
  },
  twinkle: { '0%': { opacity: 0.25, transform: [{ scale: 0.7 }] }, '100%': { opacity: 1, transform: [{ scale: 1.1 }] } },
  travel: { '0%': { transform: [{ translateX: '0%' }] }, '100%': { transform: [{ translateX: '100%' }] } },
} as const;

type AmbientProps = {
  children?: ReactNode;
  kind: keyof typeof loops;
  seconds?: number;
  delay?: number;
  style?: StyleProp<ViewStyle>;
};

/** Quiet looping movement for decoration only. Removed entirely under reduced motion. */
export function Ambient({ children, kind, seconds = 5, delay = 0, style }: AmbientProps) {
  const reduced = useReducedMotion();
  return (
    <Animated.View
      style={[
        style,
        !reduced && {
          animationName: loops[kind] as never,
          animationDuration: seconds * 1000,
          animationDelay: delay,
          animationIterationCount: 'infinite',
          animationDirection: kind === 'spin' ? 'normal' : 'alternate',
          animationTimingFunction: kind === 'spin' ? 'linear' : 'ease-in-out',
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

type ParallaxProps = {
  children: ReactNode;
  scrollY: SharedValue<number>;
  /** Pixels moved per pixel scrolled. */
  speed: number;
  pointer?: { x: SharedValue<number>; y: SharedValue<number>; depth: number };
  style?: StyleProp<ViewStyle>;
};

/** Moves a layer with page scroll and, optionally, the pointer. */
export function Parallax({ children, scrollY, speed, pointer, style }: ParallaxProps) {
  const drift = useAnimatedStyle(() => ({
    transform: [
      { translateX: pointer ? pointer.x.value * pointer.depth : 0 },
      { translateY: scrollY.value * speed + (pointer ? pointer.y.value * pointer.depth : 0) },
    ],
  }));
  return <Animated.View style={[style, drift]}>{children}</Animated.View>;
}

/** Leans a card towards the pointer. Touch and reduced motion get a still card. */
export function Tilt({ children, style, onActive }: { children: ReactNode; style?: StyleProp<ViewStyle>; onActive?: (active: boolean) => void }) {
  const reduced = useReducedMotion();
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const lift = useSharedValue(0);
  const lean = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1100 },
      { translateY: lift.value * -8 },
      { rotateX: `${y.value * -5}deg` },
      { rotateY: `${x.value * 6}deg` },
    ],
  }));
  const spring = { damping: 22, stiffness: 160 };

  const move = (event: { currentTarget: unknown; nativeEvent: unknown }) => {
    const pointer = event.nativeEvent as PointerEvent;
    if (reduced || pointer.pointerType !== 'mouse') return;
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    x.set(withSpring(((pointer.clientX - box.left) / box.width - 0.5) * 2, spring));
    y.set(withSpring(((pointer.clientY - box.top) / box.height - 0.5) * 2, spring));
  };
  const enter = () => {
    onActive?.(true);
    if (!reduced) lift.set(withSpring(1, spring));
  };
  const leave = () => {
    onActive?.(false);
    for (const value of [x, y, lift]) value.set(withSpring(0, spring));
  };

  return (
    <View onPointerMove={move} onPointerEnter={enter} onPointerLeave={leave} style={style}>
      <Animated.View style={[{ flex: 1 }, lean]}>{children}</Animated.View>
    </View>
  );
}
