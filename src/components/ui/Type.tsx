import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { Text } from 'react-native';

import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useInView } from '@/hooks/useInView';
import { color, font } from '@/theme/tokens';

type TextStyleProp = ComponentProps<typeof Text>['style'];
type Props = { children: ReactNode; style?: TextStyleProp; tint?: string; id?: string };

/** Fluid between the phone and wide-desktop sizes. */
const fluid = (min: number, max: number, width: number) =>
  Math.round(min + (max - min) * Math.min(1, Math.max(0, (width - 360) / (1440 - 360))));

type TitleProps = {
  children: string;
  level: 1 | 2 | 3;
  size: 'hero' | 'display' | 'section' | 'city' | 'card' | 'small';
  tint?: string;
  id?: string;
  style?: TextStyleProp;
  /** Words rise from behind a mask. On scroll by default, or controlled with a value. */
  rise?: boolean | 'hidden' | 'shown' | 'gone';
  wait?: number;
};

export function Title({ children, level, size, tint = color.ink, id, style, rise, wait = 0 }: TitleProps) {
  const { width } = useBreakpoint();
  const [ref, inView] = useInView();
  const fontSize = {
    hero: fluid(62, 172, width),
    display: fluid(46, 116, width),
    section: fluid(40, 82, width),
    city: fluid(42, 62, width),
    card: fluid(30, 40, width),
    small: 22,
  }[size];
  const tight = { hero: 0.92, display: 0.96, section: 1.0, city: 1.0, card: 1.08, small: 1.25 }[size];
  const state = rise === true ? (inView ? 'yes' : 'no') : rise === 'shown' ? 'yes' : rise === 'gone' ? 'gone' : 'no';

  return (
    <Text
      ref={ref as never}
      id={id}
      role="heading"
      aria-level={level}
      dataSet={{ shown: rise ? state : undefined }}
      style={[
        {
          fontFamily: font.medium,
          fontSize,
          lineHeight: Math.round(fontSize * tight),
          letterSpacing: fontSize * (size === 'small' ? -0.01 : size === 'card' ? -0.025 : -0.045),
          color: tint,
        },
        style,
      ]}
    >
      {rise
        ? children.split(' ').flatMap((word, index) => [
            index ? ' ' : '',
            <span key={index} data-cq="word" style={{ '--i': index, '--wait': `${wait}ms` } as CSSProperties}><span>{word}</span></span>,
          ])
        : children}
    </Text>
  );
}

export function Body({ children, style, tint = color.stone, id, large }: Props & { large?: boolean }) {
  return (
    <Text
      id={id}
      role={'paragraph' as never}
      style={[
        { fontFamily: font.regular, fontSize: large ? 19 : 16, lineHeight: large ? 30 : 25, color: tint, maxWidth: 560 },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

export function Label({ children, style, tint = color.stone, id }: Props) {
  return <Text id={id} style={[{ fontFamily: font.regular, fontSize: 14, lineHeight: 20, color: tint }, style]}>{children}</Text>;
}

/** The brief's short capital lines above a headline. */
export function Eyebrow({ children, style, tint = color.ash }: Props) {
  return <Text style={[{ fontFamily: font.medium, fontSize: 12.5, lineHeight: 18, letterSpacing: 1.4, color: tint }, style]}>{children}</Text>;
}
