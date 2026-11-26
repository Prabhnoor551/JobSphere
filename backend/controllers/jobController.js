
import Job from "../models/Job.js";

const escapeRegex = (value = "") => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const getSearchScore = (job, search) => {
  const terms = search.toLowerCase().trim().split(/\s+/);

  const title = (job.title || "").toLowerCase();
  const company = (job.company || "").toLowerCase();
  const category = (job.category || "").toLowerCase();
  const description = (job.description || "").toLowerCase();

  let score = 0;

  terms.forEach((term) => {
    if (title.includes(term)) score += 5;
    if (category.includes(term)) score += 4;
    if (company.includes(term)) score += 2;
    if (description.includes(term)) score += 1;
  });

  return score;
};

// GET ALL JOBS WITH FILTERING
export const getJobs = async (req, res) => {
  try {
    const { search, location, jobType, category } = req.query;

    const filter = {};

    // Exact category match, ignoring letter case and surrounding spaces
    if (category && category.trim() && category !== "All") {
      filter.category = new RegExp(
        `^\\s*${escapeRegex(category.trim())}\\s*$`,
        "i"
      );
    }

    if (location && location.trim()) {
      filter.location = new RegExp(
        escapeRegex(location.trim()),
        "i"
      );
    }

    if (jobType && jobType !== "All") {
      filter.jobType = jobType;
    }

    // Get jobs after applying category, location and job type filters
    const availableJobs = await Job.find(filter).sort({
      createdAt: -1
    });

    // No search keyword: return all filtered jobs
    if (!search || !search.trim()) {
      return res.status(200).json({
        message: "Jobs fetched successfully",
        jobs: availableJobs,
        similarJobs: []
      });
    }

    const keyword = search.trim().toLowerCase();

    // Exact keyword matching
    const searchRegex = new RegExp(escapeRegex(keyword), "i");

    const exactJobs = availableJobs.filter((job) => {
      return (
        searchRegex.test(job.title || "") ||
        searchRegex.test(job.company || "") ||
        searchRegex.test(job.description || "") ||
        searchRegex.test(job.category || "")
      );
    });

    // If exact results are unavailable, find relevant alternatives
    let similarJobs = [];

    if (exactJobs.length === 0) {
      similarJobs = availableJobs
        .map((job) => ({
          job,
          score: getSearchScore(job, keyword)
        }))
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 6)
        .map((item) => item.job);

      // If there is no keyword overlap, show other available jobs
      // within the selected filters as alternatives.
      if (similarJobs.length === 0) {
        similarJobs = availableJobs.slice(0, 6);
      }
    }

    return res.status(200).json({
      message: "Jobs fetched successfully",
      jobs: exactJobs,
      similarJobs
    });
  } catch (error) {
    console.error("Get Jobs Error:", error);

    return res.status(500).json({
      message: "Error fetching jobs",
      error: error.message
    });
  }
};

// CREATE JOB
export const createJob = async (req, res) => {
  try {
    const {
      title,
      company,
      location,
      jobType,
      category,
      salary,
      description,
      recruiter
    } = req.body;

    if (
      !title ||
      !company ||
      !location ||
      !jobType ||
      !category ||
      !salary ||
      !description ||
      !recruiter
    ) {
      return res.status(400).json({
        message: "Please fill all required fields"
      });
    }

    const newJob = await Job.create({
      title: title.trim(),
      company: company.trim(),
      location: location.trim(),
      jobType,
      category: category.trim(),
      salary: salary.trim(),
      description: description.trim(),
      recruiter
    });

    return res.status(201).json({
      message: "Job posted successfully",
      job: newJob
    });
  } catch (error) {
    console.error("Create Job Error:", error);

    return res.status(500).json({
      message: "Error posting job",
      error: error.message
    });
  }
};

// DELETE JOB
export const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;
    const { recruiter } = req.body;

    const job = await Job.findById(id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found"
      });
    }

    if (String(job.recruiter) !== String(recruiter)) {
      return res.status(403).json({
        message: "You are not authorized to delete this job"
      });
    }

    await Job.findByIdAndDelete(id);

    return res.status(200).json({
      message: "Job deleted successfully"
    });
  } catch (error) {
    console.error("Delete Job Error:", error);

    return res.status(500).json({
      message: "Error deleting job",
      error: error.message
    });
  }
};
