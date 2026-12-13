
import Resume from "../models/Resume.js";

// Skills used to identify requirements in a job description.
// Keep the names consistent with the skills detected by Resume.js analysis.
const SKILL_PATTERNS = [
  { name: "Java", patterns: [/\bjava\b/i] },
  { name: "Python", patterns: [/\bpython\b/i] },
  { name: "C++", patterns: [/(?:^|[^a-z0-9])c\+\+(?:$|[^a-z0-9])/i] },
  { name: "JavaScript", patterns: [/\bjavascript\b/i] },
  { name: "TypeScript", patterns: [/\btypescript\b/i] },
  { name: "React", patterns: [/\breact(?:\.js)?\b/i] },
  { name: "Node.js", patterns: [/\bnode(?:\.js)?\b/i] },
  { name: "Express.js", patterns: [/\bexpress(?:\.js)?\b/i] },
  { name: "MongoDB", patterns: [/\bmongodb\b/i] },
  { name: "MySQL", patterns: [/\bmysql\b/i] },
  { name: "SQL", patterns: [/\bsql\b/i] },
  { name: "HTML", patterns: [/\bhtml5?\b/i] },
  { name: "CSS", patterns: [/\bcss3?\b/i] },
  { name: "Tailwind CSS", patterns: [/\btailwind(?:\s+css)?\b/i] },
  { name: "Machine Learning", patterns: [/\bmachine learning\b/i] },
  { name: "Deep Learning", patterns: [/\bdeep learning\b/i] },
  { name: "Data Science", patterns: [/\bdata science\b/i] },
  { name: "Artificial Intelligence", patterns: [/\bartificial intelligence\b|\bAI\b/i] },
  { name: "Excel", patterns: [/\bexcel\b/i] },
  { name: "Power BI", patterns: [/\bpower\s*bi\b/i] },
  { name: "Tableau", patterns: [/\btableau\b/i] },
  { name: "Git", patterns: [/\bgit\b/i] },
  { name: "GitHub", patterns: [/\bgithub\b/i] },
  { name: "AWS", patterns: [/\baws\b|\bamazon web services\b/i] },
  { name: "Docker", patterns: [/\bdocker\b/i] },
  { name: "REST API", patterns: [/\brest(?:ful)?\s*apis?\b/i] },
  { name: "Communication", patterns: [/\bcommunication skills?\b/i] },
  { name: "Leadership", patterns: [/\bleadership\b/i] },
  { name: "Problem Solving", patterns: [/\bproblem[- ]solving\b/i] },
  { name: "Teamwork", patterns: [/\bteamwork\b|\bteam player\b/i] }
];

const findSkills = (text = "") => {
  return SKILL_PATTERNS
    .filter((skill) => skill.patterns.some((pattern) => pattern.test(text)))
    .map((skill) => skill.name);
};

const calculateATSReadiness = (resumeText, basicAnalysis = {}) => {
  const sections = basicAnalysis.sections || {};
  const sectionValues = Object.values(sections);
  const presentSections = sectionValues.filter(Boolean).length;
  const totalSections = sectionValues.length || 1;

  const sectionScore = (presentSections / totalSections) * 25;

  const skills = basicAnalysis.skills || findSkills(resumeText);
  const skillScore = Math.min(skills.length * 2.5, 25);

  const wordCount =
    basicAnalysis.wordCount ||
    resumeText.trim().split(/\s+/).filter(Boolean).length;

  let wordScore = 0;
  if (wordCount >= 150 && wordCount <= 800) {
    wordScore = 15;
  } else if (wordCount >= 100 && wordCount < 150) {
    wordScore = 10;
  } else if (wordCount > 800 && wordCount <= 1100) {
    wordScore = 10;
  } else if (wordCount >= 50) {
    wordScore = 5;
  }

  const hasEmail = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(resumeText);
  const hasPhone = /(?:\+?\d[\d\s().-]{7,}\d)/.test(resumeText);
  const contactScore = (hasEmail ? 7.5 : 0) + (hasPhone ? 7.5 : 0);

  const hasReadableText = resumeText.trim().length >= 200;
  const readabilityScore = hasReadableText ? 20 : 5;

  const score = Math.round(
    sectionScore + skillScore + wordScore + contactScore + readabilityScore
  );

  return {
    score: Math.min(score, 100),
    breakdown: {
      sections: Math.round(sectionScore),
      skills: Math.round(skillScore),
      wordCount: wordScore,
      contactDetails: contactScore,
      readableText: readabilityScore
    }
  };
};

export const matchResumeWithJob = async (req, res) => {
  try {
    const { jobDescription } = req.body;

    if (
      typeof jobDescription !== "string" ||
      jobDescription.trim().length < 30
    ) {
      return res.status(400).json({
        message: "Please enter a job description containing at least 30 characters."
      });
    }

    if (jobDescription.length > 10000) {
      return res.status(400).json({
        message: "Job description must be 10,000 characters or fewer."
      });
    }

    const resume = await Resume.findOne({ user: req.user.id });

    if (!resume || !resume.extractedText) {
      return res.status(404).json({
        message: "Please upload and analyze your resume before matching a job description."
      });
    }

    const resumeText = resume.extractedText;
    const requiredSkills = findSkills(jobDescription);
    const resumeSkills = findSkills(resumeText);

    if (requiredSkills.length === 0) {
      return res.status(400).json({
        message: "We could not identify supported skills in this job description. Try including specific skills such as Java, React, SQL, or Python."
      });
    }

    const matchedSkills = requiredSkills.filter((skill) =>
      resumeSkills.includes(skill)
    );

    const missingSkills = requiredSkills.filter(
      (skill) => !resumeSkills.includes(skill)
    );

    const matchScore = Math.round(
      (matchedSkills.length / requiredSkills.length) * 100
    );

    const suggestions = missingSkills.map(
      (skill) => `If you have experience with ${skill}, add it to the relevant skills or project section of your resume.`
    );

    if (!resumeText.toLowerCase().includes("project")) {
      suggestions.push("Add a Projects section to highlight practical work.");
    }

    if (!resumeText.toLowerCase().includes("education")) {
      suggestions.push("Add an Education section with your degree and institution.");
    }

    const atsReadiness = calculateATSReadiness(
      resumeText,
      resume.basicAnalysis
    );

    // Save the latest ATS readiness estimate in the existing Mixed field.
    resume.basicAnalysis = {
      ...(resume.basicAnalysis?.toObject?.() || resume.basicAnalysis || {}),
      atsReadiness
    };

    await resume.save();

    return res.status(200).json({
      message: "Resume successfully matched with the job description.",
      result: {
        atsReadiness,
        matchScore,
        matchedSkills,
        missingSkills,
        totalRequiredSkills: requiredSkills.length,
        suggestions
      }
    });
  } catch (error) {
    console.error("Resume Job Match Error:", error);

    return res.status(500).json({
      message: "Unable to match your resume right now. Please try again."
    });
  }
};
