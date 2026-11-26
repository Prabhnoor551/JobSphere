
import express from "express";

import {
  getJobs,
  createJob,
  deleteJob
} from "../controllers/jobController.js";

const router = express.Router();

// Get all jobs or filtered jobs
router.get("/", getJobs);

// Create a new job
router.post("/", createJob);

// Delete a job
router.delete("/:id", deleteJob);

export default router;
