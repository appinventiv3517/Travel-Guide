import { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { useReducedMotion } from '@/hooks/useReducedMotion';
import { color, css, ease, font } from '@/theme/tokens';

type Props = {
  label: string;
  onPress: () => void;
  /** Filled, for the one main action in view. */
  solid?: boolean;
  size?: number;
  hint?: string;
  on?: boolean;
  loading?: boolean;
};

/** A round button that leans towards the pointer and fills from the centre. */
export function Orb({ label, onPress, solid, size = 152, hint, on, loading }: Props) {
  const reduced = useReducedMotion();
  const box = useRef<View>(null);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const spring = { damping: 14, stiffness: 150, mass: 0.6 };
  const lean = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }] }));
  const words = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * 0.45 }, { translateY: y.value * 0.45 }] }));

  const follow = (event: { currentTarget: unknown; nativeEvent: unknown }) => {
    const pointer = event.nativeEvent as PointerEvent;
    if (reduced || pointer.pointerType !== 'mouse') return;
    const area = (event.currentTarget as HTMLElement).getBoundingClientRect();
    x.set(withSpring((pointer.clientX - area.left - area.width / 2) * 0.32, spring));
    y.set(withSpring((pointer.clientY - area.top - area.height / 2) * 0.32, spring));
  };
  const release = () => {
    x.set(withSpring(0, spring));
    y.set(withSpring(0, spring));
  };

  return (
    <View ref={box as never} onPointerMove={follow} onPointerLeave={release} style={{ width: size, height: size }}>
      <Animated.View style={lean}>
        <Pressable role="button" aria-label={hint} aria-pressed={on} aria-busy={loading} disabled={loading} onPress={onPress} style={{ borderRadius: size / 2 }}>
          {({ hovered, focused, pressed }) => {
            const lit = hovered || focused || on;
            const dark = lit || solid;
            return (
              <View
                style={css({
                  width: size, height: size, borderRadius: size / 2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', padding: 18,
                  borderWidth: 1, borderColor: solid ? color.ivory : 'rgba(243,238,228,.6)', backgroundColor: solid ? color.ivory : 'rgba(20,18,15,.2)', backdropFilter: 'blur(8px)',
                  transform: pressed ? 'scale(.94)' : 'none', transition: `transform .5s ${ease.out}`,
                })}
              >
                <View
                  style={[
                    StyleSheet.absoluteFill,
                    css({ borderRadius: size, backgroundColor: color.accent, transform: lit ? 'scale(1.03)' : 'scale(0)', transition: `transform .7s ${ease.out}` }),
                  ]}
                />
                <Animated.View style={words}>
                  <Text style={[{ fontFamily: font.medium, fontSize: size < 130 ? 15 : 17, lineHeight: size < 130 ? 19 : 21, letterSpacing: -0.2, textAlign: 'center', color: dark ? color.ink : color.ivory }, css({ transition: 'color .3s' })]}>
                    {label}
                  </Text>
                </Animated.View>
                {loading ? <View style={[StyleSheet.absoluteFill, css({ borderRadius: size, borderWidth: 2, borderColor: 'transparent', borderTopColor: color.ink, animation: 'cq-turn 1s linear infinite' })]} /> : null}
              </View>
            );
          }}
        </Pressable>
      </Animated.View>
    </View>
  );
}
