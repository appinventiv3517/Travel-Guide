import type { PhotoId } from './photos.ts';

export type CategoryId = 'watches' | 'records' | 'comics' | 'antiques' | 'toys' | 'games';

/** Each category shares its id with the photograph that represents it. */
export type Category = { id: CategoryId & PhotoId; label: string };

export const categories: Category[] = [
  { id: 'watches', label: 'Vintage watches' },
  { id: 'records', label: 'Records' },
  { id: 'comics', label: 'Comics and cards' },
  { id: 'antiques', label: 'Antiques' },
  { id: 'toys', label: 'Vintage toys' },
  { id: 'games', label: 'Retro games' },
];

export function categoryLabel(id: CategoryId): string {
  return categories.find((category) => category.id === id)?.label ?? id;
}
