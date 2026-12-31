import { View } from 'react-native';

import { Reveal } from '@/components/ui/Motion';
import { Act, Scene, useAct } from '@/components/ui/Scene';
import { Eyebrow, Scrub, Title } from '@/components/ui/Type';
import { brand } from '@/config/brand';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { css } from '@/theme/tokens';

export function Introduction() {
  const { isDesktop, gutter } = useBreakpoint();
  return (
    <Scene labelledBy="intro-title" photo="intro" tone={{ bottom: 0.72, top: 0.4, flat: 0.16 }} dim={0.66}>
      <Act length={1.5} clears><Heading /></Act>
      <View style={css({ minHeight: '118svh', justifyContent: 'center', paddingHorizontal: gutter, paddingBottom: '20svh' })}>
        <Scrub style={isDesktop && { width: '74%', marginLeft: '26%' }}>
          {`From a weekend market to a shop tucked down a side street, ${brand.name} helps you make room in your travels for the finds you care about.`}
        </Scrub>
      </View>
    </Scene>
  );
}

function Heading() {
  const { stage } = useAct();
  return (
    <>
      <Reveal show={stage === 'shown'} from="still"><Eyebrow>COLLECT IN PERSON</Eyebrow></Reveal>
      <Title id="intro-title" level={2} size="giant" split lines={['Some things are', 'better found', 'along the way.']} rise={stage} />
    </>
  );
}
