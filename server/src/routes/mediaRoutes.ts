import express from "express";

import {
    abortMultipartVideoUpload,
    completeMultipartVideoUpload,
    createMultipartVideoUpload,
    deleteUploadedMedia,
    getMultipartPartUrl,
    getPresignedUploadUrl,
} from "../controllers/mediaControllers.js";
import { managerOnly } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import {
    abortMultipartValidation,
    completeMultipartValidation,
    createMultipartValidation,
    deleteMediaValidation,
    multipartPartValidation,
    presignedUrlValidation,
} from "../validations.js";

// mounted with authMiddleware in index.ts. Only managers upload property media.
const router = express.Router();

router.use(managerOnly);

router.post("/presigned-url", validate({ body: presignedUrlValidation }), getPresignedUploadUrl);
router.post("/multipart/create", validate({ body: createMultipartValidation }), createMultipartVideoUpload);
router.post("/multipart/part-url", validate({ body: multipartPartValidation }), getMultipartPartUrl);
router.post("/multipart/complete", validate({ body: completeMultipartValidation }), completeMultipartVideoUpload);
router.post("/multipart/abort", validate({ body: abortMultipartValidation }), abortMultipartVideoUpload);
router.delete("/", validate({ body: deleteMediaValidation }), deleteUploadedMedia);

export default router;
