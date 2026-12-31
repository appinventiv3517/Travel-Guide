import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, TextLink } from '@/components/ui/Controls';
import { Cutout } from '@/components/ui/Cutout';
import { Reveal } from '@/components/ui/Motion';
import { Photo } from '@/components/ui/Photo';
import { useToast } from '@/components/ui/Toast';
import { Body, Label, Title } from '@/components/ui/Type';
import { brand } from '@/config/brand';
import { categoryLabel } from '@/data/categories';
import { objects, objectUrl } from '@/data/objects';
import type { Find } from '@/data/samples';
import { getTrip } from '@/data/trips';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { scrollToSection } from '@/lib/scroll';
import { useCollector } from '@/state/CollectorContext';
import { color, css, ease } from '@/theme/tokens';

/** Resting places in the tray: centre across and down in percent, longer side as a share of its height, and a tilt. */
type Place = [x: number, y: number, size: number, tilt: number];
const wide: Place[] = [
  [16, 38, 0.6, -10], [46, 30, 0.46, 3], [80, 27, 0.42, 7], [80, 74, 0.42, -5], [50, 75, 0.4, 10],
  [20, 80, 0.32, -8], [65, 52, 0.26, 14], [35, 58, 0.26, -14], [93, 50, 0.24, 6], [6, 64, 0.24, 9],
];
const narrow: Place[] = [
  [25, 20, 0.34, -10], [70, 17, 0.25, 3], [66, 45, 0.25, 7], [27, 52, 0.23, -5], [70, 74, 0.25, 10],
  [26, 80, 0.23, -8], [48, 33, 0.15, 14], [48, 63, 0.15, -14], [90, 31, 0.14, 6], [10, 65, 0.14, 9],
];

const magnify = 2.3;
const glass = 190;

/** A velvet tray. Found things lie in it; things still wanted leave their outline. */
export function Collection() {
  const { isPhone, isDesktop, height, gutter } = useBreakpoint();
  const { finds, toggleFound } = useCollector();
  const toast = useToast();
  const [pickedId, setPickedId] = useState(finds[0].id);
  // Something just moved in from the wishlist takes the spotlight.
  const [newest, setNewest] = useState(finds[0].id);
  if (finds[0].id !== newest) {
    setNewest(finds[0].id);
    setPickedId(finds[0].id);
  }
  // Things keep the place they were first given, whatever joins them later.
  const [seats] = useState(() => new Map(finds.map(({ id }, index) => [id, index])));
  for (const { id } of finds) if (!seats.has(id)) seats.set(id, seats.size);
  const seatOf = (find: Find) => (seats.get(find.id) ?? 0) % wide.length;

  const picked = finds.find((find) => find.id === pickedId) ?? finds[0];
  const found = finds.filter((find) => find.found).length;
  const depth = isPhone ? 560 : Math.min(640, Math.max(460, height * 0.68));

  return (
    <View id="collection" role="region" aria-labelledby="collection-title" dataSet={{ ground: 'dark', tone: 'dark' }} style={{ backgroundColor: color.velvet, paddingHorizontal: gutter, paddingTop: isPhone ? 96 : 120, paddingBottom: isPhone ? 80 : 120, gap: isPhone ? 32 : 48 }}>
      <View style={{ flexDirection: isDesktop ? 'row' : 'column', justifyContent: 'space-between', alignItems: isDesktop ? 'flex-end' : 'flex-start', gap: 20 }}>
        <Title id="collection-title" level={2} size="large" lines={['Remember where', 'you found it.']} rise />
        <Body large tint={color.sand} style={{ maxWidth: 360 }}>Save the places and pieces you want to remember after the trip.</Body>
      </View>

      <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: isDesktop ? 48 : 28 }}>
        <Tray finds={finds} seatOf={seatOf} places={isPhone ? narrow : wide} depth={depth} pickedId={picked.id} onPick={setPickedId} />

        <View style={{ width: isDesktop ? 320 : '100%', justifyContent: 'space-between', gap: 28 }}>
          <View role="status"><Label tint={color.accent}>{`${found} found, ${finds.length - found} still to find`}</Label></View>
          <View aria-live="polite">
            <Reveal key={picked.id} show from="below" duration={700} style={{ gap: 14 }}>
              <Title level={3} size="medium" lines={[picked.name]} />
              <Label>{`${categoryLabel(picked.category)}, ${getTrip(picked.tripId).city} sample trip`}</Label>
              <Body large tint={color.ivory}>{picked.note}</Body>
              <Button
                label={picked.found ? 'Not found after all' : 'Mark as found'}
                variant={picked.found ? 'lineLight' : 'ivory'}
                hint={`${picked.found ? 'Not found after all' : 'Mark as found'}: ${picked.name}`}
                style={{ marginTop: 8 }}
                onPress={() => {
                  toggleFound(picked.id);
                  toast(picked.found ? `${picked.name} is back on the hunt` : `${picked.name} marked as found`);
                }}
              />
            </Reveal>
          </View>
          <Label style={{ fontSize: 14, lineHeight: 20 }}>
            {`${brand.name} helps you discover and organize finds. It does not verify authenticity or appraise value. These entries are samples.`}
          </Label>
        </View>
      </View>
      <SavedTrips />
    </View>
  );
}

type TrayProps = { finds: Find[]; seatOf: (find: Find) => number; places: Place[]; depth: number; pickedId: string; onPick: (id: string) => void };

function Tray({ finds, seatOf, places, depth, pickedId, onPick }: TrayProps) {
  const { width: page, isPhone, isDesktop, gutter } = useBreakpoint();
  // In a narrow tray the things shrink with it, so they do not pile up.
  const room = isPhone ? depth : Math.min(depth, (page - gutter * 2 - (isDesktop ? 368 : 0)) * 0.7);
  const lens = useRef<HTMLDivElement>(null);
  const lensImage = useRef<HTMLImageElement>(null);
  const moved = useRef(new Map<string, [number, number]>());
  const drag = useRef<{ id: string; x: number; y: number; from: [number, number]; far: boolean } | null>(null);
  const [order, setOrder] = useState<string[]>([]);

  const putAway = () => {
    if (lens.current) lens.current.style.transform = 'translate(-50%, -50%) scale(0)';
  };

  /** Holds the glass over whatever part of the object the pointer is on. */
  const inspect = (event: ReactPointerEvent<HTMLButtonElement>, find: Find, tilt: number) => {
    const image = event.currentTarget.querySelector('img');
    const tray = event.currentTarget.parentElement?.getBoundingClientRect();
    if (event.pointerType !== 'mouse' || !find.found || !image || !tray || !lens.current || !lensImage.current) return putAway();
    const box = event.currentTarget.getBoundingClientRect();
    const across = (box.left + box.width / 2 - event.clientX) * magnify;
    const down = (box.top + box.height / 2 - event.clientY) * magnify;
    const picture = lensImage.current;
    if (!picture.src.endsWith(objectUrl(find.object))) picture.src = objectUrl(find.object);
    picture.style.width = `${image.offsetWidth * magnify}px`;
    picture.style.transform = `translate(-50%, -50%) translate(${across}px, ${down}px) rotate(${tilt}deg)`;
    lens.current.style.left = `${event.clientX - tray.left}px`;
    lens.current.style.top = `${event.clientY - tray.top}px`;
    lens.current.style.transform = 'translate(-50%, -50%) scale(1)';
  };

  const shift = (element: HTMLElement, [x, y]: [number, number], tilt: number) => {
    element.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${tilt}deg)`;
  };

  return (
    <View role="group" aria-label="Your finds" style={css({ flex: isDesktop ? 1 : undefined, height: depth, borderRadius: 14, overflow: 'hidden', backgroundImage: 'radial-gradient(ellipse at 30% 10%, #3F6154, #2B463C 45%, #1C2F28)', boxShadow: 'inset 0 0 0 1px rgba(196,162,98,.5), inset 0 0 0 9px #17241F, inset 0 0 0 10px rgba(196,162,98,.3), inset 0 30px 60px rgba(0,0,0,.45)' })}>
      {finds.map((find) => {
        const [x, y, size, tilt] = places[seatOf(find)];
        const { width, height } = objects[find.object];
        const reach = size * room * (height / width > 1.5 ? 1 : 0.94);
        const lifted = order.indexOf(find.id);
        return (
          <button
            key={find.id}
            type="button"
            aria-pressed={find.id === pickedId}
            aria-label={`${find.name}, ${find.found ? 'found' : 'still to find'}`}
            onClick={() => {
              // A drag that ends here is not a press.
              if (drag.current?.far) return;
              onPick(find.id);
            }}
            onPointerDown={(event) => {
              drag.current = { id: find.id, x: event.clientX, y: event.clientY, from: moved.current.get(find.id) ?? [0, 0], far: false };
              if (event.pointerType !== 'mouse' || !find.found) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              setOrder((now) => [...now.filter((id) => id !== find.id), find.id]);
            }}
            onPointerMove={(event) => {
              const held = drag.current;
              if (event.buttons === 1 && held?.id === find.id && find.found && event.pointerType === 'mouse') {
                const by: [number, number] = [event.clientX - held.x, event.clientY - held.y];
                if (!held.far && Math.hypot(...by) < 6) return;
                held.far = true;
                const tray = event.currentTarget.parentElement as HTMLElement;
                // Keep its middle inside the tray.
                const next: [number, number] = [held.from[0] + by[0], held.from[1] + by[1]];
                next[0] = Math.min(tray.clientWidth * (1 - x / 100) - 40, Math.max(40 - tray.clientWidth * (x / 100), next[0]));
                next[1] = Math.min(tray.clientHeight * (1 - y / 100) - 40, Math.max(40 - tray.clientHeight * (y / 100), next[1]));
                moved.current.set(find.id, next);
                event.currentTarget.style.transition = 'none';
                shift(event.currentTarget, next, tilt);
                putAway();
                return;
              }
              inspect(event, find, tilt);
            }}
            onPointerLeave={putAway}
            style={{
              position: 'absolute', left: `${x}%`, top: `${y}%`, zIndex: 1 + lifted + (find.found ? 1 : 0), padding: 0, border: 0, background: 'none', borderRadius: 8, cursor: find.found ? 'grab' : 'pointer', touchAction: 'pan-y',
              transform: `translate(-50%, -50%) translate(${(moved.current.get(find.id) ?? [0, 0])[0]}px, ${(moved.current.get(find.id) ?? [0, 0])[1]}px) rotate(${tilt}deg)`,
              transition: `transform .6s ${ease.out}`,
            }}
          >
            <Cutout id={find.object} size={`${Math.round(reach)}px`} ghost={!find.found} shadow={find.id === pickedId ? 'drop-shadow(0 26px 20px rgba(0,0,0,.6))' : 'drop-shadow(0 12px 10px rgba(0,0,0,.5))'} style={{ transform: find.id === pickedId ? 'scale(1.05)' : 'none', transition: `transform .7s ${ease.out}, filter 1.1s ${ease.out}` }} />
          </button>
        );
      })}
      <div
        ref={lens}
        aria-hidden
        style={{
          position: 'absolute', zIndex: 60, width: glass, height: glass, borderRadius: '50%', overflow: 'hidden', pointerEvents: 'none', background: '#2B463C', transform: 'translate(-50%, -50%) scale(0)', transition: `transform .35s ${ease.out}`,
          boxShadow: '0 0 0 3px #C4A262, 0 0 0 4px rgba(20,18,15,.5), 0 24px 40px rgba(0,0,0,.5)',
        }}
      >
        <img ref={lensImage} alt="" style={{ position: 'absolute', left: '50%', top: '50%', maxWidth: 'none' }} />
        <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', boxShadow: 'inset 0 10px 24px rgba(255,255,255,.28), inset 0 -12px 26px rgba(0,0,0,.4)' }} />
      </div>
    </View>
  );
}

function SavedTrips() {
  const { isPhone } = useBreakpoint();
  const { saved, toggleSaved, setOpenTripId } = useCollector();
  const toast = useToast();
  return (
    <View role="region" aria-labelledby="saved-title" style={[styles.saved, { flexDirection: isPhone ? 'column' : 'row' }]}>
      <Title id="saved-title" level={3} size="small" lines={['Saved trips']} style={{ width: isPhone ? undefined : 190 }} />
      {saved.length === 0 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 20 }}>
          <Body>None yet. Save a trip and it will be kept here.</Body>
          <TextLink label="Browse trips" tint={color.ivory} onPress={() => scrollToSection('trips')} style={{ alignSelf: 'center' }} />
        </View>
      ) : (
        <View role="list" style={{ flex: isPhone ? undefined : 1, flexDirection: isPhone ? 'column' : 'row', flexWrap: 'wrap', columnGap: 40, rowGap: 20 }}>
          {saved.map((trip) => (
            <View key={trip.id} role="listitem">
              <Reveal from="left" show style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
                <Photo id={trip.tripId} sizes="80px" alt="" style={{ width: 76, height: 96, borderRadius: 3 }} />
                <View style={{ maxWidth: 260 }}>
                  <Body tint={color.ivory}>{trip.title}</Body>
                  <Label>{trip.detail}</Label>
                  <View style={{ flexDirection: 'row', gap: 18 }}>
                    <TextLink label="View" size={15} tint={color.ivory} hint={`View ${trip.title}`} onPress={() => setOpenTripId(trip.tripId)} />
                    <TextLink
                      label="Remove"
                      size={15}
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
  saved: { gap: 24, paddingTop: 28, borderTopWidth: 1, borderColor: color.lineLight },
});
