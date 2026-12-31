import { View } from 'react-native';

import { Button } from '@/components/ui/Controls';
import { Reveal } from '@/components/ui/Motion';
import { Photo, Shade } from '@/components/ui/Photo';
import { Container } from '@/components/ui/Section';
import { Body, Title } from '@/components/ui/Type';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { scrollToSection } from '@/lib/scroll';
import { color, css } from '@/theme/tokens';

export function Closing() {
  const { isPhone } = useBreakpoint();
  return (
    <View role="region" aria-labelledby="closing-title" dataSet={{ tone: 'dark' }}>
      <Photo id="closing" sizes="100vw" drift={0.22} style={css({ height: isPhone ? '88svh' : '100svh', minHeight: 600 })}>
        <Shade gradient="linear-gradient(to top, rgba(20,18,15,1), rgba(20,18,15,.25) 45%, rgba(20,18,15,.2) 65%, rgba(20,18,15,1))" />
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <Container style={{ alignItems: 'center', gap: 24, paddingBottom: isPhone ? 72 : 104 }}>
            <Title id="closing-title" level={2} size="display" tint={color.ivory} rise style={{ textAlign: 'center', maxWidth: 1080 }}>
              Your next great find could be somewhere new.
            </Title>
            <Reveal delay={300}>
              <Body large tint={color.ivory} style={{ textAlign: 'center' }}>Choose what you collect. We’ll help you find a direction.</Body>
            </Reveal>
            <Reveal delay={420} style={{ marginTop: 8 }}><Button label="Start planning" onPress={() => scrollToSection('plan')} /></Reveal>
          </Container>
        </View>
      </Photo>
    </View>
  );
}
