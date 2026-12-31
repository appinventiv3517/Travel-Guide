import { createContext, use, useMemo, useRef, useState, type ReactNode } from 'react';

import type { CategoryId } from '@/data/categories';
import { sampleFinds, sampleWishlist, type Find, type WishlistItem } from '@/data/samples';
import type { Trip, TripId } from '@/data/trips';

export type SavedPlan = { id: string; title: string; detail: string; tripId?: TripId };

type CollectorState = {
  category: CategoryId | null;
  setCategory: (category: CategoryId | null) => void;
  saved: SavedPlan[];
  isSaved: (id: string) => boolean;
  /** Saves or removes a plan and returns whether it is saved afterwards. */
  toggleSaved: (plan: SavedPlan) => boolean;
  wishlist: WishlistItem[];
  addWish: (name: string, category: CategoryId) => void;
  removeWish: (id: string) => void;
  finds: Find[];
  toggleFound: (id: string) => void;
  openTripId: TripId | null;
  setOpenTripId: (id: TripId | null) => void;
};

const CollectorContext = createContext<CollectorState | null>(null);

export const tripPlan = (trip: Trip): SavedPlan => ({
  id: `trip-${trip.id}`,
  title: `${trip.city}: ${trip.theme}`,
  detail: trip.length,
  tripId: trip.id,
});

/** Everything a visitor changes lives here, in memory. A page refresh starts the demo over. */
export function CollectorProvider({ children }: { children: ReactNode }) {
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [saved, setSaved] = useState<SavedPlan[]>([]);
  const [wishlist, setWishlist] = useState(sampleWishlist);
  const [finds, setFinds] = useState(sampleFinds);
  const [openTripId, setOpenTripId] = useState<TripId | null>(null);
  const nextWish = useRef(1);

  const value = useMemo<CollectorState>(() => {
    const isSaved = (id: string) => saved.some((plan) => plan.id === id);
    return {
      category,
      setCategory,
      saved,
      isSaved,
      toggleSaved: (plan) => {
        const saving = !isSaved(plan.id);
        setSaved((current) => {
          const others = current.filter((candidate) => candidate.id !== plan.id);
          return saving ? [...others, plan] : others;
        });
        return saving;
      },
      wishlist,
      addWish: (name, itemCategory) => {
        const id = `wish-added-${nextWish.current++}`;
        setWishlist((current) => [...current, { id, name, category: itemCategory }]);
      },
      removeWish: (id) => setWishlist((current) => current.filter((item) => item.id !== id)),
      finds,
      toggleFound: (id) =>
        setFinds((current) => current.map((find) => (find.id === id ? { ...find, found: !find.found } : find))),
      openTripId,
      setOpenTripId,
    };
  }, [category, saved, wishlist, finds, openTripId]);

  return <CollectorContext value={value}>{children}</CollectorContext>;
}

export function useCollector(): CollectorState {
  const value = use(CollectorContext);
  if (!value) throw new Error('useCollector must be used inside CollectorProvider');
  return value;
}
