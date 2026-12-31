import type { ComponentProps, ReactNode } from 'react';
import { Text } from 'react-native';

import { useBreakpoint } from '@/hooks/useBreakpoint';
import { color, font } from '@/theme/tokens';

type TextStyleProp = ComponentProps<typeof Text>['style'];
type Props = { children: ReactNode; style?: TextStyleProp; tint?: string; id?: string };

type HeadingProps = Props & { level: 1 | 2 | 3; size?: 'hero' | 'section' | 'card' | 'small' };

/** Fluid between the phone and desktop sizes. */
const clamp = (min: number, max: number, width: number) =>
  Math.round(min + (max - min) * Math.min(1, Math.max(0, (width - 360) / (1280 - 360))));

export function Heading({ level, size = 'section', tint = color.ink, style, children, id }: HeadingProps) {
  const { width } = useBreakpoint();
  const fontSize = {
    hero: clamp(43, 84, width),
    section: clamp(33, 54, width),
    card: clamp(25, 30, width),
    small: 21,
  }[size];
  return (
    <Text
      id={id}
      role="heading"
      aria-level={level}
      style={[
        {
          fontFamily: font.display,
          fontSize,
          lineHeight: Math.round(fontSize * (size === 'hero' ? 1 : size === 'section' ? 1.06 : 1.15)),
          letterSpacing: size === 'hero' ? -1.2 : size === 'section' ? -0.6 : -0.1,
          color: tint,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

export function Body({ children, style, tint = color.inkSoft, id, large }: Props & { large?: boolean }) {
  return (
    <Text
      id={id}
      role={'paragraph' as never}
      style={[
        { fontFamily: font.body, fontSize: large ? 19 : 16, lineHeight: large ? 30 : 25, color: tint, maxWidth: 620 },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

/** Condensed print, as on a ticket or an inventory tag. */
export function TagText({ children, style, tint = color.ink, id }: Props) {
  return (
    <Text id={id} style={[{ fontFamily: font.tag, fontSize: 18, lineHeight: 21, letterSpacing: 0.3, color: tint }, style]}>
      {children}
    </Text>
  );
}

export function Hand({ children, style, tint = color.cobalt, id }: Props) {
  return (
    <Text id={id} style={[{ fontFamily: font.hand, fontSize: 28, lineHeight: 28, color: tint }, style]}>{children}</Text>
  );
}
