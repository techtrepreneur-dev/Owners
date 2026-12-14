import express from "express";

import { paystackWebhook, savePayment, updatePaymentStatus } from "../controllers/paymentController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { paymentLimiter } from "../middleware/rateLimit.js";
import { validate } from "../middleware/validate.js";
import { paymentReferenceValidation, paymentValidation } from "../validations.js";

const router = express.Router();

router.post("/", authMiddleware, paymentLimiter, validate({ body: paymentValidation }), savePayment);
router.put("/update-status", authMiddleware, validate({ body: paymentReferenceValidation }), updatePaymentStatus);

// called by Paystack (checked with its signature instead of a token)
router.post("/paystack-webhook", paystackWebhook);

export default router;
