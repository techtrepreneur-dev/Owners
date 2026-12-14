import express from "express";

import { getManager, getManagerProperties, updateManager } from "../controllers/managerControllers.js";
import { managerOnly } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { idValidation, updateUserValidation } from "../validations.js";

// mounted with authMiddleware in index.ts
const router = express.Router();

router.use(managerOnly);

router.get("/:id", validate({ params: idValidation }), getManager);
router.put("/:id", validate({ params: idValidation, body: updateUserValidation }), updateManager);
router.get("/:id/properties", validate({ params: idValidation }), getManagerProperties);

export default router;
