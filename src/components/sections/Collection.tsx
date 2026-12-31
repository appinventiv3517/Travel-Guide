import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, TextLink } from '@/components/ui/Controls';
import { Reveal } from '@/components/ui/Motion';
import { Photo, Shade } from '@/components/ui/Photo';
import { Container, Section } from '@/components/ui/Section';
import { useToast } from '@/components/ui/Toast';
import { Body, Label, Title } from '@/components/ui/Type';
import { brand } from '@/config/brand';
import { categoryLabel } from '@/data/categories';
import type { Find } from '@/data/samples';
import { getTrip } from '@/data/trips';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useCollector } from '@/state/CollectorContext';
import { color, css, ease, font } from '@/theme/tokens';

export function Collection() {
  const { isDesktop, isPhone } = useBreakpoint();
  const { finds } = useCollector();
  const [pickedId, setPickedId] = useState(finds[0].id);
  // Something just moved in from the wishlist takes the spotlight.
  const [newest, setNewest] = useState(finds[0].id);
  if (finds[0].id !== newest) {
    setNewest(finds[0].id);
    setPickedId(finds[0].id);
  }
  const picked = finds.find((find) => find.id === pickedId) ?? finds[0];
  const found = finds.filter((find) => find.found).length;

  return (
    <Section id="collection" labelledBy="collection-title" tone="dark">
      <Container>
        <View style={{ flexDirection: isDesktop ? 'row' : 'column', alignItems: isDesktop ? 'flex-end' : 'flex-start', justifyContent: 'space-between', gap: 22 }}>
          <Title id="collection-title" level={2} size="section" tint={color.ivory} rise style={{ maxWidth: 760 }}>Remember where you found it.</Title>
          <Reveal delay={200} style={{ maxWidth: 380, paddingBottom: isDesktop ? 10 : 0 }}>
            <Body large tint={color.ash}>Save the places and pieces you want to remember after the trip.</Body>
          </Reveal>
        </View>

        <Reveal duration={1300} style={{ marginTop: isPhone ? 40 : 72 }}>
          <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: isDesktop ? 64 : 28 }}>
            <Spotlight find={picked} />
            <View style={{ flex: isDesktop ? 1 : undefined }}>
              <View role="status" style={{ paddingBottom: 14 }}>
                <Label tint={color.ash} style={{ fontSize: 15 }}>{`${found} found, ${finds.length - found} still saved for later`}</Label>
              </View>
              <View role="list" style={{ borderBottomWidth: 1, borderColor: color.lineLight }}>
                {finds.map((find) => (
                  <View key={find.id} role="listitem">
                    <Row find={find} current={find.id === picked.id} onPress={() => setPickedId(find.id)} />
                  </View>
                ))}
              </View>
              <Label tint={color.ash} style={{ marginTop: 22, maxWidth: 440 }}>
                {`${brand.name} helps you discover and organize finds. It does not verify authenticity or appraise value. These entries are samples.`}
              </Label>
            </View>
          </View>
        </Reveal>

        <SavedTrips />
      </Container>
    </Section>
  );
}

function Spotlight({ find }: { find: Find }) {
  const { isDesktop, isPhone } = useBreakpoint();
  const { finds, toggleFound } = useCollector();
  const toast = useToast();
  return (
    <View style={[{ height: isPhone ? 560 : 640, overflow: 'hidden' }, isDesktop && { width: '56%' }]}>
      {finds.map((item) => (
        <View key={item.id} aria-hidden={item.id !== find.id} style={[StyleSheet.absoluteFill, css({ opacity: item.id === find.id ? 1 : 0, transition: 'opacity .9s' })]}>
          <Photo id={item.photo} sizes="(max-width: 1000px) 100vw, 56vw" near={item.id !== find.id} style={{ flex: 1 }} />
        </View>
      ))}
      <Shade gradient="linear-gradient(to top, rgba(20,18,15,.95) 8%, rgba(20,18,15,.72) 36%, rgba(20,18,15,0) 68%)" />
      <View aria-live="polite" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: isPhone ? 22 : 34 }}>
        <Reveal key={find.id} show duration={900} style={{ gap: 12 }}>
          <Title level={3} size="card" tint={color.ivory}>{find.name}</Title>
          <Label tint={color.sand} style={{ fontSize: 15 }}>{`${categoryLabel(find.category)}, ${getTrip(find.tripId).city} sample trip`}</Label>
          <Body large tint={color.sand}>{find.note}</Body>
        </Reveal>
        <Button
          small
          label={find.found ? 'Move back to saved' : 'Mark as found'}
          variant={find.found ? 'lineLight' : 'ivory'}
          hint={`${find.found ? 'Move back to saved' : 'Mark as found'}: ${find.name}`}
          onPress={() => {
            toggleFound(find.id);
            toast(find.found ? `${find.name} moved back to saved` : `${find.name} marked as found`);
          }}
          style={{ marginTop: 18 }}
        />
      </View>
    </View>
  );
}

function Row({ find, current, onPress }: { find: Find; current: boolean; onPress: () => void }) {
  return (
    <Pressable role="button" aria-pressed={current} aria-label={`Show ${find.name}, ${find.found ? 'found' : 'saved for later'}`} onPress={onPress}>
      {({ hovered }) => (
        <View style={styles.row}>
          <Photo id={find.photo} sizes="72px" alt="" near={hovered} style={{ width: 72, height: 72 }} />
          <View style={css({ flex: 1, minWidth: 0, transform: hovered || current ? 'translateX(8px)' : 'none', transition: `transform .7s ${ease.out}` })}>
            <Text style={styles.name}>{find.name}</Text>
            <Label tint={color.ash}>{getTrip(find.tripId).city}</Label>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
            <View style={css({ width: 8, height: 8, borderRadius: 4, borderWidth: 1, borderColor: find.found ? color.accent : color.ash, backgroundColor: find.found ? color.accent : 'transparent', transition: 'background-color .5s' })} />
            <Label tint={find.found ? color.accent : color.ash}>{find.found ? 'Found' : 'Saved'}</Label>
          </View>
          <View style={css({ position: 'absolute', left: 0, right: 0, top: -1, height: 1, backgroundColor: color.ivory, transform: current ? 'scaleX(1)' : 'scaleX(0)', transformOrigin: 'left', transition: `transform .9s ${ease.out}` })} />
        </View>
      )}
    </Pressable>
  );
}

function SavedTrips() {
  const { isPhone } = useBreakpoint();
  const { saved, toggleSaved, setOpenTripId } = useCollector();
  const toast = useToast();
  return (
    <View role="region" aria-labelledby="saved-title" style={{ marginTop: isPhone ? 72 : 112 }}>
      <Title id="saved-title" level={3} size="card" tint={color.ivory}>Saved trips</Title>
      {saved.length === 0 ? (
        <Body tint={color.ash} style={{ marginTop: 12 }}>None yet. Save a trip from anywhere on this page and it will be kept here.</Body>
      ) : (
        <View role="list" style={{ marginTop: 22, borderBottomWidth: 1, borderColor: color.lineLight }}>
          {saved.map((trip) => (
            <View key={trip.id} role="listitem">
              <Reveal from="left" show>
                <View style={[styles.row, isPhone && { flexWrap: 'wrap' }]}>
                  <Photo id={trip.tripId} sizes="112px" alt="" style={{ width: isPhone ? 72 : 112, height: 72 }} />
                  <View style={{ flex: 1, minWidth: 180 }}>
                    <Text style={styles.name}>{trip.title}</Text>
                    <Label tint={color.ash}>{trip.detail}</Label>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 24 }}>
                    <TextLink label="View" size={15} tint={color.ivory} hint={`View ${trip.title}`} onPress={() => setOpenTripId(trip.tripId)} />
                    <TextLink
                      label="Remove"
                      size={15}
                      tint={color.ash}
                      hint={`Remove ${trip.title}`}
                      onPress={() => {
                        toggleSaved(trip);
                        toast(`${trip.title} removed`);
                      }}
                    />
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
  row: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingVertical: 16, borderTopWidth: 1, borderColor: color.lineLight },
  name: { fontFamily: font.medium, fontSize: 19, lineHeight: 27, letterSpacing: -0.3, color: color.ivory, textAlign: 'left' },
});
