import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, TextLink } from '@/components/ui/Controls';
import { Reveal } from '@/components/ui/Motion';
import { Photo } from '@/components/ui/Photo';
import { Act, Scene, useAct } from '@/components/ui/Scene';
import { useToast } from '@/components/ui/Toast';
import { Body, Label, Title, useTitleSize } from '@/components/ui/Type';
import { brand } from '@/config/brand';
import { categoryLabel } from '@/data/categories';
import type { Find } from '@/data/samples';
import { getTrip } from '@/data/trips';
import { lastPress } from '@/film/Film';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useCollector } from '@/state/CollectorContext';
import { color, css, ease, font } from '@/theme/tokens';

/** An index of finds in headline type. Pointing at one puts it on the film; pressing it opens its story. */
export function Collection() {
  const { isPhone, gutter } = useBreakpoint();
  const { finds } = useCollector();
  const [pickedId, setPickedId] = useState(finds[0].id);
  const [preview, setPreview] = useState<string | null>(null);
  const intent = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Something just moved in from the wishlist takes the spotlight.
  const [newest, setNewest] = useState(finds[0].id);
  if (finds[0].id !== newest) {
    setNewest(finds[0].id);
    setPickedId(finds[0].id);
  }
  const onFilm = finds.find((find) => find.id === (preview ?? pickedId)) ?? finds[0];
  const found = finds.filter((find) => find.found).length;

  useEffect(() => () => clearTimeout(intent.current), []);

  const point = (id: string | null, at?: [number, number]) => {
    clearTimeout(intent.current);
    // Wait for the pointer to settle, so sweeping across the list does not flicker.
    intent.current = setTimeout(() => {
      if (at) lastPress.at = at;
      setPreview(id);
    }, 160);
  };

  return (
    <Scene id="collection" labelledBy="collection-title" photo={onFilm.photo} tone={{ bottom: 0.55, top: 0.35, flat: 0.2 }} dim={0.42}>
      <Act length={1.25} clears><Heading /></Act>
      <View style={css({ paddingHorizontal: gutter, paddingTop: '10svh', paddingBottom: '24svh', gap: isPhone ? 80 : 130 })}>
        <View>
          <View role="status" style={{ paddingBottom: 18 }}>
            <Label tint={color.ivory} style={{ fontSize: 17 }}>{`${found} found, ${finds.length - found} still saved for later`}</Label>
          </View>
          <View role="list" onPointerLeave={() => point(null)} style={{ borderBottomWidth: 1, borderColor: color.lineLight }}>
            {finds.map((find) => (
              <View key={find.id} role="listitem">
                <Entry find={find} open={find.id === pickedId} lit={find.id === onFilm.id} onPoint={(at) => point(find.id, at)} onPress={() => setPickedId(find.id)} />
              </View>
            ))}
          </View>
          <Label style={{ marginTop: 22, maxWidth: 560 }}>
            {`${brand.name} helps you discover and organize finds. It does not verify authenticity or appraise value. These entries are samples.`}
          </Label>
        </View>
        <SavedTrips />
      </View>
    </Scene>
  );
}

function Heading() {
  const { stage } = useAct();
  return (
    <>
      <View />
      <Title id="collection-title" level={2} size="giant" split lines={['Remember', 'where you', 'found it.']} rise={stage} />
      <Reveal show={stage === 'shown'} delay={320}><Body large tint={color.ivory}>Save the places and pieces you want to remember after the trip.</Body></Reveal>
    </>
  );
}

function Entry({ find, open, lit, onPoint, onPress }: { find: Find; open: boolean; lit: boolean; onPoint: (at: [number, number]) => void; onPress: () => void }) {
  const { isPhone } = useBreakpoint();
  const { toggleFound } = useCollector();
  const toast = useToast();
  const type = useTitleSize('large');
  return (
    <View style={{ borderTopWidth: 1, borderColor: color.lineLight }}>
      <Pressable
        role="button"
        aria-expanded={open}
        aria-label={`${find.name}, ${find.found ? 'found' : 'saved for later'}`}
        onPointerEnter={(event) => {
          const { pointerType, clientX, clientY } = event.nativeEvent as unknown as PointerEvent;
          if (pointerType === 'mouse') onPoint([clientX / window.innerWidth, clientY / window.innerHeight]);
        }}
        onPress={onPress}
      >
        <View style={[styles.row, { paddingVertical: isPhone ? 14 : 16 }]}>
          <Text style={[{ flex: 1, fontFamily: font.medium, ...type, color: color.ivory, textAlign: 'left' }, css({ opacity: lit ? 1 : 0.46, transform: lit && !isPhone ? 'translateX(.18em)' : 'none', transition: `opacity .5s, transform .8s ${ease.out}` })]}>
            {find.name}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
            <View style={css({ width: 10, height: 10, borderRadius: 5, borderWidth: 1, borderColor: find.found ? color.accent : color.sand, backgroundColor: find.found ? color.accent : 'transparent', transition: 'background-color .5s' })} />
            <Label tint={color.ivory}>{find.found ? 'Found' : 'Saved'}</Label>
          </View>
        </View>
      </Pressable>
      {open ? (
        <Reveal show duration={800} style={{ flexDirection: isPhone ? 'column' : 'row', justifyContent: 'space-between', alignItems: isPhone ? 'flex-start' : 'flex-end', gap: 22, paddingBottom: 28 }}>
          <View style={{ gap: 8, flexShrink: 1 }}>
            <Title level={3} size="small" lines={[find.note]} style={{ maxWidth: 620 }} />
            <Label>{`${categoryLabel(find.category)}, ${getTrip(find.tripId).city} sample trip`}</Label>
          </View>
          <Button
            label={find.found ? 'Move back to saved' : 'Mark as found'}
            variant={find.found ? 'lineLight' : 'ivory'}
            hint={`${find.found ? 'Move back to saved' : 'Mark as found'}: ${find.name}`}
            onPress={() => {
              toggleFound(find.id);
              toast(find.found ? `${find.name} moved back to saved` : `${find.name} marked as found`);
            }}
          />
        </Reveal>
      ) : null}
    </View>
  );
}

function SavedTrips() {
  const { isPhone } = useBreakpoint();
  const { saved, toggleSaved, setOpenTripId } = useCollector();
  const toast = useToast();
  return (
    <View role="region" aria-labelledby="saved-title">
      <Title id="saved-title" level={3} size="large" lines={['Saved trips']} rise />
      {saved.length === 0 ? (
        <Body large style={{ marginTop: 14 }}>None yet. Save a trip from anywhere on this page and it will be kept here.</Body>
      ) : (
        <View role="list" style={{ marginTop: 26, borderBottomWidth: 1, borderColor: color.lineLight }}>
          {saved.map((trip) => (
            <View key={trip.id} role="listitem">
              <Reveal from="left" show>
                <View style={[styles.row, styles.trip, isPhone && { flexWrap: 'wrap' }]}>
                  <Photo id={trip.tripId} sizes="160px" alt="" style={{ width: isPhone ? 72 : 150, height: isPhone ? 72 : 92 }} />
                  <View style={{ flex: 1, minWidth: 180, gap: 2 }}>
                    <Title level={3} size="small" lines={[trip.title]} />
                    <Label>{trip.detail}</Label>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 24 }}>
                    <TextLink label="View" tint={color.ivory} hint={`View ${trip.title}`} onPress={() => setOpenTripId(trip.tripId)} />
                    <TextLink
                      label="Remove"
                      tint={color.sand}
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
  row: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  trip: { paddingVertical: 16, borderTopWidth: 1, borderColor: color.lineLight },
});
