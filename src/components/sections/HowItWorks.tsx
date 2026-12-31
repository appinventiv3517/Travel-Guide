import { View } from 'react-native';

import { Reveal } from '@/components/ui/Motion';
import { Act, Scene, useAct } from '@/components/ui/Scene';
import { Body, Eyebrow, Title } from '@/components/ui/Type';
import type { PhotoId } from '@/data/photos';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { color } from '@/theme/tokens';

type Step = { lines: string[]; text: string; photo: PhotoId; flat: number };

const steps: Step[] = [
  { lines: ['Choose what', 'you collect'], text: 'Start with a category or add a few items to your wishlist.', photo: 'step-collect', flat: 0.14 },
  { lines: ['Choose', 'where to go'], text: 'Explore destinations and sample routes that fit your interests.', photo: 'step-plan', flat: 0.3 },
  { lines: ['Save the finds', 'along the way'], text: 'Keep the trip and the objects you discover together in your collection.', photo: 'step-save', flat: 0.16 },
];

export function HowItWorks() {
  return (
    <View role="region" aria-labelledby="how-title">
      {steps.map((step, index) => (
        <Scene key={step.photo} photo={step.photo} tone={{ bottom: 0.7, top: 0.4, flat: step.flat }}>
          {index === 0 ? <Act length={1.3} clears><Heading /></Act> : null}
          <Act length={1.4}><StepWords step={step} number={index + 1} /></Act>
        </Scene>
      ))}
    </View>
  );
}

function Heading() {
  const { stage } = useAct();
  return (
    <>
      <View />
      <Title id="how-title" level={2} size="giant" split lines={['Make room', 'for the hunt.']} rise={stage} />
    </>
  );
}

function StepWords({ step, number }: { step: Step; number: number }) {
  const { isDesktop } = useBreakpoint();
  const { stage } = useAct();
  const present = stage === 'shown';
  // The middle step stands on the other side of the screen.
  const right = number === 2 && isDesktop;
  return (
    <>
      <View style={{ alignItems: right ? 'flex-end' : 'flex-start' }}>
        <Reveal show={present} from="still"><Eyebrow>{`STEP ${number} OF ${steps.length}`}</Eyebrow></Reveal>
      </View>
      <View style={{ gap: 28, alignItems: right ? 'flex-end' : 'flex-start' }}>
        <Title level={3} size="giant" lines={step.lines} rise={stage} style={right && { textAlign: 'right' }} />
        <Reveal show={present} delay={260}><Body large tint={color.ivory} style={{ maxWidth: 400 }}>{step.text}</Body></Reveal>
      </View>
    </>
  );
}
