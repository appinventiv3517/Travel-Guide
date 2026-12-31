import { View } from 'react-native';

import { TripSearch } from '@/components/sections/TripSearch';
import { Button, TextLink } from '@/components/ui/Controls';
import { Act, Scene, Words } from '@/components/ui/Scene';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { scrollToSection } from '@/lib/scroll';
import { color, css } from '@/theme/tokens';

/** The market stall stays behind the headline, the search, and its result. */
export function Hero() {
  const { isPhone, isDesktop } = useBreakpoint();
  return (
    <Scene
      id="top"
      labelledBy="hero-title"
      photo="hero"
      focus={isPhone ? [66, 30] : isDesktop ? [50, 28] : [60, 30]}
      opening
      dim={0.4}
      shade={
        isPhone
          ? 'linear-gradient(to top, rgba(20,18,15,.94) 12%, rgba(20,18,15,.62) 48%, rgba(20,18,15,.08) 74%, rgba(20,18,15,.5))'
          : 'linear-gradient(to top, rgba(20,18,15,.86), rgba(20,18,15,.18) 58%, rgba(20,18,15,.45)), linear-gradient(to right, rgba(20,18,15,.55), rgba(20,18,15,0) 62%)'
      }
    >
      <Act style={css({ minHeight: isPhone ? '88svh' : isDesktop ? 'calc(100svh - 128px)' : '84svh', position: 'relative' })} fit>
        <Words
          id="hero-title"
          level={1}
          size="hero"
          wait={250}
          eyebrow="A TRAVEL COMPANION FOR COLLECTORS"
          title="The hunt is the trip."
          text="Find the shops, markets, and events worth travelling for — then build a trip around what you love to collect."
        >
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 28, rowGap: 8 }}>
            <Button label="Plan your collector trip" onPress={() => scrollToSection('plan')} />
            <TextLink label="Explore the collection trails" tint={color.ivory} onPress={() => scrollToSection('discover')} />
          </View>
        </Words>
      </Act>
      <TripSearch />
      <View style={css({ height: '26svh' })} />
    </Scene>
  );
}
