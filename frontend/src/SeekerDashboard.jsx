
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
  ArrowRight,
  CalendarDays,
  RefreshCw,
  CheckCircle,
  Clock,
  XCircle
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

  const [refreshing, setRefreshing] = useState(false);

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
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    if (isSeeker) {
      fetchApplications();
    }
  }, [fetchApplications, isSeeker]);

  const getCount = (status) =>
    applications.filter(
      (application) => (application.status || "Pending") === status
    ).length;

  const pendingCount = getCount("Pending");
  const shortlistedCount = getCount("Shortlisted");
  const selectedCount = getCount("Selected");
  const rejectedCount = getCount("Rejected");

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

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const getProgressStep = (status) => {
    switch (status) {
      case "Shortlisted":
        return 2;
      case "Selected":
        return 3;
      default:
        return 1;
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchApplications();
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

        {/* APPLICATION TRACKER STATISTICS */}
        <section className="dashboard-section">
          <div className="tracker-heading">
            <div>
              <h2>Application Overview</h2>
              <p>Track the progress of all your job applications.</p>
            </div>

            <button
              type="button"
              className="tracker-refresh-btn"
              onClick={handleRefresh}
              disabled={loading || refreshing || !isSeeker}
            >
              <RefreshCw size={16} />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          <div className="dashboard-stats tracker-stats">
            <div className="dashboard-stat">
              <FileText size={25} />
              <h2>{applications.length}</h2>
              <p>Total Applications</p>
            </div>

            <div className="dashboard-stat">
              <Clock size={25} />
              <h2>{pendingCount}</h2>
              <p>Pending</p>
            </div>

            <div className="dashboard-stat">
              <BriefcaseBusiness size={25} />
              <h2>{shortlistedCount}</h2>
              <p>Shortlisted</p>
            </div>

            <div className="dashboard-stat">
              <CheckCircle size={25} />
              <h2>{selectedCount}</h2>
              <p>Selected</p>
            </div>

            <div className="dashboard-stat">
              <XCircle size={25} />
              <h2>{rejectedCount}</h2>
              <p>Rejected</p>
            </div>

            <div className="dashboard-stat">
              <Bookmark size={25} />
              <h2>{savedJobs.length}</h2>
              <p>Saved Jobs</p>
            </div>
          </div>
        </section>

        {/* MY APPLICATIONS */}
        <section
          className="dashboard-section"
          id="my-applications"
        >
          <h2>My Applications</h2>
          <p className="tracker-subtitle">
            View application details and check your latest recruitment status.
          </p>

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
              {applications.map((application) => {
                const status = application.status || "Pending";
                const progressStep = getProgressStep(status);

                return (
                  <div className="application-card tracker-application-card" key={application._id}>
                    <div className="job-icon">
                      <BriefcaseBusiness size={23} />
                    </div>

                    <div className="application-info tracker-application-info">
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

                      <span className="application-date">
                        <CalendarDays size={14} />
                        Applied on: {formatDate(application.createdAt)}
                      </span>
                    </div>

                    <div className="tracker-status-area">
                      <span
                        className={`seeker-status ${getStatusClass(status)}`}
                      >
                        {status}
                      </span>

                      {status === "Rejected" ? (
                        <div className="tracker-rejected-message">
                          <XCircle size={16} />
                          Application not selected
                        </div>
                      ) : (
                        <div className="application-progress">
                          <div className="progress-step">
                            <span className={progressStep >= 1 ? "active" : ""}>
                              1
                            </span>
                            <small>Applied</small>
                          </div>

                          <div className={`progress-line ${progressStep >= 2 ? "active" : ""}`} />

                          <div className="progress-step">
                            <span className={progressStep >= 2 ? "active" : ""}>
                              2
                            </span>
                            <small>Shortlisted</small>
                          </div>

                          <div className={`progress-line ${progressStep >= 3 ? "active" : ""}`} />

                          <div className="progress-step">
                            <span className={progressStep >= 3 ? "active" : ""}>
                              3
                            </span>
                            <small>Selected</small>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* SAVED JOBS */}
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
