// src/pages/DashboardLayout.jsx
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import axios from "axios";
import { baseurl } from "../config";

export default function DashboardLayout() {
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await axios.post(
        `${baseurl.replace(/\/$/, "")}/logout`,
        {},
        { withCredentials: true },
      );
    } catch (err) {
      console.log("Logout error:", err);
    } finally {
      localStorage.removeItem("token");
      setLoggingOut(false);
      navigate("/login", { replace: true });
    }
  };

  const navClass = ({ isActive }) => (isActive ? "nav-link active" : "nav-link");

  return (
    <div className="dashboard-shell">
      <nav className="dashboard-nav">
        <div className="nav-brand">V</div>
        <div className="nav-links">
          <NavLink to="/dashboard" end className={navClass}>
            Dashboard
          </NavLink>
          <NavLink to="/dashboard/profile" className={navClass}>
            Profile
          </NavLink>
        </div>
        <button
          onClick={handleLogout}
          className="logout-button"
          disabled={loggingOut}
        >
          {loggingOut ? "Logging out…" : "Logout"}
        </button>
      </nav>

      <main className="dashboard-content">
        <Outlet />
      </main>
    </div>
  );
}