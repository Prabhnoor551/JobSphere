
import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import "./Navbar.css";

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

  const getNavClass = ({ isActive }) =>
    isActive ? "nav-link active" : "nav-link";

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        Job<span>Sphere</span>
      </Link>

      <div className="nav-links">
        <NavLink to="/" end className={getNavClass}>
          Home
        </NavLink>

        <NavLink to="/jobs" className={getNavClass}>
          Find Jobs
        </NavLink>

        <a href="/#categories" className="nav-link">
          Categories
        </a>

        <a href="/#about" className="nav-link">
          About
        </a>

        {user?.role === "seeker" && (
          <NavLink to="/dashboard/seeker" className={getNavClass}>
            My Dashboard
          </NavLink>
        )}

        {user?.role === "recruiter" && (
          <>
            <NavLink to="/dashboard/recruiter" className={getNavClass}>
              Dashboard
            </NavLink>

            <NavLink to="/post-job" className={getNavClass}>
              Post a Job
            </NavLink>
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
