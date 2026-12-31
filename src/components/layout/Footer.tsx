import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Circle, G, Path } from 'react-native-svg';

import { JumpLink, navLinks } from '@/components/layout/Header';
import { Logo } from '@/components/illustrations/Logo';
import { Ambient, Reveal, springy } from '@/components/ui/Motion';
import { Body } from '@/components/ui/Type';
import { brand } from '@/config/brand';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { color, pageMax } from '@/theme/tokens';

const links = [...navLinks.slice(0, 3), { label: 'FAQ', target: 'faq' as const }];

export function Footer() {
  const { gutter, isPhone } = useBreakpoint();
  const [lively, setLively] = useState(false);
  return (
    <View role="contentinfo" dataSet={{ tone: 'dark' }} style={{ backgroundColor: color.ink }}>
      <View
        onPointerEnter={() => setLively(true)}
        onPointerLeave={() => setLively(false)}
        onFocus={() => setLively(true)}
        onBlur={() => setLively(false)}
        style={{ width: '100%', maxWidth: pageMax + gutter * 2, marginHorizontal: 'auto', paddingHorizontal: gutter, paddingVertical: 56, gap: 36 }}
      >
        <View style={{ flexDirection: isPhone ? 'column' : 'row', justifyContent: 'space-between', gap: 32 }}>
          <Reveal from="up" style={{ gap: 14, maxWidth: 360 }}>
            <Logo tint={color.paper} turned={lively} />
            <Body tint={color.onInkSoft}>{brand.footerLine}</Body>
          </Reveal>
          <View role="navigation" aria-label="Footer" style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 28 }}>
            {links.map((link) => <JumpLink key={link.target} {...link} tint={color.paper} />)}
          </View>
        </View>
        <View style={styles.base}>
          <Body tint={color.onInkSoft} style={{ fontSize: 15, flex: 1 }}>
            {`${brand.name} is a concept demo. Sample listings and routes are fictional.`}
          </Body>
          <Compass lively={lively} />
        </View>
      </View>
    </View>
  );
}

/** Hunts for north on its own, and snaps to it when someone is near. */
function Compass({ lively }: { lively: boolean }) {
  const needle = (
    <Svg width={64} height={64} viewBox="0 0 64 64" aria-hidden>
      <Path d="M32 12l7 20h-14z" fill={color.yellow} />
      <Path d="M32 52l7-20h-14z" fill={color.paper} />
      <Circle cx={32} cy={32} r={3.5} fill={color.ink} />
    </Svg>
  );
  return (
    <Animated.View
      style={{
        width: 64, height: 64,
        transform: [{ scale: lively ? 1.15 : 1 }], transitionProperty: 'transform', transitionDuration: 420, transitionTimingFunction: springy,
      }}
    >
      <Svg width={64} height={64} viewBox="0 0 64 64" style={StyleSheet.absoluteFill} aria-hidden>
        <Circle cx={32} cy={32} r={30} fill="none" stroke={color.onInkSoft} strokeWidth={2.5} />
        <G stroke={color.onInkSoft} strokeWidth={2.5}><Path d="M32 4v5M32 55v5M4 32h5M55 32h5" /></G>
      </Svg>
      {lively ? <View style={StyleSheet.absoluteFill}>{needle}</View> : <Ambient kind="seek" seconds={7} style={StyleSheet.absoluteFill}>{needle}</Ambient>}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 24, paddingTop: 28, borderTopWidth: 2, borderStyle: 'dashed', borderColor: color.onInkLine },
});
