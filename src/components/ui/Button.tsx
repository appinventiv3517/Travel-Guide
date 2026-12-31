import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { NeedleIcon } from '@/components/illustrations/Icons';
import { Ambient, smooth } from '@/components/ui/Motion';
import { TagText } from '@/components/ui/Type';
import { color, font } from '@/theme/tokens';

type Variant = 'primary' | 'outline' | 'sunny' | 'ink' | 'outlineOnDark';

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: 'regular' | 'small';
  icon?: ReactNode;
  /** Shows a searching compass and blocks presses. */
  loading?: boolean;
  disabled?: boolean;
  pressedState?: boolean;
  hint?: string;
  style?: StyleProp<ViewStyle>;
  wide?: boolean;
};

const palette: Record<Variant, { fill: string; hover: string; text: string; border?: string }> = {
  primary: { fill: color.cobalt, hover: color.cobaltDeep, text: '#FFFFFF' },
  sunny: { fill: color.yellow, hover: '#FFD65E', text: color.ink },
  ink: { fill: color.ink, hover: color.cobaltDeep, text: color.paper },
  outline: { fill: 'transparent', hover: color.ink, text: color.ink, border: color.ink },
  outlineOnDark: { fill: 'transparent', hover: color.paper, text: color.paper, border: color.paper },
};

/** Solid buttons are cut like tickets. Outlined ones fill with ink on hover. */
export function Button({
  label, onPress, variant = 'primary', size = 'regular', icon, loading, disabled, pressedState, hint, style, wide,
}: Props) {
  const tone = palette[variant];
  const small = size === 'small';
  return (
    <Pressable
      role="button"
      onPress={onPress}
      disabled={disabled || loading}
      aria-disabled={disabled || loading}
      aria-busy={loading}
      aria-pressed={pressedState}
      aria-label={hint}
      style={[{ alignSelf: wide ? 'stretch' : 'flex-start', borderRadius: 6, opacity: disabled ? 0.45 : 1 }, style]}
    >
      {({ hovered, pressed }) => {
        const active = hovered && !disabled && !loading;
        const inverted = active && !!tone.border;
        const text = inverted ? (variant === 'outline' ? color.paper : color.ink) : tone.text;
        return (
          <Animated.View
            style={{
              transform: [{ translateY: pressed ? 1 : active ? -3 : 0 }, { scale: pressed ? 0.97 : 1 }],
              transitionProperty: 'transform',
              transitionDuration: pressed ? 80 : 260,
              transitionTimingFunction: smooth,
            }}
          >
            <Animated.View
              dataSet={{ cq: tone.border ? undefined : 'notch' }}
              style={[
                StyleSheet.absoluteFill,
                {
                  borderRadius: 6,
                  borderWidth: tone.border ? 2 : 0,
                  borderColor: tone.border,
                  backgroundColor: active ? tone.hover : tone.fill === 'transparent' ? 'rgba(20,33,63,0)' : tone.fill,
                  transitionProperty: 'backgroundColor',
                  transitionDuration: 220,
                },
              ]}
            />
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                minHeight: small ? 44 : 56,
                paddingHorizontal: small ? 18 : 26,
              }}
            >
              {loading ? (
                <Ambient kind="seek" seconds={0.7}><NeedleIcon size={20} tint={text} /></Ambient>
              ) : icon ? (
                <Animated.View
                  style={{
                    transform: [{ rotate: active ? '40deg' : '0deg' }],
                    transitionProperty: 'transform',
                    transitionDuration: 450,
                    transitionTimingFunction: smooth,
                  }}
                >
                  {icon}
                </Animated.View>
              ) : null}
              <TagText tint={text} style={{ fontFamily: font.bodyBold, fontSize: small ? 15 : 17, lineHeight: 22, letterSpacing: 0 }}>
                {label}
              </TagText>
            </View>
          </Animated.View>
        );
      }}
    </Pressable>
  );
}
