import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useBreakpoint } from '@/hooks/useBreakpoint';
import type { SectionId } from '@/lib/scroll';
import { color, css, pageMax } from '@/theme/tokens';

type Props = {
  id?: SectionId;
  labelledBy: string;
  tone: 'dark' | 'light';
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** A labelled band of the page. Clips sideways so entrances never cause a scrollbar. */
export function Section({ id, labelledBy, tone, children, style }: Props) {
  const { isPhone, isDesktop } = useBreakpoint();
  return (
    <View
      id={id}
      role="region"
      aria-labelledby={labelledBy}
      dataSet={{ tone }}
      style={[
        { backgroundColor: tone === 'dark' ? color.ink : color.ivory, paddingVertical: isPhone ? 88 : isDesktop ? 168 : 124 },
        css({ overflowX: 'clip' }),
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Container({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { gutter } = useBreakpoint();
  return (
    <View style={[{ width: '100%', maxWidth: pageMax + gutter * 2, marginHorizontal: 'auto', paddingHorizontal: gutter }, style]}>
      {children}
    </View>
  );
}
