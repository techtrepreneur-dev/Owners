import type { mediaItemType } from "@/utils/types";

// A property's mediaUrls is a JSON string of [{ key, mediaType }]; the first item is the cover.
export const parseMedia = (mediaUrls?: string | null): mediaItemType[] => {
  if (!mediaUrls) return [];
  try {
    const parsed = JSON.parse(mediaUrls);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};
