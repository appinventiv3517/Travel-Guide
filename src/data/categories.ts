export type CategoryId =
  | 'trading-cards'
  | 'comics'
  | 'vintage-toys'
  | 'retro-games'
  | 'records'
  | 'antiques'
  | 'watches'
  | 'unexpected';

export type Category = { id: CategoryId; label: string };

export const categories: Category[] = [
  { id: 'trading-cards', label: 'Trading cards' },
  { id: 'comics', label: 'Comics' },
  { id: 'vintage-toys', label: 'Vintage toys' },
  { id: 'retro-games', label: 'Retro games' },
  { id: 'records', label: 'Records' },
  { id: 'antiques', label: 'Antiques' },
  { id: 'watches', label: 'Watches' },
  { id: 'unexpected', label: 'Something unexpected' },
];

export function categoryLabel(id: CategoryId): string {
  return categories.find((category) => category.id === id)?.label ?? id;
}
