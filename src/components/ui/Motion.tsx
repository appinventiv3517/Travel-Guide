import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { css, ease } from '@/theme/tokens';

/** Reanimated types easing strictly, though the browser takes any CSS curve. */
export const smooth = ease.out as never;

type RevealProps = {
  children?: ReactNode;
  from?: 'below' | 'left' | 'right' | 'still';
  delay?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
  /** Take control instead of waiting for scroll. */
  show?: boolean;
};

const offsets = { below: [0, 28], left: [-36, 0], right: [36, 0], still: [0, 0] } as const;

/** One quiet entrance when the element scrolls into view. Shown at once under reduced motion. */
export function Reveal({ children, from = 'below', delay = 0, duration = 1100, style, show }: RevealProps) {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<Animated.View>();
  const visible = reduced || (show ?? inView);
  const [x, y] = offsets[from];
  return (
    <Animated.View
      ref={ref}
      style={[
        style,
        {
          opacity: visible ? 1 : 0,
          transform: [{ translateX: visible ? 0 : x }, { translateY: visible ? 0 : y }],
          transitionProperty: ['opacity', 'transform'],
          transitionDuration: reduced ? 0 : duration,
          transitionDelay: visible && !reduced ? delay : 0,
          transitionTimingFunction: smooth,
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

const closed = { up: 'inset(100% 0 0 0)', right: 'inset(0 100% 0 0)', left: 'inset(0 0 0 100%)' };

type WipeProps = { children: ReactNode; to?: keyof typeof closed; delay?: number; style?: StyleProp<ViewStyle>; show?: boolean };

/** Uncovers a photograph like a shutter while it settles back to size. */
export function Wipe({ children, to = 'up', delay = 0, style, show }: WipeProps) {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView();
  const visible = reduced || (show ?? inView);
  const timing = { transitionDuration: reduced ? '0ms' : '1400ms', transitionDelay: `${visible ? delay : 0}ms`, transitionTimingFunction: ease.inOut };
  return (
    <View ref={ref} style={style}>
      <View style={css({ flex: 1, overflow: 'hidden', clipPath: visible ? 'inset(0 0 0 0)' : closed[to], transitionProperty: 'clip-path', ...timing })}>
        <View style={css({ flex: 1, transform: visible ? 'scale(1)' : 'scale(1.18)', transitionProperty: 'transform', ...timing })}>
          {children}
        </View>
      </View>
    </View>
  );
}
