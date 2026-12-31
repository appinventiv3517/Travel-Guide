import { categoryLabel, type CategoryId } from '../data/categories.ts';
import type { WishlistItem } from '../data/samples.ts';
import { trips, type Trip } from '../data/trips.ts';

export type SearchQuery = { destination: string; category: CategoryId | null };

export type SearchResult = { trip: Trip; reason: string };

/** Trips tagged with a category. No category, or "Something unexpected", keeps every trail open. */
export function filterTrips(category: CategoryId | null): Trip[] {
  if (!category || category === 'unexpected') return trips;
  return trips.filter((trip) => trip.categories.includes(category));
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
export function findRoute({ destination, category }: SearchQuery): SearchResult {
  const place = destination.trim();
  const placeTrip = place ? tripForPlace(place) : undefined;
  const wantsCategory = category !== null && category !== 'unexpected';

  if (placeTrip) {
    if (wantsCategory && !placeTrip.categories.includes(category)) {
      return {
        trip: placeTrip,
        reason: `Our ${placeTrip.city} sample leans towards ${categoryLabel(placeTrip.primary).toLowerCase()}, so bring your ${categoryLabel(category).toLowerCase()} list along too.`,
      };
    }
    return { trip: placeTrip, reason: `This is the sample route we have for ${placeTrip.city}.` };
  }

  const trip = category ? bestTripForCategory(category) : trips[0];
  if (place) {
    const link = wantsCategory
      ? `This one fits ${categoryLabel(category).toLowerCase()} instead.`
      : 'Here is another trail to try instead.';
    return { trip, reason: `There is no sample route for “${place}” in this demo. ${link}` };
  }
  if (wantsCategory) {
    return { trip, reason: `A sample route that fits ${categoryLabel(category).toLowerCase()}.` };
  }
  return { trip, reason: 'You left it open, so here is a place to start.' };
}

export type WishlistRoute = {
  trip: Trip;
  matched: number;
  stops: { itemId: string; itemName: string; label: string; detail: string }[];
};

const leads: Record<CategoryId, { label: string; detail: string }> = {
  'trading-cards': { label: 'Card table', detail: 'Browse singles, then ask about binders.' },
  comics: { label: 'Comic stop', detail: 'Start with the back-issue boxes.' },
  'vintage-toys': { label: 'Toy corner', detail: 'Check paint, keys, and moving parts.' },
  'retro-games': { label: 'Game stop', detail: 'Look through loose shelves before boxed ones.' },
  records: { label: 'Record crate', detail: 'Flip slowly and check both sides.' },
  antiques: { label: 'Market stop', detail: 'Walk the whole row before you decide.' },
  watches: { label: 'Clock counter', detail: 'Ask to see it opened and running.' },
  unexpected: { label: 'Curious shop', detail: 'No plan here. Follow the odd shelf.' },
};

/** Builds a demo route: the trip covering most of the list, plus one fictional stop per item. */
export function buildWishlistRoute(items: WishlistItem[]): WishlistRoute | null {
  if (items.length === 0) return null;

  const score = (trip: Trip) => items.filter((item) => trip.categories.includes(item.category)).length;
  const primaryScore = (trip: Trip) => items.filter((item) => item.category === trip.primary).length;
  const trip = [...trips].sort((a, b) => score(b) - score(a) || primaryScore(b) - primaryScore(a))[0];

  const seen = new Map<CategoryId, number>();
  const stops = items.map((item) => {
    const count = (seen.get(item.category) ?? 0) + 1;
    seen.set(item.category, count);
    const lead = leads[item.category];
    return {
      itemId: item.id,
      itemName: item.name,
      label: `${lead.label} ${String(count).padStart(2, '0')}`,
      detail: lead.detail,
    };
  });

  return { trip, matched: score(trip), stops };
}
