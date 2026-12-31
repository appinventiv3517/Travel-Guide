import { Act, Scene, Words } from '@/components/ui/Scene';
import { brand } from '@/config/brand';

export function Introduction() {
  return (
    <Scene labelledBy="intro-title" photo="intro" veil={0.22}>
      <Act length={1.55}>
        <Words
          id="intro-title"
          eyebrow="COLLECT IN PERSON"
          title="Some things are better found along the way."
          text={`From a weekend market to a shop tucked down a side street, ${brand.name} helps you make room in your travels for the finds you care about.`}
        />
      </Act>
    </Scene>
  );
}
