
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { chatWithCareerAssistant } from "../controllers/careerAssistantController.js";

const router = express.Router();

// Verify JWT token and handle chatbot messages
router.post("/", authMiddleware, chatWithCareerAssistant);

export default router;
