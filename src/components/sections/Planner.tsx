import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { NeedleIcon, StarIcon } from '@/components/illustrations/Icons';
import { TripScene } from '@/components/illustrations/TripScene';
import { Button } from '@/components/ui/Button';
import { CategoryField, DateField, TextField } from '@/components/ui/Fields';
import { Ambient, Reveal } from '@/components/ui/Motion';
import { useToast } from '@/components/ui/Toast';
import { Body, Heading, TagText } from '@/components/ui/Type';
import { categoryLabel } from '@/data/categories';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { emptyRange, formatRange } from '@/lib/dates';
import { findRoute, type SearchResult } from '@/lib/planner';
import { tripPlan, useCollector } from '@/state/CollectorContext';
import { color, pageMax } from '@/theme/tokens';

type Printed = SearchResult & { key: number; dates: string; category: string };

/** The search form is a ticket. Submitting tears it off and prints a route underneath. */
export function Planner() {
  const { gutter, isDesktop, isPhone } = useBreakpoint();
  const { category, setCategory, setOpenTripId, toggleSaved, isSaved } = useCollector();
  const toast = useToast();
  const [destination, setDestination] = useState('');
  const [dates, setDates] = useState(emptyRange);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Printed | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const search = () => {
    if (loading) return;
    setLoading(true);
    // A short pause so the change is noticeable. Nothing is fetched.
    timer.current = setTimeout(() => {
      setResult((previous) => ({
        ...findRoute({ destination, category }),
        key: (previous?.key ?? 0) + 1,
        dates: formatRange(dates),
        category: category ? categoryLabel(category) : 'Any collection',
      }));
      setLoading(false);
    }, 850);
  };

  const plan = result ? tripPlan(result.trip) : null;
  const saved = plan ? isSaved(plan.id) : false;

  return (
    <View id="planner" role="region" aria-labelledby="planner-title" style={{ zIndex: 10, marginTop: -72, paddingHorizontal: gutter }}>
      <View style={{ width: '100%', maxWidth: pageMax, marginHorizontal: 'auto' }}>
        <Reveal from="up" delay={260} style={{ zIndex: 2 }}>
          <View style={styles.shadow}>
            <View role={'search' as never} style={[styles.ticket, isDesktop && { flexDirection: 'row' }]}>
              <View style={{ flex: 1, padding: isPhone ? 20 : 28, gap: 18, zIndex: 2 }}>
                <View style={{ gap: 2 }}>
                  <Heading id="planner-title" level={2} size="small">Where to next?</Heading>
                  <Body style={{ fontSize: 16 }}>Start with a place, a collection, or a little curiosity.</Body>
                </View>
                <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: 12, zIndex: 2 }}>
                  <View style={isDesktop && { flex: 1.25 }}>
                    <TextField
                      id="destination" label="Destination" placeholder="Where do you want to explore?"
                      value={destination} onChange={setDestination} onSubmit={search}
                    />
                  </View>
                  <View style={[{ zIndex: 3 }, isDesktop && { flex: 1 }]}>
                    <DateField id="dates" label="Dates" placeholder="Choose your dates" value={dates} onChange={setDates} />
                  </View>
                  <View style={[{ zIndex: 2 }, isDesktop && { flex: 1 }]}>
                    <CategoryField id="planner-category" label="Collecting" value={category} onChange={setCategory} />
                  </View>
                </View>
              </View>
              <View style={[styles.stub, isDesktop ? styles.stubSide : styles.stubBelow]}>
                <View style={[styles.bite, { left: -14, top: -14 }]} />
                <View style={[styles.bite, isDesktop ? { left: -14, bottom: -14 } : { right: -14, top: -14 }]} />
                <Button
                  label={loading ? 'Finding a route' : 'Find my route'}
                  variant="sunny"
                  loading={loading}
                  icon={<NeedleIcon size={20} tint={color.ink} />}
                  onPress={search}
                  wide={!isDesktop}
                  style={isDesktop && { alignSelf: 'center' }}
                />
              </View>
            </View>
          </View>
        </Reveal>

        <View aria-live="polite">
          {result && plan ? (
            <Reveal key={result.key} from="pin" duration={620} style={{ marginHorizontal: isPhone ? 8 : 28 }}>
              <View style={[styles.result, !isPhone && { flexDirection: 'row' }]}>
                <View style={isPhone ? { height: 170 } : { width: isDesktop ? 320 : 230, minHeight: 220 }}>
                  <TripScene id={result.trip.id} />
                </View>
                <View style={{ flex: 1, padding: isPhone ? 20 : 28, gap: 12 }}>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 18, rowGap: 4 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Ambient kind="spin" seconds={8}><StarIcon size={14} tint={color.cobalt} /></Ambient>
                      <TagText tint={color.cobalt}>Demo result</TagText>
                    </View>
                    <TagText tint={color.inkSoft}>{result.dates || 'Dates open'}</TagText>
                    <TagText tint={color.inkSoft}>{result.category}</TagText>
                  </View>
                  <Heading level={3} size="card">{`${result.trip.city}: ${result.trip.theme}`}</Heading>
                  <Body>{`${result.reason} ${result.trip.summary}`}</Body>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 4 }}>
                    <Button label="View trip" size="small" onPress={() => setOpenTripId(result.trip.id)} />
                    <Button
                      label={saved ? 'Saved' : 'Save trip'}
                      size="small"
                      variant="outline"
                      pressedState={saved}
                      onPress={() => toast(toggleSaved(plan) ? `${result.trip.city} saved to your trips` : `${result.trip.city} removed from your trips`)}
                    />
                  </View>
                </View>
              </View>
            </Reveal>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: { borderRadius: 16, boxShadow: '0 30px 50px -28px rgba(20,33,63,.55), 0 2px 4px rgba(20,33,63,.12)' },
  ticket: { borderRadius: 16, backgroundColor: color.card },
  stub: { backgroundColor: color.cobalt, alignItems: 'center', justifyContent: 'center' },
  stubSide: {
    width: 236, borderTopRightRadius: 16, borderBottomRightRadius: 16, borderLeftWidth: 3, borderStyle: 'dashed', borderColor: color.card,
  },
  stubBelow: {
    padding: 20, borderBottomLeftRadius: 16, borderBottomRightRadius: 16, borderTopWidth: 3, borderStyle: 'dashed', borderColor: color.card,
  },
  bite: { position: 'absolute', width: 26, height: 26, borderRadius: 13, backgroundColor: color.paper },
  result: {
    backgroundColor: '#FFFFFF', borderBottomLeftRadius: 14, borderBottomRightRadius: 14, overflow: 'hidden',
    boxShadow: '0 24px 40px -26px rgba(20,33,63,.5), inset 0 14px 14px -14px rgba(20,33,63,.45)',
  },
});
