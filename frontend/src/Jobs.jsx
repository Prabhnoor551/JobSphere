
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  ArrowRight,
  LogOut
} from "lucide-react";

import "./jobs.css";

const API_URL = "https://jobsphere-backend-6v1x.onrender.com";

function Jobs() {
  const navigate = useNavigate();

  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  const [jobsData, setJobsData] = useState([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await fetch(`${API_URL}/api/jobs`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch jobs");
        }

        const allJobs = Array.isArray(data)
          ? data
          : data.jobs || [];

        setJobsData(allJobs);
        setError("");
      } catch (error) {
        console.error("Error fetching jobs:", error);
        setError("Unable to load jobs. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const filteredJobs = jobsData.filter((job) => {
    const title = (job.title || "").toLowerCase();
    const company = (job.company || "").toLowerCase();
    const jobLocation = (job.location || "").toLowerCase();
    const type = job.jobType || "";

    const matchesSearch =
      title.includes(search.toLowerCase()) ||
      company.includes(search.toLowerCase());

    const matchesLocation =
      jobLocation.includes(location.toLowerCase());

    const matchesType =
      jobType === "All" || type === jobType;

    return matchesSearch && matchesLocation && matchesType;
  });

  const clearFilters = () => {
    setSearch("");
    setLocation("");
    setJobType("All");
  };

  return (
    <div className="page-container">

      {/* NAVBAR */}
      <nav className="navbar">
        <Link to="/" className="logo">
          Job<span>Sphere</span>
        </Link>

        <div className="nav-links">
          {user?.role === "recruiter" ? (
            <>
              <Link to="/dashboard/recruiter">Dashboard</Link>
              <Link to="/post-job">Post a Job</Link>
              <Link to="/dashboard/recruiter#received-applications">
                Applications
              </Link>
            </>
          ) : (
            <>
              <Link to="/">Home</Link>
              <Link to="/jobs">Find Jobs</Link>
              {user?.role === "seeker" && (
                <Link to="/dashboard/seeker">My Dashboard</Link>
              )}
            </>
          )}
        </div>

        <div className="nav-buttons">
          {user ? (
            <button
              type="button"
              className="login-btn"
              onClick={handleLogout}
            >
              <LogOut size={16} />
              Logout
            </button>
          ) : (
            <>
              <Link to="/login" className="login-btn">
                Login
              </Link>
              <Link to="/register" className="register-btn">
                Register
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* PAGE HEADER */}
      <section className="page-header">
        <p className="tagline">FIND YOUR NEXT OPPORTUNITY</p>

        <h1>
          Explore <span>Available Jobs</span>
        </h1>

        <p>
          Discover jobs that match your skills and career goals.
        </p>
      </section>

      <main className="jobs-page-content">

        {/* FILTERS */}
        <div className="filter-panel">

          <div className="filter-input">
            <Search size={20} />

            <input
              type="text"
              placeholder="Search job title or company"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-input">
            <MapPin size={20} />

            <input
              type="text"
              placeholder="Search location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <select
            value={jobType}
            onChange={(e) => setJobType(e.target.value)}
          >
            <option value="All">All Job Types</option>
            <option value="Full Time">Full Time</option>
            <option value="Part Time">Part Time</option>
            <option value="Internship">Internship</option>
            <option value="Remote">Remote</option>
          </select>

          <button className="clear-btn" onClick={clearFilters}>
            Clear Filters
          </button>

        </div>

        {/* RESULTS */}
        <div className="results-heading">
          <div>
            <h2>Latest Job Openings</h2>
            <p>
              {loading
                ? "Loading jobs..."
                : `${filteredJobs.length} jobs found`}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">
            <BriefcaseBusiness size={38} />
            <h3>Loading jobs...</h3>
            <p>Please wait while we find opportunities for you.</p>
          </div>
        ) : error ? (
          <div className="empty-state">
            <h3>Unable to load jobs</h3>
            <p>{error}</p>
          </div>
        ) : filteredJobs.length > 0 ? (

          <div className="jobs-grid">

            {filteredJobs.map((job) => (
              <div className="job-card" key={job._id}>

                <div className="job-icon">
                  <BriefcaseBusiness size={26} />
                </div>

                <h3>{job.title}</h3>

                <p className="company">{job.company}</p>

                <div className="job-details">
                  <span>
                    <MapPin size={15} />
                    {job.location || "Location not specified"}
                  </span>

                  <span className="job-type-label">
                    {job.jobType}
                  </span>
                </div>

                <p className="job-salary">
                  ₹{job.salary}
                </p>

                <div className="job-bottom">
                  <span className="job-label">Open Position</span>

                  <Link to={`/jobs/${job._id}`}>
                    View Details <ArrowRight size={16} />
                  </Link>
                </div>

              </div>
            ))}

          </div>

        ) : (

          <div className="empty-state">
            <BriefcaseBusiness size={42} />
            <h3>No jobs found</h3>
            <p>Try changing your search or filters.</p>
            <button className="clear-btn" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>

        )}

      </main>

      <footer>
        <h2>Job<span>Sphere</span></h2>
        <p>Connecting talent with opportunity.</p>
        <p>© 2026 JobSphere. All rights reserved.</p>
      </footer>

    </div>
  );
}

export default Jobs;
