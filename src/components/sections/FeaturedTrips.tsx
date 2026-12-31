import { useRef, type CSSProperties } from 'react';
import { Pressable, StyleSheet, View, type HostInstance } from 'react-native';

import { RoundButton, TextLink } from '@/components/ui/Controls';
import { Icon } from '@/components/ui/Icons';
import { useToast } from '@/components/ui/Toast';
import { Body, Label, Title } from '@/components/ui/Type';
import { categoryLabel } from '@/data/categories';
import { photos, photoSrc, photoSrcSet, type PhotoId } from '@/data/photos';
import { featuredTrips, type Trip } from '@/data/trips';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { filterTrips } from '@/lib/planner';
import { savedFromTrip, useCollector } from '@/state/CollectorContext';
import { color, css, ease, font, radius } from '@/theme/tokens';

/** How each city's name sits in its photograph. `front` is the same picture with everything behind the name cut away. */
const posters: Partial<Record<PhotoId, { lines: string[]; size: string; top: string; focus: string; front?: string }>> = {
  tokyo: { lines: ['Tokyo'], size: 'min(54cqw, 40cqh)', top: '9%', focus: '51% 50%', front: '/photos/tokyo-front-1600.webp' },
  paris: { lines: ['Paris'], size: 'min(54cqw, 42cqh)', top: '3%', focus: '46% 50%', front: '/photos/paris-front-1600.webp' },
  'new-york': { lines: ['New', 'York'], size: 'min(58cqw, 30cqh)', top: '33%', focus: '50% 40%' },
};

/** Three tall prints on a gallery wall, hung at different heights. */
export function FeaturedTrips() {
  const { isPhone, isDesktop, gutter } = useBreakpoint();
  const { category, setCategory } = useCollector();
  const shown = filterTrips(category);

  return (
    <View id="trips" role="region" aria-labelledby="trips-title" dataSet={{ ground: 'light' }} style={{ backgroundColor: color.paper, paddingHorizontal: gutter, paddingTop: isPhone ? 96 : 150, paddingBottom: isPhone ? 96 : 150 }}>
      <View style={{ flexDirection: isDesktop ? 'row' : 'column', justifyContent: 'space-between', alignItems: isDesktop ? 'flex-end' : 'flex-start', gap: 24, marginBottom: isPhone ? 36 : 56 }}>
        <Title id="trips-title" level={2} size="large" lines={['Go where the', 'good finds are.']} tint={color.ink} rise />
        <View style={{ gap: 6, maxWidth: 380 }}>
          <Body large tint={color.stone}>Explore sample journeys shaped around the things collectors love.</Body>
          <View role="status" style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 16, minHeight: 44 }}>
            <Label tint={color.ink}>{category ? `${categoryLabel(category)}: ${shown.length} of ${featuredTrips.length} trips` : 'Sample demo data, not live listings.'}</Label>
            {category ? <TextLink label="Show all trips" size={15} onPress={() => setCategory(null)} style={{ alignSelf: 'center' }} /> : null}
          </View>
        </View>
      </View>
      <View style={{ flexDirection: isDesktop ? 'row' : 'column', alignItems: isDesktop ? 'flex-start' : 'stretch' }}>
        {featuredTrips.map((trip, index) => (
          <Poster key={trip.id} trip={trip} index={index} present={shown.includes(trip)} alone={shown.length === 1} />
        ))}
      </View>
    </View>
  );
}

function Poster({ trip, index, present, alone }: { trip: Trip; index: number; present: boolean; alone: boolean }) {
  const { isDesktop, isPhone, height } = useBreakpoint();
  const reduced = useReducedMotion();
  const { setOpenTripId, isSaved, toggleSaved } = useCollector();
  const toast = useToast();
  const box = useRef<HostInstance>(null);
  const [seenRef, seen] = useInView();
  const entry = savedFromTrip(trip);
  const saved = isSaved(entry.id);
  const look = posters[trip.id];
  const photo = photos[trip.id];
  const tall = isDesktop ? Math.min(720, Math.max(480, height * 0.74)) : isPhone ? 500 : 620;

  const lean = (event: { nativeEvent: unknown }) => {
    const pointer = event.nativeEvent as PointerEvent;
    const element = box.current as unknown as HTMLElement | null;
    if (reduced || pointer.pointerType !== 'mouse' || !element) return;
    const area = element.getBoundingClientRect();
    element.style.setProperty('--px', String((pointer.clientX - area.left) / area.width - 0.5));
    element.style.setProperty('--py', String((pointer.clientY - area.top) / area.height - 0.5));
  };
  const rest = () => {
    const element = box.current as unknown as HTMLElement | null;
    element?.style.setProperty('--px', '0');
    element?.style.setProperty('--py', '0');
  };

  const layer: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: look?.focus };
  const picture = (front: boolean) => (
    <img
      src={front ? look?.front : photoSrc(trip.id)}
      srcSet={front ? undefined : photoSrcSet(trip.id)}
      sizes="(max-width: 1000px) 100vw, 50vw"
      alt={front ? '' : photo.alt}
      loading="lazy"
      onError={(event) => { event.currentTarget.style.visibility = 'hidden'; }}
      style={layer}
    />
  );

  return (
    <View
      ref={seenRef}
      role="article"
      aria-label={trip.city}
      inert={!present}
      aria-hidden={!present}
      style={css(isDesktop
        ? { flexGrow: present ? 1 : 0, flexShrink: 1, flexBasis: 0, minWidth: 0, opacity: present ? 1 : 0, overflow: present ? 'visible' : 'hidden', height: present ? 'auto' : 0, marginRight: present && index < 2 && !alone ? 24 : 0, paddingTop: alone ? 0 : [0, 96, 40][index], transition: `flex-grow 1s ${ease.inOut}, opacity .5s, padding-top 1s ${ease.inOut}` }
        : { display: present ? 'flex' : 'none', marginBottom: 64 })}
    >
      <View ref={box} onPointerMove={lean} onPointerLeave={rest} style={css({ perspective: '1100px' })}>
        <View dataSet={{ cq: 'print', shown: seen ? 'yes' : 'no' }} style={css({ height: tall, borderRadius: radius, overflow: 'hidden', backgroundColor: photo.color, containerType: 'size', '--late': `${index * 130}ms` })}>
          <Pressable role="button" aria-label={`View trip: ${trip.city}`} onPress={() => setOpenTripId(trip.id)} style={StyleSheet.absoluteFill}>
            {({ hovered, focused }) => {
              const near = hovered || focused;
              const zoom: CSSProperties = { position: 'absolute', inset: 0, transform: near ? 'scale(1.07)' : 'scale(1.02)', transition: `transform 1.4s ${ease.out}` };
              return (
                <>
                  <span style={zoom}>{picture(false)}</span>
                  <span
                    aria-hidden
                    style={{
                      position: 'absolute', left: 0, right: 0, top: look?.top, textAlign: 'center', fontFamily: font.tall, fontSize: look?.size, lineHeight: 0.92, color: color.ivory,
                      transform: 'translate(calc(var(--px, 0) * -22px), calc(var(--py, 0) * -16px))', transition: `transform .5s ${ease.out}`,
                    }}
                  >
                    {look?.lines.map((text) => <span key={text} style={{ display: 'block' }}>{text}</span>)}
                  </span>
                  {look?.front ? <span style={zoom}>{picture(true)}</span> : null}
                  <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(20,18,15,.72), rgba(20,18,15,0) 34%)' }} />
                  <span style={{ position: 'absolute', left: 22, right: 22, bottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: color.ivory, fontFamily: font.medium, fontSize: 18 }}>
                    View trip
                    <span style={{ display: 'grid', placeItems: 'center', width: 44, height: 44, borderRadius: 22, background: near ? color.accent : 'rgba(243,238,228,.16)', transform: near ? 'translateX(0)' : 'translateX(-4px)', transition: 'background .4s, transform .6s' }}>
                      <Icon name="next" size={20} tint={near ? color.ink : color.ivory} />
                    </span>
                  </span>
                </>
              );
            }}
          </Pressable>
          <View style={{ position: 'absolute', top: 14, right: 14 }}>
            <RoundButton
              icon="bookmark"
              tone="glass"
              label={`Save ${trip.city}`}
              on={saved}
              onPress={() => toast(toggleSaved(entry) ? `${trip.city} saved to your collection` : `${trip.city} removed from your saved trips`)}
            />
          </View>
        </View>
      </View>
      <View style={{ paddingTop: 20, gap: 8, paddingRight: 12 }}>
        <Title level={3} size="small" tint={color.ink} lines={[`${trip.city}, ${trip.theme.charAt(0).toLowerCase()}${trip.theme.slice(1)}`]} />
        <Body tint={color.stone}>{trip.copy}</Body>
        <Label tint={color.accentDeep}>{trip.categories.map(categoryLabel).join(', ')}</Label>
      </View>
    </View>
  );
}
