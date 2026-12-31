import { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View, type ScrollViewInstance } from 'react-native';

import { RoundButton, TextLink } from '@/components/ui/Controls';
import { Container } from '@/components/ui/Container';
import { Icon } from '@/components/ui/Icons';
import { Reveal } from '@/components/ui/Motion';
import { Photo, Shade } from '@/components/ui/Photo';
import { Act, Scene } from '@/components/ui/Scene';
import { Body, Title } from '@/components/ui/Type';
import { categories, categoryLabel, type Category, type CategoryId } from '@/data/categories';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { filterTrips } from '@/lib/planner';
import { scrollToSection } from '@/lib/scroll';
import { useCollector } from '@/state/CollectorContext';
import { color, css, ease, font, pageMax } from '@/theme/tokens';

/** The whole screen becomes whichever collection is chosen. */
export function Discover() {
  const { width, gutter, isPhone } = useBreakpoint();
  const { category, setCategory } = useCollector();
  const [last, setLast] = useState<CategoryId>('antiques');
  if (category && category !== last) setLast(category);
  const rail = useRef<ScrollViewInstance>(null);
  const [offset, setOffset] = useState(0);
  const tile = isPhone ? 168 : 232;
  const gap = isPhone ? 8 : 12;
  // The first tile lines up with the page margin and the rest run off the edge of the screen.
  const inset = Math.max(gutter, (width - pageMax) / 2);
  const end = categories.length * (tile + gap) - gap + inset * 2 - width;
  const count = filterTrips(category).length;

  const move = (direction: number) => rail.current?.scrollTo({ x: offset + direction * (tile + gap) * 2, animated: true });

  return (
    <Scene id="discover" labelledBy="discover-title" photo={last} veil={0.2} shade="linear-gradient(to top, rgba(20,18,15,.92), rgba(20,18,15,.35) 55%, rgba(20,18,15,.6))">
      <Act length={1.4} style={{ justifyContent: 'space-between', paddingTop: isPhone ? 104 : 132, paddingBottom: isPhone ? 48 : 62, gap: 28 }}>
        <Container style={{ gap: 14 }}>
          <Title id="discover-title" level={2} size="display" tint={color.ivory} rise style={{ maxWidth: 900 }}>Follow what fascinates you.</Title>
          <View style={{ minHeight: 76 }}>
            <View aria-live="polite">
              <Body large tint={color.ivory}>
                {category
                  ? `${categoryLabel(category)}: ${count} of 3 sample trips ${count === 1 ? 'suits' : 'suit'} you.`
                  : 'Choose a collection and the trips below will follow it.'}
              </Body>
            </View>
            {category ? <TextLink label={count === 1 ? 'See the trip' : 'See the trips'} tint={color.ivory} onPress={() => scrollToSection('trips')} /> : null}
          </View>
        </Container>
        <View style={{ gap: 18 }}>
          {end > 0 && !isPhone ? (
            <Container style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
              <RoundButton icon="back" label="Earlier categories" disabled={offset < 4} onPress={() => move(-1)} />
              <RoundButton icon="next" label="More categories" disabled={offset > end - 4} onPress={() => move(1)} />
            </Container>
          ) : null}
          <ScrollView
            ref={rail}
            horizontal
            dataSet={{ cq: 'rail' }}
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={50}
            onScroll={(event) => setOffset(event.nativeEvent.contentOffset.x)}
            contentContainerStyle={{ gap, paddingHorizontal: inset, paddingVertical: 6 }}
          >
            {categories.map((item, index) => (
              <Reveal key={item.id} from="right" delay={index * 80} style={{ width: tile }}>
                <Tile category={item} selected={category === item.id} onPress={() => setCategory(category === item.id ? null : item.id)} />
              </Reveal>
            ))}
          </ScrollView>
        </View>
      </Act>
    </Scene>
  );
}

function Tile({ category, selected, onPress }: { category: Category; selected: boolean; onPress: () => void }) {
  return (
    <Pressable role="button" aria-pressed={selected} onPress={onPress}>
      {({ hovered, focused, pressed }) => {
        const near = hovered || focused || selected;
        return (
          <View style={css({ height: 'clamp(170px, 34svh, 330px)', transform: pressed ? 'scale(.985)' : 'none', transition: `transform .4s ${ease.out}` })}>
            <Photo id={category.id} sizes="232px" alt="" near={near} style={{ flex: 1 }}>
              <Shade gradient="linear-gradient(to top, rgba(20,18,15,.9), rgba(20,18,15,.08) 56%)" />
              <View style={{ position: 'absolute', left: 16, right: 14, bottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <Text style={{ flexShrink: 1, fontFamily: font.medium, fontSize: 18, lineHeight: 24, letterSpacing: -0.3, color: color.ivory, textAlign: 'left' }}>{category.label}</Text>
                <View style={css({ opacity: selected ? 1 : 0, transition: 'opacity .4s' })}><Icon name="check" tint={color.accent} /></View>
              </View>
              <View style={css({ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: color.accent, transform: selected ? 'scaleX(1)' : 'scaleX(0)', transformOrigin: 'left', transition: `transform .8s ${ease.out}` })} />
            </Photo>
          </View>
        );
      }}
    </Pressable>
  );
}
