import { View } from 'react-native';

import { Reveal, Wipe } from '@/components/ui/Motion';
import { Photo } from '@/components/ui/Photo';
import { Container, Section } from '@/components/ui/Section';
import { Body, Eyebrow, Title } from '@/components/ui/Type';
import { brand } from '@/config/brand';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { color } from '@/theme/tokens';

export function Introduction() {
  const { isDesktop, isPhone } = useBreakpoint();
  return (
    <Section labelledBy="intro-title" tone="dark">
      <Container style={{ flexDirection: isDesktop ? 'row' : 'column', alignItems: isDesktop ? 'flex-end' : 'stretch', gap: isDesktop ? 96 : 56 }}>
        <View style={{ flex: isDesktop ? 1 : undefined, gap: 26, paddingBottom: isDesktop ? 40 : 0 }}>
          <Reveal from="still"><Eyebrow>COLLECT IN PERSON</Eyebrow></Reveal>
          <Title id="intro-title" level={2} size="section" tint={color.ivory} rise>Some things are better found along the way.</Title>
          <Reveal delay={260}>
            <Body large tint={color.ash} style={{ maxWidth: 480 }}>
              {`From a weekend market to a shop tucked down a side street, ${brand.name} helps you make room in your travels for the finds you care about.`}
            </Body>
          </Reveal>
        </View>
        <Wipe style={isDesktop ? { width: '52%', height: 720, marginRight: '-6%' } : { height: isPhone ? 420 : 560 }}>
          <Photo id="intro" sizes="(max-width: 1000px) 100vw, 56vw" drift={0.16} style={{ flex: 1 }} />
        </Wipe>
      </Container>
    </Section>
  );
}
