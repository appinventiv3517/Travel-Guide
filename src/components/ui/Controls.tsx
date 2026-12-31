import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { Icon } from '@/components/ui/Icons';
import { smooth } from '@/components/ui/Motion';
import { color, css, ease, font, radius } from '@/theme/tokens';

type Variant = 'ivory' | 'ink' | 'lineLight' | 'lineDark';

const looks: Record<Variant, { fill: string; text: string; border?: string; wash: string; washText: string }> = {
  ivory: { fill: color.ivory, text: color.ink, wash: color.accent, washText: color.ink },
  ink: { fill: color.ink, text: color.ivory, wash: color.accentDeep, washText: color.ivory },
  lineLight: { fill: 'transparent', text: color.ivory, border: 'rgba(243,238,228,.55)', wash: color.ivory, washText: color.ink },
  lineDark: { fill: 'transparent', text: color.ink, border: 'rgba(20,18,15,.45)', wash: color.ink, washText: color.ivory },
};

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  small?: boolean;
  wide?: boolean;
  /** Runs a line across the bottom edge and blocks presses. */
  loading?: boolean;
  disabled?: boolean;
  /** Set for toggles, such as saving. */
  on?: boolean;
  /** Fuller name for screen readers when the label needs context. */
  hint?: string;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** A second colour washes in from the left on hover and focus. */
export function Button({ label, onPress, variant = 'ivory', small, wide, loading, disabled, on, hint, icon, style }: ButtonProps) {
  const look = looks[variant];
  return (
    <Pressable
      role="button"
      onPress={onPress}
      disabled={disabled || loading}
      aria-busy={loading}
      aria-pressed={on}
      aria-label={hint}
      style={[{ alignSelf: wide ? 'stretch' : 'flex-start', borderRadius: radius, opacity: disabled ? 0.4 : 1 }, style]}
    >
      {({ hovered, focused, pressed }) => {
        const lit = (hovered || (focused && !pressed)) && !disabled && !loading;
        return (
          <Animated.View
            style={{
              overflow: 'hidden',
              borderRadius: radius,
              backgroundColor: look.fill === 'transparent' ? 'rgba(0,0,0,0)' : look.fill,
              borderWidth: look.border ? 1 : 0,
              borderColor: look.border,
              transform: [{ scale: pressed ? 0.975 : 1 }],
              transitionProperty: 'transform',
              transitionDuration: pressed ? 90 : 420,
              transitionTimingFunction: smooth,
            }}
          >
            <View
              style={[
                StyleSheet.absoluteFill,
                css({
                  backgroundColor: look.wash,
                  transform: lit ? 'scaleX(1)' : 'scaleX(0)',
                  transformOrigin: lit ? 'left' : 'right',
                  transitionProperty: 'transform',
                  transitionDuration: '520ms',
                  transitionTimingFunction: ease.out,
                }),
              ]}
            />
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: small ? 44 : 56, paddingHorizontal: small ? 20 : 30 }}>
              {icon}
              <Text style={[{ fontFamily: font.medium, fontSize: small ? 15 : 16, lineHeight: 22, color: lit ? look.washText : look.text }, css({ transition: 'color .3s' })]}>
                {label}
              </Text>
            </View>
            {loading ? (
              <Animated.View
                style={{
                  position: 'absolute', left: 0, bottom: 0, height: 2, width: '40%', backgroundColor: look.text,
                  animationName: { '0%': { transform: [{ translateX: '-100%' }] }, '100%': { transform: [{ translateX: '250%' }] } },
                  animationDuration: 1000, animationIterationCount: 'infinite', animationTimingFunction: 'ease-in-out',
                }}
              />
            ) : null}
          </Animated.View>
        );
      }}
    </Pressable>
  );
}

type TextLinkProps = {
  label: string;
  onPress: () => void;
  tint?: string;
  size?: number;
  hint?: string;
  disabled?: boolean;
  /** Underline only on hover. */
  quiet?: boolean;
  href?: string;
  style?: StyleProp<ViewStyle>;
};

/** Underlined text. With an href it is a real anchor whose press is handled in the page. */
export function TextLink({ label, onPress, tint = color.ink, size = 16, hint, disabled, quiet, href, style }: TextLinkProps) {
  const press: ComponentProps<typeof Pressable>['onPress'] = (event) => {
    (event as unknown as { preventDefault?: () => void }).preventDefault?.();
    onPress();
  };
  return (
    <Pressable
      role={href ? 'link' : 'button'}
      href={href}
      aria-label={hint}
      disabled={disabled}
      onPress={press}
      style={[{ alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', borderRadius: 2, opacity: disabled ? 0.4 : 1 }, style]}
    >
      <Text dataSet={{ cq: 'link', quiet: quiet ? 'yes' : undefined }} style={{ fontFamily: size > 24 ? font.medium : font.regular, fontSize: size, lineHeight: size * 1.4, letterSpacing: size > 24 ? size * -0.035 : 0, color: tint }}>
        {label}
      </Text>
    </Pressable>
  );
}

type RoundProps = { label: string; onPress: () => void; icon: ComponentProps<typeof Icon>['name']; tone?: 'dark' | 'light' | 'glass'; disabled?: boolean; on?: boolean; size?: number };

/** Round icon button. As a toggle, it fills with the accent. */
export function RoundButton({ label, onPress, icon, tone = 'dark', disabled, on, size = 46 }: RoundProps) {
  const base = { dark: 'rgba(243,238,228,0)', light: 'rgba(20,18,15,0)', glass: 'rgba(20,18,15,.42)' }[tone];
  const tint = tone === 'light' ? color.ink : color.ivory;
  return (
    <Pressable role="button" aria-label={label} aria-pressed={on} disabled={disabled} onPress={onPress} style={{ borderRadius: size / 2, opacity: disabled ? 0.3 : 1 }}>
      {({ hovered, pressed }) => {
        const lit = hovered && !disabled;
        const fill = on ? color.accent : lit ? tint : base;
        return (
          <Animated.View
            style={[
              {
                width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center',
                borderWidth: 1, borderColor: on ? color.accent : tone === 'light' ? 'rgba(20,18,15,.35)' : 'rgba(243,238,228,.45)',
                backgroundColor: fill,
                transform: [{ scale: pressed ? 0.9 : 1 }],
                transitionProperty: ['transform', 'backgroundColor', 'borderColor'], transitionDuration: 380, transitionTimingFunction: smooth,
              },
              tone === 'glass' && css({ backdropFilter: 'blur(10px)' }),
            ]}
          >
            <Icon name={icon} size={size * 0.42} filled={icon === 'bookmark' && on} tint={on ? color.ink : lit ? (tone === 'light' ? color.ivory : color.ink) : tint} />
          </Animated.View>
        );
      }}
    </Pressable>
  );
}
