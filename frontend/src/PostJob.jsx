
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  LogOut
} from "lucide-react";

const API_URL = "https://jobsphere-backend-6v1x.onrender.com";

const categories = [
  "Software Development",
  "Data Science",
  "Marketing",
  "Design",
  "Finance",
  "Human Resources"
];

function PostJob() {
  const navigate = useNavigate();

  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  const [formData, setFormData] = useState({
    title: "",
    company: "",
    location: "",
    jobType: "",
    category: "",
    salary: "",
    description: ""
  });

  const [submitting, setSubmitting] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousFormData) => ({
      ...previousFormData,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!user?.id || user.role !== "recruiter") {
      alert("Please login with a recruiter account.");
      navigate("/login");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/jobs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...formData,
          recruiter: user.id
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to post job");
      }

      alert("Job posted successfully!");
      navigate("/dashboard/recruiter");
    } catch (error) {
      console.error("Post Job Error:", error);
      alert(error.message || "Unable to post job");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">

      <nav className="navbar">
        <Link to="/dashboard/recruiter" className="logo">
          Job<span>Sphere</span>
        </Link>

        <div className="nav-links">
          <Link to="/dashboard/recruiter">Dashboard</Link>
          <Link to="/post-job">Post a Job</Link>
          <a href="/dashboard/recruiter#my-jobs">My Jobs</a>
          <a href="/dashboard/recruiter#received-applications">
            Applications
          </a>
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
        <h1>Post a <span>New Job</span></h1>
        <p>
          Share your job opportunity and connect with suitable candidates.
        </p>
      </section>

      <main className="post-job-container">

        <Link to="/dashboard/recruiter" className="back-link">
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="post-job-card">

          <div className="post-job-heading">
            <div className="profile-icon">
              <BriefcaseBusiness size={30} />
            </div>

            <div>
              <h2>Job Details</h2>
              <p>
                Enter the details of the position you want to publish.
              </p>
            </div>
          </div>

          <form className="job-form" onSubmit={handleSubmit}>

            <div className="post-job-field">
              <label>Job Title</label>
              <input
                type="text"
                name="title"
                placeholder="e.g. Frontend Developer"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="post-job-field">
              <label>Company Name</label>
              <input
                type="text"
                name="company"
                placeholder="Enter company name"
                value={formData.company}
                onChange={handleChange}
                required
              />
            </div>

            <div className="post-job-field">
              <label>Job Location</label>
              <input
                type="text"
                name="location"
                placeholder="e.g. Chandigarh or Remote"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </div>

            <div className="post-job-field">
              <label>Job Type</label>
              <select
                name="jobType"
                value={formData.jobType}
                onChange={handleChange}
                required
              >
                <option value="">Select Job Type</option>
                <option value="Full Time">Full Time</option>
                <option value="Part Time">Part Time</option>
                <option value="Internship">Internship</option>
                <option value="Remote">Remote</option>
              </select>
            </div>

            <div className="post-job-field">
              <label>Job Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select Job Category</option>

                {categories.map((category) => (
                  <option value={category} key={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="post-job-field">
              <label>Salary</label>
              <input
                type="text"
                name="salary"
                placeholder="e.g. 4-6 LPA"
                value={formData.salary}
                onChange={handleChange}
                required
              />
            </div>

            <div className="post-job-field full-width">
              <label>Job Description</label>
              <textarea
                name="description"
                placeholder="Describe the job responsibilities, skills and requirements..."
                value={formData.description}
                onChange={handleChange}
                rows="6"
                required
              />
            </div>

            <div className="post-job-actions full-width">
              <Link to="/dashboard/recruiter" className="cancel-btn">
                Cancel
              </Link>

              <button
                type="submit"
                className="primary-btn"
                disabled={submitting}
              >
                {submitting ? "Publishing..." : "Publish Job"}
              </button>
            </div>

          </form>
        </div>
      </main>

      <footer>
        <h2>Job<span>Sphere</span></h2>
        <p>Connecting talent with opportunity.</p>
      </footer>

    </div>
  );
}

export default PostJob;
