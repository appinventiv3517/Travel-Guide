import type { CategoryId } from './categories.ts';

export type TripId = 'tokyo' | 'paris' | 'new-york' | 'lyon';

export type Trip = {
  /** Also the id of the trip's photograph. */
  id: TripId;
  city: string;
  theme: string;
  copy: string;
  primary: CategoryId;
  /** Every category this fictional trip is tagged with, used by the filters. */
  categories: CategoryId[];
  /** Words a visitor might type to mean this place. */
  aliases: string[];
  length: string;
  days: { title: string; stops: { label: string; detail: string }[] }[];
};

// Fictional placeholders. No stop here refers to a real shop, seller, or event.
export const trips: Trip[] = [
  {
    id: 'tokyo',
    city: 'Tokyo',
    theme: 'Retro and vintage finds',
    copy: 'Back-street shelves of cartridges, tin toys, and small mechanical things, with lantern-lit suppers in between.',
    primary: 'games',
    categories: ['games', 'toys', 'watches'],
    aliases: ['tokyo', 'japan'],
    length: '2 days',
    days: [
      {
        title: 'Cartridges first',
        stops: [
          { label: 'Game shop 01', detail: 'Start with loose cartridges while your eyes are fresh.' },
          { label: 'Toy cabinet 01', detail: 'Wind-up tin and odd little figures, three shelves deep.' },
          { label: 'Supper alley', detail: 'Compare notes over something hot.' },
        ],
      },
      {
        title: 'One more shelf',
        stops: [
          { label: 'Game shop 02', detail: 'Handhelds, manuals, and boxed oddities.' },
          { label: 'Final browse', detail: 'Go back for the one you kept thinking about.' },
        ],
      },
    ],
  },
  {
    id: 'paris',
    city: 'Paris',
    theme: 'Antiques and old objects',
    copy: 'A slow weekend of market tables, clock counters, and side streets that were not on the list.',
    primary: 'antiques',
    categories: ['antiques', 'watches', 'records'],
    aliases: ['paris', 'france'],
    length: '2 days',
    days: [
      {
        title: 'Market morning',
        stops: [
          { label: 'Market row 01', detail: 'Arrive early and walk the whole row before you buy.' },
          { label: 'Clock counter 01', detail: 'Travel clocks, watch parts, and small brass things.' },
          { label: 'Coffee', detail: 'Wrap anything fragile here.' },
        ],
      },
      {
        title: 'Side streets',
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
    theme: 'Comics, cards, and collector culture',
    copy: 'Back issues before lunch, card tables after, and one unplanned hour to see what turns up.',
    primary: 'comics',
    categories: ['comics', 'records', 'toys'],
    aliases: ['new york', 'nyc', 'brooklyn', 'manhattan', 'usa', 'united states', 'america'],
    length: '1 day',
    days: [
      {
        title: 'Back issues to card tables',
        stops: [
          { label: 'Comic shop 01', detail: 'Bring your list of missing issue numbers.' },
          { label: 'Card table 01', detail: 'Browse singles by set, then by favourite.' },
          { label: 'Lunch counter', detail: 'Sleeve the morning’s finds.' },
          { label: 'Comic shop 02', detail: 'Bargain boxes, best taken slowly.' },
          { label: 'Free hour', detail: 'Leave it empty and see what turns up.' },
        ],
      },
    ],
  },
  {
    id: 'lyon',
    city: 'Lyon',
    theme: 'The long way round',
    copy: 'Old lanes, covered passages, and a bookbinder’s window. A trip for people who would rather wander into things.',
    primary: 'antiques',
    categories: ['antiques', 'records', 'watches'],
    aliases: ['lyon'],
    length: '3 days',
    days: [
      {
        title: 'Arrive slowly',
        stops: [
          { label: 'Old lane 01', detail: 'Leave your bag, then walk without a map until supper.' },
          { label: 'Lamp-lit window', detail: 'Note what you want to come back for.' },
        ],
      },
      {
        title: 'Shelves and tables',
        stops: [
          { label: 'Bookbinder 01', detail: 'Ask to see the repairs. That is where the stories are.' },
          { label: 'Market row 01', detail: 'Brass, linen, and boxes of unsorted keys.' },
          { label: 'Long lunch', detail: 'Part of the plan, not a break from it.' },
        ],
      },
      {
        title: 'One last look',
        stops: [
          { label: 'Record crate 01', detail: 'A short stack, worth the climb.' },
          { label: 'Back to the window', detail: 'If you are still thinking about it, that is your answer.' },
        ],
      },
    ],
  },
];

/** The three trips on the homepage. Lyon has its own full-width feature. */
export const featuredTrips = trips.filter((trip) => trip.id !== 'lyon');

export function getTrip(id: TripId): Trip {
  const trip = trips.find((candidate) => candidate.id === id);
  if (!trip) throw new Error(`Unknown trip: ${id}`);
  return trip;
}
