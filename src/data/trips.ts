import type { CategoryId } from './categories.ts';

export type TripId = 'tokyo' | 'paris' | 'new-york';

export type Trip = {
  id: TripId;
  city: string;
  theme: string;
  copy: string;
  primary: CategoryId;
  /** Every category this fictional route is tagged with, used by the filters. */
  categories: CategoryId[];
  /** Words a visitor might type to mean this place. */
  aliases: string[];
  length: string;
  summary: string;
  days: { title: string; stops: { label: string; detail: string }[] }[];
};

// Fictional placeholders. No stop here refers to a real shop, seller, or event.
export const trips: Trip[] = [
  {
    id: 'tokyo',
    city: 'Tokyo',
    theme: 'Retro game trail',
    copy: 'A sample route through game shops, collectible corners, and nostalgic finds.',
    primary: 'retro-games',
    categories: ['retro-games', 'vintage-toys', 'watches'],
    aliases: ['tokyo', 'japan'],
    length: '2 sample days',
    summary: 'Two game stops, a toy corner, and a slow last browse.',
    days: [
      {
        title: 'Cartridges first',
        stops: [
          { label: 'Game stop 01', detail: 'Start with loose cartridges while your eyes are fresh.' },
          { label: 'Toy corner 01', detail: 'Wind-up shelves and odd little figures.' },
          { label: 'Noodle break', detail: 'Compare notes before the afternoon.' },
        ],
      },
      {
        title: 'One more shelf',
        stops: [
          { label: 'Game stop 02', detail: 'Handhelds, manuals, and boxed oddities.' },
          { label: 'Final browse', detail: 'Go back for the one you kept thinking about.' },
        ],
      },
    ],
  },
  {
    id: 'paris',
    city: 'Paris',
    theme: 'Antiques and vintage',
    copy: 'A sample weekend shaped around old objects, market wandering, and unexpected discoveries.',
    primary: 'antiques',
    categories: ['antiques', 'watches', 'records'],
    aliases: ['paris', 'france'],
    length: '2 sample days',
    summary: 'A morning market, a clock counter, and an unplanned street.',
    days: [
      {
        title: 'Market morning',
        stops: [
          { label: 'Market stop 01', detail: 'Arrive early and walk the whole row before you buy.' },
          { label: 'Clock counter 01', detail: 'Travel clocks, watch parts, and small brass things.' },
          { label: 'Coffee break', detail: 'Wrap anything fragile here.' },
        ],
      },
      {
        title: 'Follow the side streets',
        stops: [
          { label: 'Record crate 01', detail: 'Two crates, no order, plenty of patience.' },
          { label: 'Open hour', detail: 'Nothing planned. Turn where it looks interesting.' },
        ],
      },
    ],
  },
  {
    id: 'new-york',
    city: 'New York',
    theme: 'Cards and comics',
    copy: 'A sample collector day with comic stops, card browsing, and time to explore.',
    primary: 'comics',
    categories: ['comics', 'trading-cards', 'records', 'vintage-toys'],
    aliases: ['new york', 'nyc', 'brooklyn', 'manhattan', 'usa', 'united states', 'america'],
    length: '1 sample day',
    summary: 'Back issues, a card table, and an hour with no plan.',
    days: [
      {
        title: 'Back issues to card tables',
        stops: [
          { label: 'Comic stop 01', detail: 'Bring your list of missing issue numbers.' },
          { label: 'Card table 01', detail: 'Browse singles by set, then by favourite.' },
          { label: 'Lunch counter', detail: 'Sleeve the morning’s finds.' },
          { label: 'Comic stop 02', detail: 'Bargain boxes, best taken slowly.' },
          { label: 'Free hour', detail: 'Leave it empty and see what turns up.' },
        ],
      },
    ],
  },
];

export function getTrip(id: TripId): Trip {
  const trip = trips.find((candidate) => candidate.id === id);
  if (!trip) throw new Error(`Unknown trip: ${id}`);
  return trip;
}
