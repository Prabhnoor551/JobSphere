
import express from "express";

import {
  applyForJob,
  getRecruiterApplications,
  getSeekerApplications,
  updateApplicationStatus
} from "../controllers/applicationController.js";

const router = express.Router();

router.post("/", applyForJob);

router.get("/my", getSeekerApplications);

router.get("/", getRecruiterApplications);

router.patch("/:applicationId/status", updateApplicationStatus);

export default router;
