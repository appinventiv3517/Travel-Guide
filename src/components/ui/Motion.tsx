import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ease } from '@/theme/tokens';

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
