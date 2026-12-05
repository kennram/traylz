import { create } from 'zustand';

export interface FavoritesState {
  favoriteTrailIds: string[];
  activeTrailId: string;
  isFavorite: (trailId: string) => boolean;
  toggleFavorite: (trailId: string) => boolean;
  setActiveTrail: (trailId: string) => void;
}

export const useFavoritesStore = create<FavoritesState>((set, get) => ({
  favoriteTrailIds: ['trail_joyce_ulysses'],
  activeTrailId: 'trail_joyce_ulysses',

  isFavorite: (trailId: string) => {
    return get().favoriteTrailIds.includes(trailId);
  },

  toggleFavorite: (trailId: string) => {
    const current = get().favoriteTrailIds;
    const exists = current.includes(trailId);
    if (exists) {
      set({ favoriteTrailIds: current.filter((id) => id !== trailId) });
      return false; // Removed
    } else {
      set({ favoriteTrailIds: [...current, trailId] });
      return true; // Added
    }
  },

  setActiveTrail: (trailId: string) => {
    set({ activeTrailId: trailId });
  },
}));
