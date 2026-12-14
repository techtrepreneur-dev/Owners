import express from "express";
import {
    getProperties,
    getProperty,
    createProperty,
    updatePropertyStatus,
    deleteProperty,
    updatePropertyImageRecord,
    updateProperty,
} from "../controllers/propertyControllers.js";
import multer from "multer";
import { authMiddleware } from "../middleware/authMiddleware.js";

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const router = express.Router();

router.get("/", getProperties);
router.get("/:id", getProperty);
router.put("/:id/update-pending", authMiddleware, updatePropertyStatus);
router.put("/:id", authMiddleware, updateProperty);
router.put("/:id/image-update", authMiddleware, updatePropertyImageRecord);
router.post(
    "/",
    authMiddleware,
    createProperty
);
router.delete("/:id", authMiddleware, deleteProperty);


export default router;