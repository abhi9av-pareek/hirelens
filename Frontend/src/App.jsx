import { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import CandidatePortal from "./pages/CandidatePortal";

import JobDetail from "./Components/JobDetail";
import ProtectedRoute from "./Components/ProtectedRoute";

const readStorage = (key, fallback = null) => {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
};

const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable in embedded browser privacy modes.
  }
};

const removeStorage = (key) => {
  try {
    localStorage.removeItem(key);
  } catch {
    // Storage can be unavailable in embedded browser privacy modes.
  }
};

function App() {
  const [theme, setTheme] = useState(() => readStorage("theme", "light"));
  const [user, setUser] = useState(() => {
    const storedUser = readStorage("user");

    if (storedUser) {
      try {
        return JSON.parse(storedUser);
      } catch (error) {
        console.error("Failed to parse user:", error);

        removeStorage("user");
        removeStorage("token");
      }
    }

    return null;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    writeStorage("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  };

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={<Login setUser={setUser} theme={theme} onToggleTheme={toggleTheme} />}
        />

        <Route
          path="/register"
          element={<Register setUser={setUser} theme={theme} onToggleTheme={toggleTheme} />}
        />

        {/* Recruiter Routes */}
        <Route
          path="/recruiter/dashboard"
          element={
            <ProtectedRoute user={user} allowedRoles={["recruiter"]}>
              <RecruiterDashboard user={user} theme={theme} onToggleTheme={toggleTheme} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/recruiter/job/:jobId"
          element={
            <ProtectedRoute user={user} allowedRoles={["recruiter"]}>
              <JobDetail user={user} theme={theme} onToggleTheme={toggleTheme} />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute user={user} allowedRoles={["admin"]}>
              <AdminDashboard user={user} theme={theme} onToggleTheme={toggleTheme} />
            </ProtectedRoute>
          }
        />

        {/* Candidate Routes */}
        <Route
          path="/candidate/portal"
          element={
            <ProtectedRoute user={user} allowedRoles={["candidate"]}>
              <CandidatePortal user={user} theme={theme} onToggleTheme={toggleTheme} />
            </ProtectedRoute>
          }
        />

        {/* Default Route */}
        <Route
          path="/"
          element={
            user ? (
              <Navigate
                to={
                  user.role === "recruiter"
                    ? "/recruiter/dashboard"
                    : user.role === "admin"
                      ? "/admin/dashboard"
                      : "/candidate/portal"
                }
              />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        {/* Fallback Route */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
