import type { CategoryId } from './categories.ts';

// Cut-out photographs from Adobe Stock's free collection, exported to public/objects.
export const objects = {
  watch: { width: 535, height: 921, alt: 'A silver pocket watch on a chain' },
  record: { width: 866, height: 640, alt: 'A record sliding out of its sleeve' },
  cards: { width: 864, height: 860, alt: 'Four worn playing cards, all aces' },
  vase: { width: 446, height: 1000, alt: 'A pale blue glass vase painted with flowers' },
  rocket: { width: 1000, height: 443, alt: 'A red tin rocket car with a driver' },
  joystick: { width: 929, height: 933, alt: 'A joystick with a round red handle' },
  clock: { width: 775, height: 1000, alt: 'A yellow alarm clock with rusted brass bells' },
  book: { width: 573, height: 733, alt: 'A dark red leather-bound book' },
  camera: { width: 1000, height: 605, alt: 'A rangefinder camera' },
  robots: { width: 1000, height: 902, alt: 'Two tin robots, one blue and one silver' },
} as const;

export type ObjectId = keyof typeof objects;

export const objectUrl = (id: ObjectId) => `/objects/${id}.webp`;

/** The object that stands for each category, and for anything a visitor adds to it. */
export const categoryObject: Record<CategoryId, ObjectId> = {
  watches: 'watch',
  records: 'record',
  comics: 'cards',
  antiques: 'vase',
  toys: 'rocket',
  games: 'joystick',
};
