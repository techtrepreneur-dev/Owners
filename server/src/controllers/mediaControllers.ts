import { randomUUID } from "node:crypto";
import type { Request, Response } from "express";
import {
    AbortMultipartUploadCommand,
    CompleteMultipartUploadCommand,
    CreateMultipartUploadCommand,
    PutObjectCommand,
    UploadPartCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { ALLOWED_IMAGE_TYPES, R2_BUCKET_NAME } from "../constants.js";
import { deleteR2Files, ensureR2Configured, r2 } from "../helpers/r2.js";
import { prisma } from "../utils.js";

// Property photos and videos go straight from the browser to R2 (the files never pass through
// this server). The server checks the file, makes a key and signs a short-lived upload link.
//   photos and small videos: POST /media/presigned-url, then PUT the file to uploadUrl
//   big videos: POST /media/multipart/create -> part-url for each part -> complete (or abort)
// The keys are then saved on the property (mediaUrls).

function getExtension(fileName: string, fallback: string) {
    const parts = fileName.toLowerCase().split(".");
    const ext = parts.length > 1 ? parts.pop() : undefined;
    return ext && /^[a-z0-9]{2,5}$/.test(ext) ? ext : fallback;
}

// POST /media/presigned-url { name, type, size } -> { uploadUrl, key, mediaType }
export const getPresignedUploadUrl = async (req: Request, res: Response) => {
    ensureR2Configured();
    const { name, type } = req.body;

    const isImage = ALLOWED_IMAGE_TYPES.includes(type);
    const mediaType = isImage ? "image" : "video";
    const key = `${isImage ? "images" : "videos"}/${randomUUID()}.${getExtension(name, isImage ? "jpg" : "mp4")}`;

    const uploadUrl = await getSignedUrl(r2, new PutObjectCommand({ Bucket: R2_BUCKET_NAME, Key: key, ContentType: type }), {
        expiresIn: 600,
    });

    res.status(200).json({ success: true, data: { uploadUrl, key, mediaType }, error: null });
};

// POST /media/multipart/create { fileName, contentType, fileSize } -> { key, uploadId }
export const createMultipartVideoUpload = async (req: Request, res: Response) => {
    ensureR2Configured();
    const { fileName, contentType } = req.body;
    const key = `videos/${randomUUID()}.${getExtension(fileName, "mp4")}`;

    const created = await r2.send(new CreateMultipartUploadCommand({ Bucket: R2_BUCKET_NAME, Key: key, ContentType: contentType }));
    if (!created.UploadId) {
        res.status(502).json({ success: false, error: "Failed to initialize multipart upload." });
        return;
    }

    res.status(200).json({ success: true, data: { key, uploadId: created.UploadId }, error: null });
};

// POST /media/multipart/part-url { key, uploadId, partNumber } -> { url }
export const getMultipartPartUrl = async (req: Request, res: Response) => {
    ensureR2Configured();
    const { key, uploadId, partNumber } = req.body;

    const url = await getSignedUrl(
        r2,
        new UploadPartCommand({ Bucket: R2_BUCKET_NAME, Key: key, UploadId: uploadId, PartNumber: partNumber }),
        { expiresIn: 900 },
    );

    res.status(200).json({ success: true, data: { url }, error: null });
};

// POST /media/multipart/complete { key, uploadId, parts: [{ PartNumber, ETag }] } -> { key }
export const completeMultipartVideoUpload = async (req: Request, res: Response) => {
    ensureR2Configured();
    const { key, uploadId, parts } = req.body as { key: string; uploadId: string; parts: { PartNumber: number; ETag: string }[] };

    const sortedParts = [...parts].sort((a, b) => a.PartNumber - b.PartNumber);
    await r2.send(
        new CompleteMultipartUploadCommand({
            Bucket: R2_BUCKET_NAME,
            Key: key,
            UploadId: uploadId,
            MultipartUpload: { Parts: sortedParts },
        }),
    );

    res.status(200).json({ success: true, data: { key }, error: null });
};

// POST /media/multipart/abort { key, uploadId }
export const abortMultipartVideoUpload = async (req: Request, res: Response) => {
    ensureR2Configured();
    const { key, uploadId } = req.body;

    try {
        await r2.send(new AbortMultipartUploadCommand({ Bucket: R2_BUCKET_NAME, Key: key, UploadId: uploadId }));
    } catch (error) {
        console.log("Failed to abort multipart upload:", error);
    }

    res.status(200).json({ success: true, error: null });
};

// DELETE /media { keys }: files uploaded but not used (e.g. removed from the form before saving).
// Files a property is using are skipped; remove them with PUT /properties/:id/image-update instead.
export const deleteUploadedMedia = async (req: Request, res: Response) => {
    const keys: string[] = [...new Set<string>(req.body.keys)];

    const inUse = await prisma.property.findMany({
        where: { OR: keys.map((key) => ({ mediaUrls: { contains: `"${key}"` } })) },
        select: { id: true },
    });
    if (inUse.length > 0) {
        res.status(409).json({ success: false, error: "Some of these files belong to a property. Remove them from the property instead" });
        return;
    }

    const { deletedCount, error } = await deleteR2Files(keys);
    if (error) {
        res.status(502).json({ success: false, data: { deletedCount }, error });
        return;
    }

    res.status(200).json({ success: true, data: { deletedCount }, error: null });
};
