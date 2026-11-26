
import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate
} from "react-router-dom";

import {
  BriefcaseBusiness,
  Search,
  MapPin,
  Users,
  Building2,
  ArrowRight,
  LogOut
} from "lucide-react";

import Login from "./Loginpage.jsx";
import Register from "./Register.jsx";
import Jobs from "./Jobs.jsx";
import JobDetails from "./JobDetails.jsx";
import SeekerDashboard from "./SeekerDashboard.jsx";
import RecruiterDashboard from "./RecruiterDashboard.jsx";
import PostJob from "./PostJob.jsx";

import "./App.css";

const categories = [
  "Software Development",
  "Data Science",
  "Marketing",
  "Design",
  "Finance",
  "Human Resources"
];

function Home() {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("All");

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    navigate("/login");
  };

  const handleSearch = (event) => {
    event.preventDefault();

    const params = new URLSearchParams();

    if (keyword.trim()) {
      params.set("search", keyword.trim());
    }

    if (location.trim()) {
      params.set("location", location.trim());
    }

    if (jobType !== "All") {
      params.set("jobType", jobType);
    }

    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const clearSearch = () => {
    setKeyword("");
    setLocation("");
    setJobType("All");
  };

  const searchPopularKeyword = (value) => {
    navigate(`/jobs?search=${encodeURIComponent(value)}`);
  };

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
          {user?.role === "recruiter" ? (
            <>
              <Link to="/dashboard/recruiter">Dashboard</Link>
              <Link to="/post-job">Post a Job</Link>
              <Link to="/dashboard/recruiter#my-jobs">My Jobs</Link>
              <Link to="/dashboard/recruiter#received-applications">
                Applications
              </Link>
            </>
          ) : (
            <>
              <Link to="/">Home</Link>
              <Link to="/jobs">Find Jobs</Link>
              <a href="#categories">Categories</a>
              <a href="#about">About</a>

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

      {/* HERO AND SMART SEARCH */}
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

          <form className="search-box" onSubmit={handleSearch}>
            <div className="search-field">
              <Search size={20} />
              <input
                type="text"
                placeholder="Job title, company or skills"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
              />
            </div>

            <div className="search-field">
              <MapPin size={20} />
              <input
                type="text"
                placeholder="Location"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
              />
            </div>

            <select
              value={jobType}
              onChange={(event) => setJobType(event.target.value)}
              aria-label="Select job type"
            >
              <option value="All">All Job Types</option>
              <option value="Full Time">Full Time</option>
              <option value="Part Time">Part Time</option>
              <option value="Internship">Internship</option>
              <option value="Remote">Remote</option>
            </select>

            <button type="submit" className="search-btn">
              Search Jobs
            </button>
          </form>

          <button
            type="button"
            className="clear-btn"
            onClick={clearSearch}
          >
            Clear Filters
          </button>

          <div className="popular-search">
            <strong>Popular Searches: </strong>

            {[
              "Frontend Developer",
              "Java Developer",
              "React Developer",
              "Internship",
              "Remote"
            ].map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => searchPopularKeyword(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* STATISTICS */}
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

      {/* CATEGORIES */}
      <section className="section" id="categories">
        <div className="section-heading">
          <p>EXPLORE OPPORTUNITIES</p>
          <h2>Popular Job Categories</h2>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <Link
              to={`/jobs?category=${encodeURIComponent(category)}`}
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

      {/* FEATURED JOBS */}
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

                <Link to="/jobs">
                  View Jobs <ArrowRight size={16} />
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

      {/* FOOTER */}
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
