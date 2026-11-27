
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Building2,
  ArrowRight,
  SlidersHorizontal,
  RefreshCw
} from "lucide-react";

import Navbar from "./Navbar.jsx";
import "./jobs.css";

const API_URL = "https://jobsphere-backend-6v1x.onrender.com";

const categories = [
  "All",
  "Software Development",
  "Data Science",
  "Marketing",
  "Design",
  "Finance",
  "Human Resources"
];

function Jobs() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(
    searchParams.get("search") || ""
  );

  const [location, setLocation] = useState(
    searchParams.get("location") || ""
  );

  const [jobType, setJobType] = useState(
    searchParams.get("jobType") || "All"
  );

  const [category, setCategory] = useState(
    searchParams.get("category") || "All"
  );

  const [jobs, setJobs] = useState([]);
  const [similarJobs, setSimilarJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const queryString = useMemo(
    () => searchParams.toString(),
    [searchParams]
  );

  useEffect(() => {
    const params = new URLSearchParams(queryString);

    setSearch(params.get("search") || "");
    setLocation(params.get("location") || "");
    setJobType(params.get("jobType") || "All");
    setCategory(params.get("category") || "All");
  }, [queryString]);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/jobs${queryString ? `?${queryString}` : ""}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch jobs");
        }

        const fetchedJobs = Array.isArray(data.jobs)
          ? data.jobs
          : [];

        const fetchedSimilarJobs = Array.isArray(data.similarJobs)
          ? data.similarJobs
          : [];

        const selectedCategory = (
          new URLSearchParams(queryString).get("category") || "All"
        ).trim().toLowerCase();

        const filterByCategory = (list) => {
          if (selectedCategory === "all") {
            return list;
          }

          return list.filter(
            (job) =>
              (job.category || "").trim().toLowerCase() ===
              selectedCategory
          );
        };

        setJobs(filterByCategory(fetchedJobs));
        setSimilarJobs(filterByCategory(fetchedSimilarJobs));
      } catch (err) {
        console.error("Fetch Jobs Error:", err);
        setError(err.message || "Something went wrong");
        setJobs([]);
        setSimilarJobs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [queryString]);

  const handleSearch = (event) => {
    event.preventDefault();

    const params = new URLSearchParams();

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (location.trim()) {
      params.set("location", location.trim());
    }

    if (category !== "All") {
      params.set("category", category);
    }

    if (jobType !== "All") {
      params.set("jobType", jobType);
    }

    setSearchParams(params);
  };

  const clearFilters = () => {
    setSearch("");
    setLocation("");
    setCategory("All");
    setJobType("All");
    setSearchParams({});
  };

  const JobCard = ({ job }) => (
    <div className="job-card">
      <div className="job-card-top">
        <div className="job-icon">
          <BriefcaseBusiness size={25} />
        </div>

        <span className="job-type-label">
          {job.jobType || "Full Time"}
        </span>
      </div>

      <h3>{job.title}</h3>

      <p className="company">
        <Building2 size={15} />
        {job.company}
      </p>

      <div className="job-details">
        <span>
          <MapPin size={15} />
          {job.location}
        </span>
      </div>

      <div className="job-category">
        {job.category}
      </div>

      <p className="job-salary">{job.salary}</p>

      <div className="job-bottom">
        <span className="job-label">Explore opportunity</span>

        <Link to={`/jobs/${job._id}`}>
          View Details
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="page-container">

      {/* COMMON NAVBAR */}
      <Navbar />

      {/* FIND JOBS HERO */}
      <section className="jobs-hero">
        <div className="jobs-hero-content">
          <span className="jobs-eyebrow">
            EXPLORE CAREER OPPORTUNITIES
          </span>

          <h1>
            Find Your <span>Dream Job</span>
          </h1>

          <p>
            Discover opportunities, explore companies and take
            the next step in your professional journey.
          </p>
        </div>
      </section>

      <main className="jobs-page-content">

        {/* SEARCH AND FILTERS */}
        <form className="filter-panel" onSubmit={handleSearch}>
          <div className="filter-input">
            <Search size={19} />

            <input
              type="text"
              placeholder="Job title, keyword or company"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-input">
            <MapPin size={19} />

            <input
              type="text"
              placeholder="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Categories" : item}
              </option>
            ))}
          </select>

          <select
            value={jobType}
            onChange={(e) => setJobType(e.target.value)}
          >
            <option value="All">All Job Types</option>
            <option value="Full Time">Full Time</option>
            <option value="Part Time">Part Time</option>
            <option value="Internship">Internship</option>
          </select>

          <button type="submit" className="jobs-search-btn">
            <Search size={17} />
            Search Jobs
          </button>

          <button
            type="button"
            className="clear-btn"
            onClick={clearFilters}
          >
            <RefreshCw size={15} />
            Clear
          </button>
        </form>

        {/* RESULTS HEADING */}
        <div className="results-heading">
          <div>
            <span className="results-eyebrow">
              JOB OPPORTUNITIES
            </span>

            <h2>
              {searchParams.get("search")
                ? "Search Results"
                : category !== "All"
                ? category
                : "Latest Jobs"}
            </h2>

            <p>
              {jobs.length} matching job
              {jobs.length !== 1 ? "s" : ""} found
            </p>
          </div>

          <div className="results-count">
            <SlidersHorizontal size={17} />
            <span>{jobs.length} Jobs</span>
          </div>
        </div>

        {/* JOB RESULTS */}
        {loading ? (
          <div className="empty-state">
            <RefreshCw size={30} className="loading-icon" />
            <h3>Finding opportunities...</h3>
            <p>Please wait while we fetch the latest jobs.</p>
          </div>
        ) : error ? (
          <div className="empty-state">
            <h3>Unable to load jobs</h3>
            <p>{error}</p>
          </div>
        ) : jobs.length > 0 ? (
          <div className="jobs-grid">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        ) : (
          <>
            <div className="empty-state">
              <Search size={38} />

              <h3>No such job found!</h3>

              <p>
                We couldn't find an exact match. Try changing
                your keyword or explore similar opportunities below.
              </p>
            </div>

            {similarJobs.length > 0 ? (
              <section className="similar-jobs-section">
                <div className="results-heading">
                  <div>
                    <span className="results-eyebrow">
                      YOU MAY ALSO LIKE
                    </span>

                    <h2>Similar Jobs</h2>

                    <p>
                      Other opportunities matching your selected filters.
                    </p>
                  </div>
                </div>

                <div className="jobs-grid">
                  {similarJobs.map((job) => (
                    <JobCard key={job._id} job={job} />
                  ))}
                </div>
              </section>
            ) : (
              <div className="no-similar-message">
                No similar jobs are available right now.
                Check back after more jobs are posted.
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default Jobs;
