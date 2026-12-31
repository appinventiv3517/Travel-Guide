import type { CategoryId } from './categories.ts';
import type { TripId } from './trips.ts';

export type ArtId = CategoryId | 'clock' | 'book' | 'robot';

export type WishlistItem = { id: string; name: string; category: CategoryId; art?: ArtId };

export const sampleWishlist: WishlistItem[] = [
  { id: 'wish-clock', name: 'A brass travel clock', category: 'antiques', art: 'clock' },
  { id: 'wish-book', name: 'A first-edition fantasy book', category: 'unexpected', art: 'book' },
  { id: 'wish-robot', name: 'A hand-painted toy robot', category: 'vintage-toys', art: 'robot' },
];

export type Find = {
  id: string;
  name: string;
  category: CategoryId;
  art: ArtId;
  tripId: TripId;
  note: string;
  found: boolean;
};

export const sampleFinds: Find[] = [
  {
    id: 'find-handheld',
    name: 'Mint-green handheld game',
    category: 'retro-games',
    art: 'retro-games',
    tripId: 'tokyo',
    note: 'Battery door is missing. I like it more for that.',
    found: true,
  },
  {
    id: 'find-clock',
    name: 'Folding travel clock',
    category: 'antiques',
    art: 'clock',
    tripId: 'paris',
    note: 'Ticks loudly. Ask about the little leather case.',
    found: false,
  },
  {
    id: 'find-comic',
    name: 'Space-pirate comic, issue 7',
    category: 'comics',
    art: 'comics',
    tripId: 'new-york',
    note: 'Only need 4 and 9 now!',
    found: true,
  },
  {
    id: 'find-robot',
    name: 'Tin wind-up robot',
    category: 'vintage-toys',
    art: 'robot',
    tripId: 'tokyo',
    note: 'Walks in circles. Look for the yellow one next time.',
    found: false,
  },
];

export type MapStop = {
  id: string;
  title: string;
  label: string;
  detail: string;
  time: string;
  /** Position on the illustrated map, as a fraction of its width and height. */
  wide: [number, number];
  tall: [number, number];
};

export const mapStops: MapStop[] = [
  {
    id: 'start',
    title: 'Start here',
    label: 'Trailhead',
    detail: 'Check your list, pack a tote bag, and pick the one thing you would love to find.',
    time: 'Morning',
    wide: [0.1, 0.72],
    tall: [0.24, 0.1],
  },
  {
    id: 'market',
    title: 'Market stop',
    label: 'Market stop 01',
    detail: 'Walk every row once before you buy. The second lap is where the good stuff shows up.',
    time: 'Late morning',
    wide: [0.29, 0.3],
    tall: [0.72, 0.27],
  },
  {
    id: 'shop',
    title: 'Curious shop',
    label: 'Shop stop 02',
    detail: 'Small room, tall shelves. Look up, look under, and ask what is in the back.',
    time: 'Midday',
    wide: [0.5, 0.66],
    tall: [0.28, 0.47],
  },
  {
    id: 'coffee',
    title: 'Coffee break',
    label: 'Pause point 03',
    detail: 'Sit down, wrap the fragile things, and write down where each one came from.',
    time: 'Afternoon',
    wide: [0.69, 0.27],
    tall: [0.74, 0.66],
  },
  {
    id: 'final',
    title: 'Final browse',
    label: 'Last stop 04',
    detail: 'One more pass for the piece you have not stopped thinking about since lunch.',
    time: 'Early evening',
    wide: [0.89, 0.62],
    tall: [0.32, 0.88],
  },
];
