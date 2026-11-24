
import Application from "../models/Application.js";
import Job from "../models/Job.js";
import User from "../models/User.js";
import mongoose from "mongoose";

// APPLY FOR A JOB
export const applyForJob = async (req, res) => {
  try {
    const { jobId, seekerId } = req.body;

    if (!jobId || !seekerId) {
      return res.status(400).json({
        message: "Job ID and Seeker ID are required"
      });
    }

    const job = await Job.findById(jobId);
    const seeker = await User.findById(seekerId);

    if (!job) {
      return res.status(404).json({
        message: "Job not found"
      });
    }

    if (!seeker || seeker.role !== "seeker") {
      return res.status(403).json({
        message: "Only job seekers can apply"
      });
    }

    const existingApplication = await Application.findOne({
      job: jobId,
      seeker: seekerId
    });

    if (existingApplication) {
      return res.status(400).json({
        message: "You have already applied for this job"
      });
    }

    const application = await Application.create({
      job: jobId,
      seeker: seekerId
    });

    res.status(201).json({
      message: "Application submitted successfully!",
      application
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// GET APPLICATIONS RECEIVED BY RECRUITER
export const getRecruiterApplications = async (req, res) => {
  try {
    const { recruiterId } = req.query;

    if (!recruiterId) {
      return res.status(400).json({
        message: "Recruiter ID is required"
      });
    }

    if (!mongoose.isValidObjectId(recruiterId)) {
      return res.status(400).json({
        message: "Invalid recruiter ID"
      });
    }

    const recruiter = await User.findById(recruiterId);

    if (!recruiter || recruiter.role !== "recruiter") {
      return res.status(403).json({
        message: "Only recruiters can view received applications"
      });
    }

    const recruiterJobs = await Job.find({
      recruiter: recruiterId
    }).select("_id");

    const jobIds = recruiterJobs.map((job) => job._id);

    const applications = await Application.find({
      job: { $in: jobIds }
    })
      .populate("job", "title company location jobType salary")
      .populate("seeker", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Applications fetched successfully",
      applications
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// GET APPLICATIONS SUBMITTED BY JOB SEEKER
export const getSeekerApplications = async (req, res) => {
  try {
    const { seekerId } = req.query;

    if (!seekerId) {
      return res.status(400).json({
        message: "Seeker ID is required"
      });
    }

    if (!mongoose.isValidObjectId(seekerId)) {
      return res.status(400).json({
        message: "Invalid seeker ID"
      });
    }

    const seeker = await User.findById(seekerId);

    if (!seeker || seeker.role !== "seeker") {
      return res.status(403).json({
        message: "Only job seekers can view these applications"
      });
    }

    const applications = await Application.find({
      seeker: seekerId
    })
      .populate("job", "title company location jobType salary")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Your applications fetched successfully",
      applications
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// UPDATE APPLICATION STATUS
export const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { recruiterId, status } = req.body;

    const allowedStatuses = [
      "Pending",
      "Shortlisted",
      "Rejected",
      "Selected"
    ];

    if (!recruiterId || !status) {
      return res.status(400).json({
        message: "Recruiter ID and status are required"
      });
    }

    if (
      !mongoose.isValidObjectId(applicationId) ||
      !mongoose.isValidObjectId(recruiterId)
    ) {
      return res.status(400).json({
        message: "Invalid application or recruiter ID"
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid application status"
      });
    }

    const recruiter = await User.findById(recruiterId);

    if (!recruiter || recruiter.role !== "recruiter") {
      return res.status(403).json({
        message: "Only recruiters can update application status"
      });
    }

    const application = await Application.findById(applicationId);

    if (!application) {
      return res.status(404).json({
        message: "Application not found"
      });
    }

    const job = await Job.findById(application.job);

    if (!job || job.recruiter.toString() !== recruiterId) {
      return res.status(403).json({
        message: "You cannot update this application"
      });
    }

    application.status = status;
    await application.save();

    const updatedApplication = await Application.findById(applicationId)
      .populate("job", "title company location jobType salary")
      .populate("seeker", "name email");

    res.status(200).json({
      message: "Application status updated successfully",
      application: updatedApplication
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
