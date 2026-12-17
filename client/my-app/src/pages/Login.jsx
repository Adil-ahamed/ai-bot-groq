// src/pages/Login.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { baseurl } from "../config";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      setMessage({ text: "Please fill in both email and password.", type: "error" });
      return;
    }
    if (!email.includes("@") || !email.includes(".")) {
      setMessage({ text: "Please enter a valid email address.", type: "error" });
      return;
    }
    if (password.length < 4) {
      setMessage({ text: "Password must be at least 4 characters.", type: "error" });
      return;
    }

    setLoading(true);
    setMessage({ text: "", type: "" });

    try {
      const url = `${baseurl.replace(/\/$/, "")}/login`;
      const res = await axios.post(
        url,
        { email, password },
        { withCredentials: true },
      );
console.log(res);

      // Any 2xx = success → straight to dashboard
      if (res.data.success) {
   
        navigate("/dashboard/app", { replace: true });
        return;
      }

      setMessage({
        text: res.data?.message || "Login failed. Check your credentials.",
        type: "error",
      });
    } catch (err) {
      const errMsg =
        err.response?.data?.message ||
        err.message ||
        "Network error — could not reach the server.";
      setMessage({ text: errMsg, type: "error" });
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-card">
      <div className="brand">
        <div className="brand-icon">V</div>
        <h2>Sign in</h2>
      </div>

      <form className="login-form" onSubmit={handleLogin}>
        <div className="input-group">
          <label htmlFor="email">Email address</label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="hello@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setMessage({ text: "", type: "" });
            }}
            required
          />
        </div>

        <div className="input-group">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            name="password"
            placeholder="••••••••"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setMessage({ text: "", type: "" });
            }}
            required
          />
        </div>

        {message.text && (
          <div
            className="form-message"
            style={{ color: message.type === "error" ? "#d14545" : "#2c7a4d" }}
          >
            {message.text}
          </div>
        )}

        <button type="submit" className="login-button" disabled={loading}>
          {loading ? "Signing in…" : "Log in"}
        </button>
      </form>

      <div className="meta-links">
        <a href="#">Forgot password?</a>
        <a href="#">Create account</a>
      </div>
    </div>
  );
}