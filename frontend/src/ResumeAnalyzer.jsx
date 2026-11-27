
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Upload,
  FileText,
  Sparkles,
  CheckCircle,
  AlertCircle,
  LoaderCircle,
  ArrowLeft,
  LogOut,
  Award,
  Target,
  BriefcaseBusiness,
  GraduationCap,
  Code,
  RefreshCw
} from "lucide-react";
import "./ResumeAnalyzer.css";

const API_URL = "https://jobsphere-backend-6v1x.onrender.com";

function ResumeAnalyzer() {
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [dragActive, setDragActive] = useState(false);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetchPreviousResume();
  }, []);

  // =====================================
  // FETCH PREVIOUS RESUME
  // =====================================

  const fetchPreviousResume = async () => {
    try {
      const response = await fetch(`${API_URL}/api/resume/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok && data.resume) {
        setResult(data.resume);
      }
    } catch (err) {
      console.error("Fetch Resume Error:", err);
    } finally {
      setFetching(false);
    }
  };

  // =====================================
  // FILE VALIDATION
  // =====================================

  const validateFile = (selectedFile) => {
    setError("");
    setSuccess("");

    if (!selectedFile) return false;

    if (
      selectedFile.type !== "application/pdf" &&
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a PDF file only.");
      return false;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5 MB.");
      return false;
    }

    setFile(selectedFile);
    return true;
  };

  const handleFileChange = (event) => {
    validateFile(event.target.files[0]);
  };

  // =====================================
  // DRAG AND DROP
  // =====================================

  const handleDragOver = (event) => {
    event.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragActive(false);

    const droppedFile = event.dataTransfer.files[0];

    if (droppedFile) {
      validateFile(droppedFile);
    }
  };

  // =====================================
  // UPLOAD AND ANALYZE
  // =====================================

  const handleUpload = async () => {
    if (!file) {
      setError("Please select your resume first.");
      return;
    }

    if (!token) {
      navigate("/login");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("resume", file);

      const response = await fetch(`${API_URL}/api/resume/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Resume upload failed.");
      }

      if (!data.resume) {
        throw new Error("Analysis result was not received from server.");
      }

      setResult(data.resume);
      setSuccess(data.message || "Resume uploaded successfully!");
      setFile(null);

      // Reset file input
      const input = document.getElementById("resume-file");
      if (input) input.value = "";

    } catch (err) {
      console.error("Resume Upload Error:", err);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // LOGOUT
  // =====================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // =====================================
  // FORMAT SECTION NAME
  // =====================================

  const formatName = (name) => {
    return name.charAt(0).toUpperCase() + name.slice(1);
  };

  if (fetching) {
    return (
      <div className="ra-loading-page">
        <LoaderCircle className="ra-spinner" size={36} />
        <p>Loading Resume Analyzer...</p>
      </div>
    );
  }

  const basic = result?.basicAnalysis || {};
  const ai = result?.aiFeedback || {};
  const sections = basic.sections || {};

  return (
    <div className="ra-page">

      {/* NAVBAR */}
      <nav className="ra-navbar">
        <Link to="/" className="ra-brand">
          <BriefcaseBusiness size={25} />
          <span>JobSphere</span>
        </Link>

        <div className="ra-nav-links">
          <Link to="/">Home</Link>
          <Link to="/jobs">Find Jobs</Link>
          <Link to="/dashboard/seeker">Dashboard</Link>
        </div>

        <button className="ra-logout" onClick={handleLogout}>
          <LogOut size={17} />
          Logout
        </button>
      </nav>

      <main className="ra-container">

        {/* PAGE HEADING */}
        <div className="ra-heading">
          <Link to="/dashboard/seeker" className="ra-back">
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <div className="ra-heading-icon">
            <Sparkles size={28} />
          </div>

          <h1>AI Resume Analyzer</h1>

          <p>
            Upload your resume and get insights to improve your
            profile and make your job applications stronger.
          </p>
        </div>

        {/* UPLOAD CARD */}
        <section className="ra-upload-card">
          <div className="ra-card-title">
            <div>
              <h2>Upload Your Resume</h2>
              <p>Upload your latest resume in PDF format.</p>
            </div>
            <FileText size={30} />
          </div>

          <div
            className={`ra-dropzone ${dragActive ? "ra-drag-active" : ""}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="ra-upload-icon">
              <Upload size={30} />
            </div>

            <h3>Drag and drop your resume here</h3>
            <p>or choose a file from your device</p>

            <label htmlFor="resume-file" className="ra-choose-btn">
              Choose PDF
            </label>

            <input
              id="resume-file"
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              hidden
            />

            <span className="ra-file-limit">
              PDF format · Maximum file size 5 MB
            </span>
          </div>

          {file && (
            <div className="ra-selected-file">
              <FileText size={22} />
              <div>
                <strong>{file.name}</strong>
                <span>{(file.size / 1024 / 1024).toFixed(2)} MB</span>
              </div>
              <button
                className="ra-remove-file"
                onClick={() => setFile(null)}
                type="button"
              >
                ×
              </button>
            </div>
          )}

          {error && (
            <div className="ra-message ra-error">
              <AlertCircle size={19} />
              {error}
            </div>
          )}

          {success && (
            <div className="ra-message ra-success">
              <CheckCircle size={19} />
              {success}
            </div>
          )}

          <button
            className="ra-analyze-btn"
            onClick={handleUpload}
            disabled={!file || loading}
          >
            {loading ? (
              <>
                <LoaderCircle className="ra-spinner" size={19} />
                Analyzing Resume...
              </>
            ) : (
              <>
                <Sparkles size={19} />
                Upload & Analyze Resume
              </>
            )}
          </button>
        </section>

        {/* ANALYSIS RESULTS */}
        {result && (
          <section className="ra-results">

            <div className="ra-results-heading">
              <div>
                <span className="ra-eyebrow">YOUR RESULTS</span>
                <h2>Resume Analysis Report</h2>
                <p>Analysis for {result.fileName}</p>
              </div>

              <button
                className="ra-refresh-btn"
                onClick={fetchPreviousResume}
                type="button"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            {/* SCORE AND STATS */}
            <div className="ra-stats-grid">
              <div className="ra-stat-card ra-score-card">
                <div className="ra-stat-icon">
                  <Award size={23} />
                </div>
                <span>Resume Score</span>
                <strong>{basic.score ?? 0}<small>/100</small></strong>
                <div className="ra-progress">
                  <div
                    style={{
                      width: `${Math.min(basic.score || 0, 100)}%`
                    }}
                  />
                </div>
              </div>

              <div className="ra-stat-card">
                <div className="ra-stat-icon">
                  <Code size={23} />
                </div>
                <span>Skills Detected</span>
                <strong>{basic.skillCount ?? 0}</strong>
              </div>

              <div className="ra-stat-card">
                <div className="ra-stat-icon">
                  <FileText size={23} />
                </div>
                <span>Word Count</span>
                <strong>{basic.wordCount ?? 0}</strong>
              </div>

              <div className="ra-stat-card">
                <div className="ra-stat-icon">
                  <Target size={23} />
                </div>
                <span>Sections Present</span>
                <strong>
                  {Object.values(sections).filter(Boolean).length}/
                  {Object.keys(sections).length}
                </strong>
              </div>
            </div>

            {/* DETECTED SKILLS */}
            <div className="ra-result-card">
              <div className="ra-section-heading">
                <Code size={22} />
                <h3>Detected Skills</h3>
              </div>

              {basic.skills?.length > 0 ? (
                <div className="ra-skills-list">
                  {basic.skills.map((skill, index) => (
                    <span key={index} className="ra-skill">
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="ra-empty">
                  No skills were detected. Add a clear skills section to your resume.
                </p>
              )}
            </div>

            {/* SECTION CHECK */}
            <div className="ra-result-card">
              <div className="ra-section-heading">
                <GraduationCap size={22} />
                <h3>Resume Section Analysis</h3>
              </div>

              <div className="ra-sections-grid">
                {Object.entries(sections).map(([name, present]) => (
                  <div className="ra-section-item" key={name}>
                    {present ? (
                      <CheckCircle size={19} className="ra-present" />
                    ) : (
                      <AlertCircle size={19} className="ra-missing" />
                    )}
                    <span>{formatName(name)}</span>
                    <strong>{present ? "Present" : "Missing"}</strong>
                  </div>
                ))}
              </div>

              {basic.missingSections?.length > 0 && (
                <div className="ra-missing-box">
                  <strong>Sections to improve:</strong>
                  <p>
                    {basic.missingSections.map(formatName).join(", ")}
                  </p>
                </div>
              )}
            </div>

            {/* AI FEEDBACK */}
            <div className="ra-ai-card">
              <div className="ra-ai-heading">
                <div className="ra-ai-icon">
                  <Sparkles size={25} />
                </div>
                <div>
                  <h3>Gemini AI Feedback</h3>
                  <p>Personalized suggestions for your resume</p>
                </div>
              </div>

              {result.aiAnalysisAvailable && ai.overallFeedback ? (
                <div className="ra-ai-content">

                  <div className="ra-feedback-overview">
                    <h4>Overall Feedback</h4>
                    <p>{ai.overallFeedback}</p>
                  </div>

                  {[
                    {
                      title: "Strengths",
                      icon: <CheckCircle size={19} />,
                      items: ai.strengths
                    },
                    {
                      title: "Weaknesses",
                      icon: <AlertCircle size={19} />,
                      items: ai.weaknesses
                    },
                    {
                      title: "Recommended Improvements",
                      icon: <Target size={19} />,
                      items: ai.improvements
                    },
                    {
                      title: "Recommended Skills",
                      icon: <Code size={19} />,
                      items: ai.recommendedSkills
                    },
                    {
                      title: "Career Suggestions",
                      icon: <BriefcaseBusiness size={19} />,
                      items: ai.careerSuggestions
                    }
                  ].map((group) => (
                    <div className="ra-feedback-group" key={group.title}>
                      <h4>
                        {group.icon}
                        {group.title}
                      </h4>

                      {group.items?.length > 0 ? (
                        <ul>
                          {group.items.map((item, index) => (
                            <li key={index}>{item}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="ra-empty">No suggestions available.</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="ra-ai-unavailable">
                  <AlertCircle size={22} />
                  <div>
                    <strong>AI feedback is temporarily unavailable.</strong>
                    <p>
                      Your resume has been uploaded and basic analysis
                      is complete. Gemini may be experiencing high demand.
                      You can try uploading again later for AI feedback.
                    </p>
                  </div>
                </div>
              )}
            </div>

          </section>
        )}

        <div className="ra-footer-note">
          <Sparkles size={17} />
          JobSphere Resume Analyzer helps you understand and improve your resume.
        </div>
      </main>
    </div>
  );
}

export default ResumeAnalyzer;
