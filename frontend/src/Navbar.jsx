
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";

function Navbar() {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        Job<span>Sphere</span>
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/jobs">Find Jobs</Link>
        <a href="/#categories">Categories</a>
        <a href="/#about">About</a>

        {user?.role === "seeker" && (
          <Link to="/dashboard/seeker">My Dashboard</Link>
        )}

        {user?.role === "recruiter" && (
          <>
            <Link to="/dashboard/recruiter">Dashboard</Link>
            <Link to="/post-job">Post a Job</Link>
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
  );
}

export default Navbar;
