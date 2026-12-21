import { R2_PUBLIC_URL } from "../constants.js";

// A property's photos and videos are uploaded straight to R2 (see mediaControllers.ts).
// Property.mediaUrls keeps them as a JSON string, like before:
//   [{ "key": "images/<uuid>.jpg", "mediaType": "image" }, { "key": "videos/<uuid>.mp4", "mediaType": "video" }]
// The first one is the cover photo.

export type MediaItem = { key: string; mediaType: "image" | "video" };

// keys made by mediaControllers.ts: images/<uuid>.<ext> or videos/<uuid>.<ext>
export const MEDIA_KEY_PATTERN = /^(images|videos)\/[0-9a-f-]{36}\.[a-z0-9]{2,5}$/;

// Property.mediaUrls -> list (bad or empty values give [])
export function parseMedia(mediaUrls: string | null | undefined): MediaItem[] {
    if (!mediaUrls) return [];
    try {
        const parsed: unknown = JSON.parse(mediaUrls);
        if (!Array.isArray(parsed)) return [];
        return parsed.filter(
            (item): item is MediaItem =>
                typeof item?.key === "string" && (item?.mediaType === "image" || item?.mediaType === "video"),
        );
    } catch {
        return [];
    }
}

// Only files we uploaded to R2 can be deleted from R2 (not full links saved by older versions).
export const isR2Key = (key: string) => MEDIA_KEY_PATTERN.test(key);

// The link the browser loads a file from (empty if R2_PUBLIC_URL isn't set).
export const mediaLink = (key: string) => {
    if (/^https?:\/\//i.test(key)) return key; // full link saved by an older version
    return R2_PUBLIC_URL ? `${R2_PUBLIC_URL}/${key.replace(/^\/+/, "")}` : "";
};

// Property.mediaUrls as sent to the browser: the same JSON string, each item with its link added:
//   [{ "key": "images/<uuid>.jpg", "mediaType": "image", "url": "https://pub-xxxx.r2.dev/images/<uuid>.jpg" }]
// The link is never saved: requests send back key + mediaType only (the validation drops url).
export const withMediaLinks = (mediaUrls: string) =>
    JSON.stringify(parseMedia(mediaUrls).map((item) => ({ ...item, url: mediaLink(item.key) })));
