import express from "express";

import {
    addFavoriteProperty,
    getCurrentResidences,
    getTenant,
    removeFavoriteProperty,
    updateTenant,
} from "../controllers/tenantControllers.js";
import { tenantOnly } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { idAndPropertyIdValidation, idValidation, updateUserValidation } from "../validations.js";

// mounted with authMiddleware in index.ts
const router = express.Router();

router.use(tenantOnly);

router.get("/:id", validate({ params: idValidation }), getTenant);
router.put("/:id", validate({ params: idValidation, body: updateUserValidation }), updateTenant);

router.get("/:id/current-residences", validate({ params: idValidation }), getCurrentResidences);
router.post("/:id/favorites/:propertyId", validate({ params: idAndPropertyIdValidation }), addFavoriteProperty);
router.delete("/:id/favorites/:propertyId", validate({ params: idAndPropertyIdValidation }), removeFavoriteProperty);

export default router;
