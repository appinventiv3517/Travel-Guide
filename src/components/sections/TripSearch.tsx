import { useEffect, useRef, useState } from 'react';
import { View, type HostInstance } from 'react-native';

import { TextLink } from '@/components/ui/Controls';
import { CategoryField, DateField, TextField } from '@/components/ui/Fields';
import { Reveal } from '@/components/ui/Motion';
import { Orb } from '@/components/ui/Orb';
import { useToast } from '@/components/ui/Toast';
import { Body, Eyebrow, Title } from '@/components/ui/Type';
import { categoryLabel, type CategoryId } from '@/data/categories';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { emptyRange, formatRange } from '@/lib/dates';
import { findTrip, type SearchResult } from '@/lib/planner';
import { scrollToSection, scrollToY } from '@/lib/scroll';
import { useCollector } from '@/state/CollectorContext';
import { color, css } from '@/theme/tokens';

export type Found = SearchResult & { key: number; dates: string; category: string };

/** Three questions set as headlines. The answer arrives as a full screen of its own. */
export function TripSearch({ found, onFound }: { found: Found | null; onFound: (found: Found) => void }) {
  const { isPhone, gutter } = useBreakpoint();
  const { setCategory } = useCollector();
  const [destination, setDestination] = useState('');
  const [dates, setDates] = useState(emptyRange);
  const [kind, setKind] = useState<CategoryId | null>(null);
  const [loading, setLoading] = useState(false);
  const answer = useRef<HostInstance>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!found) return;
    const element = answer.current as unknown as HTMLElement | null;
    if (element) scrollToY(element.getBoundingClientRect().top + window.scrollY);
  }, [found]);

  const search = () => {
    if (loading) return;
    setLoading(true);
    // A short pause so the change is noticeable. Nothing is fetched.
    timer.current = setTimeout(() => {
      onFound({
        ...findTrip({ destination, category: kind }),
        key: (found?.key ?? 0) + 1,
        dates: formatRange(dates) || 'Dates open',
        category: kind ? categoryLabel(kind) : 'Any collection',
      });
      setCategory(kind);
      setLoading(false);
    }, 700);
  };

  return (
    <>
      <View id="search" role="region" aria-label="Search sample trips" style={css({ minHeight: '100svh', justifyContent: 'center', paddingHorizontal: gutter, paddingVertical: 100, zIndex: 2 })}>
        <View role={'search' as never} style={{ gap: isPhone ? 28 : 40 }}>
          {/* Raised so the menus open over the button */}
          <View style={{ zIndex: 1 }}>
            <Reveal style={{ zIndex: 1 }}>
              <TextField big id="destination" label="Destination" placeholder="Where do you want to go?" value={destination} onChange={setDestination} onSubmit={search} />
            </Reveal>
            <Reveal delay={90} style={{ zIndex: 3 }}>
              <DateField big id="dates" label="Travel dates" placeholder="Choose your dates" value={dates} onChange={setDates} />
            </Reveal>
            <Reveal delay={180} style={{ zIndex: 2 }}>
              <CategoryField big id="search-category" label="Collectible category" placeholder="What do you collect?" value={kind} onChange={setKind} />
            </Reveal>
          </View>
          <Reveal delay={300} style={{ alignSelf: 'flex-end' }}>
            <Orb solid size={isPhone ? 124 : 156} label={loading ? 'Looking' : 'Explore trips'} loading={loading} onPress={search} />
          </Reveal>
        </View>
      </View>
      <View ref={answer} aria-live="polite">
        {found ? <Answer key={found.key} found={found} /> : null}
      </View>
    </>
  );
}

function Answer({ found }: { found: Found }) {
  const { isPhone, gutter } = useBreakpoint();
  const { setOpenTripId, setPlannedTripId } = useCollector();
  const toast = useToast();
  const { trip } = found;
  return (
    <View style={css({ minHeight: '100svh', justifyContent: 'space-between', gap: 28, paddingHorizontal: gutter, paddingTop: isPhone ? 100 : 120, paddingBottom: isPhone ? 36 : 44 })}>
      <Reveal from="still"><Eyebrow>{`DEMO RESULT, NOT A LIVE LISTING. ${found.dates}. ${found.category}.`}</Eyebrow></Reveal>
      <Title level={2} size="mega" lines={[trip.city]} rise wait={150} />
      <View style={{ flexDirection: isPhone ? 'column' : 'row', alignItems: isPhone ? 'flex-start' : 'flex-end', justifyContent: 'space-between', gap: 28 }}>
        <Reveal delay={200}><Body large tint={color.ivory} style={{ maxWidth: 520 }}>{`${found.reason} ${trip.copy}`}</Body></Reveal>
        <Reveal delay={320} style={{ flexDirection: 'row', alignItems: 'center', gap: 28 }}>
          <TextLink
            label="Plan around this trip"
            tint={color.ivory}
            style={{ alignSelf: 'center' }}
            onPress={() => {
              setPlannedTripId(trip.id);
              toast(`${trip.city} is now in your planner`);
              scrollToSection('plan');
            }}
          />
          <Orb label="View trip" hint={`View trip: ${trip.city}`} size={isPhone ? 116 : 144} onPress={() => setOpenTripId(trip.id)} />
        </Reveal>
      </View>
    </View>
  );
}
