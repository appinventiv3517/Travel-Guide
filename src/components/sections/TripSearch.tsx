import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { Button, TextLink } from '@/components/ui/Controls';
import { CategoryField, DateField, TextField } from '@/components/ui/Fields';
import { Reveal, Wipe } from '@/components/ui/Motion';
import { Photo } from '@/components/ui/Photo';
import { Container } from '@/components/ui/Container';
import { useToast } from '@/components/ui/Toast';
import { Body, Label, Title } from '@/components/ui/Type';
import { categoryLabel, type CategoryId } from '@/data/categories';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { emptyRange, formatRange } from '@/lib/dates';
import { findTrip, type SearchResult } from '@/lib/planner';
import { scrollToSection } from '@/lib/scroll';
import { useCollector } from '@/state/CollectorContext';
import { color, radius } from '@/theme/tokens';

type Shown = SearchResult & { key: number; dates: string; category: string };

export function TripSearch() {
  const { isDesktop, isPhone } = useBreakpoint();
  const { setCategory, setOpenTripId, setPlannedTripId } = useCollector();
  const toast = useToast();
  const [destination, setDestination] = useState('');
  const [dates, setDates] = useState(emptyRange);
  const [kind, setKind] = useState<CategoryId | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Shown | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const search = () => {
    if (loading) return;
    setLoading(true);
    // A short pause so the change is noticeable. Nothing is fetched.
    timer.current = setTimeout(() => {
      setResult((previous) => ({
        ...findTrip({ destination, category: kind }),
        key: (previous?.key ?? 0) + 1,
        dates: formatRange(dates) || 'Dates open',
        category: kind ? categoryLabel(kind) : 'Any collection',
      }));
      setCategory(kind);
      setLoading(false);
    }, 900);
  };

  return (
    <View role="region" aria-label="Search sample trips" dataSet={{ tone: 'light' }} style={{ zIndex: 10 }}>
      <Container>
        <Reveal show delay={1150}>
          <View
            role={'search' as never}
            style={{ backgroundColor: color.ivory, borderRadius: radius, padding: isPhone ? 22 : 28, gap: isDesktop ? 32 : 20, flexDirection: isDesktop ? 'row' : 'column', alignItems: isDesktop ? 'flex-end' : 'stretch', boxShadow: '0 40px 80px -30px rgba(0,0,0,.7)', zIndex: 2 }}
          >
            <View style={[{ zIndex: 1 }, isDesktop && { flex: 1.2 }]}>
              <TextField id="destination" label="Destination" placeholder="Where do you want to go?" value={destination} onChange={setDestination} onSubmit={search} />
            </View>
            <View style={[{ zIndex: 3 }, isDesktop && { flex: 1 }]}>
              <DateField id="dates" label="Travel dates" placeholder="Choose your dates" value={dates} onChange={setDates} />
            </View>
            <View style={[{ zIndex: 2 }, isDesktop && { flex: 1 }]}>
              <CategoryField id="search-category" label="Collectible category" placeholder="What do you collect?" value={kind} onChange={setKind} />
            </View>
            <Button label={loading ? 'Looking' : 'Explore trips'} variant="ink" loading={loading} onPress={search} wide={!isDesktop} style={isDesktop && { minWidth: 164, alignSelf: 'flex-end' }} />
          </View>
        </Reveal>

        <View aria-live="polite">
          {result ? (
            <View key={result.key} style={{ flexDirection: isPhone ? 'column' : 'row', gap: isPhone ? 20 : 44, marginTop: 14, padding: isPhone ? 18 : 28, borderRadius: radius, backgroundColor: 'rgba(20,18,15,.82)' }} dataSet={{ tone: 'dark' }}>
              <Wipe to="right" style={isPhone ? { height: 260 } : { width: '46%', height: 360 }}>
                <Photo id={result.trip.id} sizes="(max-width: 640px) 100vw, 46vw" alt="" style={{ flex: 1 }} />
              </Wipe>
              <View style={{ flex: 1, justifyContent: 'center', gap: 16 }}>
                <Reveal delay={250}><Label tint={color.sand}>{`Demo result, not a live listing. ${result.dates}. ${result.category}.`}</Label></Reveal>
                <Title level={2} size="section" tint={color.ivory} rise wait={250}>{result.trip.city}</Title>
                <Reveal delay={420}><Body large tint={color.ivory}>{`${result.reason} ${result.trip.copy}`}</Body></Reveal>
                <Reveal delay={540}>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 26, rowGap: 6, marginTop: 6 }}>
                    <Button label="View trip" small hint={`View trip: ${result.trip.city}`} onPress={() => setOpenTripId(result.trip.id)} />
                    <TextLink
                      label="Plan around this trip"
                      tint={color.ivory}
                      onPress={() => {
                        setPlannedTripId(result.trip.id);
                        toast(`${result.trip.city} is now in your planner`);
                        scrollToSection('plan');
                      }}
                    />
                  </View>
                </Reveal>
              </View>
            </View>
          ) : null}
        </View>
      </Container>
    </View>
  );
}
