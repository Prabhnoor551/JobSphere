
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Plus,
  MapPin,
  Trash2,
  Users,
  Mail,
  LogOut
} from "lucide-react";

const API_URL = "https://jobsphere-backend-6v1x.onrender.com";

function RecruiterDashboard() {
  const navigate = useNavigate();

  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [applicationLoading, setApplicationLoading] = useState(true);

  const [error, setError] = useState("");
  const [applicationError, setApplicationError] = useState("");

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  // FETCH RECRUITER JOBS
  const fetchJobs = async () => {
    try {
      const response = await fetch(`${API_URL}/api/jobs`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch jobs");
      }

      const allJobs = Array.isArray(data) ? data : data.jobs || [];

      const recruiterJobs = allJobs.filter((job) => {
        const recruiterId =
          typeof job.recruiter === "object"
            ? job.recruiter?._id
            : job.recruiter;

        return recruiterId === user?.id;
      });

      setJobs(recruiterJobs);
      setError("");
    } catch (error) {
      console.error("Fetch Jobs Error:", error);
      setError("Unable to load your jobs. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // FETCH RECEIVED APPLICATIONS
  const fetchApplications = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/applications?recruiterId=${encodeURIComponent(user.id)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch applications");
      }

      setApplications(data.applications || []);
      setApplicationError("");
    } catch (error) {
      console.error("Fetch Applications Error:", error);
      setApplicationError("Unable to load applications. Please try again.");
    } finally {
      setApplicationLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id && user.role === "recruiter") {
      fetchJobs();
      fetchApplications();
    } else {
      setError("Please login with a recruiter account.");
      setApplicationError("Please login with a recruiter account.");
      setLoading(false);
      setApplicationLoading(false);
    }
  }, []);

  // DELETE JOB
  const handleDelete = async (jobId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this job?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}/api/jobs/${jobId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          recruiter: user.id
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete job");
      }

      alert("Job deleted successfully!");

      fetchJobs();
      fetchApplications();
    } catch (error) {
      console.error("Delete Job Error:", error);
      alert(error.message || "Unable to delete job");
    }
  };

  // UPDATE APPLICATION STATUS
  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      const response = await fetch(
        `${API_URL}/api/applications/${applicationId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            recruiterId: user.id,
            status: newStatus
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update status");
      }

      setApplications((previousApplications) =>
        previousApplications.map((application) =>
          application._id === applicationId
            ? {
                ...application,
                status: newStatus
              }
            : application
        )
      );

      alert("Application status updated successfully!");
    } catch (error) {
      console.error("Status Update Error:", error);
      alert(error.message || "Unable to update application status");
    }
  };

  return (
    <div className="page-container">

      {/* RECRUITER NAVBAR */}
      <nav className="navbar">
        <Link to="/dashboard/recruiter" className="logo">
          Job<span>Sphere</span>
        </Link>

        <div className="nav-links">
          <Link to="/dashboard/recruiter">Dashboard</Link>
          <Link to="/post-job">Post a Job</Link>
          <a href="#my-jobs">My Jobs</a>
          <a href="#received-applications">Applications</a>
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
        <p className="tagline">RECRUITER AREA</p>
        <h1>Recruiter <span>Dashboard</span></h1>
        <p>Manage your job postings and applications.</p>
      </section>

      <main className="dashboard-container">

        {/* WELCOME SECTION */}
        <div className="welcome-card">
          <div className="profile-icon">
            <BriefcaseBusiness size={32} />
          </div>

          <div>
            <h2>Welcome, {user?.name || "Recruiter"}!</h2>
            <p>
              Manage your job openings and find the right candidates.
            </p>
          </div>

          <button
            className="primary-btn"
            onClick={() => navigate("/post-job")}
          >
            <Plus size={18} />
            Post a Job
          </button>
        </div>

        {/* DASHBOARD STATS */}
        <div className="dashboard-stats">
          <div className="dashboard-stat">
            <BriefcaseBusiness size={25} />
            <h2>{jobs.length}</h2>
            <p>Posted Jobs</p>
          </div>

          <div className="dashboard-stat">
            <Users size={25} />
            <h2>{applications.length}</h2>
            <p>Applications Received</p>
          </div>

          <div className="dashboard-stat">
            <Users size={25} />
            <h2>
              {applications.filter(
                (application) => application.status === "Shortlisted"
              ).length}
            </h2>
            <p>Shortlisted Candidates</p>
          </div>
        </div>

        {/* POSTED JOBS */}
        <section className="dashboard-section" id="my-jobs">
          <h2>My Posted Jobs</h2>

          {loading ? (
            <div className="empty-state">
              <p>Loading your jobs...</p>
            </div>
          ) : error ? (
            <div className="empty-state">
              <p>{error}</p>
              <button
                className="primary-btn"
                onClick={() => {
                  setLoading(true);
                  fetchJobs();
                }}
              >
                Try Again
              </button>
            </div>
          ) : jobs.length === 0 ? (
            <div className="empty-state">
              <BriefcaseBusiness size={35} />
              <h3>No jobs posted yet</h3>
              <p>Post your first job to start receiving applications.</p>
              <button
                className="primary-btn"
                onClick={() => navigate("/post-job")}
              >
                <Plus size={18} />
                Post a Job
              </button>
            </div>
          ) : (
            <div className="job-list">
              {jobs.map((job) => (
                <div className="job-card" key={job._id}>
                  <div className="job-icon">
                    <BriefcaseBusiness size={23} />
                  </div>

                  <div className="job-info">
                    <h3>{job.title}</h3>
                    <p>{job.company}</p>

                    <span>
                      <MapPin size={14} />
                      {job.location}
                    </span>

                    <p>{job.jobType} | {job.salary}</p>
                  </div>

                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(job._id)}
                    title="Delete Job"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* RECEIVED APPLICATIONS */}
        <section
          className="dashboard-section"
          id="received-applications"
        >
          <h2>Received Applications</h2>

          {applicationLoading ? (
            <div className="empty-state">
              <p>Loading applications...</p>
            </div>
          ) : applicationError ? (
            <div className="empty-state">
              <p>{applicationError}</p>

              <button
                className="primary-btn"
                onClick={() => {
                  setApplicationLoading(true);
                  fetchApplications();
                }}
              >
                Try Again
              </button>
            </div>
          ) : applications.length === 0 ? (
            <div className="empty-state">
              <Users size={35} />
              <h3>No applications received yet</h3>
              <p>Applications from job seekers will appear here.</p>
            </div>
          ) : (
            <div className="application-list">
              {applications.map((application) => (
                <div
                  className="application-card"
                  key={application._id}
                >
                  <div className="job-icon">
                    <Users size={23} />
                  </div>

                  <div className="application-info">
                    <h3>
                      {application.seeker?.name || "Candidate"}
                    </h3>

                    <p>
                      <Mail size={14} />
                      {application.seeker?.email || "Email unavailable"}
                    </p>

                    <p>
                      Applied for:{" "}
                      {application.job?.title || "Job unavailable"}
                    </p>

                    <p>
                      Company:{" "}
                      {application.job?.company || "Company unavailable"}
                    </p>
                  </div>

                  <div className="application-status-control">
                    <label>Application Status</label>

                    <select
                      value={application.status || "Pending"}
                      onChange={(e) =>
                        handleStatusChange(
                          application._id,
                          e.target.value
                        )
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="Shortlisted">Shortlisted</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Selected">Selected</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </main>

      <footer>
        <h2>Job<span>Sphere</span></h2>
        <p>Connecting talent with opportunity.</p>
      </footer>
    </div>
  );
}

export default RecruiterDashboard;
