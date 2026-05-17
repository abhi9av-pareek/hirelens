import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import * as THREE from "three";
import "./AuthPages.css";

// Make THREE available globally for Vanta.js UMD modules
if (typeof window !== "undefined") {
  window.THREE = THREE;
}

function Login({ setUser, theme, onToggleTheme }) {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [selectedRole, setSelectedRole] = useState("candidate");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const vantaRef = useRef(null);
  const vantaEffect = useRef(null);

  const isDark = theme === "dark";

  useEffect(() => {
    let cancelled = false;

    import("vanta/dist/vanta.net.min.js").then((mod) => {
      if (cancelled) return;

      if (vantaEffect.current) {
        vantaEffect.current.destroy();
      }

      // Vanta UMD exports as { default: fn } or the fn itself
      const NET = mod.default || mod;

      vantaEffect.current = NET({
        el: vantaRef.current,
        THREE,
        mouseControls: true,
        touchControls: true,
        gyroControls: false,
        minHeight: 200,
        minWidth: 200,
        scale: 1.0,
        scaleMobile: 1.0,
        color: isDark ? 0x3b82f6 : 0x4f46e5,
        backgroundColor: isDark ? 0x0f172a : 0xf8fafc,
        points: 12,
        maxDistance: 22,
        spacing: 16,
        showDots: true,
      });
    });

    return () => {
      cancelled = true;
      if (vantaEffect.current) {
        vantaEffect.current.destroy();
        vantaEffect.current = null;
      }
    };
  }, [isDark]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await axios.post("/api/auth/login", formData);
      const { token, user } = response.data;

      // Verify role matches selected role
      if (user.role !== selectedRole && user.role !== "admin") {
        setError(
          `This account is registered as a ${user.role}. Please select the correct role or use a different account.`
        );
        setLoading(false);
        return;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      setUser(user);

      // Route based on role
      if (user.role === "recruiter") {
        navigate("/recruiter/dashboard");
      } else if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else if (user.role === "candidate") {
        navigate("/candidate/portal");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" ref={vantaRef}>
      {/* Theme Toggle */}
      <div className="auth-topbar">
        <div className="auth-logo-row">
          <div className="auth-logo-icon">HL</div>
          <span className="auth-logo-text">
            Hire<span>Lens</span>
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleTheme}
          className="auth-theme-btn"
          aria-label="Toggle theme"
        >
          {isDark ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="5" />
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
            </svg>
          )}
          <span>{isDark ? "Light" : "Dark"}</span>
        </button>
      </div>

      {/* Glass Card */}
      <div className="auth-container">
        <div className="auth-card auth-card-login">
          {/* Header */}
          <div className="auth-card-header">
            <div className="auth-card-logo">
              <div className="auth-card-logo-icon">HL</div>
            </div>
            <h1 className="auth-card-title">Welcome back</h1>
            <p className="auth-card-subtitle">
              Sign in to your HireLens account
            </p>
          </div>

          {/* Role Selector */}
          <div className="auth-role-selector">
            <button
              type="button"
              className={`auth-role-btn ${selectedRole === "candidate" ? "auth-role-active" : ""}`}
              onClick={() => setSelectedRole("candidate")}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span>Candidate</span>
            </button>
            <button
              type="button"
              className={`auth-role-btn ${selectedRole === "recruiter" ? "auth-role-active" : ""}`}
              onClick={() => setSelectedRole("recruiter")}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="8.5" cy="7" r="4" />
                <line x1="20" y1="8" x2="20" y2="14" />
                <line x1="23" y1="11" x2="17" y2="11" />
              </svg>
              <span>Recruiter</span>
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="auth-error">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-field">
              <label htmlFor="email" className="auth-label">Email Address</label>
              <div className="auth-input-wrap">
                <svg className="auth-input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="auth-input"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="password" className="auth-label">Password</label>
              <div className="auth-input-wrap">
                <svg className="auth-input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0110 0v4" />
                </svg>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="auth-input"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="auth-submit-btn"
            >
              {loading ? (
                <>
                  <span className="auth-spinner" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in as {selectedRole === "recruiter" ? "Recruiter" : "Candidate"}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="auth-divider">
            <span>Demo credentials</span>
          </div>

          {/* Demo Credentials */}
          <div className="auth-demo-box">
            <div className="auth-demo-row">
              <span className="auth-demo-role">👨‍💼 Recruiter</span>
              <span className="auth-demo-cred">recruiter@hirelens.com / password123</span>
            </div>
            <div className="auth-demo-row">
              <span className="auth-demo-role">👤 Candidate</span>
              <span className="auth-demo-cred">candidate@hirelens.com / password123</span>
            </div>
            <div className="auth-demo-row">
              <span className="auth-demo-role">🛡️ Admin</span>
              <span className="auth-demo-cred">admin@hirelens.com / password123</span>
            </div>
          </div>

          {/* Footer */}
          <p className="auth-footer-text">
            Don't have an account?{" "}
            <Link to="/register" className="auth-link">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
