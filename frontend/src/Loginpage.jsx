
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BriefcaseBusiness } from "lucide-react";
import "./Auth.css";

function Login() {
  const [role, setRole] = useState("Job Seeker");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const response = await fetch(
        "https://jobsphere-backend-6v1x.onrender.com",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Login failed!");
        return;
      }

      const selectedRole =
        role === "Job Seeker" ? "seeker" : "recruiter";

      if (data.user.role !== selectedRole) {
        alert("Please select the correct account type!");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      alert("Login successful!");

      if (data.user.role === "seeker") {
        navigate("/dashboard/seeker");
      } else {
        navigate("/dashboard/recruiter");
      }

    } catch (error) {
      console.error("Login Error:", error);
      alert("Server connection failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <Link to="/" className="auth-logo">
          Job<span>Sphere</span>
        </Link>

        <div className="auth-icon">
          <BriefcaseBusiness size={30} />
        </div>

        <h2>Welcome Back!</h2>

        <p className="auth-subtitle">
          Login to continue your career journey.
        </p>

        <form onSubmit={handleSubmit}>

          <label>Select Account Type</label>

          <div className="role-options">
            <button
              type="button"
              className={
                role === "Job Seeker" ? "role-active" : ""
              }
              onClick={() => setRole("Job Seeker")}
            >
              Job Seeker
            </button>

            <button
              type="button"
              className={
                role === "Recruiter" ? "role-active" : ""
              }
              onClick={() => setRole("Recruiter")}
            >
              Recruiter
            </button>
          </div>

          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <p className="auth-footer">
          Don't have an account?{" "}
          <Link to="/register">Register</Link>
        </p>

        <Link to="/" className="back-home">
          ← Back to Home
        </Link>

      </div>
    </div>
  );
}

export default Login;
