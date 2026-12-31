import { useRef, useState } from 'react';
import { Pressable, View, type HostInstance } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { TextLink } from '@/components/ui/Controls';
import { Icon } from '@/components/ui/Icons';
import { Orb } from '@/components/ui/Orb';
import { Photo } from '@/components/ui/Photo';
import { Scene } from '@/components/ui/Scene';
import { Body, Label, Title } from '@/components/ui/Type';
import { categories, categoryLabel, type Category, type CategoryId } from '@/data/categories';
import { featuredTrips } from '@/data/trips';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { filterTrips } from '@/lib/planner';
import { scrollToSection, scrollToY } from '@/lib/scroll';
import { useCollector } from '@/state/CollectorContext';
import { color, css, ease } from '@/theme/tokens';

// Each photograph hangs at its own size and height, like prints on a studio wall.
const hang: { width: number; height: number; at: 'flex-start' | 'center' | 'flex-end' }[] = [
  { width: 0.3, height: 66, at: 'flex-end' },
  { width: 0.22, height: 48, at: 'flex-start' },
  { width: 0.28, height: 58, at: 'flex-end' },
  { width: 0.33, height: 52, at: 'flex-start' },
  { width: 0.23, height: 64, at: 'center' },
  { width: 0.3, height: 50, at: 'flex-end' },
];

/** Scrolling down pulls a wall of photographs past sideways. */
export function Discover() {
  const { width, height, gutter, isPhone } = useBreakpoint();
  const reduced = useReducedMotion();
  const { category, setCategory } = useCollector();
  const [last, setLast] = useState<CategoryId>('antiques');
  if (category && category !== last) setLast(category);
  const box = useRef<HostInstance>(null);
  const track = useRef<HostInstance>(null);
  const [trackWidth, setTrackWidth] = useState(0);
  const travel = Math.max(0, trackWidth - width);
  const progress = useScrollProgress(box, 'pin', !reduced);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: reduced ? 0 : -progress.value * travel }] }));
  const count = filterTrips(category).length;

  // Tabbing to a photograph that is off screen brings the wall round to it.
  const bringRound = (target: HTMLElement) => {
    const section = box.current as unknown as HTMLElement | null;
    const wall = track.current as unknown as HTMLElement | null;
    if (reduced || !section || !wall || travel === 0 || !target.matches(':focus-visible')) return;
    const centre = target.getBoundingClientRect().left - wall.getBoundingClientRect().left + target.offsetWidth / 2;
    const part = Math.min(1, Math.max(0, (centre - width / 2) / travel));
    scrollToY(section.getBoundingClientRect().top + window.scrollY + part * (section.offsetHeight - height));
  };

  return (
    <Scene id="discover" labelledBy="discover-title" photo={last} tone={{ bottom: 0.2, top: 0.2, flat: 0.66 }}>
      <View ref={box} style={css({ height: reduced ? '100svh' : `calc(100svh + ${travel * (isPhone ? 0.75 : 0.72)}px)` })}>
        <View style={css({ position: 'sticky', top: 0, height: '100svh', overflowX: reduced ? 'auto' : 'clip', overflowY: 'hidden', justifyContent: 'center' })}>
          <Animated.View
            ref={track as never}
            onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
            style={[{ flexDirection: 'row', alignSelf: 'flex-start', alignItems: 'stretch', gap: isPhone ? 28 : width * 0.055, paddingHorizontal: gutter }, css({ height: '74svh' }), slide]}
          >
            <View style={{ justifyContent: 'space-between', width: isPhone ? width * 0.86 : width * 0.84 }}>
              <Title id="discover-title" level={2} size="giant" lines={['Follow what', 'fascinates you.']} rise />
              <Body large tint={color.ivory}>Choose a collection and the trips will follow it.</Body>
            </View>
            {categories.map((item, index) => (
              <Print
                key={item.id}
                category={item}
                place={hang[index]}
                index={index}
                progress={progress}
                selected={category === item.id}
                dimmed={category !== null && category !== item.id}
                onPress={() => setCategory(category === item.id ? null : item.id)}
                onFocus={bringRound}
              />
            ))}
            <View style={{ width: isPhone ? width * 0.7 : width * 0.3, justifyContent: 'center', alignItems: 'center' }}>
              <Orb size={isPhone ? 170 : 220} label={count === 1 ? 'See the trip' : `See the ${count} trips`} onPress={() => scrollToSection('trips')} />
            </View>
          </Animated.View>
          <View style={{ position: 'absolute', left: gutter, right: gutter, bottom: 18, minHeight: 44, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 22 }}>
            <View aria-live="polite">
              <Label tint={color.ivory}>
                {category ? `${categoryLabel(category)}: ${count} of ${featuredTrips.length} sample trips` : ''}
              </Label>
            </View>
            {category ? <TextLink label={count === 1 ? 'See the trip' : 'See the trips'} size={15} tint={color.ivory} onPress={() => scrollToSection('trips')} /> : null}
          </View>
        </View>
      </View>
    </Scene>
  );
}

type PrintProps = {
  category: Category; place: (typeof hang)[number]; index: number; progress: SharedValue<number>;
  selected: boolean; dimmed: boolean; onPress: () => void; onFocus: (target: HTMLElement) => void;
};

function Print({ category, place, index, progress, selected, dimmed, onPress, onFocus }: PrintProps) {
  const { width, isPhone } = useBreakpoint();
  // The picture drifts inside its frame as the wall goes by.
  const drift = useAnimatedStyle(() => ({ transform: [{ translateX: `${((index + 1) / 8 - progress.value) * 22}%` as `${number}%` }] }));
  return (
    <Pressable
      role="button"
      aria-pressed={selected}
      onPress={onPress}
      onFocus={(event) => onFocus(event.currentTarget as unknown as HTMLElement)}
      style={[css({ height: `${place.height}svh` }), { alignSelf: place.at, width: isPhone ? width * Math.min(0.72, place.width * 2.3) : width * place.width }]}
    >
      {({ hovered, focused, pressed }) => {
        const near = hovered || focused || selected;
        return (
          <View style={css({ flex: 1, opacity: dimmed && !near ? 0.4 : 1, transform: pressed ? 'scale(.98)' : 'none', transition: `opacity .6s, transform .5s ${ease.out}` })}>
            <View style={css({ flex: 1, overflow: 'hidden', clipPath: near ? 'inset(0)' : 'inset(1.6%)', transition: `clip-path .8s ${ease.out}` })}>
              <Animated.View style={[{ position: 'absolute', top: 0, bottom: 0, left: '-14%', right: '-14%' }, drift]}>
                <Photo id={category.id} sizes={isPhone ? '90vw' : '45vw'} alt="" near={near} style={{ flex: 1 }} />
              </Animated.View>
            </View>
            <View style={css({ position: 'absolute', left: isPhone ? 10 : -width * 0.022, bottom: 14, right: 0, flexDirection: 'row', alignItems: 'center', gap: 14, pointerEvents: 'none' })}>
              <Title level={3} size="medium" lines={[category.label]} style={{ textAlign: 'left' }} />
            </View>
            <View style={css({ position: 'absolute', top: 18, right: 18, width: 44, height: 44, borderRadius: 22, backgroundColor: color.accent, alignItems: 'center', justifyContent: 'center', transform: selected ? 'scale(1)' : 'scale(0)', transition: `transform .6s ${ease.out}` })}>
              <Icon name="check" />
            </View>
          </View>
        );
      }}
    </Pressable>
  );
}
