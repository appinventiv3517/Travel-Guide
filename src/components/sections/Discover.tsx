import { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View, type ScrollViewInstance } from 'react-native';

import { RoundButton } from '@/components/ui/Controls';
import { Icon } from '@/components/ui/Icons';
import { Reveal } from '@/components/ui/Motion';
import { Photo, Shade } from '@/components/ui/Photo';
import { Container, Section } from '@/components/ui/Section';
import { Title } from '@/components/ui/Type';
import { categories, type Category } from '@/data/categories';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useCollector } from '@/state/CollectorContext';
import { color, css, ease, font, pageMax } from '@/theme/tokens';

export function Discover() {
  const { width, gutter, isPhone } = useBreakpoint();
  const { category, setCategory } = useCollector();
  const rail = useRef<ScrollViewInstance>(null);
  const [offset, setOffset] = useState(0);
  const tile = isPhone ? 232 : 300;
  const gap = isPhone ? 10 : 14;
  // The first tile lines up with the page margin and the rest run off the edge of the screen.
  const inset = Math.max(gutter, (width - pageMax) / 2);
  const end = categories.length * (tile + gap) - gap + inset * 2 - width;

  const move = (direction: number) => rail.current?.scrollTo({ x: offset + direction * (tile + gap) * 2, animated: true });

  return (
    <Section id="discover" labelledBy="discover-title" tone="dark" style={{ paddingTop: isPhone ? 72 : 110, paddingBottom: isPhone ? 40 : 72 }}>
      <Container style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 24 }}>
        <Title id="discover-title" level={2} size="section" tint={color.ivory} rise style={{ flex: 1, maxWidth: 760 }}>Follow what fascinates you.</Title>
        {end > 0 && !isPhone ? (
          <View style={{ flexDirection: 'row', gap: 10, paddingBottom: 8 }}>
            <RoundButton icon="back" label="Earlier categories" disabled={offset < 4} onPress={() => move(-1)} />
            <RoundButton icon="next" label="More categories" disabled={offset > end - 4} onPress={() => move(1)} />
          </View>
        ) : null}
      </Container>
      <ScrollView
        ref={rail}
        horizontal
        dataSet={{ cq: 'rail' }}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={50}
        onScroll={(event) => setOffset(event.nativeEvent.contentOffset.x)}
        contentContainerStyle={{ gap, paddingHorizontal: inset, paddingVertical: 6 }}
        style={{ marginTop: isPhone ? 32 : 56 }}
      >
        {categories.map((item, index) => (
          <Reveal key={item.id} from="right" delay={index * 80} style={{ width: tile }}>
            <Tile
              category={item}
              height={isPhone ? 320 : 440}
              selected={category === item.id}
              dimmed={category !== null && category !== item.id}
              onPress={() => setCategory(category === item.id ? null : item.id)}
            />
          </Reveal>
        ))}
      </ScrollView>
    </Section>
  );
}

function Tile({ category, height, selected, dimmed, onPress }: { category: Category; height: number; selected: boolean; dimmed: boolean; onPress: () => void }) {
  return (
    <Pressable role="button" aria-pressed={selected} onPress={onPress}>
      {({ hovered, focused, pressed }) => {
        const near = hovered || focused || selected;
        return (
          <View style={css({ height, transform: pressed ? 'scale(.985)' : 'none', opacity: dimmed && !near ? 0.45 : 1, transition: `opacity .7s, transform .4s ${ease.out}` })}>
            <Photo id={category.id} sizes="320px" alt="" near={near} style={{ flex: 1 }}>
              <Shade gradient="linear-gradient(to top, rgba(20,18,15,.88), rgba(20,18,15,.1) 52%)" />
              <View style={{ position: 'absolute', left: 20, right: 20, bottom: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ fontFamily: font.medium, fontSize: 21, lineHeight: 28, letterSpacing: -0.4, color: color.ivory }}>{category.label}</Text>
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
