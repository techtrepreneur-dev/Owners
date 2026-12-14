import express from "express";
import { approveApplication, cancleApplication, createApplication, listApplications, closeApplication, getApplication, editApplication, deleteMultipleApplications, declineMultipleApplications } from "../controllers/applicationControllers.js";

const router = express.Router();

router.post("/", createApplication);
router.put("/approve", approveApplication);
router.put("/close", closeApplication);
router.put("/edit/:id", editApplication);
router.get("/:id", getApplication);
router.get("/:id/:type", listApplications);
router.post("/cancle", cancleApplication);
router.post("/delete-multiple", deleteMultipleApplications);
router.post("/decline-multiple", declineMultipleApplications);

export default router;