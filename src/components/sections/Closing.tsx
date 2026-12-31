import { Button } from '@/components/ui/Controls';
import { Act, Scene, Words } from '@/components/ui/Scene';
import { scrollToSection } from '@/lib/scroll';

export function Closing() {
  return (
    <Scene labelledBy="closing-title" photo="closing" shade="linear-gradient(to top, rgba(20,18,15,.96), rgba(20,18,15,.2) 58%, rgba(20,18,15,.4))">
      <Act length={1.6}>
        <Words
          id="closing-title"
          title="Your next great find could be somewhere new."
          text="Choose what you collect. We’ll help you find a direction."
        >
          <Button label="Start planning" onPress={() => scrollToSection('plan')} />
        </Words>
      </Act>
    </Scene>
  );
}
