import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    fileName: {
      type: String,
      required: true
    },

    contentType: {
      type: String,
      default: "application/pdf"
    },

    fileData: {
      type: Buffer,
      required: true
    },

    extractedText: {
      type: String,
      default: ""
    },

    basicAnalysis: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },

    aiFeedback: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  { timestamps: true }
);

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;
