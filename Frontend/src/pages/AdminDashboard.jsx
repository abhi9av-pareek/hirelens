import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import RecruiterNav from "../Components/RecruiterNav";

export default function AdminDashboard({ user, theme, onToggleTheme }) {
  const [stats, setStats] = useState({
    totalJobs: 0,
    openJobs: 0,
    totalCandidates: 0,
    pendingAnalysis: 0,
  });
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("/api/recruiter/stats")
      .then((response) => setStats(response.data))
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <RecruiterNav
        user={user}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
            Admin overview
          </p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">Platform health</h1>
          <p className="mt-2 max-w-2xl text-gray-600">
            Monitor the recruiting pipeline, candidate analysis workload, and
            active job inventory across HireLens.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <AdminStat label="Jobs" value={stats.totalJobs} detail="All created roles" />
          <AdminStat label="Open roles" value={stats.openJobs} detail="Visible to candidates" />
          <AdminStat label="Candidates" value={stats.totalCandidates} detail="Submitted resumes" />
          <AdminStat label="Pending" value={stats.pendingAnalysis} detail="Awaiting analysis" />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">AI evaluation policy</h2>
            <div className="mt-4 space-y-4">
              {[
                "Scores compare resumes to recruiter-defined requirements.",
                "Matched evidence is shown so recruiters can audit the result.",
                "Missing requirements remain visible to prevent blind keyword matches.",
              ].map((item) => (
                <div key={item} className="rounded-lg border border-gray-200 p-4">
                  <p className="text-sm text-gray-700">{item}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">System readiness</h2>
            <div className="mt-4 space-y-3">
              <Readiness label="Authentication" value="Demo ready" />
              <Readiness label="Job workflows" value="Online" />
              <Readiness label="Resume scoring" value="Local semantic engine" />
              <Readiness label="Theme support" value="Light and dark" />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function AdminStat({ label, value, detail }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-medium text-gray-600">{label}</p>
      <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
      <p className="mt-2 text-sm text-gray-500">{detail}</p>
    </div>
  );
}

function Readiness({ label, value }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <span className="text-sm font-semibold text-blue-600">{value}</span>
    </div>
  );
}
