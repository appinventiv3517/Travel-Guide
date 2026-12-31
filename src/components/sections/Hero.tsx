import { useState } from 'react';
import { View } from 'react-native';

import { TripSearch, type Found } from '@/components/sections/TripSearch';
import { TextLink } from '@/components/ui/Controls';
import { Reveal } from '@/components/ui/Motion';
import { Orb } from '@/components/ui/Orb';
import { Act, Scene, useAct } from '@/components/ui/Scene';
import { Body, Eyebrow, Title } from '@/components/ui/Type';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { scrollToSection } from '@/lib/scroll';
import { color } from '@/theme/tokens';

/** The opening shot. A search result changes the film to the city it found. */
export function Hero() {
  const { isPhone, isDesktop } = useBreakpoint();
  const [found, setFound] = useState<Found | null>(null);
  return (
    <Scene
      id="top"
      labelledBy="hero-title"
      photo={found ? found.trip.id : 'hero'}
      focus={found ? undefined : isPhone ? [66, 30] : isDesktop ? [50, 28] : [60, 30]}
      tone={{ bottom: 0.72, top: 0.3, left: 0.35, flat: 0.06 }}
      dim={0.5}
      raised
    >
      <Act length={1.4}><Opening /></Act>
      <TripSearch found={found} onFound={setFound} />
    </Scene>
  );
}

function Opening() {
  const { isPhone } = useBreakpoint();
  const { stage } = useAct();
  const present = stage === 'shown';
  return (
    <>
      <Reveal show={present} from="still" delay={300}><Eyebrow>A TRAVEL COMPANION FOR COLLECTORS</Eyebrow></Reveal>
      <Title id="hero-title" level={1} size="mega" split lines={['The hunt', 'is the trip.']} rise={stage} />
      <View style={{ flexDirection: isPhone ? 'column' : 'row', alignItems: isPhone ? 'flex-start' : 'flex-end', justifyContent: 'space-between', gap: 24 }}>
        <Reveal show={present} delay={520}>
          <Body large tint={color.ivory} style={{ maxWidth: 440, fontSize: isPhone ? 17 : 20, lineHeight: isPhone ? 25 : 29 }}>
            Find the shops, markets, and events worth travelling for — then build a trip around what you love to collect.
          </Body>
        </Reveal>
        <Reveal show={present} delay={680} style={{ flexDirection: 'row', alignItems: 'center', gap: 28 }}>
          <TextLink label="Explore the collection trails" tint={color.ivory} onPress={() => scrollToSection('discover')} style={{ alignSelf: 'center', flexShrink: 1 }} />
          <Orb solid size={isPhone ? 124 : 156} label="Plan your collector trip" onPress={() => scrollToSection('plan')} />
        </Reveal>
      </View>
    </>
  );
}
