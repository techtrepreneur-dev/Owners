"use server";

import {
    AbortMultipartUploadCommand,
    CompleteMultipartUploadCommand,
    CreateMultipartUploadCommand,
    DeleteObjectsCommand,
    PutObjectCommand,
    UploadPartCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { S3Client } from "@aws-sdk/client-s3";

const r2 = new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID!,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
});



const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/jpg"] as const;
const ALLOWED_VIDEO_TYPES = [
    "video/mp4",
    "video/quicktime",
    "video/webm",
    "video/mkv",
] as const;

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_BYTES = 250 * 1024 * 1024; // 250 MB

function getExtension(fileName: string, fallback: string): string {
    const parts = fileName.toLowerCase().split(".");
    return parts.length > 1 ? parts.pop() || fallback : fallback;
}

export async function getPresignedUploadUrlAction(params: {
    name: string;
    type: string;
    size: number;
}): Promise<
    | { ok: true; uploadUrl: string; key: string; mediaType: "image" | "video" }
    | { ok: false; error: string }
> {
    const isImage = (ALLOWED_IMAGE_TYPES as readonly string[]).includes(params.type);
    const isVideo = (ALLOWED_VIDEO_TYPES as readonly string[]).includes(params.type);

    if (!isImage && !isVideo) {
        return { ok: false, error: `Unsupported file type: ${params.type || "unknown"}` };
    }

    if (params.size <= 0) {
        return { ok: false, error: `File "${params.name}" is empty.` };
    }

    if (isImage && params.size > MAX_IMAGE_BYTES) {
        return { ok: false, error: `Image "${params.name}" exceeds 10 MB.` };
    }

    if (isVideo && params.size > MAX_VIDEO_BYTES) {
        return { ok: false, error: `Video "${params.name}" exceeds 250 MB.` };
    }

    const mediaType = isImage ? "image" : "video";
    const ext = getExtension(params.name, isImage ? "jpg" : "mp4");
    const key = `${isImage ? "images" : "videos"}/${crypto.randomUUID()}.${ext}`;

    const uploadUrl = await getSignedUrl(
        r2,
        new PutObjectCommand({
            Bucket: process.env.R2_BUCKET_NAME!,
            Key: key,
            ContentType: params.type,
        }),
        { expiresIn: 600 }
    );

    return { ok: true, uploadUrl, key, mediaType };
}

export async function createMultipartVideoUploadAction(params: {
    fileName: string;
    contentType: string;
    fileSize: number;
}): Promise<
    | { ok: true; key: string; uploadId: string }
    | { ok: false; error: string }
> {
    if (!(ALLOWED_VIDEO_TYPES as readonly string[]).includes(params.contentType)) {
        return { ok: false, error: "Unsupported video format." };
    }
    if (params.fileSize <= 0 || params.fileSize > MAX_VIDEO_BYTES) {
        return { ok: false, error: "Video must be between 1 byte and 250 MB." };
    }

    const ext = getExtension(params.fileName, "mp4");
    const key = `videos/${crypto.randomUUID()}.${ext}`;

    const created = await r2.send(
        new CreateMultipartUploadCommand({
            Bucket: process.env.R2_BUCKET_NAME!,
            Key: key,
            ContentType: params.contentType,
        })
    );

    if (!created.UploadId) {
        return { ok: false, error: "Failed to initialize multipart upload." };
    }

    return { ok: true, key, uploadId: created.UploadId };
}

export async function getMultipartPartUrlAction(params: {
    key: string;
    uploadId: string;
    partNumber: number;
}) {
    const url = await getSignedUrl(
        r2,
        new UploadPartCommand({
            Bucket: process.env.R2_BUCKET_NAME!,
            Key: params.key,
            UploadId: params.uploadId,
            PartNumber: params.partNumber,
        }),
        { expiresIn: 900 }
    );

    return { ok: true as const, url };
}

export async function completeMultipartVideoUploadAction(params: {
    key: string;
    uploadId: string;
    parts: { PartNumber: number; ETag: string }[];
}) {
    const sortedParts = [...params.parts].sort((a, b) => a.PartNumber - b.PartNumber);

    await r2.send(
        new CompleteMultipartUploadCommand({
            Bucket: process.env.R2_BUCKET_NAME!,
            Key: params.key,
            UploadId: params.uploadId,
            MultipartUpload: { Parts: sortedParts },
        })
    );

    return { ok: true as const, key: params.key };
}

export async function abortMultipartVideoUploadAction(params: {
    key: string;
    uploadId: string;
}) {
    try {
        await r2.send(
            new AbortMultipartUploadCommand({
                Bucket: process.env.R2_BUCKET_NAME!,
                Key: params.key,
                UploadId: params.uploadId,
            })
        );
    } catch (err) {
        console.error("Failed to abort multipart upload:", err);
    }
}

export async function deleteUploadedMediaAction(keys: string[]) {
    const uniqueKeys = Array.from(new Set(keys.filter(Boolean)));
    if (uniqueKeys.length === 0) {
        return { ok: true, deletedCount: 0 };
    }

    const res = await r2.send(
        new DeleteObjectsCommand({
            Bucket: process.env.R2_BUCKET_NAME!,
            Delete: {
                Objects: uniqueKeys.map((Key) => ({ Key })),
                Quiet: true,
            },
        })
    );

    if (res.Errors && res.Errors.length > 0) {
        return {
            ok: false,
            deletedCount: uniqueKeys.length - res.Errors.length,
            error: res.Errors[0].Message ?? "Failed to remove one or more R2 objects.",
        };
    }

    return { ok: true, deletedCount: uniqueKeys.length };
}

// import { S3Client, PutObjectCommand, DeleteObjectsCommand } from "@aws-sdk/client-s3";
// import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
// import crypto from "crypto";

// const r2 = new S3Client({
//     region: "auto",
//     endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
//     requestChecksumCalculation: "WHEN_REQUIRED",
//     responseChecksumValidation: "WHEN_REQUIRED",
//     credentials: {
//         accessKeyId: process.env.R2_ACCESS_KEY_ID!,
//         secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
//     },
// });

// const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
// const MAX_VIDEO_BYTES = 250 * 1024 * 1024; // 250 MB

// export async function getPresignedUploadUrlAction(file: {
//     name: string;
//     type: string;
//     size: number;
// }) {
//     const isImage = file.type.startsWith("image/");
//     const isVideo = file.type.startsWith("video/");

//     if (!isImage && !isVideo) {
//         return { ok: false as const, error: `Unsupported file type: ${file.type}` };
//     }

//     if (isImage && file.size > MAX_IMAGE_BYTES) {
//         return { ok: false as const, error: `"${file.name}" exceeds 10 MB.` };
//     }

//     if (isVideo && file.size > MAX_VIDEO_BYTES) {
//         return { ok: false as const, error: `"${file.name}" exceeds 250 MB.` };
//     }

//     const folder = isImage ? "images" : "videos";
//     const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
//     const key = `${folder}/${crypto.randomUUID()}.${ext}`;

//     const command = new PutObjectCommand({
//         Bucket: process.env.R2_BUCKET_NAME!,
//         Key: key,
//         ContentType: file.type,
//     });

//     const uploadUrl = await getSignedUrl(r2, command, { expiresIn: 600 });

//     return {
//         ok: true as const,
//         key,
//         uploadUrl,
//         mediaType: isImage ? ("image" as const) : ("video" as const),
//     };
// }

// export async function deleteUploadedMediaAction(keys: string[]) {
//     const uniqueKeys = Array.from(new Set(keys.filter(Boolean)));
//     if (uniqueKeys.length === 0) {
//         return { deletedCount: 0 };
//     }

//     const res = await r2.send(
//         new DeleteObjectsCommand({
//             Bucket: process.env.R2_BUCKET_NAME!,
//             Delete: {
//                 Objects: uniqueKeys.map((Key) => ({ Key })),
//                 Quiet: true,
//             },
//         })
//     );

//     return {
//         deletedCount: uniqueKeys.length - (res.Errors?.length ?? 0),
//         errors: res.Errors ?? [],
//     };
// }

// export async function deleteMediaFromR2(keys: string[]): Promise<{ ok: boolean; error?: string }> {
//     const uniqueKeys = Array.from(new Set(keys.filter(Boolean)));
//     if (uniqueKeys.length === 0) {
//         return { ok: true };
//     }

//     const res = await r2.send(
//         new DeleteObjectsCommand({
//             Bucket: process.env.R2_BUCKET_NAME!,
//             Delete: {
//                 Objects: uniqueKeys.map((Key) => ({ Key })),
//                 Quiet: true,
//             },
//         })
//     );

//     if (res.Errors && res.Errors.length > 0) {
//         const firstErr = res.Errors[0];
//         return {
//             ok: false,
//             error: `Failed to delete R2 object "${firstErr.Key}": ${firstErr.Message ?? "Unknown error"}`,
//         };
//     }

//     return { ok: true };
// }