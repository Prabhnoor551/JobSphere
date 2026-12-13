
import { GoogleGenAI } from "@google/genai";

// Gemini configuration
const GEMINI_MODEL = "gemini-3.8-flash";
const MAX_HISTORY = 12;
const MAX_MESSAGE_LENGTH = 3000;

// Give Gemini a maximum of 60 seconds to respond
const withTimeout = (promise) => {
  let timer;

  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => {
        reject(new Error("Request timed out"));
      }, 60000);
    })
  ]).finally(() => clearTimeout(timer));
};

// Instructions for different user roles
const getSystemInstruction = (role) => {

  if (role === "seeker") {
    return `
      You are JobSphere's AI Career Assistant for job seekers.
      Help with resumes, job searches, interviews, career planning,
      skills, internships and professional communication.
      Give simple, practical and beginner-friendly answers.
      Do not claim to access the user's resume or account.
      Do not invent job openings or company information.
      Stay focused on career-related topics.
    `;
  }

  if (role === "recruiter") {
    return `
      You are JobSphere's AI Career Assistant for recruiters.
      Help with job descriptions, interview questions, hiring strategies,
      candidate evaluation and professional communication.
      Give simple, practical and professional answers.
      Do not claim to access candidate profiles or private account data.
      Encourage fair and unbiased hiring.
      Stay focused on recruitment-related topics.
    `;
  }

  return "";
};

// Main chatbot controller
export const chatWithCareerAssistant = async (req, res) => {

  try {

    // Check user role
    const role = req.user?.role;

    if (!["seeker", "recruiter"].includes(role)) {
      return res.status(403).json({
        message: "Only seekers and recruiters can use Career Assistant."
      });
    }

    // Check Gemini API key
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        message: "AI service is not configured."
      });
    }

    // Get messages from frontend
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        message: "Please enter a message."
      });
    }

    // Prepare conversation for Gemini
    const conversation = messages
      .filter(
        (msg) =>
          msg &&
          ["user", "model"].includes(msg.role) &&
          typeof msg.text === "string" &&
          msg.text.trim()
      )
      .slice(-MAX_HISTORY)
      .map((msg) => ({
        role: msg.role,
        parts: [
          {
            text: msg.text.trim().slice(0, MAX_MESSAGE_LENGTH)
          }
        ]
      }));

    if (
      conversation.length === 0 ||
      conversation[conversation.length - 1].role !== "user"
    ) {
      return res.status(400).json({
        message: "Please send a valid message."
      });
    }

    // Connect to Gemini AI
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    // Generate AI response
    const response = await withTimeout(
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: conversation,
        config: {
          systemInstruction: getSystemInstruction(role),
          temperature: 0.6,
          maxOutputTokens: 800
        }
      })
    );

    const reply = response.text?.trim();

    if (!reply) {
      throw new Error("Empty AI response");
    }

    // Send response to frontend
    return res.status(200).json({
      reply: reply,
      role: role
    });

  } catch (error) {

    console.error("Career Assistant Error:", error.message);

    return res.status(500).json({
      message: error.message === "Request timed out"
        ? "The assistant is taking too long to respond. Please try again."
        : "Career Assistant is temporarily unavailable. Please try again."
    });
  }
};
