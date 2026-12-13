
import {
  BrowserRouter,
  Routes,
  Route,
  Link
} from "react-router-dom";

import {
  BriefcaseBusiness,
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
import Navbar from "./Navbar.jsx";
import ResumeAnalyzer from "./ResumeAnalyzer.jsx";
import CareerAssistant from "./CareerAssistant.jsx";

import "./App.css";

// ==========================================
// JOB CATEGORIES
// ==========================================

const categories = [
  "Software Development",
  "Data Science",
  "Marketing",
  "Design",
  "Finance",
  "Human Resources"
];

// ==========================================
// HOME PAGE
// ==========================================

function Home() {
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

      <Navbar />

      {/* HERO SECTION */}

      <section className="hero" id="home">
        <div className="hero-content">

          <p className="tagline">
            YOUR CAREER STARTS HERE
          </p>

          <h1>
            Find Your <span>Dream Job</span>
            <br />
            With JobSphere
          </h1>

          <p className="hero-description">
            Discover opportunities, connect with recruiters,
            and take the next step in your career.
          </p>

          <Link to="/jobs" className="primary-btn">
            Explore Jobs <ArrowRight size={17} />
          </Link>

        </div>
      </section>

      {/* STATS SECTION */}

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

      {/* CATEGORIES SECTION */}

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

              <p className="company">
                {job.company}
              </p>

              <div className="job-details">

                <span>
                  <MapPin size={15} />
                  {job.location}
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

        <h2>
          Job<span>Sphere</span>
        </h2>

        <p>Connecting talent with opportunity.</p>

        <p>© 2026 JobSphere. All rights reserved.</p>

      </footer>

    </div>
  );
}

// ==========================================
// MAIN APP ROUTES
// ==========================================

function App() {
  return (
    <BrowserRouter>

      {/* AI CAREER ASSISTANT */}
      {/* Available only to logged-in seekers and recruiters */}

      <CareerAssistant />

      <Routes>

        {/* HOME */}

        <Route
          path="/"
          element={<Home />}
        />

        {/* AUTHENTICATION */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        {/* JOBS */}

        <Route
          path="/jobs"
          element={<Jobs />}
        />

        <Route
          path="/jobs/:id"
          element={<JobDetails />}
        />

        {/* SEEKER DASHBOARD */}

        <Route
          path="/dashboard/seeker"
          element={<SeekerDashboard />}
        />

        {/* RECRUITER DASHBOARD */}

        <Route
          path="/dashboard/recruiter"
          element={<RecruiterDashboard />}
        />

        {/* POST JOB */}

        <Route
          path="/post-job"
          element={<PostJob />}
        />

        {/* RESUME ANALYZER */}

        <Route
          path="/resume-analyzer"
          element={<ResumeAnalyzer />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;
