import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { TripCard } from '@/components/sections/TripCard';
import { ItemArt } from '@/components/illustrations/ItemArt';
import { TextButton } from '@/components/ui/Fields';
import { Reveal, smooth } from '@/components/ui/Motion';
import { Section, SectionIntro } from '@/components/ui/Section';
import { useToast } from '@/components/ui/Toast';
import { Body, Heading, TagText } from '@/components/ui/Type';
import { getTrip } from '@/data/trips';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { filterTrips } from '@/lib/planner';
import { useCollector } from '@/state/CollectorContext';
import { color, font } from '@/theme/tokens';

const swapMs = 190;

export function FeaturedTrips() {
  const { isDesktop, isPhone } = useBreakpoint();
  const { category } = useCollector();
  const [shown, setShown] = useState(category);
  const leaving = shown !== category;

  // Let the old hand leave the table before dealing the new one.
  useEffect(() => {
    if (shown === category) return;
    const timer = setTimeout(() => setShown(category), swapMs);
    return () => clearTimeout(timer);
  }, [category, shown]);

  const visible = filterTrips(shown);
  const sideBySide = !isPhone && (!isDesktop || visible.length === 1);

  return (
    <Section id="trips" labelledBy="trips-title" style={{ paddingTop: isPhone ? 48 : 72 }}>
      <SectionIntro
        id="trips-title"
        from="right"
        title="Trips with a little more treasure in them."
        text="A few sample routes to get your collecting instincts moving."
      />
      <Animated.View
        style={{
          flexDirection: isDesktop ? 'row' : 'column',
          alignItems: 'stretch',
          gap: isDesktop ? 28 : 32,
          marginTop: 44,
          minHeight: isDesktop ? 520 : undefined,
          opacity: leaving ? 0 : 1,
          transform: [{ translateY: leaving ? 18 : 0 }],
          transitionProperty: ['opacity', 'transform'],
          transitionDuration: leaving ? swapMs : 1,
          transitionTimingFunction: smooth,
        }}
      >
        {visible.map((trip, index) => (
          <Reveal
            key={`${shown ?? 'all'}-${trip.id}`}
            from={(['left', 'up', 'right'] as const)[index]}
            delay={index * 110}
            style={[{ flex: 1 }, !isDesktop && { flex: undefined }]}
          >
            <TripCard trip={trip} wide={sideBySide} />
          </Reveal>
        ))}
      </Animated.View>
      <Reveal from="up" delay={120}>
        <Body style={{ marginTop: 26, fontSize: 15, maxWidth: 760 }}>
          Every route and stop here is fictional demo content. No real venues, sellers, or event dates are shown.
        </Body>
      </Reveal>
      <SavedTrips />
    </Section>
  );
}

function SavedTrips() {
  const { saved, toggleSaved, setOpenTripId } = useCollector();
  const { isPhone } = useBreakpoint();
  const toast = useToast();
  return (
    <View id="saved-trips" role="region" aria-labelledby="saved-title" style={styles.shelf}>
      <Reveal from="left">
        <Heading id="saved-title" level={2} size="card">Saved trips</Heading>
      </Reveal>
      {saved.length === 0 ? (
        <Reveal from="up" delay={90}>
          <View style={styles.empty}>
            <ItemArt id="unexpected" size={64} />
            <Body style={{ flex: 1 }}>Nothing saved yet. Tap the ribbon on a trip, or save the map route below, and it will wait here.</Body>
          </View>
        </Reveal>
      ) : (
        <View role="list" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
          {saved.map((plan) => (
            <View key={plan.id} role="listitem" style={isPhone && { width: '100%' }}>
              <Reveal from="pin" duration={520}>
                <View dataSet={{ cq: 'notch' }} style={styles.ticket}>
                  <ItemArt id={plan.tripId ? getTrip(plan.tripId).primary : 'unexpected'} size={52} />
                  <View style={{ flexShrink: 1 }}>
                    <TagText style={{ fontFamily: font.bodyBold, fontSize: 16, letterSpacing: 0 }}>{plan.title}</TagText>
                    <TagText tint={color.inkSoft}>{plan.detail}</TagText>
                    <View style={{ flexDirection: 'row', gap: 16 }}>
                      {plan.tripId ? (
                        <TextButton label="View" hint={`View ${plan.title}`} onPress={() => setOpenTripId(plan.tripId!)} />
                      ) : null}
                      <TextButton
                        label="Remove"
                        hint={`Remove ${plan.title}`}
                        tint={color.inkSoft}
                        onPress={() => {
                          toggleSaved(plan);
                          toast(`${plan.title} removed`);
                        }}
                      />
                    </View>
                  </View>
                </View>
              </Reveal>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  shelf: { marginTop: 56, paddingTop: 36, gap: 20, borderTopWidth: 2, borderStyle: 'dashed', borderColor: color.line },
  empty: {
    flexDirection: 'row', alignItems: 'center', gap: 18, maxWidth: 560, padding: 18, borderRadius: 10, borderWidth: 2, borderStyle: 'dashed', borderColor: color.line,
  },
  ticket: {
    flexDirection: 'row', alignItems: 'center', gap: 16, paddingLeft: 22, paddingRight: 28, paddingTop: 16, paddingBottom: 6, borderRadius: 6, backgroundColor: '#F4D989',
  },
});
