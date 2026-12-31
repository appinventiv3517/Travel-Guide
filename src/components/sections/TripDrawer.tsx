import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Controls';
import { Reveal } from '@/components/ui/Motion';
import { Overlay } from '@/components/ui/Overlay';
import { Photo } from '@/components/ui/Photo';
import { useToast } from '@/components/ui/Toast';
import { Body, Label, Title } from '@/components/ui/Type';
import { categoryLabel } from '@/data/categories';
import { getTrip } from '@/data/trips';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { scrollToSection } from '@/lib/scroll';
import { savedFromTrip, useCollector } from '@/state/CollectorContext';
import { color, font } from '@/theme/tokens';

export function TripDrawer() {
  const { isPhone, gutter } = useBreakpoint();
  const { openTripId, setOpenTripId, setPlannedTripId, isSaved, toggleSaved } = useCollector();
  const toast = useToast();
  // Remember the last trip so the content stays put while the page closes.
  const headForPlanner = useRef(false);
  const [lastId, setLastId] = useState(openTripId);
  if (openTripId && openTripId !== lastId) setLastId(openTripId);
  if (!lastId) return null;

  const trip = getTrip(lastId);
  const entry = savedFromTrip(trip);
  const saved = isSaved(entry.id);
  const open = openTripId !== null;

  const plan = () => {
    setPlannedTripId(trip.id);
    headForPlanner.current = true;
    setOpenTripId(null);
  };

  const onClosed = () => {
    if (headForPlanner.current) scrollToSection('plan');
    headForPlanner.current = false;
  };

  return (
    <Overlay
      visible={open}
      onClose={() => setOpenTripId(null)}
      onClosed={onClosed}
      labelledBy="drawer-title"
      picture={<Photo id={trip.id} sizes="(max-width: 1000px) 100vw, 46vw" near={open} priority style={{ flex: 1 }} />}
    >
      <View style={{ paddingHorizontal: gutter, paddingTop: isPhone ? 36 : 104, paddingBottom: 56, gap: isPhone ? 40 : 60 }}>
        <View style={{ gap: 20 }}>
          <Title id="drawer-title" level={2} size="large" lines={[trip.city]} rise={open ? 'shown' : 'hidden'} wait={420} style={{ fontFamily: font.tall, fontSize: isPhone ? 120 : 230, lineHeight: isPhone ? 108 : 204, letterSpacing: 0, paddingBottom: isPhone ? 12 : 26 }} />
          <Reveal show={open} delay={600}><Title level={3} size="small" lines={[`${trip.theme}. ${trip.length}.`]} /></Reveal>
          <Reveal show={open} delay={680}><Body large style={{ maxWidth: 520 }}>{trip.copy}</Body></Reveal>
          <Label>{`Suits ${trip.categories.map((id) => categoryLabel(id).toLowerCase()).join(', ')}. Sample trip: every stop below is fictional, not a real shop or event.`}</Label>
        </View>
        {trip.days.map((day, dayIndex) => (
          <View key={day.title} style={{ gap: 14 }}>
            <Title level={3} size="medium" lines={[trip.days.length > 1 ? `Day ${dayIndex + 1}. ${day.title}` : day.title]} />
            <View role="list">
              {day.stops.map((stop) => (
                <View key={stop.label} role="listitem">
                  <Reveal duration={900} style={[styles.stop, isPhone && { flexDirection: 'column', gap: 2 }]}>
                    <Body large tint={color.ivory} style={{ width: 220 }}>{stop.label}</Body>
                    <Body style={!isPhone && { flex: 1 }}>{stop.detail}</Body>
                  </Reveal>
                </View>
              ))}
            </View>
          </View>
        ))}
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <Button
            variant={saved ? 'lineLight' : 'ivory'}
            on={saved}
            label={saved ? 'Saved' : 'Save this trip'}
            hint={saved ? `Remove ${trip.city} from saved trips` : `Save ${trip.city}`}
            onPress={() => toast(toggleSaved(entry) ? `${trip.city} saved to your collection` : `${trip.city} removed from your saved trips`)}
          />
          <Button variant="lineLight" label="Plan around it" onPress={plan} />
        </View>
      </View>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  stop: { flexDirection: 'row', gap: 24, paddingVertical: 16, borderTopWidth: 1, borderColor: color.lineLight },
});
