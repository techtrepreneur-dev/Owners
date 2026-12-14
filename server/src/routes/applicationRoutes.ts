import express from "express";

import {
    approveApplication,
    cancleApplication,
    closeApplication,
    declineMultipleApplications,
    deleteMultipleApplications,
    editApplication,
    getApplication,
    listApplications,
} from "../controllers/applicationControllers.js";
import { managerOnly, tenantOnly } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import {
    applicationIdsValidation,
    applicationIdValidation,
    applicationValidation,
    approveApplicationValidation,
    idValidation,
    listApplicationsValidation,
} from "../validations.js";

// mounted with authMiddleware in index.ts.
// Applications are created by PUT /payments/update-status after the application fee is paid.
const router = express.Router();

router.put("/approve", managerOnly, validate({ body: approveApplicationValidation }), approveApplication);
router.put("/close", managerOnly, validate({ body: applicationIdValidation }), closeApplication);
router.put("/edit/:id", tenantOnly, validate({ params: idValidation, body: applicationValidation.partial() }), editApplication);
router.get("/:id", validate({ params: idValidation }), getApplication);
router.get("/:id/:type", validate({ params: listApplicationsValidation }), listApplications);
router.post("/cancle", validate({ body: applicationIdValidation }), cancleApplication);
router.post("/delete-multiple", validate({ body: applicationIdsValidation }), deleteMultipleApplications);
router.post("/decline-multiple", managerOnly, validate({ body: applicationIdsValidation }), declineMultipleApplications);

export default router;
