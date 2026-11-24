
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

const API_URL = "https://jobsphere-backend-6v1x.onrender.com";

function JobDetails() {
  const { id } = useParams();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch Job Details
  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await fetch(`${API_URL}/api/jobs`);

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch jobs");
        }

        const jobs = data.jobs || [];
        const selectedJob = jobs.find(
          (item) => item._id === id
        );

        setJob(selectedJob || null);
      } catch (error) {
        console.error("Error fetching job:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  // Apply for Job
  const handleApply = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));

      if (!user) {
        alert("Please login first!");
        return;
      }

      if (user.role !== "seeker") {
        alert("Only job seekers can apply for jobs!");
        return;
      }

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/api/applications`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            jobId: id,
            seekerId: user.id
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to apply for this job"
        );
      }

      alert(data.message || "Application submitted successfully!");
    } catch (error) {
      console.error("Application Error:", error);
      alert(error.message);
    }
  };

  if (loading) {
    return <h2>Loading job details...</h2>;
  }

  if (!job) {
    return (
      <div>
        <h2>Job not found!</h2>
        <Link to="/jobs">Back to Jobs</Link>
      </div>
    );
  }

  return (
    <div className="job-details-container">
      <h1>{job.title}</h1>

      <h3>{job.company}</h3>

      <p>
        <strong>Location:</strong> {job.location}
      </p>

      <p>
        <strong>Job Type:</strong> {job.jobType}
      </p>

      <p>
        <strong>Salary:</strong> {job.salary}
      </p>

      <h3>Job Description</h3>
      <p>{job.description}</p>

      <button onClick={handleApply}>
        Apply Now
      </button>

      <br />
      <br />

      <Link to="/jobs">Back to Jobs</Link>
    </div>
  );
}

export default JobDetails;
