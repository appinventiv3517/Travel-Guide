import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { ItemArt } from '@/components/illustrations/ItemArt';
import { TripScene } from '@/components/illustrations/TripScene';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { Button } from '@/components/ui/Button';
import { Tilt } from '@/components/ui/Motion';
import { useToast } from '@/components/ui/Toast';
import { Body, Heading, TagText } from '@/components/ui/Type';
import { categoryLabel } from '@/data/categories';
import type { Trip, TripId } from '@/data/trips';
import { tripPlan, useCollector } from '@/state/CollectorContext';
import { color } from '@/theme/tokens';

type Look = { fill: string; text: string; soft: string; button: 'sunny' | 'primary' | 'ink'; top: ReactNode; shape: object };

// Each route borrows the shape of something you might bring home from it.
const looks: Record<TripId, Look> = {
  tokyo: {
    // A game cartridge with a ribbed grip
    fill: color.cobalt,
    text: '#FFFFFF',
    soft: '#E4E9FF',
    button: 'sunny',
    shape: { borderTopLeftRadius: 26, borderTopRightRadius: 26, borderBottomLeftRadius: 8, borderBottomRightRadius: 8 },
    top: (
      <View style={{ height: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
        {Array.from({ length: 9 }, (_, i) => (
          <View key={i} style={{ width: 6, height: 16, borderRadius: 3, backgroundColor: color.cobaltDeep }} />
        ))}
      </View>
    ),
  },
  paris: {
    // An antique dealer's hang tag
    fill: color.card,
    text: color.ink,
    soft: color.inkSoft,
    button: 'primary',
    shape: { clipPath: 'polygon(44px 0, calc(100% - 44px) 0, 100% 36px, 100% 100%, 0 100%, 0 36px)' },
    top: (
      <View style={{ height: 36, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={60} height={36} viewBox="0 0 60 36">
          <Path d="M30 20C22 8 18 0 14-8M30 20C38 8 42 0 46-8" stroke={color.ink} strokeWidth={2.5} fill="none" />
          <Circle cx={30} cy={20} r={8} fill={color.paper} stroke={color.yellow} strokeWidth={4} />
        </Svg>
      </View>
    ),
  },
  'new-york': {
    // A trading card with a thick printed border
    fill: color.yellow,
    text: color.ink,
    soft: '#3A3F4E',
    button: 'ink',
    shape: { borderRadius: 14 },
    top: (
      <View style={{ height: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 }}>
        <View style={{ height: 3, flex: 1, backgroundColor: color.ink }} />
        <Svg width={40} height={18} viewBox="0 0 40 18">
          <Path d="M20 0l2.5 6.500L29 9l-6.5 2.500L20 18l-2.5-6.500L11 9l6.5-2.500z" fill={color.ink} />
        </Svg>
        <View style={{ height: 3, flex: 1, backgroundColor: color.ink }} />
      </View>
    ),
  },
};

type Props = { trip: Trip; /** Side-by-side layout, for tablets and for a filter that leaves one route. */ wide?: boolean };

export function TripCard({ trip, wide }: Props) {
  const { setOpenTripId, isSaved, toggleSaved } = useCollector();
  const toast = useToast();
  const [active, setActive] = useState(false);
  const look = looks[trip.id];
  const plan = tripPlan(trip);

  // Pointer convenience only. The "View trip" button is the accessible way in.
  const openFromCard = (event: { target: unknown }) => {
    if (!(event.target as HTMLElement).closest('button')) setOpenTripId(trip.id);
  };

  return (
    <Tilt style={{ flex: 1 }} onActive={setActive}>
      <View
        role="article"
        aria-labelledby={`trip-${trip.id}-title`}
        dataSet={{ tone: trip.id === 'tokyo' ? 'dark' : undefined }}
        {...({ onClick: openFromCard } as object)}
        style={[
          styles.shadow,
          { flex: 1, filter: active ? 'drop-shadow(0 26px 24px rgba(20,33,63,.34))' : 'drop-shadow(0 8px 10px rgba(20,33,63,.2))' } as object,
        ]}
      >
        <View style={[{ flex: 1, backgroundColor: look.fill, overflow: 'hidden' }, look.shape]}>
          {look.top}
          <View style={[{ flex: 1, paddingHorizontal: 16, paddingBottom: 22, gap: 20 }, wide && { flexDirection: 'row', gap: 32, paddingBottom: 16 }]}>
            <View style={wide ? { flex: 1.15, minHeight: 340 } : { height: 236 }}>
              <View style={[StyleSheet.absoluteFill, { borderRadius: 6, overflow: 'hidden' }]}>
                <TripScene id={trip.id} active={active} />
              </View>
              <View style={styles.badge}>
                <TagText style={{ fontSize: 17, letterSpacing: 0.8 }}>SAMPLE ROUTE</TagText>
              </View>
              <View style={styles.bookmark}>
                <BookmarkButton
                  name={`${trip.city}: ${trip.theme}`}
                  saved={isSaved(plan.id)}
                  onToggle={() => toast(toggleSaved(plan) ? `${trip.city} saved to your trips` : `${trip.city} removed from your trips`)}
                />
              </View>
            </View>
            <View style={[{ flex: 1, gap: 12, paddingHorizontal: 6 }, wide && { justifyContent: 'center', paddingRight: 24, gap: 16 }]}>
              <View style={{ gap: 2 }}>
                <Heading id={`trip-${trip.id}-title`} level={3} size={wide ? 'section' : 'card'} tint={look.text}>{trip.city}</Heading>
                <TagText tint={look.text} style={{ fontSize: 23, lineHeight: 27 }}>{trip.theme}</TagText>
              </View>
              <Body tint={look.soft}>{trip.copy}</Body>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: wide ? 0 : 'auto' }}>
                <View style={styles.disc}><ItemArt id={trip.primary} size={34} /></View>
                <View style={{ flex: 1 }}>
                  <TagText tint={look.text}>{`${categoryLabel(trip.primary)}, ${trip.length}`}</TagText>
                  <TagText tint={look.soft} style={{ fontSize: 17 }}>{trip.summary}</TagText>
                </View>
              </View>
              <Button
                label="View trip"
                size="small"
                variant={look.button}
                hint={`View trip: ${trip.city}, ${trip.theme}`}
                onPress={() => setOpenTripId(trip.id)}
                style={{ marginTop: 6 }}
              />
            </View>
          </View>
        </View>
      </View>
    </Tilt>
  );
}

const styles = StyleSheet.create({
  shadow: { cursor: 'pointer', transitionProperty: 'filter', transitionDuration: '300ms' },
  badge: { position: 'absolute', left: 12, bottom: 12, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 3, backgroundColor: color.card, transform: [{ rotate: '-2deg' }] },
  bookmark: { position: 'absolute', top: 10, right: 10 },
  disc: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: color.sky },
});
