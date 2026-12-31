import { useState } from 'react';
import { View } from 'react-native';

import { Reveal, Wipe } from '@/components/ui/Motion';
import { Photo } from '@/components/ui/Photo';
import { Container, Section } from '@/components/ui/Section';
import { Body, Title } from '@/components/ui/Type';
import type { PhotoId } from '@/data/photos';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { color } from '@/theme/tokens';

const steps: { title: string; text: string; photo: PhotoId }[] = [
  { title: 'Choose what you collect', text: 'Start with a category or add a few items to your wishlist.', photo: 'step-collect' },
  { title: 'Choose where to go', text: 'Explore destinations and sample routes that fit your interests.', photo: 'step-plan' },
  { title: 'Save the finds along the way', text: 'Keep the trip and the objects you discover together in your collection.', photo: 'step-save' },
];

export function HowItWorks() {
  const { isDesktop, isPhone } = useBreakpoint();
  const [near, setNear] = useState<number | null>(null);
  return (
    <Section labelledBy="how-title" tone="light" style={{ paddingTop: isPhone ? 8 : 24 }}>
      <Container style={{ gap: isPhone ? 36 : 64 }}>
        <Title id="how-title" level={2} size="section" rise>Make room for the hunt.</Title>
        <View role="list" style={{ borderBottomWidth: 1, borderColor: color.lineDark }}>
          {steps.map((step, index) => (
            <View
              key={step.title}
              role="listitem"
              onPointerEnter={() => setNear(index)}
              onPointerLeave={() => setNear(null)}
              style={{ flexDirection: isPhone ? 'column' : 'row', alignItems: isPhone ? 'stretch' : 'center', gap: isPhone ? 18 : 32, paddingVertical: 28, borderTopWidth: 1, borderColor: color.lineDark }}
            >
              <Reveal delay={80} style={{ flex: isPhone ? undefined : 1, flexDirection: 'row', alignItems: 'baseline', gap: isPhone ? 16 : 40 }}>
                <Body style={{ width: 20, color: color.accentDeep }}>{String(index + 1)}</Body>
                <Title level={3} size="card" style={{ flex: 1 }}>{step.title}</Title>
              </Reveal>
              <Reveal delay={180} style={isPhone ? { paddingLeft: 36 } : { width: isDesktop ? 320 : 220 }}><Body>{step.text}</Body></Reveal>
              <Wipe to={index % 2 ? 'left' : 'right'} delay={120} style={isPhone ? { height: 200 } : { width: isDesktop ? 300 : 200, height: isDesktop ? 200 : 150 }}>
                <Photo id={step.photo} sizes="(max-width: 640px) 100vw, 300px" near={near === index} style={{ flex: 1 }} />
              </Wipe>
            </View>
          ))}
        </View>
      </Container>
    </Section>
  );
}
