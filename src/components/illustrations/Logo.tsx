import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { smooth } from '@/components/ui/Motion';
import { TagText } from '@/components/ui/Type';
import { brand } from '@/config/brand';
import { color, font } from '@/theme/tokens';

/** Compass star. Turns a quarter when its link is hovered. */
export function LogoMark({ size = 38, turned = false }: { size?: number; turned?: boolean }) {
  return (
    <Animated.View
      style={{
        transform: [{ rotate: turned ? '90deg' : '0deg' }],
        transitionProperty: 'transform',
        transitionDuration: 700,
        transitionTimingFunction: smooth,
      }}
    >
      <Svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
        <Circle cx={24} cy={24} r={23} fill={color.cobalt} />
        <Path d="M24 5l5.2 13.800L43 24l-13.8 5.200L24 43l-5.2-13.800L5 24l13.8-5.200z" fill={color.yellow} />
        <Circle cx={24} cy={24} r={4} fill={color.ink} />
      </Svg>
    </Animated.View>
  );
}

export function Logo({ tint = color.ink, turned }: { tint?: string; turned?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <LogoMark turned={turned} />
      <TagText tint={tint} style={{ fontFamily: font.display, fontSize: 24, lineHeight: 30, letterSpacing: -0.3 }}>
        {brand.name}
      </TagText>
    </View>
  );
}
