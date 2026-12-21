import type { mediaItemType } from "@/utils/types";

// A property's mediaUrls is a JSON string of [{ key, mediaType, url }]; the first item is the cover.
// url is the full link the API adds; the page shows that and never builds links itself.
export const parseMedia = (mediaUrls?: string | null): mediaItemType[] => {
  if (!mediaUrls) return [];
  try {
    const parsed = JSON.parse(mediaUrls);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};
