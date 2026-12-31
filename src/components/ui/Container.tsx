import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useBreakpoint } from '@/hooks/useBreakpoint';
import { pageMax } from '@/theme/tokens';

/** Centres content on the page's measure, inside its side margins. */
export function Container({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { gutter } = useBreakpoint();
  return (
    <View style={[{ width: '100%', maxWidth: pageMax + gutter * 2, marginHorizontal: 'auto', paddingHorizontal: gutter }, style]}>
      {children}
    </View>
  );
}
