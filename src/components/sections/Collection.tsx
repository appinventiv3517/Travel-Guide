import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Container } from '@/components/ui/Container';
import { Button, TextLink } from '@/components/ui/Controls';
import { Reveal } from '@/components/ui/Motion';
import { Photo } from '@/components/ui/Photo';
import { Act, Scene, Words } from '@/components/ui/Scene';
import { useToast } from '@/components/ui/Toast';
import { Body, Label, Title } from '@/components/ui/Type';
import { brand } from '@/config/brand';
import { categoryLabel } from '@/data/categories';
import type { Find } from '@/data/samples';
import { getTrip } from '@/data/trips';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useCollector } from '@/state/CollectorContext';
import { color, css, ease, font, radius } from '@/theme/tokens';

/** The chosen find fills the screen, with the notebook laid over it. */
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
    <Scene id="collection" labelledBy="collection-title" photo={picked.photo} veil={0.16} dim={0.22} shade="linear-gradient(to top, rgba(20,18,15,.92), rgba(20,18,15,.3) 60%, rgba(20,18,15,.5))">
      <Act length={1.3} clears>
        <Words id="collection-title" title="Remember where you found it." text="Save the places and pieces you want to remember after the trip." />
      </Act>
      <Container style={css({ minHeight: '100svh', justifyContent: 'flex-end', paddingTop: isPhone ? 88 : 110, paddingBottom: isPhone ? 56 : 84, gap: isPhone ? 28 : 36 })}>
        <View style={{ flexDirection: isDesktop ? 'row' : 'column', alignItems: isDesktop ? 'flex-end' : 'stretch', justifyContent: 'space-between', gap: isDesktop ? 64 : 36 }}>
          <Details find={picked} />
          <View style={[styles.panel, { padding: isPhone ? 18 : 28 }, isDesktop && { width: 500 }]}>
            <View role="status" style={{ paddingBottom: 14 }}>
              <Label tint={color.sand} style={{ fontSize: 15 }}>{`${found} found, ${finds.length - found} still saved for later`}</Label>
            </View>
            <View role="list" style={{ borderBottomWidth: 1, borderColor: color.lineLight }}>
              {finds.map((find) => (
                <View key={find.id} role="listitem">
                  <Row find={find} current={find.id === picked.id} onPress={() => setPickedId(find.id)} />
                </View>
              ))}
            </View>
            <Label tint={color.sand} style={{ marginTop: 18 }}>
              {`${brand.name} helps you discover and organize finds. It does not verify authenticity or appraise value. These entries are samples.`}
            </Label>
          </View>
        </View>
        <SavedTrips />
      </Container>
    </Scene>
  );
}

function Details({ find }: { find: Find }) {
  const { isDesktop } = useBreakpoint();
  const { toggleFound } = useCollector();
  const toast = useToast();
  return (
    <View aria-live="polite" style={isDesktop && { flex: 1, paddingBottom: 12 }}>
      <Reveal key={find.id} show duration={1000} style={{ gap: 14 }}>
        <Title level={3} size="section" tint={color.ivory}>{find.name}</Title>
        <Label tint={color.sand} style={{ fontSize: 16, lineHeight: 24 }}>{`${categoryLabel(find.category)}, ${getTrip(find.tripId).city} sample trip`}</Label>
        <Body large tint={color.ivory} style={{ maxWidth: 440 }}>{find.note}</Body>
      </Reveal>
      <Button
        label={find.found ? 'Move back to saved' : 'Mark as found'}
        variant={find.found ? 'lineLight' : 'ivory'}
        hint={`${find.found ? 'Move back to saved' : 'Mark as found'}: ${find.name}`}
        onPress={() => {
          toggleFound(find.id);
          toast(find.found ? `${find.name} moved back to saved` : `${find.name} marked as found`);
        }}
        style={{ marginTop: 24 }}
      />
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
    <View role="region" aria-labelledby="saved-title" style={[styles.panel, { padding: isPhone ? 18 : 28 }]}>
      <Title id="saved-title" level={3} size="card" tint={color.ivory}>Saved trips</Title>
      {saved.length === 0 ? (
        <Body tint={color.sand} style={{ marginTop: 8 }}>None yet. Save a trip from anywhere on this page and it will be kept here.</Body>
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
  panel: { backgroundColor: 'rgba(20,18,15,.72)', borderRadius: radius, ...css({ backdropFilter: 'blur(16px)' }) },
  row: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingVertical: 16, borderTopWidth: 1, borderColor: color.lineLight },
  name: { fontFamily: font.medium, fontSize: 19, lineHeight: 27, letterSpacing: -0.3, color: color.ivory, textAlign: 'left' },
});
