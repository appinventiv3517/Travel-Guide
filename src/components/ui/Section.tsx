import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { Reveal } from '@/components/ui/Motion';
import { Body, Heading } from '@/components/ui/Type';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import type { SectionId } from '@/lib/scroll';
import { color, pageMax } from '@/theme/tokens';

type SectionProps = {
  id?: SectionId;
  labelledBy: string;
  children: ReactNode;
  background?: string;
  texture?: 'paper' | 'drift';
  dark?: boolean;
  style?: StyleProp<ViewStyle>;
  innerStyle?: StyleProp<ViewStyle>;
};

export function Section({ id, labelledBy, children, background, texture, dark, style, innerStyle }: SectionProps) {
  const { gutter, isPhone, isDesktop } = useBreakpoint();
  return (
    <View
      id={id}
      role="region"
      aria-labelledby={labelledBy}
      dataSet={{ cq: texture, tone: dark ? 'dark' : undefined }}
      style={[{ backgroundColor: background, paddingVertical: isPhone ? 64 : isDesktop ? 112 : 88 }, style]}
    >
      <View style={[{ width: '100%', maxWidth: pageMax + gutter * 2, marginHorizontal: 'auto', paddingHorizontal: gutter }, innerStyle]}>
        {children}
      </View>
    </View>
  );
}

type IntroProps = { id: string; title: string; text?: string; onDark?: boolean; from?: 'up' | 'left' | 'right'; style?: StyleProp<ViewStyle> };

export function SectionIntro({ id, title, text, onDark, from = 'up', style }: IntroProps) {
  return (
    <View style={[{ gap: 16, maxWidth: 720 }, style]}>
      <Reveal from={from}>
        <Heading id={id} level={2} tint={onDark ? color.paper : color.ink}>{title}</Heading>
      </Reveal>
      {text ? (
        <Reveal from={from} delay={110}>
          <Body large tint={onDark ? color.onInkSoft : color.inkSoft}>{text}</Body>
        </Reveal>
      ) : null}
    </View>
  );
}
