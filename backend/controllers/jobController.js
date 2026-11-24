
import Job from "../models/Job.js";

// GET ALL JOBS
export const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });

    res.status(200).json({
      message: "Jobs fetched successfully",
      jobs
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// CREATE A JOB
export const createJob = async (req, res) => {
  try {
    const {
      title,
      company,
      location,
      jobType,
      salary,
      description,
      recruiter
    } = req.body;

    if (
      !title ||
      !company ||
      !location ||
      !jobType ||
      !salary ||
      !description ||
      !recruiter
    ) {
      return res.status(400).json({
        message: "Please fill all fields"
      });
    }

    const job = await Job.create({
      title,
      company,
      location,
      jobType,
      salary,
      description,
      recruiter
    });

    res.status(201).json({
      message: "Job created successfully",
      job
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// DELETE A JOB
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

    if (!recruiter || job.recruiter.toString() !== recruiter) {
      return res.status(403).json({
        message: "You cannot delete this job"
      });
    }

    await Job.findByIdAndDelete(id);

    res.status(200).json({
      message: "Job deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
