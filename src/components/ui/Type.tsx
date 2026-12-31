import { useEffect, useRef, type ComponentProps, type CSSProperties, type ReactNode } from 'react';
import { Text, type HostInstance } from 'react-native';
import { useAnimatedReaction } from 'react-native-reanimated';

import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { color, css, font } from '@/theme/tokens';

type TextStyleProp = ComponentProps<typeof Text>['style'];
type Props = { children: ReactNode; style?: TextStyleProp; tint?: string; id?: string };

const sizes = {
  /** Fills the window. */
  mega: { wide: 0.168, tall: 0.31, phone: 0.19, leading: 0.86 },
  giant: { wide: 0.122, tall: 0.23, phone: 0.121, leading: 0.92 },
  large: { wide: 0.074, tall: 0.15, phone: 0.112, leading: 0.94 },
  medium: { wide: 0.042, tall: 0.09, phone: 0.078, leading: 1.02 },
  small: { wide: 0.0175, tall: 0.04, phone: 0.056, leading: 1.2 },
} as const;

export type TitleSize = keyof typeof sizes;

/** Headline sizes follow the window in both directions, so a line always fits the screen it is on. */
export function useTitleSize(size: TitleSize): { fontSize: number; lineHeight: number; letterSpacing: number } {
  const { width, height, isPhone } = useBreakpoint();
  const { wide, tall, phone, leading } = sizes[size];
  const floor = { mega: 58, giant: 38, large: 36, medium: 26, small: 20 }[size];
  const fontSize = Math.round(Math.max(floor, isPhone ? width * phone : Math.min(width * wide, height * tall)));
  return { fontSize, lineHeight: Math.round(fontSize * leading), letterSpacing: fontSize * (size === 'small' ? -0.015 : -0.052) };
}

export type Rise = 'hidden' | 'shown' | 'gone';

type TitleProps = {
  /** Each string is its own line on wide screens, set alternately left and right when `split`. */
  lines: string[];
  level: 1 | 2 | 3;
  size: TitleSize;
  split?: boolean;
  tint?: string;
  id?: string;
  style?: TextStyleProp;
  /** Words rise from behind a mask. On scroll by default, or controlled with a value. */
  rise?: boolean | Rise;
  wait?: number;
};

export function Title({ lines, level, size, split, tint = color.ivory, id, style, rise, wait = 0 }: TitleProps) {
  const { isPhone } = useBreakpoint();
  const [ref, inView] = useInView();
  const type = useTitleSize(size);
  const state = rise === true ? (inView ? 'yes' : 'no') : rise === 'shown' ? 'yes' : rise === 'gone' ? 'gone' : 'no';
  let count = 0;

  return (
    <Text
      ref={ref as never}
      id={id}
      role="heading"
      aria-level={level}
      dataSet={{ shown: rise ? state : undefined }}
      style={[{ fontFamily: font.medium, ...type, color: tint }, style]}
    >
      {lines.map((line, row) => (
        <span key={line} style={{ display: isPhone && !split ? 'inline' : 'block', textAlign: split && row % 2 ? 'right' : undefined, whiteSpace: 'normal' }}>
          {row ? ' ' : ''}
          {rise
            ? line.split(' ').flatMap((word, index) => [
                index ? ' ' : '',
                <span key={index} data-cq="word" style={{ '--i': count++, '--wait': `${wait}ms` } as CSSProperties}><span>{word}</span></span>,
              ])
            : line}
        </span>
      ))}
    </Text>
  );
}

/** A long line whose words light up one after another as it scrolls through the screen. */
export function Scrub({ children, size = 'medium', style }: { children: string; size?: TitleSize; style?: TextStyleProp }) {
  const reduced = useReducedMotion();
  const type = useTitleSize(size);
  const box = useRef<HostInstance>(null);
  const progress = useScrollProgress(box, 'pass', !reduced);
  const words = children.split(' ');

  const light = (value: number) => {
    const lit = Math.min(1, Math.max(0, (value - 0.16) / 0.42));
    (box.current as unknown as HTMLElement | null)?.style.setProperty('--lit', String(reduced ? 99 : lit * (words.length + 3)));
  };
  useAnimatedReaction(() => progress.value, (value) => light(value), [reduced, words.length]);
  useEffect(() => light(progress.value));

  return (
    <Text ref={box as never} role={'paragraph' as never} style={[{ fontFamily: font.medium, ...type, lineHeight: type.fontSize * 1.14, letterSpacing: type.fontSize * -0.035, color: color.ivory }, style]}>
      {words.map((word, index) => (
        <span key={index} style={css({ opacity: `clamp(.2, calc(var(--lit, 0) - ${index}), 1)` })}>{index ? ` ${word}` : word}</span>
      ))}
    </Text>
  );
}

export function Body({ children, style, tint = color.sand, id, large }: Props & { large?: boolean }) {
  return (
    <Text
      id={id}
      role={'paragraph' as never}
      style={[{ fontFamily: font.regular, fontSize: large ? 19 : 16, lineHeight: large ? 28 : 25, color: tint, maxWidth: 460 }, style]}
    >
      {children}
    </Text>
  );
}

export function Label({ children, style, tint = color.sand, id }: Props) {
  return <Text id={id} style={[{ fontFamily: font.regular, fontSize: 15, lineHeight: 21, color: tint }, style]}>{children}</Text>;
}

/** The brief's short capital lines above a headline. */
export function Eyebrow({ children, style, tint = color.ivory }: Props) {
  return <Text style={[{ fontFamily: font.medium, fontSize: 12.5, lineHeight: 18, letterSpacing: 1.2, color: tint }, style]}>{children}</Text>;
}
