import { View } from 'react-native';

import { Footer } from '@/components/layout/Footer';
import { Reveal } from '@/components/ui/Motion';
import { Orb } from '@/components/ui/Orb';
import { Act, Scene, useAct } from '@/components/ui/Scene';
import { Body, Title } from '@/components/ui/Type';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { scrollToSection } from '@/lib/scroll';
import { color } from '@/theme/tokens';

/** The last shot runs on under the footer, so the film ends with the page. */
export function Closing() {
  return (
    <Scene photo="closing" tone={{ bottom: 0.62, top: 0.2, flat: 0.04 }}>
      <View role="region" aria-labelledby="closing-title"><Act length={1.7}><Farewell /></Act></View>
      <Footer />
    </Scene>
  );
}

function Farewell() {
  const { isPhone } = useBreakpoint();
  const { stage } = useAct();
  const present = stage === 'shown';
  return (
    <>
      <View />
      <Title id="closing-title" level={2} size="giant" split lines={['Your next great', 'find could be', 'somewhere new.']} rise={stage} />
      <View style={{ flexDirection: isPhone ? 'column' : 'row', alignItems: isPhone ? 'flex-start' : 'flex-end', justifyContent: 'space-between', gap: 24 }}>
        <Reveal show={present} delay={320}><Body large tint={color.ivory}>Choose what you collect. We’ll help you find a direction.</Body></Reveal>
        <Reveal show={present} delay={440}><Orb solid size={isPhone ? 124 : 156} label="Start planning" onPress={() => scrollToSection('plan')} /></Reveal>
      </View>
    </>
  );
}
