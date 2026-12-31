import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, TextLink } from '@/components/ui/Controls';
import { Reveal } from '@/components/ui/Motion';
import { Overlay } from '@/components/ui/Overlay';
import { Photo, Shade } from '@/components/ui/Photo';
import { useToast } from '@/components/ui/Toast';
import { Body, Label, Title } from '@/components/ui/Type';
import { categoryLabel } from '@/data/categories';
import { getTrip } from '@/data/trips';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { scrollToSection } from '@/lib/scroll';
import { savedFromTrip, useCollector } from '@/state/CollectorContext';
import { color } from '@/theme/tokens';

export function TripDrawer() {
  const { isPhone } = useBreakpoint();
  const { openTripId, setOpenTripId, setPlannedTripId, isSaved, toggleSaved } = useCollector();
  const toast = useToast();
  // Remember the last trip so the content stays put while the panel slides away.
  const [lastId, setLastId] = useState(openTripId);
  if (openTripId && openTripId !== lastId) setLastId(openTripId);
  if (!lastId) return null;

  const trip = getTrip(lastId);
  const entry = savedFromTrip(trip);
  const saved = isSaved(entry.id);
  const pad = isPhone ? 22 : 40;

  const plan = () => {
    setPlannedTripId(trip.id);
    setOpenTripId(null);
    // Wait for the panel to hand focus back before moving on.
    setTimeout(() => scrollToSection('plan'), 480);
  };

  return (
    <Overlay
      visible={openTripId !== null}
      onClose={() => setOpenTripId(null)}
      labelledBy="drawer-title"
      overPhoto
      footer={
        <View style={[styles.footer, { paddingHorizontal: pad }]}>
          <Button
            label={saved ? 'Saved' : 'Save this trip'}
            hint={saved ? `Remove ${trip.city} from saved trips` : `Save ${trip.city}`}
            variant={saved ? 'lineDark' : 'ink'}
            onPress={() => toast(toggleSaved(entry) ? `${trip.city} saved to your collection` : `${trip.city} removed from your saved trips`)}
          />
          <TextLink label="Plan around it" onPress={plan} style={{ alignSelf: 'center' }} />
        </View>
      }
    >
      <Photo id={trip.id} sizes="(max-width: 640px) 100vw, 620px" style={{ height: isPhone ? 300 : 420 }}>
        <Shade gradient="linear-gradient(to top, rgba(20,18,15,.85), rgba(20,18,15,0) 60%)" />
        <View style={{ position: 'absolute', left: pad, right: pad, bottom: 26, gap: 8 }}>
          <Title id="drawer-title" level={2} size="section" tint={color.ivory}>{trip.city}</Title>
          <Label tint={color.ivory} style={{ fontSize: 17, lineHeight: 24 }}>{`${trip.theme}. ${trip.length}.`}</Label>
        </View>
      </Photo>
      <View style={{ padding: pad, gap: 24 }}>
        <Body large tint={color.ink}>{trip.copy}</Body>
        <Label>{`Suits ${trip.categories.map((id) => categoryLabel(id).toLowerCase()).join(', ')}. Sample trip: every stop below is fictional, not a real shop or event.`}</Label>
        {trip.days.map((day, dayIndex) => (
          <View key={day.title} style={{ gap: 6, marginTop: 12 }}>
            <Title level={3} size="small">{trip.days.length > 1 ? `Day ${dayIndex + 1}. ${day.title}` : day.title}</Title>
            <View role="list">
              {day.stops.map((stop) => (
                <View key={stop.label} role="listitem">
                  <Reveal duration={900} style={[styles.stop, isPhone && { flexDirection: 'column', gap: 2 }]}>
                    <Body tint={color.ink} style={{ width: 170 }}>{stop.label}</Body>
                    <Body style={!isPhone && { flex: 1 }}>{stop.detail}</Body>
                  </Reveal>
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 20, paddingVertical: 18, borderTopWidth: 1, borderColor: color.lineDark },
  stop: { flexDirection: 'row', gap: 20, paddingVertical: 14, borderTopWidth: 1, borderColor: color.lineDark },
});
