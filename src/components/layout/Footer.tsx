import { useState } from 'react';
import { View } from 'react-native';

import { FaqPanel } from '@/components/layout/FaqPanel';
import { navLinks, Wordmark } from '@/components/layout/Header';
import { TextLink } from '@/components/ui/Controls';
import { Container } from '@/components/ui/Container';
import { Body, Label } from '@/components/ui/Type';
import { brand } from '@/config/brand';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { scrollToSection } from '@/lib/scroll';
import { color } from '@/theme/tokens';

export function Footer() {
  const { isPhone } = useBreakpoint();
  const [faqOpen, setFaqOpen] = useState(false);
  return (
    <View role="contentinfo" dataSet={{ tone: 'dark' }} style={{ backgroundColor: color.ink, paddingTop: isPhone ? 56 : 88, paddingBottom: 36 }}>
      <Container style={{ gap: isPhone ? 40 : 72 }}>
        <View style={{ flexDirection: isPhone ? 'column' : 'row', justifyContent: 'space-between', gap: 32 }}>
          <View style={{ gap: 6 }}>
            <Wordmark size={34} />
            <Body tint={color.ash}>{brand.footerLine}</Body>
          </View>
          <View role="navigation" aria-label="Footer" style={{ flexDirection: isPhone ? 'column' : 'row', columnGap: 32 }}>
            {navLinks.map(({ label, target }) => (
              <TextLink key={target} label={label} href={`#${target}`} quiet tint={color.ivory} onPress={() => scrollToSection(target)} />
            ))}
            <TextLink label="FAQ" quiet tint={color.ivory} onPress={() => setFaqOpen(true)} />
          </View>
        </View>
        <View style={{ borderTopWidth: 1, borderColor: color.lineLight, paddingTop: 22 }}>
          <Label tint={color.ash}>{`${brand.name} is a concept demo. Sample routes and listings are fictional.`}</Label>
        </View>
      </Container>
      <FaqPanel visible={faqOpen} onClose={() => setFaqOpen(false)} />
    </View>
  );
}
