
import express from "express";
import multer from "multer";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  uploadResume,
  getMyResume
} from "../controllers/resumeController.js";

import {
  matchResumeWithJob
} from "../controllers/resumeMatchController.js";

const router = express.Router();

// Store uploaded PDF temporarily in memory
const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024 // Maximum 5 MB
  },

  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Only PDF files are allowed"));
    }

    cb(null, true);
  }
});

// Only job seekers can use the Resume Analyzer
const seekerOnly = (req, res, next) => {
  if (req.user?.role !== "seeker") {
    return res.status(403).json({
      message: "Only job seekers can use the Resume Analyzer"
    });
  }

  next();
};

// Handle Multer errors
const handleUpload = (req, res, next) => {
  upload.single("resume")(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      return res.status(400).json({
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "Resume must be 5 MB or smaller"
            : error.message
      });
    }

    if (error) {
      return res.status(400).json({
        message: error.message
      });
    }

    next();
  });
};

// Upload and analyze resume
router.post(
  "/upload",
  authMiddleware,
  seekerOnly,
  handleUpload,
  uploadResume
);

// Get logged-in user's resume analysis
router.get(
  "/me",
  authMiddleware,
  seekerOnly,
  getMyResume
);

// Match saved resume with a job description
router.post(
  "/match",
  authMiddleware,
  seekerOnly,
  matchResumeWithJob
);

export default router;
