import { createContext, use, useMemo, useRef, useState, type ReactNode } from 'react';

import type { CategoryId } from '@/data/categories';
import { categoryObject } from '@/data/objects';
import { sampleFinds, sampleWishlist, type Find, type WishlistItem } from '@/data/samples';
import type { Trip, TripId } from '@/data/trips';

export type SavedTrip = { id: string; title: string; detail: string; tripId: TripId };

type CollectorState = {
  category: CategoryId | null;
  setCategory: (category: CategoryId | null) => void;
  saved: SavedTrip[];
  isSaved: (id: string) => boolean;
  /** Saves or removes a trip and returns whether it is saved afterwards. */
  toggleSaved: (trip: SavedTrip) => boolean;
  wishlist: WishlistItem[];
  addWish: (name: string, category: CategoryId) => void;
  removeWish: (id: string) => void;
  /** Moves a wishlist item into the collection as found on the planned trip. */
  foundWish: (id: string) => void;
  finds: Find[];
  toggleFound: (id: string) => void;
  plannedTripId: TripId;
  setPlannedTripId: (id: TripId) => void;
  openTripId: TripId | null;
  setOpenTripId: (id: TripId | null) => void;
};

const CollectorContext = createContext<CollectorState | null>(null);

export const savedFromTrip = (trip: Trip): SavedTrip => ({
  id: `trip-${trip.id}`,
  title: trip.city,
  detail: trip.theme,
  tripId: trip.id,
});

export const savedFromPlan = (trip: Trip): SavedTrip => ({
  id: `plan-${trip.id}`,
  title: `${trip.city}, planned around your list`,
  detail: 'Your sample itinerary',
  tripId: trip.id,
});

/** Everything a visitor changes lives here, in memory. A page refresh starts the demo over. */
export function CollectorProvider({ children }: { children: ReactNode }) {
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [saved, setSaved] = useState<SavedTrip[]>([]);
  const [wishlist, setWishlist] = useState(sampleWishlist);
  const [finds, setFinds] = useState(sampleFinds);
  const [plannedTripId, setPlannedTripId] = useState<TripId>('paris');
  const [openTripId, setOpenTripId] = useState<TripId | null>(null);
  const nextWish = useRef(1);

  const value = useMemo<CollectorState>(() => {
    const isSaved = (id: string) => saved.some((trip) => trip.id === id);
    const removeWish = (id: string) => setWishlist((current) => current.filter((item) => item.id !== id));
    return {
      category,
      setCategory,
      saved,
      isSaved,
      toggleSaved: (trip) => {
        const saving = !isSaved(trip.id);
        setSaved((current) => {
          const others = current.filter((candidate) => candidate.id !== trip.id);
          return saving ? [...others, trip] : others;
        });
        return saving;
      },
      wishlist,
      addWish: (name, itemCategory) => {
        const id = `wish-added-${nextWish.current++}`;
        setWishlist((current) => [...current, { id, name, category: itemCategory, object: categoryObject[itemCategory] }]);
      },
      removeWish,
      foundWish: (id) => {
        const item = wishlist.find((candidate) => candidate.id === id);
        if (!item) return;
        removeWish(id);
        setFinds((current) => [
          { ...item, id: `find-${id}`, tripId: plannedTripId, note: 'Moved here from your wishlist.', found: true },
          ...current,
        ]);
      },
      finds,
      toggleFound: (id) =>
        setFinds((current) => current.map((find) => (find.id === id ? { ...find, found: !find.found } : find))),
      plannedTripId,
      setPlannedTripId,
      openTripId,
      setOpenTripId,
    };
  }, [category, saved, wishlist, finds, plannedTripId, openTripId]);

  return <CollectorContext value={value}>{children}</CollectorContext>;
}

export function useCollector(): CollectorState {
  const value = use(CollectorContext);
  if (!value) throw new Error('useCollector must be used inside CollectorProvider');
  return value;
}
