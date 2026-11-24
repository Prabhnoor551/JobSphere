
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import {
  BriefcaseBusiness,
  Search,
  MapPin,
  Users,
  Building2,
  ArrowRight
} from "lucide-react";

import Login from "./Loginpage.jsx";
import Register from "./Register.jsx";
import Jobs from "./Jobs.jsx";
import JobDetails from "./JobDetails.jsx";
import SeekerDashboard from "./SeekerDashboard.jsx";
import RecruiterDashboard from "./RecruiterDashboard.jsx";
import PostJob from "./PostJob.jsx";

import "./App.css";

function Home() {
  const categories = [
    "Software Development",
    "Data Science",
    "Marketing",
    "Design",
    "Finance",
    "Human Resources"
  ];

  const featuredJobs = [
    {
      id: 1,
      title: "Frontend Developer",
      company: "Tech Solutions",
      location: "Remote",
      type: "Full Time",
      salary: "₹4–6 LPA"
    },
    {
      id: 2,
      title: "Backend Developer",
      company: "Digital Innovations",
      location: "Bangalore",
      type: "Full Time",
      salary: "₹5–8 LPA"
    },
    {
      id: 3,
      title: "UI/UX Designer",
      company: "Creative Studio",
      location: "Delhi",
      type: "Internship",
      salary: "₹15K/month"
    }
  ];

  return (
    <div className="app">

      <nav className="navbar">
        <Link to="/" className="logo">
          Job<span>Sphere</span>
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/jobs">Find Jobs</Link>
          <a href="#categories">Categories</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-buttons">
          <Link to="/login" className="login-btn">Login</Link>
          <Link to="/register" className="register-btn">Register</Link>
        </div>
      </nav>

      <section className="hero" id="home">
        <div className="hero-content">
          <p className="tagline">YOUR CAREER STARTS HERE</p>

          <h1>
            Find Your <span>Dream Job</span>
            <br />
            With JobSphere
          </h1>

          <p className="hero-description">
            Discover opportunities, connect with recruiters,
            and take the next step in your career.
          </p>

          <div className="search-box">
            <div className="search-field">
              <Search size={20} />
              <input
                type="text"
                placeholder="Explore available jobs"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    window.location.href = "/jobs";
                  }
                }}
              />
            </div>

            <div className="search-field">
              <MapPin size={20} />
              <input
                type="text"
                placeholder="Location"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    window.location.href = "/jobs";
                  }
                }}
              />
            </div>

            <Link to="/jobs" className="search-btn">
              Search Jobs
            </Link>
          </div>

          <p className="popular-search">
            Popular: React Developer, Java, Data Analyst
          </p>
        </div>
      </section>

      <section className="stats">
        <div>
          <Users size={28} />
          <h2>1,200+</h2>
          <p>Job Seekers</p>
        </div>

        <div>
          <Building2 size={28} />
          <h2>300+</h2>
          <p>Companies</p>
        </div>

        <div>
          <BriefcaseBusiness size={28} />
          <h2>500+</h2>
          <p>Available Jobs</p>
        </div>
      </section>

      <section className="section" id="categories">
        <div className="section-heading">
          <p>EXPLORE OPPORTUNITIES</p>
          <h2>Popular Job Categories</h2>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <Link
              to="/jobs"
              className="category-card"
              key={category}
            >
              <BriefcaseBusiness size={28} />
              <h3>{category}</h3>
              <ArrowRight size={18} />
            </Link>
          ))}
        </div>
      </section>

      <section className="section" id="jobs">
        <div className="section-heading">
          <p>RECENT OPPORTUNITIES</p>
          <h2>Featured Jobs</h2>
        </div>

        <div className="job-grid">
          {featuredJobs.map((job) => (
            <div className="job-card" key={job.id}>
              <div className="job-icon">
                <BriefcaseBusiness size={26} />
              </div>

              <h3>{job.title}</h3>
              <p className="company">{job.company}</p>

              <div className="job-details">
                <span>
                  <MapPin size={15} /> {job.location}
                </span>
                <span>{job.type}</span>
              </div>

              <div className="job-bottom">
                <strong>{job.salary}</strong>
                <Link to={`/jobs/${job.id}`}>
                  View Job <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="center-button">
          <Link to="/jobs" className="primary-btn">
            Explore All Jobs
          </Link>
        </div>
      </section>

      <footer id="about">
        <h2>Job<span>Sphere</span></h2>
        <p>Connecting talent with opportunity.</p>
        <p>© 2026 JobSphere. All rights reserved.</p>
      </footer>

    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetails />} />
        <Route
          path="/dashboard/seeker"
          element={<SeekerDashboard />}
        />
        <Route
          path="/dashboard/recruiter"
          element={<RecruiterDashboard />}
        />
        <Route path="/post-job" element={<PostJob />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
