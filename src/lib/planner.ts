import { categoryLabel, type CategoryId } from '../data/categories.ts';
import type { WishlistItem } from '../data/samples.ts';
import { featuredTrips, trips, type Trip } from '../data/trips.ts';

export type SearchQuery = { destination: string; category: CategoryId | null };

export type SearchResult = { trip: Trip; reason: string };

/** Homepage trips tagged with a category. No category keeps them all. */
export function filterTrips(category: CategoryId | null): Trip[] {
  if (!category) return featuredTrips;
  return featuredTrips.filter((trip) => trip.categories.includes(category));
}

function tripForPlace(place: string): Trip | undefined {
  const words = ` ${place.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;
  return trips.find((trip) => trip.aliases.some((alias) => words.includes(` ${alias} `)));
}

function bestTripForCategory(category: CategoryId): Trip {
  const matches = filterTrips(category);
  return matches.find((trip) => trip.primary === category) ?? matches[0];
}

/** Picks a sample trip for the search form and says honestly why it was picked. */
export function findTrip({ destination, category }: SearchQuery): SearchResult {
  const place = destination.trim();
  const placeTrip = place ? tripForPlace(place) : undefined;
  const wanted = category ? categoryLabel(category).toLowerCase() : null;

  if (placeTrip) {
    if (category && !placeTrip.categories.includes(category)) {
      return {
        trip: placeTrip,
        reason: `Our ${placeTrip.city} sample leans towards ${categoryLabel(placeTrip.primary).toLowerCase()}, so bring your ${wanted} list along too.`,
      };
    }
    return { trip: placeTrip, reason: `This is the sample trip we have for ${placeTrip.city}.` };
  }

  const trip = category ? bestTripForCategory(category) : featuredTrips[0];
  if (place) {
    const link = wanted ? `This one suits ${wanted} instead.` : 'Here is another direction to consider.';
    return { trip, reason: `There is no sample trip for “${place}” in this demo. ${link}` };
  }
  if (wanted) return { trip, reason: `A sample trip that suits ${wanted}.` };
  return { trip, reason: 'You left it open, so here is a place to start.' };
}

export type Itinerary = {
  /** How many wishlist items the trip is tagged for. */
  matched: number;
  stops: { time: string; label: string; detail: string; items: string[] }[];
};

const leads: Record<CategoryId, { label: string; detail: string }> = {
  watches: { label: 'Watch counter 01', detail: 'Ask to see it opened and running.' },
  records: { label: 'Record crates 01', detail: 'Flip slowly and check both sides.' },
  comics: { label: 'Comic shop 01', detail: 'Start with the back-issue boxes.' },
  antiques: { label: 'Market row 01', detail: 'Walk the whole row before you decide.' },
  toys: { label: 'Toy cabinet 01', detail: 'Check paint, keys, and moving parts.' },
  games: { label: 'Game shop 01', detail: 'Look through loose shelves before boxed ones.' },
};

const hours = ['09:30', '11:00', '13:30', '15:00', '16:30', '18:00', '19:30'];

/** One demo day: arrive, one stop per kind of thing on the wishlist, lunch in the middle, an open hour to finish. */
export function buildItinerary(trip: Trip, wishlist: WishlistItem[]): Itinerary {
  const byCategory = new Map<CategoryId, string[]>();
  for (const { category, name } of wishlist) {
    byCategory.set(category, [...(byCategory.get(category) ?? []), name]);
  }
  // Things the trip suits come first, while there is plenty of day left.
  const kinds = [...byCategory.keys()].sort(
    (a, b) => Number(trip.categories.includes(b)) - Number(trip.categories.includes(a)),
  );
  const hunts = kinds.slice(0, 4).map((kind) => ({ ...leads[kind], items: byCategory.get(kind) ?? [] }));
  const middle = Math.ceil(hunts.length / 2);

  const stops = [
    { label: `Arrive in ${trip.city}`, detail: 'Drop your bag and get your bearings on foot.', items: [] },
    ...hunts.slice(0, middle),
    { label: 'Lunch, unhurried', detail: 'Write down what you saw before you forget where.', items: [] },
    ...hunts.slice(middle),
    { label: 'Open hour', detail: 'Left empty on purpose.', items: [] },
  ].map((stop, index) => ({ time: hours[index], ...stop }));

  return { matched: wishlist.filter((item) => trip.categories.includes(item.category)).length, stops };
}
