import type { CategoryId } from './categories.ts';
import type { ObjectId } from './objects.ts';
import type { TripId } from './trips.ts';

export type WishlistItem = { id: string; name: string; category: CategoryId; object: ObjectId };

export const sampleWishlist: WishlistItem[] = [
  { id: 'wish-clock', name: 'Brass travel clock', category: 'antiques', object: 'clock' },
  { id: 'wish-book', name: 'First-edition fantasy book', category: 'antiques', object: 'book' },
  { id: 'wish-console', name: 'Vintage game console', category: 'games', object: 'joystick' },
];

export type Find = WishlistItem & { tripId: TripId; note: string; found: boolean };

export const sampleFinds: Find[] = [
  {
    id: 'find-watch', name: 'Silver pocket watch', category: 'watches', object: 'watch', tripId: 'paris', found: true,
    note: 'Stopped at ten past ten. I have decided to leave it that way.',
  },
  {
    id: 'find-robots', name: 'Pair of tin robots', category: 'toys', object: 'robots', tripId: 'tokyo', found: false,
    note: 'One walks, one only thinks about it. Sold together or not at all.',
  },
  {
    id: 'find-record', name: 'Unmarked pressing', category: 'records', object: 'record', tripId: 'new-york', found: false,
    note: 'No title anywhere on the sleeve. Play it before guessing.',
  },
  {
    id: 'find-camera', name: 'Rangefinder camera', category: 'antiques', object: 'camera', tripId: 'lyon', found: true,
    note: 'Still had half a roll in it. Getting that developed is the next trip.',
  },
  {
    id: 'find-aces', name: 'Four loose aces', category: 'comics', object: 'cards', tripId: 'new-york', found: false,
    note: 'The other forty-eight are out there somewhere.',
  },
];
