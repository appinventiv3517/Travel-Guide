import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, RoundButton, TextLink } from '@/components/ui/Controls';
import { Cutout } from '@/components/ui/Cutout';
import { CategoryField, TextField } from '@/components/ui/Fields';
import { Reveal } from '@/components/ui/Motion';
import { Photo, Shade } from '@/components/ui/Photo';
import { useToast } from '@/components/ui/Toast';
import { Body, Label, Title } from '@/components/ui/Type';
import { categoryLabel, type CategoryId } from '@/data/categories';
import { objects } from '@/data/objects';
import type { WishlistItem } from '@/data/samples';
import { getTrip, trips } from '@/data/trips';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { buildItinerary, type Itinerary } from '@/lib/planner';
import { savedFromPlan, useCollector } from '@/state/CollectorContext';
import { color, css, ease, font, radius } from '@/theme/tokens';

/** A working table: things to look for on a shelf, a city, and the day that joins them up. */
export function Planner() {
  const { isDesktop, isPhone, gutter } = useBreakpoint();
  const { wishlist, plannedTripId, isSaved, toggleSaved } = useCollector();
  const toast = useToast();
  const trip = getTrip(plannedTripId);
  const { stops, matched } = useMemo(() => buildItinerary(trip, wishlist), [trip, wishlist]);
  const entry = savedFromPlan(trip);
  const saved = isSaved(entry.id);
  const things = wishlist.length === 1 ? '1 thing' : `${wishlist.length} things`;

  return (
    <View id="plan" role="region" aria-labelledby="plan-title" dataSet={{ ground: 'light' }} style={{ backgroundColor: color.paper, paddingHorizontal: gutter, paddingTop: isPhone ? 96 : 130, paddingBottom: isPhone ? 80 : 120, gap: isPhone ? 48 : 64 }}>
      <View style={{ flexDirection: isDesktop ? 'row' : 'column', justifyContent: 'space-between', alignItems: isDesktop ? 'flex-end' : 'stretch', gap: 36 }}>
        <Title id="plan-title" level={2} size="large" lines={['A trip built', 'around your', 'collection.']} tint={color.ink} style={{ flexShrink: 1 }} />
        <Cities />
      </View>
      <Shelf />
      <View>
        <Text role="heading" aria-level={3} style={styles.heading}>{`Your day in ${trip.city}`}</Text>
        <View aria-live="polite">{isDesktop ? <Route key={trip.id} stops={stops} wishlist={wishlist} /> : <Timeline stops={stops} wishlist={wishlist} />}</View>
      </View>
      <View style={{ flexDirection: isDesktop ? 'row' : 'column', alignItems: isDesktop ? 'center' : 'flex-start', justifyContent: 'space-between', gap: 24, padding: isPhone ? 22 : 30, borderRadius: radius, backgroundColor: color.sand }}>
        <View style={{ flexShrink: 1, gap: 6 }}>
          <Title
            level={3}
            size="small"
            tint={color.ink}
            lines={[wishlist.length
              ? `One unhurried day in ${trip.city}: ${stops.length} stops, ${things} to look for, ${matched} that ${matched === 1 ? 'suits' : 'suit'} the city.`
              : `One unhurried day in ${trip.city}: ${stops.length} stops and nothing to look for yet.`]}
          />
          <Label tint={color.stone}>Demo content. The trip and its stops are fictional.</Label>
        </View>
        <Button
          variant={saved ? 'lineDark' : 'ink'}
          on={saved}
          label={saved ? 'Saved' : 'Save this trip'}
          hint="Save this trip"
          onPress={() => toast(toggleSaved(entry) ? 'Trip saved to your collection' : 'Trip removed from your saved trips')}
        />
      </View>
    </View>
  );
}

/** Four narrow windows. The chosen one opens. */
function Cities() {
  const { isPhone, isDesktop, width } = useBreakpoint();
  const { plannedTripId, setPlannedTripId } = useCollector();
  return (
    <View style={{ gap: 10 }}>
      <Label id="plan-destination" tint={color.stone}>Destination</Label>
      <View role="radiogroup" aria-labelledby="plan-destination" style={{ flexDirection: 'row', gap: 8, width: isDesktop ? Math.min(540, width * 0.41) : '100%', height: isPhone ? 132 : 168 }}>
        {trips.map((trip) => {
          const selected = trip.id === plannedTripId;
          return (
            <Pressable key={trip.id} role="radio" aria-checked={selected} aria-label={trip.city} onPress={() => setPlannedTripId(trip.id)} style={css({ flexGrow: selected ? (isPhone ? 2.1 : 2.6) : 1, flexBasis: 0, minWidth: 0, borderRadius: radius, transition: `flex-grow .8s ${ease.out}` })}>
              {({ hovered }) => (
                <View style={{ flex: 1, borderRadius: radius, overflow: 'hidden' }}>
                  <Photo id={trip.id} sizes="260px" alt="" near={hovered || selected} style={StyleSheet.absoluteFill} />
                  <Shade gradient={`linear-gradient(to top, rgba(20,18,15,.8), rgba(20,18,15,${selected ? 0 : 0.35}) 70%)`} />
                  <Text numberOfLines={1} style={{ position: 'absolute', left: isPhone ? 6 : width < 1200 ? 7 : 12, right: 0, bottom: 10, fontFamily: font.medium, fontSize: isPhone ? 12 : width < 1200 ? 14 : 16, letterSpacing: -0.2, color: color.ivory }}>{trip.city}</Text>
                  <View style={css({ position: 'absolute', left: 0, right: 0, bottom: 0, height: 4, backgroundColor: color.accent, transform: selected ? 'scaleX(1)' : 'scaleX(0)', transformOrigin: 'left', transition: `transform .8s ${ease.out}` })} />
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** The wishlist stands on a shelf, each thing at roughly its own size. */
function Shelf() {
  const { isPhone, isDesktop } = useBreakpoint();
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
    <View style={{ zIndex: 2 }}>
      <Text role="heading" aria-level={3} style={styles.heading}>Your wishlist</Text>
      <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: isDesktop ? 56 : 40 }}>
      {wishlist.length === 0 ? (
        <Body large tint={color.ink} style={{ flex: isDesktop ? 1 : undefined, maxWidth: undefined, paddingVertical: 40 }}>Nothing on your list yet. Add something you have been looking for and the day will make room for it.</Body>
      ) : (
        <View role="list" style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 36, flex: isDesktop ? 1 : undefined }}>
          {wishlist.map((item) => (
            <Standing
              key={item.id}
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
          ))}
        </View>
      )}
      <View style={{ gap: 14, width: isDesktop ? 300 : '100%', maxWidth: 520, justifyContent: 'flex-end', zIndex: 2 }}>
        <View>
          <TextField id="wish-name" label="Add an item" placeholder="Enamel pin, 1960s" value={name} onChange={setName} onSubmit={add} invalid={!!error && !name.trim()} describedBy="wish-error" />
        </View>
        <View style={{ zIndex: 2 }}>
          <CategoryField id="wish-category" label="Category" placeholder="Choose one" value={category} onChange={setCategory} describedBy="wish-error" />
        </View>
        <Button label="Add" small variant="lineDark" hint="Add to wishlist" onPress={add} wide />
      <Text id="wish-error" role="alert" style={{ fontFamily: font.regular, fontSize: 15, lineHeight: 22, minHeight: 22, color: color.danger }}>{error}</Text>
        </View>
      </View>
    </View>
  );
}

function Standing({ item, onFound, onRemove }: { item: WishlistItem; onFound: () => void; onRemove: () => void }) {
  const { isPhone } = useBreakpoint();
  const [near, setNear] = useState(false);
  const { width, height } = objects[item.object];
  const room = isPhone ? 128 : 190;
  // Flat things lie lower on the shelf than tall ones.
  const side = width > height ? room * 1.05 : room * (height / width > 1.5 ? 1 : 0.92);
  return (
    <View role="listitem" onPointerEnter={() => setNear(true)} onPointerLeave={() => setNear(false)} style={{ width: isPhone ? '50%' : '33.33%' }}>
      <View style={{ height: room + 24, alignItems: 'center', justifyContent: 'flex-end' }}>
        <View dataSet={{ cq: 'land' }}>
          <Cutout id={item.object} size={`${Math.round(side)}px`} shadow="drop-shadow(0 6px 5px rgba(20,18,15,.35))" style={{ transform: near ? 'translateY(-10px) rotate(-3deg)' : 'none', transformOrigin: 'bottom', transition: `transform .6s ${ease.out}, filter 1s` }} />
        </View>
      </View>
      <View style={css({ height: 9, backgroundImage: 'linear-gradient(#A98A63, #7D6040 30%, #5C452C)', boxShadow: '0 12px 16px -8px rgba(20,18,15,.35)' })} />
      <View style={{ paddingTop: 16, paddingRight: 14, gap: 1 }}>
        <Text role="heading" aria-level={4} style={{ fontFamily: font.medium, fontSize: isPhone ? 16 : 18, lineHeight: isPhone ? 21 : 24, letterSpacing: -0.3, color: color.ink }}>{item.name}</Text>
        <Label tint={color.stone}>{categoryLabel(item.category)}</Label>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <TextLink label="Found it" size={15} tint={color.accentDeep} hint={`Found it: ${item.name}`} onPress={onFound} style={{ alignSelf: 'center' }} />
          <RoundButton tone="light" icon="close" size={34} label={`Remove ${item.name}`} onPress={onRemove} />
        </View>
      </View>
    </View>
  );
}

type Stops = { stops: Itinerary['stops']; wishlist: WishlistItem[] };

const wanted = (names: string[], wishlist: WishlistItem[]) => wishlist.filter((item) => names.includes(item.name));

/** The day as one line across the table, drawn from arrival to the open hour. */
function Route({ stops, wishlist }: Stops) {
  const at = (index: number) => ({ x: ((index + 0.5) / stops.length) * 1000, y: index % 2 ? 46 : 104 });
  const path = stops.reduce((line, _, index) => {
    const { x, y } = at(index);
    if (!index) return `M0 130 C ${x * 0.4} 130, ${x * 0.5} ${y}, ${x} ${y}`;
    const before = at(index - 1);
    const middle = (before.x + x) / 2;
    return `${line} C ${middle} ${before.y}, ${middle} ${y}, ${x} ${y}`;
  }, '');
  const end = at(stops.length - 1);

  return (
    <View>
      <View style={{ height: 230, justifyContent: 'flex-end' }}>
        <svg data-cq="route" aria-hidden viewBox="0 0 1000 150" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, width: '100%', height: 150, overflow: 'visible' }}>
          <path d={`${path} C ${end.x + 30} ${end.y}, 985 30, 1000 20`} fill="none" stroke={color.accentDeep} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
        </svg>
        {stops.map((stop, index) => {
          const { x, y } = at(index);
          return (
            <View key={stop.label} aria-hidden dataSet={{ cq: 'stop' }} style={css({ position: 'absolute', left: `${x / 10}%`, bottom: 150 - y, alignItems: 'center', width: 0, '--late': `${200 + index * 170}ms` })}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginBottom: 6 }}>
                {wanted(stop.items, wishlist).slice(0, 3).map((item) => (
                  <Cutout key={item.id} id={item.object} size="84px" shadow="drop-shadow(0 6px 5px rgba(20,18,15,.3))" style={{ marginLeft: -10, marginRight: -10 }} />
                ))}
              </View>
              <View style={{ width: 16, height: 16, borderRadius: 8, borderWidth: 3, borderColor: color.accentDeep, backgroundColor: stop.items.length ? color.accentDeep : color.paper, marginBottom: -8 }} />
            </View>
          );
        })}
      </View>
      <View role="list" style={{ flexDirection: 'row', marginTop: 22 }}>
        {stops.map((stop, index) => (
          <View key={stop.label} role="listitem" style={{ flex: 1, paddingHorizontal: 10 }}>
            <Reveal delay={200 + index * 110} duration={800}><StopText stop={stop} centred /></Reveal>
          </View>
        ))}
      </View>
    </View>
  );
}

function StopText({ stop, centred }: { stop: Stops['stops'][number]; centred?: boolean }) {
  const align = { textAlign: centred ? 'center' : 'left', maxWidth: undefined } as const;
  return (
    <View style={{ gap: 3 }}>
      <Label tint={color.stone} style={align}>{stop.time}</Label>
      <Text style={{ fontFamily: font.medium, fontSize: 18, lineHeight: 23, letterSpacing: -0.3, color: color.ink, ...align }}>{stop.label}</Text>
      <Label tint={color.stone} style={align}>{stop.detail}</Label>
      {stop.items.length > 0 ? <Label tint={color.accentDeep} style={align}>{`Looking for: ${stop.items.join(', ')}`}</Label> : null}
    </View>
  );
}

/** The same day, read downwards on narrow screens. */
function Timeline({ stops, wishlist }: Stops) {
  return (
    <View role="list">
      <View aria-hidden style={{ position: 'absolute', left: 7, top: 12, bottom: 40, width: 2, backgroundColor: color.accentDeep }} />
      {stops.map((stop) => (
        <View key={stop.label} role="listitem" style={{ flexDirection: 'row', gap: 22, paddingBottom: 30 }}>
          <View style={{ width: 16, height: 16, marginTop: 3, borderRadius: 8, borderWidth: 3, borderColor: color.accentDeep, backgroundColor: stop.items.length ? color.accentDeep : color.paper }} />
          <View style={{ flex: 1 }}><StopText stop={stop} /></View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {wanted(stop.items, wishlist).slice(0, 2).map((item) => <Cutout key={item.id} id={item.object} size="64px" shadow="drop-shadow(0 5px 4px rgba(20,18,15,.3))" style={{ marginLeft: -6 }} />)}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { fontFamily: font.medium, fontSize: 22, lineHeight: 28, letterSpacing: -0.5, color: color.ink, marginBottom: 8 },
});
