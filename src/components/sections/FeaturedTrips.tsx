import { View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { TextLink } from '@/components/ui/Controls';
import { Reveal } from '@/components/ui/Motion';
import { Orb } from '@/components/ui/Orb';
import { Act, Scene, useAct } from '@/components/ui/Scene';
import { useToast } from '@/components/ui/Toast';
import { Body, Eyebrow, Label, Title } from '@/components/ui/Type';
import { categoryLabel } from '@/data/categories';
import { featuredTrips, type Trip } from '@/data/trips';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { filterTrips } from '@/lib/planner';
import { savedFromTrip, useCollector } from '@/state/CollectorContext';
import { color, css } from '@/theme/tokens';

/** Each trip is a street to walk down. Choosing a category leaves only the streets that suit it. */
export function FeaturedTrips() {
  const { category } = useCollector();
  const matches = filterTrips(category);
  return (
    <View id="trips" role="region" aria-labelledby="trips-title">
      {matches.map((trip, index) => (
        // The first scene keeps its key, so a new filter opens its photograph instead of cutting.
        <Scene key={index === 0 ? 'first' : trip.id} photo={trip.id} tone={{ bottom: 0.78, top: 0.42, flat: 0.08 }}>
          {index === 0 ? <Act length={1.3} clears><Heading count={matches.length} /></Act> : null}
          <View role="article" aria-labelledby={`trip-${trip.id}`}>
            <Act length={1.9}><Street trip={trip} reverse={index % 2 === 1} /></Act>
          </View>
        </Scene>
      ))}
    </View>
  );
}

function Heading({ count }: { count: number }) {
  const { isPhone } = useBreakpoint();
  const { category, setCategory } = useCollector();
  const { stage } = useAct();
  const present = stage === 'shown';
  return (
    <>
      <View />
      <Title id="trips-title" level={2} size="giant" split lines={['Go where the', 'good finds are.']} rise={stage} />
      <View style={{ flexDirection: isPhone ? 'column' : 'row', alignItems: isPhone ? 'flex-start' : 'flex-end', justifyContent: 'space-between', gap: 20 }}>
        <Reveal show={present} delay={300}><Body large tint={color.ivory}>Explore sample journeys shaped around the things collectors love.</Body></Reveal>
        <Reveal show={present} delay={400} style={{ maxWidth: 340 }}>
          <View aria-live="polite">
            <Label tint={color.ivory}>
              {category
                ? `${categoryLabel(category)}: ${count} of ${featuredTrips.length} sample trips`
                : 'Sample demo data. The cities are real, but these routes and stops are not.'}
            </Label>
          </View>
          {category ? <TextLink label="Show all trips" size={15} tint={color.ivory} onPress={() => setCategory(null)} /> : null}
        </Reveal>
      </View>
    </>
  );
}

function Street({ trip, reverse }: { trip: Trip; reverse: boolean }) {
  const { isPhone, isDesktop } = useBreakpoint();
  const reduced = useReducedMotion();
  const { setOpenTripId, isSaved, toggleSaved } = useCollector();
  const toast = useToast();
  const { stage, held } = useAct();
  const present = stage === 'shown';
  const entry = savedFromTrip(trip);
  const saved = isSaved(entry.id);

  // The city's name goes by like a sign seen while walking.
  const pass = useAnimatedStyle(() => ({
    transform: [{ translateX: reduced ? '0%' : (`${interpolate(held.value, [0, 1], reverse ? [-15, 15] : [15, -15])}%` as `${number}%`) }],
  }));

  return (
    <>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 24 }}>
        <Reveal show={present} from="still"><Eyebrow>{`SAMPLE TRIP, ${trip.length.toUpperCase()}`}</Eyebrow></Reveal>
        {isPhone ? null : <Reveal show={present} from="still" delay={120}><Label tint={color.ivory}>{`Suits ${trip.categories.map((id) => categoryLabel(id).toLowerCase()).join(', ')}`}</Label></Reveal>}
      </View>
      <Animated.View style={pass}>
        <Title id={`trip-${trip.id}`} level={3} size="mega" lines={[trip.city]} rise={stage} style={css({ whiteSpace: 'nowrap', textAlign: 'center' })} />
      </Animated.View>
      <View style={{ flexDirection: isPhone ? 'column' : reverse && isDesktop ? 'row-reverse' : 'row', alignItems: isPhone ? 'flex-start' : 'flex-end', justifyContent: 'space-between', gap: 28 }}>
        <Reveal show={present} delay={300} style={{ gap: 8 }}>
          <Title level={3} size="small" lines={[trip.theme]} />
          <Body large tint={color.ivory}>{trip.copy}</Body>
        </Reveal>
        <Reveal show={present} delay={420} style={{ flexDirection: 'row', gap: 12 }}>
          <Orb
            label={saved ? 'Saved' : 'Save'}
            hint={`Save ${trip.city}`}
            on={saved}
            size={isPhone ? 108 : 132}
            onPress={() => toast(toggleSaved(entry) ? `${trip.city} saved to your collection` : `${trip.city} removed from your saved trips`)}
          />
          <Orb solid label="View trip" hint={`View trip: ${trip.city}`} size={isPhone ? 108 : 132} onPress={() => setOpenTripId(trip.id)} />
        </Reveal>
      </View>
    </>
  );
}
