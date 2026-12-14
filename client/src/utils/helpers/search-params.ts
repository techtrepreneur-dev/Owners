import type { FiltersState } from "@/store/search/useSearchFiltersStore";
import type { propertySearchParams } from "@/utils/types";

// The search filters as GET /properties query params.
export const filtersToSearchParams = (filters: FiltersState): propertySearchParams => {
  const [priceMin, priceMax] = filters.priceRange;
  const [squareFeetMin, squareFeetMax] = filters.squareFeet;
  const [longitude, latitude] = filters.coordinates ?? [];

  return {
    beds: filters.beds,
    baths: filters.baths,
    propertyType: filters.propertyType,
    amenities: filters.amenities.length ? filters.amenities.join(",") : undefined,
    priceMin: priceMin ?? undefined,
    priceMax: priceMax ?? undefined,
    squareFeetMin: squareFeetMin ?? undefined,
    squareFeetMax: squareFeetMax ?? undefined,
    // [0, 0] means "anywhere"
    ...(longitude || latitude ? { longitude, latitude } : {}),
  };
};
