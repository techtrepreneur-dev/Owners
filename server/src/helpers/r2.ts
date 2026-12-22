import { DeleteObjectsCommand, S3Client } from "@aws-sdk/client-s3";

import { R2_ACCESS_KEY_ID, R2_ACCOUNT_ID, R2_BUCKET_NAME, R2_SECRET_ACCESS_KEY } from "../constants.js";
import { createError } from "../utils.js";

// Cloudflare R2 works like Amazon S3, so the AWS S3 client is pointed at R2.
// Checksums only "when required": browsers uploading with a presigned URL can't send them.
export const r2 = new S3Client({
    region: "auto",
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
    credentials: {
        accessKeyId: R2_ACCESS_KEY_ID ?? "",
        secretAccessKey: R2_SECRET_ACCESS_KEY ?? "",
    },
});

export function ensureR2Configured() {
    if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME) {
        throw createError(503, "Media uploads aren't set up yet. Try again later");
    }
}

// Deletes files from R2. Returns how many were deleted and the first error, if any.
export async function deleteR2Files(keys: string[]) {
    const uniqueKeys = [...new Set(keys.filter(Boolean))];
    if (uniqueKeys.length === 0) return { deletedCount: 0, error: null };

    ensureR2Configured();
    const result = await r2.send(
        new DeleteObjectsCommand({
            Bucket: R2_BUCKET_NAME,
            Delete: { Objects: uniqueKeys.map((Key) => ({ Key })), Quiet: true },
        }),
    );

    if (result.Errors?.length) {
        console.log("R2 could not delete some files", result.Errors);
        return {
            deletedCount: uniqueKeys.length - result.Errors.length,
            error: result.Errors[0]?.Message ?? "Failed to remove one or more files",
        };
    }
    return { deletedCount: uniqueKeys.length, error: null };
}
