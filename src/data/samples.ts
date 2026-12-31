import type { CategoryId } from './categories.ts';
import type { PhotoId } from './photos.ts';
import type { TripId } from './trips.ts';

export type WishlistItem = { id: string; name: string; category: CategoryId; photo: PhotoId };

export const sampleWishlist: WishlistItem[] = [
  { id: 'wish-clock', name: 'Brass travel clock', category: 'antiques', photo: 'clock' },
  { id: 'wish-book', name: 'First-edition fantasy book', category: 'antiques', photo: 'book' },
  { id: 'wish-console', name: 'Vintage game console', category: 'games', photo: 'console' },
];

export type Find = {
  id: string;
  name: string;
  category: CategoryId;
  photo: PhotoId;
  tripId: TripId;
  note: string;
  found: boolean;
};

export const sampleFinds: Find[] = [
  {
    id: 'find-watch',
    name: 'Silver pocket watch',
    category: 'watches',
    photo: 'pocket-watch',
    tripId: 'paris',
    note: 'Stopped at ten past four. I have decided to leave it that way.',
    found: true,
  },
  {
    id: 'find-robots',
    name: 'Pair of tin robots',
    category: 'toys',
    photo: 'toys',
    tripId: 'tokyo',
    note: 'One walks, one only thinks about it. Sold together or not at all.',
    found: false,
  },
  {
    id: 'find-record',
    name: 'Unmarked pressing',
    category: 'records',
    photo: 'pressing',
    tripId: 'new-york',
    note: 'Blank label, no sleeve notes. Play it before guessing.',
    found: false,
  },
];
