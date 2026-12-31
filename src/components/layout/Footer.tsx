import { useState } from 'react';
import { Text, View } from 'react-native';

import { FaqPanel } from '@/components/layout/FaqPanel';
import { navLinks } from '@/components/layout/Header';
import { TextLink } from '@/components/ui/Controls';
import { Body, Label } from '@/components/ui/Type';
import { brand } from '@/config/brand';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { scrollToSection } from '@/lib/scroll';
import { color, css, font } from '@/theme/tokens';

/** Sits on the last shot of the film and signs off with the wordmark across the full width. */
export function Footer() {
  const { isPhone, gutter, width } = useBreakpoint();
  const [faqOpen, setFaqOpen] = useState(false);
  // The wordmark's own proportions: ten letters come to about 4.9 times the type size.
  const mark = (width - gutter * 2) / 4.9;
  return (
    <View role="contentinfo" style={{ paddingHorizontal: gutter, paddingTop: 80, gap: isPhone ? 40 : 56, overflow: 'hidden' }}>
      <View style={{ flexDirection: isPhone ? 'column' : 'row', justifyContent: 'space-between', gap: 32 }}>
        <View style={{ gap: 10 }}>
          <Body large tint={color.ivory}>{brand.footerLine}</Body>
          <Label>{`${brand.name} is a concept demo. Sample routes and listings are fictional.`}</Label>
        </View>
        <View role="navigation" aria-label="Footer" style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 30 }}>
          {navLinks.map(({ label, target }) => (
            <TextLink key={target} label={label} href={`#${target}`} quiet tint={color.ivory} onPress={() => scrollToSection(target)} />
          ))}
          <TextLink label="FAQ" quiet tint={color.ivory} onPress={() => setFaqOpen(true)} />
        </View>
      </View>
      <Text aria-hidden numberOfLines={1} style={css({ fontFamily: font.medium, fontSize: mark, lineHeight: mark * 1.16, letterSpacing: mark * -0.055, color: color.ivory, marginLeft: mark * -0.05, marginBottom: mark * -0.02, whiteSpace: 'nowrap' })}>
        {brand.name}
      </Text>
      <FaqPanel visible={faqOpen} onClose={() => setFaqOpen(false)} />
    </View>
  );
}
