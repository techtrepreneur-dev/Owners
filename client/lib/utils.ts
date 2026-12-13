<<<<<<< HEAD
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
// import PaystackPop from '@paystack/inline-js';
import {
  abortMultipartVideoUploadAction,
  completeMultipartVideoUploadAction,
  createMultipartVideoUploadAction,
  deleteUploadedMediaAction,
  getMultipartPartUrlAction,
  getPresignedUploadUrlAction,
} from "./actions/media";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatEnumString(str: string) {
  return str.replace(/([A-Z])/g, " $1").trim();
}

export function formatPriceValue(value: number | null, isMin: boolean) {
  if (value === null || value === 0)
    return isMin ? "Any Min Price" : "Any Max Price";
  if (value >= 1000) {
    const kValue = value / 1000;
    return isMin ? `$${kValue}k+` : `<$${kValue}k`;
  }
  return isMin ? `$${value}+` : `<$${value}`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function cleanParams(params: Record<string, any>): Record<string, any> {
  return Object.fromEntries(
    Object.entries(params).filter(
      (
        [_, value] // eslint-disable-line @typescript-eslint/no-unused-vars
      ) =>
        value !== undefined &&
        value !== "any" &&
        value !== "" &&
        (Array.isArray(value) ? value.some((v) => v !== null) : value !== null)
    )
  );
}


// Helper function to categorize the date
export function getDayCategory(dateString: string): 'today' | 'yesterday' | 'this_week' | 'older' {
  const appDate = new Date(dateString);
  const now = new Date();

  // Extract year, month, and date in UTC to match the Prisma string
  const appDay = Date.UTC(appDate.getUTCFullYear(), appDate.getUTCMonth(), appDate.getUTCDate());

  // Extract today's date in UTC
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

  // 24 hours in milliseconds
  const oneDayMs = 24 * 60 * 60 * 1000;
  const yesterday = today - oneDayMs;

  // Calculate the start of the current week in UTC (Sunday as start of week)
  const startOfWeek = today - (now.getUTCDay() * oneDayMs);

  if (appDay === today) {
    return 'today';
  } else if (appDay === yesterday) {
    return 'yesterday';
  } else if (appDay < yesterday && appDay >= startOfWeek) {
    return 'this_week';
  } else {
    return 'older';
  }
}

export function dateFormater(dateString: string) {
  const dateObject = new Date(dateString);
  const dateTime = dateObject.toLocaleTimeString('en-US', {
    year: 'numeric',
    month: 'short',  // "Jan", "Feb", "Jun", etc.
    day: '2-digit',   // "01", "02", etc.
    hour: '2-digit',  // "16"
    minute: '2-digit',// "19"
    hour12: false     // Use true for AM/PM
  });

  return dateTime
}


export async function openPaystackModal({
  email,
  amountInKobo,
  reference,
  publicKey,
  onSuccess,
  onCancel
}) {
  // Ensure this only executes in the browser
  if (typeof window === 'undefined') return;

  // Dynamically import Paystack on demand to avoid SSR errors
  const PaystackPop = (await import('@paystack/inline-js')).default;

  const paystack = new PaystackPop();

  paystack.newTransaction({
    key: publicKey,
    email: email,
    amount: amountInKobo,
    ref: reference,
    onSuccess: (transaction) => {
      if (onSuccess) onSuccess(transaction);
    },
    onCancel: () => {
      if (onCancel) onCancel();
    },
  });
}



export function generateRef(length = 8) {
  return Math.random().toString(36).substring(2, 2 + length);
}


// medial upload helper functions
const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/jpg"] as const;
const ALLOWED_VIDEO_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/webm",
  "video/mkv",
] as const;

const MULTIPART_THRESHOLD = 50 * 1024 * 1024; // 50 MB
const CHUNK_SIZE = 10 * 1024 * 1024; // 10 MB
const MAX_PART_RETRIES = 3;

export type AllowedImageType = (typeof ALLOWED_IMAGE_TYPES)[number];
export type AllowedVideoType = (typeof ALLOWED_VIDEO_TYPES)[number];

export type UploadableFile = {
  id: string;
  file: File;
};

export type UploadedMedia = {
  key: string;
  mediaType: "image" | "video";
};

export type MediaReturn = {
  success: boolean;
  data?: UploadedMedia[];
  error?: string;
};

function isAllowedImageType(type: string): type is AllowedImageType {
  return (ALLOWED_IMAGE_TYPES as readonly string[]).includes(type);
}

function isAllowedVideoType(type: string): type is AllowedVideoType {
  return (ALLOWED_VIDEO_TYPES as readonly string[]).includes(type);
}

function getContentType(file: File): string {

  if (file.type) return file.type;
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".jpg")) return "image/jpg";
  if (lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".mp4")) return "video/mp4";
  if (lower.endsWith(".mov")) return "video/quicktime";
  if (lower.endsWith(".webm")) return "video/webm";
  if (lower.endsWith(".mkv")) return "video/mkv";
  return "";
}

function putToR2(
  url: string,
  file: File,
  contentType: string,
  onPercent?: (percent: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", contentType);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onPercent?.(Math.min(100, Math.round((event.loaded / event.total) * 100)));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onPercent?.(100);
        resolve();
      } else {
        reject(
          new Error(
            `R2 rejected "${file.name}" (HTTP ${xhr.status} ${xhr.statusText}): ${xhr.responseText}`
          )
        );
      }
    };

    xhr.onerror = () => {
      reject(
        new Error(
          `Connection dropped while uploading "${file.name}" (status ${xhr.status}, readyState ${xhr.readyState})`
        )
      );
    };

    xhr.onabort = () => reject(new Error(`Upload aborted for "${file.name}".`));
    xhr.send(file);
  });
}

function putChunkWithProgress(
  url: string,
  chunk: Blob,
  onChunkProgress: (loadedBytes: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onChunkProgress(event.loaded);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const rawEtag = xhr.getResponseHeader("ETag");
        if (!rawEtag) {
          reject(new Error("Missing ETag header on uploaded part (check R2 CORS ExposeHeaders)."));
          return;
        }
        onChunkProgress(chunk.size);
        resolve(rawEtag.replace(/^"+|"+$/g, ""));
      } else {
        reject(new Error(`Part upload failed (${xhr.status}): ${xhr.responseText}`));
      }
    };

    xhr.onerror = () => reject(new Error("Connection dropped during chunk upload."));
    xhr.onabort = () => reject(new Error("Chunk upload aborted."));
    xhr.send(chunk);
  });
}

async function uploadLargeVideoMultipart(
  file: File,
  contentType: string,
  onPercent?: (percent: number) => void
): Promise<string> {
  const init = await createMultipartVideoUploadAction({
    fileName: file.name,
    contentType,
    fileSize: file.size,
  });

  if (!init.ok) {
    throw new Error(init.error);
  }

  const { key, uploadId } = init;
  const totalParts = Math.ceil(file.size / CHUNK_SIZE);
  const completedParts: { PartNumber: number; ETag: string }[] = [];
  const loadedByPart = new Array<number>(totalParts).fill(0);

  const reportOverallPercent = () => {
    const totalLoaded = loadedByPart.reduce((sum, n) => sum + n, 0);
    onPercent?.(Math.min(99, Math.round((totalLoaded / file.size) * 100)));
  };

  try {
    for (let index = 0; index < totalParts; index++) {
      const partNumber = index + 1;
      const start = index * CHUNK_SIZE;
      const end = Math.min(start + CHUNK_SIZE, file.size);
      const chunk = file.slice(start, end);

      let lastErr: unknown;
      let etag: string | null = null;

      for (let attempt = 1; attempt <= MAX_PART_RETRIES; attempt++) {
        try {
          const signedPart = await getMultipartPartUrlAction({ key, uploadId, partNumber });
          etag = await putChunkWithProgress(signedPart.url, chunk, (loaded) => {
            loadedByPart[index] = loaded;
            reportOverallPercent();
          });
          break;
        } catch (err) {
          lastErr = err;
          loadedByPart[index] = 0;
          reportOverallPercent();
          if (attempt === MAX_PART_RETRIES) throw lastErr;
          await new Promise((r) => setTimeout(r, 500 * attempt));
        }
      }

      if (!etag) {
        throw new Error(`Missing ETag for part ${partNumber}`);
      }

      completedParts.push({ PartNumber: partNumber, ETag: etag });
    }

    await completeMultipartVideoUploadAction({
      key,
      uploadId,
      parts: completedParts,
    });

    onPercent?.(100);
    return key;
  } catch (error) {
    await abortMultipartVideoUploadAction({ key, uploadId });
    throw error;
  }
}

export async function uploadMediaToR2(
  files: File[],
  existingMedia: { key: string, mediaType: string }[] = [],
  onProgress?: (fileIndex: number, percent: number) => void
): Promise<MediaReturn> {
  const uploadedKeys: string[] = [];

  try {
    if ((!files || files.length === 0) && existingMedia.length <= 0) {
      throw new Error("Please select at least one image and one video before uploading.");
    }

    if ((!files || files.length === 0) && existingMedia.length == 1) {
      throw new Error("Please select at least one image and one video before uploading.");
    }

    if ((!files || files.length === 0) && existingMedia.length > 1) {
      const existingImageCount = existingMedia.length > 0 ? existingMedia.filter((item) => item.mediaType === "image").length : 0;
      const existingVideoCount = existingMedia.length > 0 ? existingMedia.filter((item) => item.mediaType === "video").length : 0;

      if (existingImageCount < 1 || existingVideoCount < 1) {
        throw new Error("Please select at least one image and at least one video.");
      }
      if (existingImageCount > 10) {
        throw new Error("Maximum 10 images allowed (10 MB per image).");
      }
      if (existingVideoCount > 2) {
        throw new Error("Maximum 2 videos allowed (250 MB per video).");
      }
      return { success: true, data: [] };
    }

    const prepared = files.map((file, index) => {
      const contentType = getContentType(file);
      if (isAllowedImageType(contentType)) {
        return { index, file, contentType, mediaType: "image" as const };
      }
      if (isAllowedVideoType(contentType)) {
        return { index, file, contentType, mediaType: "video" as const };
      }
      throw new Error(
        `Unsupported file type for "${file.name}". Allowed: PNG, JPG, JPEG, MP4, MOV, WEBM, MKV.`
      );
    });

    const imageCount = prepared.filter((item) => item.mediaType === "image").length;
    const videoCount = prepared.filter((item) => item.mediaType === "video").length;

    const existingImageCount = existingMedia.length > 0 ? existingMedia.filter((item) => item.mediaType === "image").length : 0;
    const existingVideoCount = existingMedia.length > 0 ? existingMedia.filter((item) => item.mediaType === "video").length : 0;

    if (imageCount + existingImageCount < 1 || videoCount + existingVideoCount < 1) {
      throw new Error("Please select at least one image and at least one video.");
    }
    if (imageCount + existingImageCount > 10) {
      throw new Error("Maximum 10 images allowed (10 MB per image).");
    }
    if (videoCount + existingVideoCount > 2) {
      throw new Error("Maximum 2 videos allowed (250 MB per video).");
    }

    const results: UploadedMedia[] = [];

    for (const item of prepared) {
      onProgress?.(item.index, 0);

      if (item.mediaType === "video" && item.file.size >= MULTIPART_THRESHOLD) {
        const key = await uploadLargeVideoMultipart(item.file, item.contentType, (pct) => {
          onProgress?.(item.index, pct);
        });
        uploadedKeys.push(key);
        results.push({ key, mediaType: "video" });
      } else {
        const signed = await getPresignedUploadUrlAction({
          name: item.file.name,
          type: item.contentType,
          size: item.file.size,
        });

        if (!signed.ok) {
          throw new Error(signed.error);
        }

        await putToR2(signed.uploadUrl, item.file, item.contentType, (pct) => {
          onProgress?.(item.index, pct);
        });

        uploadedKeys.push(signed.key);
        results.push({ key: signed.key, mediaType: signed.mediaType });
      }
    }

    return { success: true, data: results };
  } catch (error) {
    if (uploadedKeys.length > 0) {
      try {
        await deleteUploadedMediaAction(uploadedKeys);
      } catch (cleanupError) {
        console.error("Failed to clean up partial R2 uploads:", cleanupError);
      }
    }

    const message = error instanceof Error ? error.message : "Upload failed.";
    console.error(message);
    return { success: false, error: message };
  }
}

export function resolveMediaUrl(keyOrUrl?: string | null): string | null {
  if (!keyOrUrl) return null;

  const trimmed = keyOrUrl.trim();
  if (!trimmed) return null;

  // Already a full http(s) URL
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      return new URL(trimmed).toString();
    } catch {
      return null;
    }
  }

  const baseUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL?.replace(/\/+$/, "");
  if (!baseUrl) return null;

  const cleanKey = trimmed.replace(/^\/+/, "");
  const fullUrl = `${baseUrl}/${cleanKey}`;

  try {
    return new URL(fullUrl).toString();
  } catch {
    return null;
  }
}
=======
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { toast } from "sonner";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatEnumString(str: string) {
  return str.replace(/([A-Z])/g, " $1").trim();
}

export function formatPriceValue(value: number | null, isMin: boolean) {
  if (value === null || value === 0)
    return isMin ? "Any Min Price" : "Any Max Price";
  if (value >= 1000) {
    const kValue = value / 1000;
    return isMin ? `$${kValue}k+` : `<$${kValue}k`;
  }
  return isMin ? `$${value}+` : `<$${value}`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function cleanParams(params: Record<string, any>): Record<string, any> {
  return Object.fromEntries(
    Object.entries(params).filter(
      (
        [_, value] // eslint-disable-line @typescript-eslint/no-unused-vars
      ) =>
        value !== undefined &&
        value !== "any" &&
        value !== "" &&
        (Array.isArray(value) ? value.some((v) => v !== null) : value !== null)
    )
  );
}

type MutationMessages = {
  success?: string;
  error: string;
};

export const withToast = async <T>(
  mutationFn: Promise<T>,
  messages: Partial<MutationMessages>
) => {
  const { success, error } = messages;

  try {
    const result = await mutationFn;
    if (success) toast.success(success);
    return result;
  } catch (err) {
    if (error) toast.error(error);
    throw err;
  }
};

// Helper function to categorize the date
export function getDayCategory(dateString: string): 'today' | 'yesterday' | 'this_week' | 'older' {
  const appDate = new Date(dateString);
  const now = new Date();

  // Extract year, month, and date in UTC to match the Prisma string
  const appDay = Date.UTC(appDate.getUTCFullYear(), appDate.getUTCMonth(), appDate.getUTCDate());

  // Extract today's date in UTC
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

  // 24 hours in milliseconds
  const oneDayMs = 24 * 60 * 60 * 1000;
  const yesterday = today - oneDayMs;

  // Calculate the start of the current week in UTC (Sunday as start of week)
  const startOfWeek = today - (now.getUTCDay() * oneDayMs);

  if (appDay === today) {
    return 'today';
  } else if (appDay === yesterday) {
    return 'yesterday';
  } else if (appDay < yesterday && appDay >= startOfWeek) {
    return 'this_week';
  } else {
    return 'older';
  }
}
>>>>>>> dc674329f07e3ad51545dfaf9c7f724d1d01481a
