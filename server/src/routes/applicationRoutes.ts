<<<<<<< HEAD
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

=======
import express from "express";
import { approveApplication, cancleApplication, createApplication, listApplications } from "../controllers/applicationControllers.js";

const router = express.Router();

router.post("/", createApplication);
router.put("/approve", approveApplication);
router.get("/:id/:type", listApplications);
router.post("/cancle", cancleApplication);

>>>>>>> dc674329f07e3ad51545dfaf9c7f724d1d01481a
export default router;