import { View } from 'react-native';

import { Reveal } from '@/components/ui/Motion';
import { Orb } from '@/components/ui/Orb';
import { Act, Scene, useAct } from '@/components/ui/Scene';
import { Body, Eyebrow, Title } from '@/components/ui/Type';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useCollector } from '@/state/CollectorContext';
import { color } from '@/theme/tokens';

export function Journey() {
  return (
    <Scene labelledBy="journey-title" photo="lyon" tone={{ bottom: 0.7, top: 0.3, flat: 0.05 }}>
      <Act length={2.1}><Lane /></Act>
    </Scene>
  );
}

function Lane() {
  const { isPhone } = useBreakpoint();
  const { stage } = useAct();
  const { setOpenTripId } = useCollector();
  const present = stage === 'shown';
  return (
    <>
      <Reveal show={present} from="still"><Eyebrow>A SAMPLE COLLECTOR JOURNEY</Eyebrow></Reveal>
      <Title id="journey-title" level={2} size="giant" split lines={['Take the long', 'way to your', 'next find.']} rise={stage} />
      <View style={{ flexDirection: isPhone ? 'column' : 'row', alignItems: isPhone ? 'flex-start' : 'flex-end', justifyContent: 'space-between', gap: 24 }}>
        <Reveal show={present} delay={360}>
          <Body large tint={color.ivory}>Build a route around the places, people, and objects that make a destination memorable.</Body>
        </Reveal>
        <Reveal show={present} delay={480}><Orb solid size={isPhone ? 124 : 156} label="Explore this journey" onPress={() => setOpenTripId('lyon')} /></Reveal>
      </View>
    </>
  );
}
