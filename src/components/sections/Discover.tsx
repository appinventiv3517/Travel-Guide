import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { Button, TextLink } from '@/components/ui/Controls';
import { Icon } from '@/components/ui/Icons';
import { Cutout } from '@/components/ui/Cutout';
import { Body, Title } from '@/components/ui/Type';
import { categories, type CategoryId } from '@/data/categories';
import { categoryObject, objects } from '@/data/objects';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import type { Ground } from '@/hooks/useGround';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { filterTrips } from '@/lib/planner';
import { scrollToSection } from '@/lib/scroll';
import { useCollector } from '@/state/CollectorContext';
import { color, css, ease, font } from '@/theme/tokens';

/** Each object gets a ground that suits it, its own tilt, and a line about looking for it. */
const stage: Record<CategoryId, { back: string; ground: Ground; tilt: number; scale: number; line: string }> = {
  watches: { back: color.oxblood, ground: 'dark', tilt: 8, scale: 1.12, line: 'Dials, movements, and whatever is engraved on the back.' },
  records: { back: color.brass, ground: 'light', tilt: -5, scale: 1.02, line: 'Crates with no order, and the patience to flip through them.' },
  comics: { back: color.slate, ground: 'dark', tilt: 6, scale: 0.88, line: 'Missing issues, loose cards, and the shop that has both.' },
  antiques: { back: '#D9C7A8', ground: 'light', tilt: 0, scale: 1.08, line: 'Glass, brass, and old things that still work.' },
  toys: { back: color.accent, ground: 'light', tilt: -7, scale: 1.1, line: 'Tin, wind-up keys, and paint worn off by someone’s thumb.' },
  games: { back: '#E4DBCB', ground: 'light', tilt: 5, scale: 0.86, line: 'Cartridges, joysticks, and one more go before the train.' },
};

const spring = { damping: 18, stiffness: 90 };

/** One object at a time on a bare coloured stage. Pointing at a name brings its object in; pressing it filters the trips. */
export function Discover() {
  const { width, height, isPhone, isDesktop, gutter } = useBreakpoint();
  const reduced = useReducedMotion();
  const { category, setCategory } = useCollector();
  const [preview, setPreview] = useState<CategoryId | null>(null);
  const shown = preview ?? category ?? 'watches';
  const index = categories.findIndex(({ id }) => id === shown);
  const { back, ground, line } = stage[shown];
  const tint = ground === 'dark' ? color.ivory : color.ink;

  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const lean = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * 26 }, { translateY: y.value * 18 }, { rotate: `${x.value * 3}deg` }] }));

  const box = isDesktop ? Math.min(width * 0.44, height * 0.7) : Math.min(width * 0.86, height * 0.4);
  const type = isPhone ? 36 : isDesktop ? Math.min(width * 0.05, height * 0.085) : 52;
  const count = category ? filterTrips(category).length : 3;

  return (
    <View
      id="discover"
      role="region"
      aria-labelledby="discover-title"
      dataSet={{ ground, tone: ground }}
      onPointerMove={(event) => {
        const pointer = event.nativeEvent as unknown as PointerEvent;
        if (reduced || pointer.pointerType !== 'mouse') return;
        x.set(withSpring(pointer.clientX / window.innerWidth - 0.5, spring));
        y.set(withSpring(pointer.clientY / window.innerHeight - 0.5, spring));
      }}
      style={css({ minHeight: '100svh', overflow: 'hidden', backgroundColor: back, transition: `background-color 1s ${ease.out}`, paddingHorizontal: gutter, paddingTop: isPhone ? 92 : 108, paddingBottom: isPhone ? 36 : 48, justifyContent: 'space-between', gap: isPhone ? 20 : 32 })}
    >
      <Title id="discover-title" level={2} size="medium" lines={['Follow what fascinates you.']} tint={tint} style={{ zIndex: 1 }} />

      <View
        aria-hidden
        style={[css({ pointerEvents: 'none' }), isDesktop ? { position: 'absolute', right: 0, top: 0, bottom: 0, width: '56%' } : { height: box }]}
      >
        <Animated.View style={[{ flex: 1 }, lean]}>
          {categories.map(({ id }, at) => {
            const object = objects[categoryObject[id]];
            const { tilt, scale } = stage[id];
            const away = at - index;
            const side = box * scale * (object.width > object.height ? 1.05 : 1);
            return (
              <View
                key={id}
                style={css({
                  position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center',
                  transform: `translateY(${Math.sign(away) * 115}%) rotate(${tilt + Math.sign(away) * 38}deg)`,
                  transition: `transform 1.1s ${ease.out}, visibility 0s ${away ? '1s' : '0s'}`, visibility: away ? 'hidden' : 'visible',
                })}
              >
                <Cutout id={categoryObject[id]} size={`${Math.round(side)}px`} shadow="drop-shadow(0 46px 34px rgba(20,18,15,.4))" />
              </View>
            );
          })}
        </Animated.View>
      </View>

      <View role="group" aria-label="Categories" onPointerLeave={() => setPreview(null)} style={{ alignItems: 'flex-start', zIndex: 1 }}>
        {categories.map(({ id, label }) => {
          const chosen = category === id;
          return (
            <Pressable
              key={id}
              role="button"
              aria-pressed={chosen}
              onPress={() => {
                setCategory(chosen ? null : id);
                setPreview(id);
              }}
              onFocus={() => setPreview(id)}
              onPointerEnter={(event) => {
                if ((event.nativeEvent as unknown as PointerEvent).pointerType === 'mouse') setPreview(id);
              }}
            >
              <View style={css({ flexDirection: 'row', alignItems: 'center', gap: type * 0.28, opacity: id === shown ? 1 : ground === 'dark' ? 0.52 : 0.64, transform: id === shown && isDesktop ? `translateX(${type * 0.22}px)` : 'none', transition: `opacity .4s, transform .8s ${ease.out}` })}>
                <Text style={css({ fontFamily: font.medium, fontSize: type, lineHeight: Math.max(44, type * 1.16), letterSpacing: type * -0.05, color: tint, transition: 'color .6s' })}>{label}</Text>
                {chosen ? <Icon name="check" size={type * 0.62} tint={tint} /> : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={{ flexDirection: isPhone ? 'column' : 'row', alignItems: isPhone ? 'flex-start' : 'center', columnGap: 28, rowGap: 14, zIndex: 1 }}>
        <Button
          variant={ground === 'dark' ? 'ivory' : 'ink'}
          label={category ? `See ${count} matching ${count === 1 ? 'trip' : 'trips'}` : 'See all trips'}
          onPress={() => scrollToSection('trips')}
        />
        {category ? <TextLink label="Clear" hint="Clear category" tint={tint} onPress={() => setCategory(null)} style={{ alignSelf: isPhone ? 'flex-start' : 'center' }} /> : <Body tint={tint} style={{ maxWidth: 330 }}>{line}</Body>}
      </View>
    </View>
  );
}
