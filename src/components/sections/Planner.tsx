import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, RoundButton, TextLink } from '@/components/ui/Controls';
import { CategoryField, TextField } from '@/components/ui/Fields';
import { Reveal } from '@/components/ui/Motion';
import { Photo, Shade } from '@/components/ui/Photo';
import { Container } from '@/components/ui/Container';
import { Act, Scene, Words } from '@/components/ui/Scene';
import { useToast } from '@/components/ui/Toast';
import { Body, Label, Title } from '@/components/ui/Type';
import { categoryLabel, type CategoryId } from '@/data/categories';
import type { WishlistItem } from '@/data/samples';
import { getTrip, trips } from '@/data/trips';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { buildItinerary } from '@/lib/planner';
import { savedFromPlan, useCollector } from '@/state/CollectorContext';
import { color, css, font, radius } from '@/theme/tokens';

export function Planner() {
  const { isDesktop, isPhone } = useBreakpoint();
  const { wishlist, plannedTripId, isSaved, toggleSaved } = useCollector();
  const toast = useToast();
  const trip = getTrip(plannedTripId);
  const { stops, matched } = useMemo(() => buildItinerary(trip, wishlist), [trip, wishlist]);
  const entry = savedFromPlan(trip);
  const saved = isSaved(entry.id);
  const pad = isPhone ? 22 : 34;

  const summary = [
    ['Stops', String(stops.length)],
    ['On your list', String(wishlist.length)],
    ['Suit this trip', wishlist.length ? `${matched} of ${wishlist.length}` : 'None yet'],
    ['Pace', 'One day, unhurried'],
  ];

  return (
    <Scene id="plan" labelledBy="plan-title" photo="shop" veil={0.14} dim={0.34}>
      {/* Short of a full screen, so the planner itself is already in view on arrival. */}
      <Act fit style={css({ minHeight: '66svh', position: 'relative' })}>
        <Words id="plan-title" title="A trip built around your collection." />
      </Act>
      <Container style={css({ paddingBottom: '18svh' })}>
        <Reveal duration={1300}>
          <View dataSet={{ tone: 'light' }} style={styles.sheet}>
            <View style={[styles.top, { paddingHorizontal: pad }, isPhone && { flexDirection: 'column', alignItems: 'stretch' }]}>
              <View style={{ flexShrink: 1 }}>
                <Title level={3} size="card">{`A collector’s day in ${trip.city}`}</Title>
                <Label style={{ marginTop: 4 }}>Demo content. The trip and its stops are fictional.</Label>
              </View>
              <Button
                label={saved ? 'Saved' : 'Save this trip'}
                variant={saved ? 'lineDark' : 'ink'}
                on={saved}
                hint="Save this trip"
                wide={isPhone}
                onPress={() => toast(toggleSaved(entry) ? 'Trip saved to your collection' : 'Trip removed from your saved trips')}
              />
            </View>

            {/* Raised so the category menu can open over the summary bar */}
            <View style={[{ zIndex: 1 }, isDesktop && { flexDirection: 'row' }]}>
              <View style={[{ padding: pad, gap: 34, zIndex: 2 }, isDesktop && { width: '56%', borderRightWidth: 1, borderColor: color.lineDark }]}>
                <DestinationPicker />
                <WishlistEditor />
              </View>
              <View style={[{ padding: pad }, isDesktop ? { flex: 1 } : { borderTopWidth: 1, borderColor: color.lineDark }]}>
                <Text role="heading" aria-level={4} style={styles.heading}>Itinerary</Text>
                <View role="list" aria-live="polite">
                  {stops.map((stop, index) => (
                    <View key={`${trip.id}-${stop.label}`} role="listitem">
                      <Reveal delay={index * 70} duration={900}>
                        <View style={{ flexDirection: 'row', gap: 18 }}>
                          <Text style={styles.time}>{stop.time}</Text>
                          <View style={{ width: 9, alignItems: 'center' }}>
                            <View style={[styles.dot, stop.items.length > 0 && { backgroundColor: color.accentDeep, borderColor: color.accentDeep }]} />
                            {index < stops.length - 1 ? <View style={styles.leg} /> : null}
                          </View>
                          <View style={{ flex: 1, paddingBottom: 26, gap: 2 }}>
                            <Text style={styles.strong}>{stop.label}</Text>
                            <Body style={{ fontSize: 15, lineHeight: 23 }}>{stop.detail}</Body>
                            {stop.items.length > 0 ? <Label tint={color.accentDeep}>{`Looking for: ${stop.items.join(', ')}`}</Label> : null}
                          </View>
                        </View>
                      </Reveal>
                    </View>
                  ))}
                </View>
              </View>
            </View>

            <View style={[styles.summary, { paddingHorizontal: pad }]}>
              {summary.map(([name, value]) => (
                <View key={name} style={{ flexGrow: 1, flexBasis: isPhone ? '42%' : 0, gap: 2 }}>
                  <Label tint={color.ash}>{name}</Label>
                  <Text style={[styles.strong, { color: color.ivory }]}>{value}</Text>
                </View>
              ))}
            </View>
          </View>
        </Reveal>
      </Container>
    </Scene>
  );
}

function DestinationPicker() {
  const { isPhone } = useBreakpoint();
  const { plannedTripId, setPlannedTripId } = useCollector();
  return (
    <View style={{ gap: 14 }}>
      <Text id="plan-destination" role="heading" aria-level={4} style={styles.heading}>Destination</Text>
      <View style={{ height: isPhone ? 220 : 280, overflow: 'hidden' }}>
        {trips.map((trip) => (
          <View key={trip.id} aria-hidden style={[StyleSheet.absoluteFill, css({ opacity: trip.id === plannedTripId ? 1 : 0, transition: 'opacity 1s' })]}>
            <Photo id={trip.id} sizes="(max-width: 1000px) 100vw, 50vw" alt="" near={trip.id === plannedTripId} style={{ flex: 1 }} />
          </View>
        ))}
        <Shade gradient="linear-gradient(to top, rgba(20,18,15,.82), rgba(20,18,15,0) 55%)" />
        <View dataSet={{ tone: 'dark' }} role="radiogroup" aria-labelledby="plan-destination" style={styles.places}>
          {trips.map((trip) => {
            const selected = trip.id === plannedTripId;
            return (
              <Pressable key={trip.id} role="radio" aria-checked={selected} onPress={() => setPlannedTripId(trip.id)} style={{ minHeight: 44, justifyContent: 'center' }}>
                {({ hovered }) => (
                  <Text
                    dataSet={{ cq: 'link', quiet: selected ? undefined : 'yes' }}
                    style={{ fontFamily: font.medium, fontSize: isPhone ? 18 : 21, lineHeight: 30, letterSpacing: -0.4, color: color.ivory, opacity: selected || hovered ? 1 : 0.72 }}
                  >
                    {trip.city}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>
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
    <View style={{ gap: 6 }}>
      <Text role="heading" aria-level={4} style={styles.heading}>Wishlist</Text>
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
      <View style={{ flexDirection: isPhone ? 'column' : 'row', alignItems: isPhone ? 'stretch' : 'flex-end', gap: isPhone ? 14 : 22, marginTop: 16, zIndex: 2 }}>
        <View style={isPhone ? undefined : { flex: 1.1 }}>
          <TextField id="wish-name" label="Add an item" placeholder="Enamel pin, 1960s" value={name} onChange={setName} onSubmit={add} invalid={!!error && !name.trim()} describedBy="wish-error" />
        </View>
        <View style={[{ zIndex: 2 }, !isPhone && { flex: 1 }]}>
          <CategoryField id="wish-category" label="Category" placeholder="Choose one" value={category} onChange={setCategory} describedBy="wish-error" />
        </View>
        <Button label="Add" small variant="lineDark" hint="Add to wishlist" onPress={add} wide={isPhone} style={!isPhone && { alignSelf: 'flex-end' }} />
      </View>
      <Text id="wish-error" role="alert" style={{ fontFamily: font.regular, fontSize: 15, lineHeight: 22, minHeight: 22, color: color.danger }}>{error}</Text>
    </View>
  );
}

function WishRow({ item, onFound, onRemove }: { item: WishlistItem; onFound: () => void; onRemove: () => void }) {
  const { isPhone } = useBreakpoint();
  return (
    <View style={[styles.wish, isPhone && { gap: 10 }]}>
      <Photo id={item.photo} sizes="64px" alt="" style={isPhone ? { width: 44, height: 44 } : { width: 64, height: 64 }} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.strong}>{item.name}</Text>
        <Label>{categoryLabel(item.category)}</Label>
      </View>
      <TextLink label="Found it" size={15} hint={`Found it: ${item.name}`} onPress={onFound} style={{ alignSelf: 'center' }} />
      <RoundButton icon="close" tone="light" size={44} label={`Remove ${item.name}`} onPress={onRemove} />
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { backgroundColor: color.paper, borderRadius: radius, boxShadow: '0 50px 110px -30px rgba(0,0,0,.75)' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 20, paddingVertical: 28, borderBottomWidth: 1, borderColor: color.lineDark },
  heading: { fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: color.stone, marginBottom: 14 },
  strong: { fontFamily: font.medium, fontSize: 17, lineHeight: 25, letterSpacing: -0.2, color: color.ink },
  time: { width: 50, fontFamily: font.regular, fontSize: 15, lineHeight: 25, color: color.stone },
  dot: { width: 9, height: 9, borderRadius: 5, marginTop: 8, borderWidth: 1, borderColor: color.stone, backgroundColor: color.paper },
  leg: { flex: 1, width: 1, marginTop: 6, marginBottom: -2, backgroundColor: 'rgba(20,18,15,.22)' },
  places: { position: 'absolute', left: 20, right: 20, bottom: 10, flexDirection: 'row', flexWrap: 'wrap', columnGap: 24 },
  wish: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12, borderBottomWidth: 1, borderColor: color.lineDark },
  summary: { flexDirection: 'row', flexWrap: 'wrap', gap: 20, paddingVertical: 24, backgroundColor: color.ink, borderBottomLeftRadius: radius, borderBottomRightRadius: radius },
});
