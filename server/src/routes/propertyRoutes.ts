import express, { type NextFunction, type Request, type Response } from "express";
import multer from "multer";

import {
    AiGenerateDescriptionSuggestions,
    createProperty,
    deleteProperty,
    getProperties,
    getProperty,
    updateProperty,
    updatePropertyImageRecord,
} from "../controllers/propertyControllers.js";
import { AI_MAX_IMAGE_BYTES, AI_MAX_IMAGES } from "../constants.js";
import { authMiddleware, managerOnly, optionalAuthMiddleware } from "../middleware/authMiddleware.js";
import { aiLimiter } from "../middleware/rateLimit.js";
import { validate } from "../middleware/validate.js";
import { idValidation, mediaListValidation, propertySearchValidation, propertyValidation } from "../validations.js";

// Photos for the AI suggestion are kept in memory (req.files[].buffer), never saved to disk.
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: AI_MAX_IMAGE_BYTES, files: AI_MAX_IMAGES },
    fileFilter: (_req, file, callback) => {
        if (["image/png", "image/jpeg", "image/jpg", "image/webp"].includes(file.mimetype)) return callback(null, true);
        callback(new multer.MulterError("LIMIT_UNEXPECTED_FILE", file.fieldname));
    },
});

const aiImages = (req: Request, res: Response, next: NextFunction) => {
    upload.array("images", AI_MAX_IMAGES)(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            const error =
                err.code === "LIMIT_FILE_SIZE"
                    ? "Each image must be smaller than 5 MB"
                    : `Send up to ${AI_MAX_IMAGES} PNG, JPEG or WebP images in the "images" field`;
            res.status(400).json({ success: false, error });
            return;
        }
        next(err);
    });
};

const router = express.Router();

router.get("/", validate({ query: propertySearchValidation }), getProperties);
router.post("/ai-suggestion", authMiddleware, managerOnly, aiLimiter, aiImages, AiGenerateDescriptionSuggestions);
router.get("/:id", optionalAuthMiddleware, validate({ params: idValidation }), getProperty);
router.post("/", authMiddleware, managerOnly, validate({ body: propertyValidation }), createProperty);
router.put("/:id", authMiddleware, managerOnly, validate({ params: idValidation, body: propertyValidation }), updateProperty);
router.put("/:id/image-update", authMiddleware, managerOnly, validate({ params: idValidation, body: mediaListValidation }), updatePropertyImageRecord);
router.delete("/:id", authMiddleware, managerOnly, validate({ params: idValidation }), deleteProperty);

export default router;
