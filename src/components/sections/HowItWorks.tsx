import { View } from 'react-native';

import { Act, Scene, Words } from '@/components/ui/Scene';
import type { PhotoId } from '@/data/photos';

const steps: { title: string; text: string; photo: PhotoId; veil: number }[] = [
  { title: 'Choose what you collect', text: 'Start with a category or add a few items to your wishlist.', photo: 'step-collect', veil: 0.12 },
  { title: 'Choose where to go', text: 'Explore destinations and sample routes that fit your interests.', photo: 'step-plan', veil: 0.3 },
  { title: 'Save the finds along the way', text: 'Keep the trip and the objects you discover together in your collection.', photo: 'step-save', veil: 0.1 },
];

export function HowItWorks() {
  return (
    <View role="region" aria-labelledby="how-title">
      {steps.map((step, index) => (
        <Scene key={step.photo} photo={step.photo} veil={step.veil}>
          {index === 0 ? (
            <Act length={1.3} clears><Words id="how-title" title="Make room for the hunt." /></Act>
          ) : null}
          <Act length={1.35}>
            <Words id={`step-${index + 1}`} level={3} eyebrow={`STEP ${index + 1} OF ${steps.length}`} title={step.title} text={step.text} side={index % 2 ? 'right' : 'left'} />
          </Act>
        </Scene>
      ))}
    </View>
  );
}
