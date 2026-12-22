import express from "express";

import {
    getConversation,
    getConversations,
    markMessageAsRead,
    sendMessage,
} from "../controllers/messageControllers.js";
import { validate } from "../middleware/validate.js";
import {
    conversationValidation,
    markMessageReadValidation,
    sendMessageValidation,
} from "../validations.js";

// mounted with authMiddleware in index.ts.
const router = express.Router();

router.get("/conversations", getConversations);
router.get("/conversation/:applicationId", validate({ params: conversationValidation }), getConversation);
router.post("/", validate({ body: sendMessageValidation }), sendMessage);
router.patch("/:messageId/read", validate({ params: markMessageReadValidation }), markMessageAsRead);

export default router;