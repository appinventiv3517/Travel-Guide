import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ItemArt } from '@/components/illustrations/ItemArt';
import { TripScene } from '@/components/illustrations/TripScene';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Motion';
import { Overlay } from '@/components/ui/Overlay';
import { useToast } from '@/components/ui/Toast';
import { Body, Heading, TagText } from '@/components/ui/Type';
import { categoryLabel } from '@/data/categories';
import { getTrip } from '@/data/trips';
import { tripPlan, useCollector } from '@/state/CollectorContext';
import { color } from '@/theme/tokens';

export function TripDrawer() {
  const { openTripId, setOpenTripId, isSaved, toggleSaved } = useCollector();
  const toast = useToast();
  // Remember the last trip so the content stays put while the drawer slides away.
  const [lastId, setLastId] = useState(openTripId);
  if (openTripId && openTripId !== lastId) setLastId(openTripId);
  if (!lastId) return null;

  const trip = getTrip(lastId);
  const plan = tripPlan(trip);
  const saved = isSaved(plan.id);

  return (
    <Overlay
      kind="drawer"
      visible={openTripId !== null}
      onClose={() => setOpenTripId(null)}
      labelledBy="drawer-title"
      footer={
        <View style={styles.footer}>
          <Button
            label={saved ? 'Remove from saved trips' : 'Save this trip'}
            variant={saved ? 'outline' : 'primary'}
            wide
            onPress={() => toast(toggleSaved(plan) ? `${trip.city} saved to your trips` : `${trip.city} removed from your trips`)}
          />
        </View>
      }
    >
      <View style={{ height: 230 }}><TripScene id={trip.id} active={openTripId !== null} /></View>
      <View style={{ padding: 28, gap: 18 }}>
        <View style={styles.badge}><TagText style={{ fontSize: 17, letterSpacing: 0.8 }}>SAMPLE ROUTE</TagText></View>
        <View style={{ gap: 4 }}>
          <Heading id="drawer-title" level={2} size="section">{trip.city}</Heading>
          <TagText style={{ fontSize: 24, lineHeight: 28 }}>{trip.theme}</TagText>
        </View>
        <Body>{trip.copy}</Body>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {trip.categories.map((id) => (
            <View key={id} style={styles.category}>
              <ItemArt id={id} size={26} />
              <TagText style={{ fontSize: 17 }}>{categoryLabel(id)}</TagText>
            </View>
          ))}
        </View>
        {trip.days.map((day, dayIndex) => (
          <View key={day.title} style={{ marginTop: 10, gap: 14 }}>
            <Heading level={3} size="small">{trip.days.length > 1 ? `Day ${dayIndex + 1}: ${day.title}` : day.title}</Heading>
            <View role="list">
              {day.stops.map((stop, index) => (
                <View key={stop.label} role="listitem">
                  <Reveal from="left" delay={180 + (dayIndex * 3 + index) * 70} duration={480}>
                    <View style={{ flexDirection: 'row', gap: 16 }}>
                      <View style={{ width: 16, alignItems: 'center' }}>
                        <View style={styles.dot} />
                        {index < day.stops.length - 1 ? <View style={styles.leg} /> : null}
                      </View>
                      <View style={{ flex: 1, paddingBottom: 18 }}>
                        <TagText style={{ fontSize: 20 }}>{stop.label}</TagText>
                        <Body>{stop.detail}</Body>
                      </View>
                    </View>
                  </Reveal>
                </View>
              ))}
            </View>
          </View>
        ))}
        <Body style={{ fontSize: 15 }}>This route is fictional. Its stops are placeholders, not real shops or events.</Body>
      </View>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  footer: { paddingHorizontal: 28, paddingVertical: 16, borderTopWidth: 2, borderStyle: 'dashed', borderColor: color.line },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 3, backgroundColor: color.yellow, transform: [{ rotate: '-2deg' }] },
  category: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 6, paddingRight: 12, height: 38, borderRadius: 6, backgroundColor: color.card },
  dot: { width: 14, height: 14, borderRadius: 7, marginTop: 4, borderWidth: 3.5, borderColor: color.cobalt, backgroundColor: color.card },
  leg: { flex: 1, width: 0, marginTop: 4, borderLeftWidth: 3, borderStyle: 'dotted', borderColor: color.cobalt },
});
