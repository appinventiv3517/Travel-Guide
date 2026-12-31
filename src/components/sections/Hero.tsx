import { View } from 'react-native';

import { HeroArt } from '@/components/illustrations/HeroArt';
import { NeedleIcon, StarIcon } from '@/components/illustrations/Icons';
import { Button } from '@/components/ui/Button';
import { Ambient, Reveal } from '@/components/ui/Motion';
import { Body, Heading, TagText } from '@/components/ui/Type';
import { brand } from '@/config/brand';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { scrollToSection } from '@/lib/scroll';
import { color, pageMax } from '@/theme/tokens';

export function Hero() {
  const { gutter, isDesktop, isPhone, width } = useBreakpoint();
  return (
    <View role="region" aria-labelledby="hero-title" dataSet={{ cq: 'paper' }} style={{ overflow: 'hidden' }}>
      <View
        style={{
          width: '100%',
          maxWidth: pageMax + gutter * 2,
          marginHorizontal: 'auto',
          paddingHorizontal: gutter,
          paddingTop: isPhone ? 28 : isDesktop ? 44 : 48,
          paddingBottom: isDesktop ? 128 : 116,
          flexDirection: isDesktop ? 'row' : 'column',
          alignItems: isDesktop ? 'center' : 'stretch',
          gap: isDesktop ? 0 : 36,
        }}
      >
        <View style={{ width: isDesktop ? '52%' : '100%', zIndex: 2, gap: isPhone ? 20 : 26 }}>
          <Reveal from="pin" delay={60} style={{ alignSelf: 'flex-start' }}>
            <View
              dataSet={{ cq: 'notch' }}
              style={{
                flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 36, paddingHorizontal: 18, borderRadius: 4, backgroundColor: color.yellow,
              }}
            >
              <Ambient kind="spin" seconds={9}><StarIcon size={15} tint={color.ink} /></Ambient>
              <TagText style={{ fontSize: 17, letterSpacing: 0.9 }}>TRAVEL WITH YOUR COLLECTING INSTINCT</TagText>
            </View>
          </Reveal>
          <Reveal from="up" delay={180} duration={900}>
            <Heading id="hero-title" level={1} size="hero">{brand.promise}</Heading>
          </Reveal>
          <Reveal from="up" delay={320} duration={900}>
            <Body large style={{ maxWidth: 500 }}>
              Turn your wishlist into a real-world adventure. Find markets, conventions, and curious little shops worth building a trip around.
            </Body>
          </Reveal>
          <Reveal from="up" delay={460} duration={900}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 6 }}>
              <Button
                label="Build my collector trip"
                icon={<NeedleIcon size={20} />}
                onPress={() => scrollToSection('planner', 'destination')}
                wide={width < 420}
                style={width < 420 && { width: '100%' }}
              />
              <Button
                label="Explore the field guide"
                variant="outline"
                onPress={() => scrollToSection('explore')}
                wide={width < 420}
                style={width < 420 && { width: '100%' }}
              />
            </View>
          </Reveal>
        </View>
        <View
          style={
            isDesktop
              ? { width: '54%', marginLeft: '-2%', marginRight: '-4%' }
              : { width: '100%', maxWidth: 620, alignSelf: 'center' }
          }
        >
          <HeroArt />
        </View>
      </View>
    </View>
  );
}
