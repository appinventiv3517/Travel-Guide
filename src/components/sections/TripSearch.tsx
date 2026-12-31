import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, type HostInstance } from 'react-native';

import { Button, TextLink } from '@/components/ui/Controls';
import { CategoryField, DateField, TextField } from '@/components/ui/Fields';
import { Photo } from '@/components/ui/Photo';
import { useToast } from '@/components/ui/Toast';
import { Body, Label, Title } from '@/components/ui/Type';
import { categoryLabel, type CategoryId } from '@/data/categories';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { emptyRange, formatRange } from '@/lib/dates';
import { findTrip, type SearchResult } from '@/lib/planner';
import { scrollToSection, scrollToY } from '@/lib/scroll';
import { useCollector } from '@/state/CollectorContext';
import { color, css, ease, font, radius } from '@/theme/tokens';

type Found = SearchResult & { key: number; dates: string; category: string };

/** One panel across the foot of the hero. The answer unfolds out of it. */
export function TripSearch() {
  const { isPhone, isDesktop, gutter } = useBreakpoint();
  const { setCategory } = useCollector();
  const [destination, setDestination] = useState('');
  const [dates, setDates] = useState(emptyRange);
  const [kind, setKind] = useState<CategoryId | null>(null);
  const [loading, setLoading] = useState(false);
  const [found, setFound] = useState<Found | null>(null);
  const [open, setOpen] = useState(false);
  const panel = useRef<HostInstance>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!found) return;
    const element = panel.current as unknown as HTMLElement;
    scrollToY(element.getBoundingClientRect().top + window.scrollY - 96);
    const frame = requestAnimationFrame(() => setOpen(true));
    return () => cancelAnimationFrame(frame);
  }, [found]);

  const search = () => {
    if (loading) return;
    setLoading(true);
    // A short pause so the change is noticeable. Nothing is fetched.
    timer.current = setTimeout(() => {
      setFound({
        ...findTrip({ destination, category: kind }),
        key: (found?.key ?? 0) + 1,
        dates: formatRange(dates) || 'Dates open',
        category: kind ? categoryLabel(kind) : 'Any collection',
      });
      setCategory(kind);
      setLoading(false);
    }, 600);
  };

  const column = isDesktop ? { flex: 1 } : undefined;
  return (
    <View id="search" role="region" aria-label="Search sample trips" dataSet={{ ground: 'light' }} style={{ backgroundColor: color.ivory, paddingHorizontal: gutter, zIndex: 3 }}>
      <View ref={panel} style={[styles.panel, { marginTop: isDesktop ? -148 : -56 }]}>
        <View role={'search' as never} style={{ flexDirection: isDesktop ? 'row' : 'column', alignItems: isDesktop ? 'flex-end' : 'stretch', gap: isDesktop ? 24 : 16, padding: isPhone ? 20 : 26, zIndex: 2 }}>
          <View style={isDesktop && { flex: 1.25 }}><TextField id="destination" label="Destination" placeholder="Where do you want to go?" value={destination} onChange={setDestination} onSubmit={search} /></View>
          <View style={[column, { zIndex: 3 }]}><DateField id="dates" label="Travel dates" placeholder="Choose your dates" value={dates} onChange={setDates} /></View>
          <View style={[column, { zIndex: 2 }]}><CategoryField id="search-category" label="Collectible category" placeholder="What do you collect?" value={kind} onChange={setKind} /></View>
          <Button variant="ink" label="Explore trips" loading={loading} onPress={search} wide={!isDesktop} style={isDesktop && { alignSelf: 'center' }} />
        </View>
        <View aria-live="polite" style={css({ display: 'grid', gridTemplateRows: open ? '1fr' : '0fr', transition: `grid-template-rows .9s ${ease.inOut}` })}>
          <View style={{ overflow: 'hidden', minHeight: 0 }}>{found ? <Answer key={found.key} found={found} /> : null}</View>
        </View>
      </View>
    </View>
  );
}

function Answer({ found }: { found: Found }) {
  const { isPhone, isDesktop, width } = useBreakpoint();
  const { setOpenTripId, setPlannedTripId } = useCollector();
  const toast = useToast();
  const { trip } = found;
  const size = isPhone ? 92 : Math.min(200, width * 0.14);
  return (
    <View style={{ flexDirection: isDesktop ? 'row' : 'column', borderTopWidth: 1, borderColor: color.lineDark }}>
      <Photo id={trip.id} sizes="(max-width: 1000px) 100vw, 50vw" alt="" style={{ width: isDesktop ? '48%' : '100%', height: isDesktop ? undefined : 240, minHeight: isDesktop ? 420 : undefined }} />
      <View style={{ flex: isDesktop ? 1 : undefined, padding: isPhone ? 20 : 40, gap: 18, justifyContent: 'space-between' }}>
        <Label tint={color.stone}>{`Demo result, not a live listing. ${found.dates}. ${found.category}.`}</Label>
        <View style={{ gap: 12 }}>
          <Title level={2} size="large" tint={color.ink} lines={[trip.city]} rise="shown" style={{ fontFamily: font.tall, fontSize: size, lineHeight: size * 0.92, letterSpacing: 0, paddingBottom: size * 0.14 }} />
          <Body large tint={color.ink} style={{ maxWidth: 520 }}>{`${found.reason} ${trip.copy}`}</Body>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 24, rowGap: 10 }}>
          <Button variant="ink" label="View trip" hint={`View trip: ${trip.city}`} onPress={() => setOpenTripId(trip.id)} />
          <TextLink
            label="Plan around this trip"
            onPress={() => {
              setPlannedTripId(trip.id);
              toast(`${trip.city} is now in your planner`);
              scrollToSection('plan');
            }}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: radius, backgroundColor: color.paper, boxShadow: '0 30px 70px -24px rgba(20,18,15,.4)' },
});
