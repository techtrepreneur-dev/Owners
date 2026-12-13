<<<<<<< HEAD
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


=======
import express from "express";
import {
    getProperties,
    getProperty,
    createProperty,
} from "../controllers/propertyControllers.js";
import multer from "multer";
import { authMiddleware } from "../middleware/authMiddleware.js";

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const router = express.Router();

router.get("/", getProperties);
router.get("/:id", getProperty);
router.post(
    "/",
    authMiddleware,
    upload.array("photoUrls"),
    createProperty
);

>>>>>>> dc674329f07e3ad51545dfaf9c7f724d1d01481a
export default router;