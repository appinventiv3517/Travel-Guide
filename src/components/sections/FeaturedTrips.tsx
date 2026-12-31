import { View } from 'react-native';

import { Button, TextLink } from '@/components/ui/Controls';
import { Act, Scene, Words } from '@/components/ui/Scene';
import { useToast } from '@/components/ui/Toast';
import { Label } from '@/components/ui/Type';
import { categoryLabel } from '@/data/categories';
import { featuredTrips, type Trip } from '@/data/trips';
import { filterTrips } from '@/lib/planner';
import { savedFromTrip, useCollector } from '@/state/CollectorContext';
import { color } from '@/theme/tokens';

/** Each trip is a street to walk down. Choosing a category leaves only the streets that suit it. */
export function FeaturedTrips() {
  const { category, setCategory } = useCollector();
  const matches = filterTrips(category);
  return (
    <View id="trips" role="region" aria-labelledby="trips-title">
      {matches.map((trip, index) => (
        // The first scene keeps its key, so a new filter dissolves its photograph instead of cutting.
        <Scene key={index === 0 ? 'first' : trip.id} photo={trip.id}>
          {index === 0 ? (
            <Act length={1.3} clears>
              <Words id="trips-title" title="Go where the good finds are." text="Explore sample journeys shaped around the things collectors love.">
                <View style={{ maxWidth: 420 }}>
                  <View aria-live="polite">
                    <Label tint={color.ivory} style={{ fontSize: 15, lineHeight: 22 }}>
                      {category
                        ? `${categoryLabel(category)}: ${matches.length} of ${featuredTrips.length} sample trips`
                        : 'Sample demo data. The cities are real, but these routes and stops are not.'}
                    </Label>
                  </View>
                  {category ? <TextLink label="Show all trips" size={15} tint={color.ivory} onPress={() => setCategory(null)} /> : null}
                </View>
              </Words>
            </Act>
          ) : null}
          <TripAct trip={trip} side={index % 2 ? 'right' : 'left'} />
        </Scene>
      ))}
    </View>
  );
}

function TripAct({ trip, side }: { trip: Trip; side: 'left' | 'right' }) {
  const { setOpenTripId, isSaved, toggleSaved } = useCollector();
  const toast = useToast();
  const entry = savedFromTrip(trip);
  const saved = isSaved(entry.id);
  return (
    <View role="article" aria-labelledby={`trip-${trip.id}`}>
      <Act length={1.6}>
        <Words
          id={`trip-${trip.id}`}
          level={3}
          size="hero"
          eyebrow={`SAMPLE TRIP, ${trip.length.toUpperCase()}`}
          title={trip.city}
          text={`${trip.theme}. ${trip.copy}`}
          side={side}
        >
          <View style={{ gap: 14 }}>
            <Label tint={color.ivory} style={{ fontSize: 15, lineHeight: 22 }}>{`Suits ${trip.categories.map((id) => categoryLabel(id).toLowerCase()).join(', ')}`}</Label>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              <Button label="View trip" hint={`View trip: ${trip.city}`} onPress={() => setOpenTripId(trip.id)} />
              <Button
                label={saved ? 'Saved' : 'Save'}
                hint={`Save ${trip.city}`}
                variant="lineLight"
                on={saved}
                onPress={() => toast(toggleSaved(entry) ? `${trip.city} saved to your collection` : `${trip.city} removed from your saved trips`)}
              />
            </View>
          </View>
        </Words>
      </Act>
    </View>
  );
}
