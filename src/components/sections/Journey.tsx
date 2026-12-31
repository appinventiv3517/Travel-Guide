import { Button } from '@/components/ui/Controls';
import { Act, Scene, Words } from '@/components/ui/Scene';
import { useCollector } from '@/state/CollectorContext';

export function Journey() {
  const { setOpenTripId } = useCollector();
  return (
    <Scene labelledBy="journey-title" photo="lyon">
      <Act length={2.3}>
        <Words
          id="journey-title"
          eyebrow="A SAMPLE COLLECTOR JOURNEY"
          title="Take the long way to your next find."
          text="Build a route around the places, people, and objects that make a destination memorable."
        >
          <Button label="Explore this journey" onPress={() => setOpenTripId('lyon')} />
        </Words>
      </Act>
    </Scene>
  );
}
