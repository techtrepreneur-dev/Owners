import { create } from "zustand";

// Search filters shared by the filter bar, the full filters panel, the listings and the map.
export type FiltersState = {
  location: string;
  beds: string;
  baths: string;
  propertyType: string;
  amenities: string[];
  availableFrom: string;
  priceRange: [number, number] | [null, null];
  squareFeet: [number, number] | [null, null];
  /** [longitude, latitude] */
  coordinates: [number, number];
};

export const initialFilters: FiltersState = {
  location: "Ibadan",
  beds: "any",
  baths: "any",
  propertyType: "any",
  amenities: [],
  availableFrom: "any",
  priceRange: [null, null],
  squareFeet: [null, null],
  coordinates: [3.947, 7.3775],
};

type SearchFiltersState = {
  filters: FiltersState;
  isFiltersFullOpen: boolean;
  viewMode: "grid" | "list";
  setFilters: (filters: Partial<FiltersState>) => void;
  resetFilters: () => void;
  toggleFiltersFullOpen: () => void;
  setViewMode: (viewMode: "grid" | "list") => void;
};

export const useSearchFiltersStore = create<SearchFiltersState>((set) => ({
  filters: initialFilters,
  isFiltersFullOpen: false,
  viewMode: "grid",
  setFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),
  resetFilters: () => set({ filters: initialFilters }),
  toggleFiltersFullOpen: () => set((state) => ({ isFiltersFullOpen: !state.isFiltersFullOpen })),
  setViewMode: (viewMode) => set({ viewMode }),
}));
