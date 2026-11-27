
import { useCallback, useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
  User,
  BriefcaseBusiness,
  Bookmark,
  FileText,
  MapPin,
  LogOut,
  Sparkles,
  ArrowRight
} from "lucide-react";

const API_URL = "https://jobsphere-backend-6v1x.onrender.com";

function SeekerDashboard() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  const isSeeker = Boolean(user?.id && user.role === "seeker");

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(isSeeker);
  const [error, setError] = useState(
    isSeeker ? "" : "Please login with a job seeker account."
  );

  const savedJobs = [
    "Data Analyst - Data Minds",
    "Java Developer Intern - CodeWorks"
  ];

  const fetchApplications = useCallback(async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/applications/my?seekerId=${encodeURIComponent(user.id)}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch applications");
      }

      setApplications(data.applications || []);
      setError("");
    } catch (error) {
      console.error("Fetch Seeker Applications Error:", error);
      setError("Unable to load your applications. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (isSeeker) {
      fetchApplications();
    }
  }, [fetchApplications, isSeeker]);

  const shortlistedCount = applications.filter(
    (application) => application.status === "Shortlisted"
  ).length;

  const getStatusClass = (status) => {
    switch (status) {
      case "Shortlisted":
        return "status-shortlisted";
      case "Selected":
        return "status-selected";
      case "Rejected":
        return "status-rejected";
      default:
        return "status-pending";
    }
  };

  return (
    <div className="page-container">

      <nav className="navbar">
        <Link to="/" className="logo">
          Job<span>Sphere</span>
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/jobs">Find Jobs</Link>
          <Link to="/dashboard/seeker">Dashboard</Link>
          <Link to="/resume-analyzer">Resume Analyzer</Link>
          <a href="#my-applications">My Applications</a>
          <a href="#saved-jobs">Saved Jobs</a>
        </div>

        <div className="nav-buttons">
          <button
            type="button"
            className="login-btn"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </nav>

      <section className="page-header">
        <p className="tagline">JOB SEEKER AREA</p>
        <h1>My <span>Dashboard</span></h1>
        <p>Track your applications and manage your job search.</p>
      </section>

      <main className="dashboard-container">

        <div className="welcome-card">
          <div className="profile-icon">
            <User size={32} />
          </div>

          <div>
            <h2>Welcome, {user?.name || "Job Seeker"}!</h2>
            <p>
              Manage your profile and keep track of your career opportunities.
            </p>
          </div>

          <Link to="/jobs" className="primary-btn">
            Explore Jobs
          </Link>
        </div>

        {/* RESUME ANALYZER SHORTCUT */}
        <section className="dashboard-section">
          <div className="welcome-card">
            <div className="profile-icon">
              <Sparkles size={30} />
            </div>

            <div>
              <h2>Improve Your Resume with AI</h2>
              <p>
                Upload your resume, check your resume score,
                discover missing sections and get AI-powered feedback.
              </p>
            </div>

            <Link to="/resume-analyzer" className="primary-btn">
              Analyze Resume <ArrowRight size={17} />
            </Link>
          </div>
        </section>

        <div className="dashboard-stats">
          <div className="dashboard-stat">
            <FileText size={25} />
            <h2>{applications.length}</h2>
            <p>Applied Jobs</p>
          </div>

          <div className="dashboard-stat">
            <Bookmark size={25} />
            <h2>{savedJobs.length}</h2>
            <p>Saved Jobs</p>
          </div>

          <div className="dashboard-stat">
            <BriefcaseBusiness size={25} />
            <h2>{shortlistedCount}</h2>
            <p>Shortlisted</p>
          </div>
        </div>

        <section
          className="dashboard-section"
          id="my-applications"
        >
          <h2>My Applications</h2>

          {loading ? (
            <div className="empty-state">
              <p>Loading your applications...</p>
            </div>
          ) : error ? (
            <div className="empty-state">
              <p>{error}</p>

              {isSeeker && (
                <button
                  className="primary-btn"
                  onClick={() => {
                    setLoading(true);
                    fetchApplications();
                  }}
                >
                  Try Again
                </button>
              )}
            </div>
          ) : applications.length === 0 ? (
            <div className="empty-state">
              <FileText size={35} />
              <h3>No applications yet</h3>
              <p>Explore available jobs and apply to see them here.</p>

              <Link to="/jobs" className="primary-btn">
                Explore Jobs
              </Link>
            </div>
          ) : (
            <div className="application-list">
              {applications.map((application) => (
                <div className="application-card" key={application._id}>
                  <div className="job-icon">
                    <BriefcaseBusiness size={23} />
                  </div>

                  <div className="application-info">
                    <h3>
                      {application.job?.title || "Job no longer available"}
                    </h3>

                    <p>
                      {application.job?.company || "Company unavailable"}
                    </p>

                    <span>
                      <MapPin size={14} />
                      {application.job?.location || "Location unavailable"}
                    </span>
                  </div>

                  <span
                    className={`seeker-status ${getStatusClass(
                      application.status
                    )}`}
                  >
                    {application.status || "Pending"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section
          className="dashboard-section"
          id="saved-jobs"
        >
          <h2>Saved Jobs</h2>

          <div className="saved-jobs-list">
            {savedJobs.map((job) => (
              <div className="saved-job" key={job}>
                <Bookmark size={19} />
                <span>{job}</span>
                <Link to="/jobs">Explore</Link>
              </div>
            ))}
          </div>
        </section>

      </main>

      <footer>
        <h2>Job<span>Sphere</span></h2>
        <p>Connecting talent with opportunity.</p>
      </footer>

    </div>
  );
}

export default SeekerDashboard;
