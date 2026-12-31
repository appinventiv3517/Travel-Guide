import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, RoundButton, TextLink } from '@/components/ui/Controls';
import { Reveal } from '@/components/ui/Motion';
import { Photo, Shade } from '@/components/ui/Photo';
import { Container, Section } from '@/components/ui/Section';
import { useToast } from '@/components/ui/Toast';
import { Body, Label, Title } from '@/components/ui/Type';
import { categoryLabel } from '@/data/categories';
import { featuredTrips, type Trip } from '@/data/trips';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { filterTrips } from '@/lib/planner';
import { savedFromTrip, useCollector } from '@/state/CollectorContext';
import { color, css, ease } from '@/theme/tokens';

/** Three tall photographs side by side. Hover widens one; choosing a category folds the others away. */
export function FeaturedTrips() {
  const { isDesktop, isPhone } = useBreakpoint();
  const { category, setCategory } = useCollector();
  const [active, setActive] = useState<string | null>(null);
  const matches = filterTrips(category);

  return (
    <Section id="trips" labelledBy="trips-title" tone="dark" style={{ paddingTop: isPhone ? 48 : 88 }}>
      <Container>
        <View style={{ flexDirection: isDesktop ? 'row' : 'column', alignItems: isDesktop ? 'flex-end' : 'flex-start', justifyContent: 'space-between', gap: 22 }}>
          <Title id="trips-title" level={2} size="section" tint={color.ivory} rise style={{ maxWidth: 720 }}>Go where the good finds are.</Title>
          <Reveal delay={200} style={{ maxWidth: 380, paddingBottom: isDesktop ? 10 : 0 }}>
            <Body large tint={color.ash}>Explore sample journeys shaped around the things collectors love.</Body>
          </Reveal>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 22, minHeight: 44, marginTop: isPhone ? 24 : 40, marginBottom: 10 }}>
          <View aria-live="polite" style={{ flexShrink: 1 }}>
            <Label tint={color.ash} style={{ fontSize: 15 }}>
              {category
                ? `${categoryLabel(category)}: ${matches.length} of ${featuredTrips.length} sample trips`
                : 'Sample demo data. The cities are real, but these routes and stops are not.'}
            </Label>
          </View>
          {category ? <TextLink label="Show all trips" size={15} tint={color.ivory} onPress={() => setCategory(null)} /> : null}
        </View>

        <Reveal duration={1300}>
          <View style={isDesktop ? { flexDirection: 'row', height: 660 } : undefined} onPointerLeave={() => setActive(null)}>
            {featuredTrips.map((trip) => (
              <Panel
                key={trip.id}
                trip={trip}
                shown={matches.includes(trip)}
                last={trip === matches[matches.length - 1]}
                alone={matches.length === 1}
                active={active === trip.id}
                onActive={() => setActive(trip.id)}
              />
            ))}
          </View>
        </Reveal>
      </Container>
    </Section>
  );
}

function Panel({ trip, shown, last, alone, active, onActive }: { trip: Trip; shown: boolean; last: boolean; alone: boolean; active: boolean; onActive: () => void }) {
  const { isDesktop, isPhone } = useBreakpoint();
  const { setOpenTripId, isSaved, toggleSaved } = useCollector();
  const toast = useToast();
  const entry = savedFromTrip(trip);

  // Pointer convenience only. The "View trip" button is the accessible way in.
  const openFromPanel = (event: { target: unknown }) => {
    if (!(event.target as HTMLElement).closest('button')) setOpenTripId(trip.id);
  };

  const move = `.95s ${ease.inOut}`;
  const size = isDesktop
    ? { flexGrow: shown ? (active && !alone ? 1.5 : 1) : 0, flexBasis: 0, minWidth: 0, marginRight: shown && !last ? 14 : 0, transition: `flex-grow ${move}, margin ${move}, opacity .5s` }
    : { height: shown ? (isPhone ? 480 : 520) : 0, marginBottom: shown && !last ? 14 : 0, transition: `height ${move}, margin ${move}, opacity .5s` };

  return (
    <View
      role="article"
      aria-labelledby={`trip-${trip.id}`}
      aria-hidden={!shown}
      inert={!shown}
      onPointerEnter={onActive}
      onFocus={onActive}
      {...({ onClick: openFromPanel } as object)}
      style={css({ ...size, overflow: 'hidden', opacity: shown ? 1 : 0, cursor: 'pointer' })}
    >
      <Photo id={trip.id} sizes={alone ? '100vw' : '(max-width: 1000px) 100vw, 50vw'} alt="" near={active} style={{ flex: 1 }}>
        <Shade gradient="linear-gradient(to top, rgba(20,18,15,.93) 4%, rgba(20,18,15,.5) 42%, rgba(20,18,15,.08) 68%, rgba(20,18,15,.35))" />
        <View style={{ position: 'absolute', top: 18, left: 24, right: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Label tint={color.ivory}>Sample trip</Label>
          <RoundButton
            icon="bookmark"
            tone="glass"
            label={`Save ${trip.city}`}
            on={isSaved(entry.id)}
            onPress={() => toast(toggleSaved(entry) ? `${trip.city} saved to your collection` : `${trip.city} removed from your saved trips`)}
          />
        </View>
        {/* A steady width keeps the text from reflowing while the panel moves. */}
        <View style={[styles.words, { width: isDesktop ? 384 : '100%' }]}>
          <Title id={`trip-${trip.id}`} level={3} size="city" tint={color.ivory}>{trip.city}</Title>
          <View style={{ gap: 2 }}>
            <Label tint={color.ivory} style={{ fontSize: 17, lineHeight: 24 }}>{trip.theme}</Label>
            <Label tint={color.sand}>{`${categoryLabel(trip.primary)}, ${trip.length}`}</Label>
          </View>
          <Body tint={color.sand} style={{ maxWidth: 340 }}>{trip.copy}</Body>
          <Button label="View trip" small variant="lineLight" hint={`View trip: ${trip.city}`} onPress={() => setOpenTripId(trip.id)} style={{ marginTop: 6 }} />
        </View>
      </Photo>
    </View>
  );
}

const styles = StyleSheet.create({
  words: { position: 'absolute', left: 0, bottom: 0, padding: 24, paddingBottom: 26, gap: 12 },
});
