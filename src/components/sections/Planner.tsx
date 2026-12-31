import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, RoundButton, TextLink } from '@/components/ui/Controls';
import { CategoryField, TextField } from '@/components/ui/Fields';
import { Reveal } from '@/components/ui/Motion';
import { Orb } from '@/components/ui/Orb';
import { Photo } from '@/components/ui/Photo';
import { Act, Scene, useAct } from '@/components/ui/Scene';
import { useToast } from '@/components/ui/Toast';
import { Body, Label, Title, useTitleSize } from '@/components/ui/Type';
import { categoryLabel, type CategoryId } from '@/data/categories';
import type { WishlistItem } from '@/data/samples';
import { getTrip, trips } from '@/data/trips';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { buildItinerary } from '@/lib/planner';
import { savedFromPlan, useCollector } from '@/state/CollectorContext';
import { color, css, ease, font } from '@/theme/tokens';

/** The planner is written straight onto the film. Choosing a city changes where the film is. */
export function Planner() {
  const { isDesktop, isPhone, gutter } = useBreakpoint();
  const { wishlist, plannedTripId, isSaved, toggleSaved } = useCollector();
  const toast = useToast();
  const [first] = useState(plannedTripId);
  const [chosen, setChosen] = useState(false);
  if (!chosen && plannedTripId !== first) setChosen(true);

  const trip = getTrip(plannedTripId);
  const { stops, matched } = useMemo(() => buildItinerary(trip, wishlist), [trip, wishlist]);
  const entry = savedFromPlan(trip);
  const saved = isSaved(entry.id);
  const things = wishlist.length === 1 ? '1 thing' : `${wishlist.length} things`;

  return (
    <Scene id="plan" labelledBy="plan-title" photo={chosen ? trip.id : 'shop'} tone={{ bottom: 0.6, top: 0.35, flat: 0.22 }} dim={0.7}>
      <Act length={1.15} clears><Heading /></Act>
      <View style={css({ paddingHorizontal: gutter, paddingTop: '8svh', paddingBottom: '26svh', gap: isPhone ? 64 : 110 })}>
        <Cities />
        <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: isDesktop ? '7%' as never : 72 }}>
          <View style={{ width: isDesktop ? '46%' : '100%', zIndex: 2 }}><WishlistEditor /></View>
          <View style={{ flex: isDesktop ? 1 : undefined }}>
            <Text role="heading" aria-level={3} style={styles.heading}>Itinerary</Text>
            <View role="list" aria-live="polite">
              {stops.map((stop, index) => (
                <View key={`${trip.id}-${stop.label}`} role="listitem">
                  <Reveal delay={index * 70} duration={900}>
                    <View style={[styles.stop, { gap: isPhone ? 18 : 36 }]}>
                      <Title level={3} size="small" lines={[stop.time]} style={{ width: isPhone ? 64 : 84, opacity: 0.7 }} />
                      <View style={{ flex: 1, gap: 4 }}>
                        <Title level={3} size="small" lines={[stop.label]} />
                        <Body>{stop.detail}</Body>
                        {stop.items.length > 0 ? <Label tint={color.accent}>{`Looking for: ${stop.items.join(', ')}`}</Label> : null}
                      </View>
                    </View>
                  </Reveal>
                </View>
              ))}
            </View>
          </View>
        </View>
        <View style={{ flexDirection: isPhone ? 'column' : 'row', alignItems: isPhone ? 'flex-start' : 'flex-end', justifyContent: 'space-between', gap: 36 }}>
          <View style={{ flex: isPhone ? undefined : 1, maxWidth: 1000, gap: 16 }}>
            <Title
              level={3}
              size="medium"
              lines={[wishlist.length
                ? `One unhurried day in ${trip.city}: ${stops.length} stops, ${things} to look for, ${matched} that ${matched === 1 ? 'suits' : 'suit'} the city.`
                : `One unhurried day in ${trip.city}: ${stops.length} stops and nothing to look for yet.`]}
            />
            <Label>Demo content. The trip and its stops are fictional.</Label>
          </View>
          <Orb
            solid={!saved}
            on={saved}
            size={isPhone ? 132 : 172}
            label={saved ? 'Saved' : 'Save this trip'}
            hint="Save this trip"
            onPress={() => toast(toggleSaved(entry) ? 'Trip saved to your collection' : 'Trip removed from your saved trips')}
          />
        </View>
      </View>
    </Scene>
  );
}

function Heading() {
  const { stage } = useAct();
  return (
    <>
      <View />
      <Title id="plan-title" level={2} size="giant" split lines={['A trip built', 'around your', 'collection.']} rise={stage} />
    </>
  );
}

function Cities() {
  const { plannedTripId, setPlannedTripId } = useCollector();
  const type = useTitleSize('giant');
  return (
    <View>
      <Text id="plan-destination" role="heading" aria-level={3} style={styles.heading}>Destination</Text>
      <View role="radiogroup" aria-labelledby="plan-destination" style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: type.fontSize * 0.34 }}>
        {trips.map((trip) => {
          const selected = trip.id === plannedTripId;
          return (
            <Pressable key={trip.id} role="radio" aria-checked={selected} onPress={() => setPlannedTripId(trip.id)}>
              {({ hovered }) => (
                <Text style={[{ fontFamily: font.medium, ...type, lineHeight: type.fontSize, color: color.ivory }, css({ opacity: selected ? 1 : hovered ? 0.75 : 0.42, transition: 'opacity .5s' })]}>{trip.city}</Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function WishlistEditor() {
  const { isPhone } = useBreakpoint();
  const { wishlist, addWish, removeWish, foundWish } = useCollector();
  const toast = useToast();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [error, setError] = useState('');

  const add = () => {
    const clean = name.trim();
    if (!clean || !category) {
      setError(!clean ? 'Name the item so you can recognise it on your list.' : 'Choose the closest category.');
      document.getElementById(!clean ? 'wish-name' : 'wish-category')?.focus();
      return;
    }
    addWish(clean, category);
    toast(`${clean} added to your wishlist`);
    setName('');
    setCategory(null);
    setError('');
    document.getElementById('wish-name')?.focus();
  };

  return (
    <View>
      <Text role="heading" aria-level={3} style={styles.heading}>Wishlist</Text>
      {wishlist.length === 0 ? (
        <Body style={{ paddingVertical: 18 }}>Nothing on your list yet. Add something you have been looking for and the day will make room for it.</Body>
      ) : (
        <View role="list">
          {wishlist.map((item) => (
            <View key={item.id} role="listitem">
              <Reveal from="left" show duration={800}>
                <WishRow
                  item={item}
                  onFound={() => {
                    foundWish(item.id);
                    toast(`${item.name} moved to your collection`);
                  }}
                  onRemove={() => {
                    removeWish(item.id);
                    toast(`${item.name} removed`);
                  }}
                />
              </Reveal>
            </View>
          ))}
        </View>
      )}
      <View style={{ flexDirection: isPhone ? 'column' : 'row', alignItems: isPhone ? 'stretch' : 'flex-end', gap: isPhone ? 14 : 22, marginTop: 30, zIndex: 2 }}>
        <View style={isPhone ? undefined : { flex: 1.1 }}>
          <TextField id="wish-name" label="Add an item" placeholder="Enamel pin, 1960s" value={name} onChange={setName} onSubmit={add} invalid={!!error && !name.trim()} describedBy="wish-error" />
        </View>
        <View style={[{ zIndex: 2 }, !isPhone && { flex: 1 }]}>
          <CategoryField id="wish-category" label="Category" placeholder="Choose one" value={category} onChange={setCategory} describedBy="wish-error" />
        </View>
        <Button label="Add" small variant="lineLight" hint="Add to wishlist" onPress={add} wide={isPhone} style={!isPhone && { alignSelf: 'flex-end' }} />
      </View>
      <Text id="wish-error" role="alert" style={{ fontFamily: font.regular, fontSize: 15, lineHeight: 22, minHeight: 22, marginTop: 8, color: '#F0B7A4' }}>{error}</Text>
    </View>
  );
}

function WishRow({ item, onFound, onRemove }: { item: WishlistItem; onFound: () => void; onRemove: () => void }) {
  const { isPhone } = useBreakpoint();
  const [near, setNear] = useState(false);
  return (
    <View onPointerEnter={() => setNear(true)} onPointerLeave={() => setNear(false)} style={[styles.wish, { gap: isPhone ? 12 : 20 }]}>
      <View style={css({ width: isPhone ? 48 : near ? 116 : 64, height: isPhone ? 48 : 64, transition: `width .7s ${ease.out}` })}>
        <Photo id={item.photo} sizes="120px" alt="" style={{ flex: 1 }} />
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Title level={3} size="small" lines={[item.name]} />
        <Label>{categoryLabel(item.category)}</Label>
      </View>
      <TextLink label="Found it" size={15} tint={color.ivory} hint={`Found it: ${item.name}`} onPress={onFound} style={{ alignSelf: 'center' }} />
      <RoundButton icon="close" size={44} label={`Remove ${item.name}`} onPress={onRemove} />
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { fontFamily: font.regular, fontSize: 17, lineHeight: 24, color: color.sand, marginBottom: 14 },
  stop: { flexDirection: 'row', paddingVertical: 20, borderTopWidth: 1, borderColor: color.lineLight },
  wish: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderTopWidth: 1, borderColor: color.lineLight },
});
