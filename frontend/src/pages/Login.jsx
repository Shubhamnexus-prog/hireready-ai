
import { useState } from "react";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "./Auth.css";

function Login({ onSwitchToSignup }) {
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      await login({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      // AuthContext updates user.
      // App.jsx will display the dashboard automatically.
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Invalid email or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-brand">
          <div className="auth-brand-logo">HR</div>
          <div>
            <h2>HireReady AI</h2>
            <span>AI Career Assistant</span>
          </div>
        </div>

        <div className="auth-heading">
          <div className="auth-heading-icon">
            <Sparkles size={23} />
          </div>

          <h1>Welcome back!</h1>
          <p>
            Login to continue your career preparation journey.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">

          <div className="auth-field">
            <label>Email Address</label>
            <div className="auth-input-wrapper">
              <Mail size={19} />
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label>Password</label>
            <div className="auth-input-wrapper">
              <Lock size={19} />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="auth-message auth-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Login to Account"}
            {!loading && <ArrowRight size={19} />}
          </button>

        </form>

        <div className="auth-security">
          <ShieldCheck size={17} />
          <span>Your account is protected with secure authentication.</span>
        </div>

        <div className="auth-switch">
          Don't have an account?
          <button type="button" onClick={onSwitchToSignup}>
            Create Account
          </button>
        </div>

        <p className="auth-footer">
          © 2026 HireReady AI. All rights reserved.
        </p>

      </div>
    </div>
  );
}

export default Login;
