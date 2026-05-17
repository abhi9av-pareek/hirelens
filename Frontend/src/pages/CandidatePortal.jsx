import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import CandidateNav from "../Components/CandidateNav";
import ResumeUploadHero from "../Components/ResumeUploadHero";
import ResumeAnalysisReport from "../Components/ResumeAnalysisReport";
import "../Components/ResumeAnalysis.css";

// Axios instance with auth token
const api = axios.create();
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function CandidatePortal({ user, theme, onToggleTheme }) {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState("browse");
  const [analyzing, setAnalyzing] = useState(false);
  const [latestAnalysis, setLatestAnalysis] = useState(null);
  const [expandedApp, setExpandedApp] = useState(null);

  // Resume Scanner state
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const scanFileRef = useRef(null);

  const navigate = useNavigate();

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get("/api/jobs/all");
      if (Array.isArray(response.data)) {
        setJobs(response.data);
      } else if (Array.isArray(response.data.jobs)) {
        setJobs(response.data.jobs);
      } else {
        setJobs([]);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load jobs.");
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchApplications = useCallback(async () => {
    try {
      const response = await api.get("/api/candidate/applications");
      if (Array.isArray(response.data)) {
        setApplications(response.data);
      } else if (Array.isArray(response.data.applications)) {
        setApplications(response.data.applications);
      } else {
        setApplications([]);
      }
    } catch (err) {
      console.error("Failed to load applications:", err);
      setApplications([]);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
    fetchApplications();
  }, [fetchApplications, fetchJobs]);

  const handleResumeUpload = async (file, jobId) => {
    if (!file) return;

    setUploading(true);
    setAnalyzing(true);
    setLatestAnalysis(null);

    const formData = new FormData();
    formData.append("resume", file);
    formData.append("jobId", jobId);

    try {
      const response = await api.post("/api/candidate/apply", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setError("");
      setSelectedJob(null);
      setLatestAnalysis(response.data);
      setActiveTab("analysis");
      await fetchApplications();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to upload resume. Please try again.");
    } finally {
      setUploading(false);
      setAnalyzing(false);
    }
  };

  // Standalone resume scan handler
  const handleScanResume = async (file) => {
    if (!file) return;
    setScanning(true);
    setScanResult(null);
    setError("");

    const formData = new FormData();
    formData.append("resume", file);

    try {
      const response = await api.post("/api/candidate/scan-resume", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setScanResult(response.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to scan resume.");
    } finally {
      setScanning(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const scoreTone = (score) => {
    if (score >= 80) return "text-green-700 bg-green-50 border-green-200";
    if (score >= 60) return "text-amber-700 bg-amber-50 border-amber-200";
    return "text-red-700 bg-red-50 border-red-200";
  };

  const tabs = [
    { id: "browse", label: "Browse Jobs", icon: "🔍" },
    { id: "scanner", label: "Resume Scanner", icon: "🤖" },
    { id: "applications", label: `My Applications (${applications.length})`, icon: "📋" },
  ];
  if (latestAnalysis) {
    tabs.push({ id: "analysis", label: "Latest Analysis", icon: "📊" });
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <CandidateNav
        user={user}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome{user?.name ? `, ${user.name.split(" ")[0]}` : ""}! 👋
          </h1>
          <p className="text-gray-600 mt-1">
            Browse open positions, scan your resume, and track your applications
          </p>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-8 bg-gray-100 rounded-xl p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium text-sm transition-all duration-200 ${
                activeTab === tab.id
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
            <span className="text-red-500 text-lg">⚠️</span>
            <div>
              <p className="text-sm text-red-700 font-medium">{error}</p>
              <button
                onClick={() => setError("")}
                className="text-xs text-red-500 mt-1 hover:underline"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* ═══════════ BROWSE JOBS TAB ═══════════ */}
        {activeTab === "browse" && (
          <div>
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <div className="h-10 w-10 rounded-full border-4 border-gray-200 border-t-blue-600 animate-spin" />
              </div>
            ) : jobs.length === 0 ? (
              <EmptyState
                icon="💼"
                title="No open positions right now"
                subtitle="Check back later for new job opportunities"
              />
            ) : (
              <div className="space-y-5">
                {jobs.map((job) => {
                  const hasApplied = applications.some((app) => app.jobId === job._id);
                  const isSelected = selectedJob === job._id;

                  return (
                    <div
                      key={job._id}
                      className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
                    >
                      <div className="p-6">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                          <div className="flex-1">
                            <h3 className="text-lg font-bold text-gray-900">{job.title}</h3>
                            <p className="text-gray-600 mt-1 text-sm">{job.description}</p>
                          </div>
                          {hasApplied && (
                            <span className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-green-100 text-green-800 border border-green-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                              Applied
                            </span>
                          )}
                        </div>

                        {/* Skills */}
                        <div className="mt-4 flex flex-wrap gap-2">
                          {job.requiredSkills?.map((skill, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100"
                            >
                              {skill}
                            </span>
                          ))}
                          {job.experienceLevel && (
                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-100">
                              {job.experienceLevel}
                            </span>
                          )}
                        </div>

                        {/* Apply Button */}
                        {!hasApplied ? (
                          <button
                            onClick={() => setSelectedJob(isSelected ? null : job._id)}
                            className={`mt-5 inline-flex items-center gap-2 px-5 py-2.5 font-semibold rounded-xl text-sm transition-all ${
                              isSelected
                                ? "bg-gray-200 text-gray-700 hover:bg-gray-300"
                                : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm hover:shadow"
                            }`}
                          >
                            {isSelected ? "✕ Cancel" : "📄 Apply with Resume"}
                          </button>
                        ) : (
                          <span className="mt-5 inline-flex items-center text-sm text-green-600 font-medium">
                            ✓ Application submitted
                          </span>
                        )}
                      </div>

                      {/* Upload Hero */}
                      {isSelected && (
                        <div className="border-t border-gray-100 bg-gray-50 p-6">
                          <ResumeUploadHero
                            onFileSelect={(file) => handleResumeUpload(file, job._id)}
                            uploading={uploading}
                            jobTitle={job.title}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ═══════════ RESUME SCANNER TAB ═══════════ */}
        {activeTab === "scanner" && (
          <div>
            {/* Scanner Hero */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-8">
              <div className="p-8 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-2xl mb-5 shadow-lg">
                  🤖
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  AI Resume Scanner
                </h2>
                <p className="text-gray-600 max-w-lg mx-auto mb-6">
                  Get instant ATS compatibility analysis and personalized AI recommendations
                  to improve your resume. Our engine runs <strong>19 checks</strong> across
                  content, structure, style, and more.
                </p>

                <div
                  className="max-w-md mx-auto border-2 border-dashed border-gray-300 rounded-xl p-8 cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-all"
                  onClick={() => scanFileRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add("border-indigo-500", "bg-indigo-50"); }}
                  onDragLeave={(e) => { e.currentTarget.classList.remove("border-indigo-500", "bg-indigo-50"); }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.currentTarget.classList.remove("border-indigo-500", "bg-indigo-50");
                    const file = e.dataTransfer?.files?.[0];
                    if (file) handleScanResume(file);
                  }}
                >
                  {scanning ? (
                    <div className="flex flex-col items-center gap-3">
                      <div className="h-10 w-10 rounded-full border-4 border-gray-200 border-t-indigo-600 animate-spin" />
                      <p className="text-sm font-semibold text-indigo-600">Analyzing your resume...</p>
                      <p className="text-xs text-gray-500">Running 19 checks with our AI engine</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3">
                      <div className="text-4xl">📄</div>
                      <p className="text-sm font-medium text-gray-700">
                        Drop your resume here or <span className="text-indigo-600 underline">browse files</span>
                      </p>
                      <p className="text-xs text-gray-500">PDF, DOC, DOCX, TXT — Max 2MB</p>
                    </div>
                  )}
                </div>

                <input
                  ref={scanFileRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleScanResume(file);
                    e.target.value = "";
                  }}
                />

                <p className="text-xs text-gray-400 mt-4 flex items-center justify-center gap-1">
                  🔒 Your resume is analyzed locally and never stored
                </p>
              </div>
            </div>

            {/* Scan Results */}
            {scanResult && (
              <div>
                {/* Score Summary */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Scan Complete</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {scanResult.fileName} · Scanned {new Date(scanResult.uploadedAt).toLocaleString()}
                      </p>
                    </div>
                    <div
                      className={`rounded-xl border px-6 py-4 text-center ${scoreTone(
                        scanResult.resumeAnalysis?.overallScore || 0
                      )}`}
                    >
                      <p className="text-3xl font-bold">{scanResult.resumeAnalysis?.overallScore || 0}</p>
                      <p className="text-xs font-semibold uppercase tracking-wide">ATS Score</p>
                    </div>
                  </div>
                </div>

                {/* Full Report */}
                <ResumeAnalysisReport
                  analysis={{ resumeAnalysis: scanResult.resumeAnalysis }}
                  fileName={scanResult.fileName}
                />

                {/* Scan Again */}
                <div className="text-center mt-8">
                  <button
                    onClick={() => {
                      setScanResult(null);
                      scanFileRef.current?.click();
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition shadow-sm"
                  >
                    🔄 Scan Another Resume
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ═══════════ ANALYSIS TAB ═══════════ */}
        {activeTab === "analysis" && (
          <div>
            {analyzing ? (
              <div className="ra-analyzing">
                <div className="ra-spinner" />
                <p className="ra-analyzing-text">Analyzing your resume...</p>
                <p className="ra-analyzing-sub">Running 19 crucial checks with our AI engine</p>
              </div>
            ) : latestAnalysis ? (
              <div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">Resume Analysis Complete</h2>
                      <p className="text-sm text-gray-600 mt-1">
                        {latestAnalysis.fileName} · Analyzed {new Date(latestAnalysis.uploadedAt).toLocaleString()}
                      </p>
                      <p className="text-gray-600 mt-3">{latestAnalysis.analysis?.summary}</p>

                      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <SkillList title="Matched" skills={latestAnalysis.analysis?.matchedSkills} tone="green" />
                        <SkillList title="Missing" skills={latestAnalysis.analysis?.missingSkills} tone="red" />
                      </div>
                    </div>
                    <div className={`rounded-xl border px-5 py-4 min-w-36 text-center ${scoreTone(latestAnalysis.analysis?.score || 0)}`}>
                      <p className="text-3xl font-bold">{latestAnalysis.analysis?.score || 0}</p>
                      <p className="text-xs font-semibold uppercase tracking-wide">Match</p>
                    </div>
                  </div>
                </div>
                <ResumeAnalysisReport
                  analysis={latestAnalysis.analysis}
                  fileName={latestAnalysis.fileName}
                />
              </div>
            ) : (
              <EmptyState
                icon="📊"
                title="No analysis available"
                subtitle="Upload a resume to a job to see your detailed analysis"
              />
            )}
          </div>
        )}

        {/* ═══════════ APPLICATIONS TAB ═══════════ */}
        {activeTab === "applications" && (
          <div>
            {applications.length === 0 ? (
              <EmptyState
                icon="📋"
                title="No applications yet"
                subtitle="Apply to a job to see your analysis status here"
              />
            ) : (
              <div className="space-y-5">
                {applications.map((application) => {
                  const job = jobs.find((item) => item._id === application.jobId);
                  const score = application.analysis?.score || 0;
                  const isExpanded = expandedApp === application._id;

                  return (
                    <div
                      key={application._id}
                      className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
                    >
                      <div className="p-6">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                          <div>
                            <h3 className="text-lg font-bold text-gray-900">{job?.title || "Applied Position"}</h3>
                            <p className="text-sm text-gray-500 mt-1">
                              {application.fileName} · {new Date(application.uploadedAt).toLocaleString()}
                            </p>
                            <p className="text-sm text-gray-600 mt-2">{application.analysis?.summary}</p>
                          </div>
                          <div className={`rounded-xl border px-5 py-4 text-center min-w-28 ${scoreTone(score)}`}>
                            <p className="text-2xl font-bold">{score}</p>
                            <p className="text-xs font-semibold uppercase tracking-wide">Score</p>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {(application.analysis?.matchedSkills || []).map((skill) => (
                            <span key={skill} className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                              {skill}
                            </span>
                          ))}
                        </div>

                        {application.analysis?.resumeAnalysis && (
                          <button
                            onClick={() => setExpandedApp(isExpanded ? null : application._id)}
                            className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-600 border border-indigo-200 rounded-xl hover:bg-indigo-50 transition"
                          >
                            <span>🤖</span>
                            {isExpanded ? "Hide Analysis" : "View AI Analysis"}
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                              style={{ transition: "transform 0.25s", transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)" }}>
                              <polyline points="6 9 12 15 18 9" />
                            </svg>
                          </button>
                        )}
                      </div>

                      {isExpanded && application.analysis?.resumeAnalysis && (
                        <div className="border-t border-gray-200 p-6 bg-gray-50">
                          <ResumeAnalysisReport analysis={application.analysis} fileName={application.fileName} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function EmptyState({ icon, title, subtitle }) {
  return (
    <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
      <div className="text-4xl mb-4">{icon}</div>
      <p className="text-lg font-semibold text-gray-900">{title}</p>
      <p className="text-gray-500 mt-1">{subtitle}</p>
    </div>
  );
}

function SkillList({ title, skills = [], tone }) {
  const classes = tone === "green"
    ? "bg-green-50 text-green-700 border-green-200"
    : "bg-red-50 text-red-700 border-red-200";
  return (
    <div>
      <h4 className="text-sm font-semibold text-gray-900 mb-2">{title}</h4>
      <div className="flex flex-wrap gap-2">
        {skills.length ? skills.map((skill) => (
          <span key={skill} className={`px-2.5 py-1 rounded-full text-xs font-medium border ${classes}`}>{skill}</span>
        )) : <span className="text-sm text-gray-400">—</span>}
      </div>
    </div>
  );
}

export default CandidatePortal;
