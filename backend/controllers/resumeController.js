
import PDFParser from "pdf2json";
import { GoogleGenAI } from "@google/genai";
import Resume from "../models/Resume.js";

const MAX_TEXT_LENGTH = 25000;
const GEMINI_MODEL = "gemini-3.8-flash";
const GEMINI_TIMEOUT = 10000;

// ==========================================
// TIMEOUT HELPER
// ==========================================

const withTimeout = (promise, milliseconds) => {
  let timer;

  const timeoutPromise = new Promise((resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error("Gemini AI request timed out"));
    }, milliseconds);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    clearTimeout(timer);
  });
};

// ==========================================
// EXTRACT TEXT FROM PDF
// ==========================================

const extractPDFText = (buffer) => {
  return new Promise((resolve, reject) => {
    try {
      const parser = new PDFParser(null, true);

      parser.on("pdfParser_dataError", (error) => {
        reject(error.parserError || new Error("PDF parsing failed"));
      });

      parser.on("pdfParser_dataReady", () => {
        try {
          const text = parser.getRawTextContent();
          console.log("Extracted PDF text length:", text.length);
          resolve(text);
        } catch (error) {
          reject(error);
        }
      });

      parser.parseBuffer(buffer);
    } catch (error) {
      reject(error);
    }
  });
};

// ==========================================
// DETECT SKILLS
// ==========================================

const detectSkills = (text) => {
  const skillList = [
    "Java", "Python", "C++", "JavaScript", "TypeScript",
    "React", "Node.js", "Express.js", "MongoDB", "MySQL",
    "SQL", "HTML", "CSS", "Tailwind CSS",
    "Machine Learning", "Deep Learning", "Data Science",
    "Artificial Intelligence", "Excel", "Power BI",
    "Tableau", "Git", "GitHub", "AWS", "Docker",
    "REST API", "Communication", "Leadership",
    "Problem Solving", "Teamwork"
  ];

  const normalizedText = text.toLowerCase();

  return skillList.filter((skill) => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const pattern = new RegExp(
      `(^|[^a-z0-9])${escaped.toLowerCase()}($|[^a-z0-9])`,
      "i"
    );

    return pattern.test(normalizedText);
  });
};

// ==========================================
// BASIC RESUME ANALYSIS
// ==========================================

const analyzeResumeBasic = (text) => {
  const skills = detectSkills(text);

  const sections = {
    education: /education|academic|qualification/i.test(text),
    experience: /experience|employment|work history/i.test(text),
    projects: /projects|project experience/i.test(text),
    skills: /skills|technical skills/i.test(text),
    contact: /email|phone|contact/i.test(text)
  };

  const sectionCount = Object.values(sections).filter(Boolean).length;

  const wordCount = text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  let score = 0;

  score += Math.min(skills.length * 4, 40);
  score += sectionCount * 8;
  score += wordCount >= 150 ? 10 : 0;
  score += wordCount >= 300 ? 10 : 0;

  score = Math.min(score, 100);

  return {
    score,
    skills,
    sections,
    wordCount,
    skillCount: skills.length,
    missingSections: Object.entries(sections)
      .filter(([, present]) => !present)
      .map(([section]) => section)
  };
};

// ==========================================
// PARSE GEMINI JSON RESPONSE
// ==========================================

const parseAIResponse = (responseText) => {
  if (!responseText) {
    throw new Error("Gemini returned an empty response");
  }

  const cleanedText = responseText
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const start = cleanedText.indexOf("{");
  const end = cleanedText.lastIndexOf("}");

  if (start === -1 || end === -1) {
    throw new Error("Gemini returned invalid JSON");
  }

  return JSON.parse(cleanedText.slice(start, end + 1));
};

// ==========================================
// GEMINI AI FEEDBACK - SINGLE ATTEMPT
// ==========================================

const generateAIFeedback = async (resumeText, basicAnalysis) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
  });

  const prompt = `
You are a professional resume reviewer.

Analyze this resume and provide practical, honest feedback.

RESUME TEXT:
${resumeText.slice(0, MAX_TEXT_LENGTH)}

BASIC ANALYSIS:
Skills: ${basicAnalysis.skills.join(", ")}
Basic score: ${basicAnalysis.score}/100
Word count: ${basicAnalysis.wordCount}

Return ONLY valid JSON in this exact structure:

{
  "overallFeedback": "A short overall review",
  "strengths": ["strength 1", "strength 2"],
  "weaknesses": ["weakness 1", "weakness 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "recommendedSkills": ["skill 1", "skill 2"],
  "careerSuggestions": ["suggestion 1", "suggestion 2"]
}

Do not invent qualifications, experience or skills.
Keep suggestions relevant to the actual resume.
`;

  console.log("Starting Gemini AI analysis...");

  const response = await withTimeout(
    ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.3
      }
    }),
    GEMINI_TIMEOUT
  );

  return parseAIResponse(response.text);
};

// ==========================================
// UPLOAD AND ANALYZE RESUME
// ==========================================

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a PDF resume"
      });
    }

    if (req.file.buffer.subarray(0, 5).toString() !== "%PDF-") {
      return res.status(400).json({
        message: "Invalid PDF file"
      });
    }

    // Extract PDF text
    const extractedText = await extractPDFText(req.file.buffer);

    if (!extractedText || extractedText.trim().length < 30) {
      return res.status(400).json({
        message: "Could not extract enough text. Upload a text-based PDF."
      });
    }

    // Generate basic analysis
    const basicAnalysis = analyzeResumeBasic(extractedText);

    // Save resume and basic analysis BEFORE calling Gemini
    let resume = await Resume.findOneAndUpdate(
      { user: req.user.id },
      {
        user: req.user.id,
        fileName: req.file.originalname,
        contentType: "application/pdf",
        fileData: req.file.buffer,
        extractedText,
        basicAnalysis,
        aiFeedback: {}
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    console.log("Basic resume analysis saved successfully.");

    // Try Gemini once. Basic analysis remains available if it fails.
    let aiFeedback = {};
    let aiAnalysisAvailable = false;

    try {
      aiFeedback = await generateAIFeedback(
        extractedText,
        basicAnalysis
      );

      // Save AI feedback separately
      resume = await Resume.findOneAndUpdate(
        { user: req.user.id },
        { aiFeedback },
        { returnDocument: "after" }
      );

      aiAnalysisAvailable = true;

      console.log("Gemini AI analysis completed successfully.");

    } catch (aiError) {
      console.error("Gemini AI unavailable:", aiError.message);
    }

    return res.status(200).json({
      message: aiAnalysisAvailable
        ? "Resume uploaded and AI analysis completed successfully!"
        : "Resume uploaded. Basic analysis completed. AI feedback is temporarily unavailable.",

      resume: {
        id: resume._id,
        fileName: resume.fileName,
        basicAnalysis: resume.basicAnalysis,
        aiFeedback: resume.aiFeedback || {},
        aiAnalysisAvailable,
        createdAt: resume.createdAt
      }
    });

  } catch (error) {
    console.error("Resume Upload Error:", error);

    return res.status(500).json({
      message: error.message || "Resume analysis failed"
    });
  }
};

// ==========================================
// GET LOGGED-IN USER'S RESUME
// ==========================================

export const getMyResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      user: req.user.id
    }).select("-fileData -extractedText");

    if (!resume) {
      return res.status(404).json({
        message: "No resume uploaded yet"
      });
    }

    const resumeData = resume.toObject();

    // Also provide this flag when fetching an older resume
    resumeData.aiAnalysisAvailable = Boolean(
      resumeData.aiFeedback?.overallFeedback
    );

    return res.status(200).json({
      resume: resumeData
    });

  } catch (error) {
    console.error("Get Resume Error:", error.message);

    return res.status(500).json({
      message: error.message
    });
  }
};
