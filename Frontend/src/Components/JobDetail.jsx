import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import RecruiterNav from "./RecruiterNav";
import CandidateAnalysisCard from "./CandidateAnalysisCard";

function JobDetails({ user, theme, onToggleTheme }) {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("score");
  const [filterStatus, setFilterStatus] = useState("all");
  const [shortlistCount, setShortlistCount] = useState(10);
  const [bulkUploading, setBulkUploading] = useState(false);
  const [bulkSummary, setBulkSummary] = useState(null);

  const fetchJobDetails = useCallback(async () => {
    try {
      const response = await axios.get(`/api/jobs/${jobId}`);
      setJob(response.data);
    } catch (err) {
      setError("Failed to load job details.");
      console.error(err);
    }
  }, [jobId]);

  const fetchCandidates = useCallback(async () => {
    try {
      const response = await axios.get(`/api/jobs/${jobId}/candidates`);
      setCandidates(response.data);
    } catch (err) {
      setError("Failed to load candidates.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    fetchJobDetails();
    fetchCandidates();
  }, [fetchCandidates, fetchJobDetails]);

  const sortedAndFilteredCandidates = candidates
    .filter(
      (candidate) =>
        filterStatus === "all" || candidate.status === filterStatus,
    )
    .sort((a, b) => {
      if (sortBy === "score") {
        return (b.analysis?.score || 0) - (a.analysis?.score || 0);
      } else if (sortBy === "rank") {
        return (a.rank || 9999) - (b.rank || 9999);
      } else if (sortBy === "date") {
        return new Date(b.uploadedAt) - new Date(a.uploadedAt);
      }
      return 0;
    });

  const handleBulkResumeUpload = async (event) => {
    const files = Array.from(event.target.files || []);

    if (files.length === 0) return;

    const formData = new FormData();
    files.forEach((file) => formData.append("resumes", file));
    formData.append("shortlistCount", String(shortlistCount));

    setBulkUploading(true);
    setError("");
    setBulkSummary(null);

    try {
      const response = await axios.post(`/api/jobs/${jobId}/bulk-resumes`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setBulkSummary(response.data);
      await fetchCandidates();
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          "Failed to analyze uploaded resumes. Please try again.",
      );
    } finally {
      setBulkUploading(false);
      event.target.value = "";
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (!job && loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <RecruiterNav
          user={user}
          onLogout={handleLogout}
          theme={theme}
          onToggleTheme={onToggleTheme}
        />
        <div className="flex items-center justify-center py-12">
          <div className="inline-block">
            <div className="h-8 w-8 rounded-full border-4 border-gray-200 border-t-blue-600 animate-spin"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <RecruiterNav
        user={user}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate("/recruiter/dashboard")}
          className="mb-6 inline-flex items-center text-blue-600 hover:text-blue-700 font-medium transition"
        >
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to Jobs
        </button>

        {/* Job Header */}
        {job && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {job.title}
                </h1>
                <p className="text-gray-600 mt-2">{job.description}</p>
              </div>
              <div className="mt-4 sm:mt-0">
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  Active
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-gray-200">
              <div>
                <p className="text-gray-600 text-sm">Experience Level</p>
                <p className="text-lg font-semibold text-gray-900 mt-1">
                  {job.experienceLevel}
                </p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Total Candidates</p>
                <p className="text-lg font-semibold text-gray-900 mt-1">
                  {candidates.length}
                </p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Analyzed</p>
                <p className="text-lg font-semibold text-gray-900 mt-1">
                  {candidates.filter((c) => c.analysis).length}
                </p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Pending</p>
                <p className="text-lg font-semibold text-gray-900 mt-1">
                  {candidates.filter((c) => c.status === "pending").length}
                </p>
              </div>
            </div>

            {/* Required Skills */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-3">
                Required Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {job.requiredSkills?.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-full text-sm font-medium bg-blue-50 text-blue-700 border border-blue-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700 font-medium">{error}</p>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
                Bulk resume screening
              </p>
              <h2 className="text-2xl font-bold text-gray-900 mt-2">
                Upload resumes and shortlist the best matches
              </h2>
              <p className="text-gray-600 mt-2 max-w-2xl">
                Upload 100 to 1000 PDF, DOC, DOCX, or TXT resumes. HireLens
                analyzes every resume against this job and selects the desired
                number of top candidates by requirement fulfillment.
              </p>
            </div>

            <div className="w-full lg:w-auto">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Desired shortlisted resumes
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="number"
                  min="1"
                  max="1000"
                  value={shortlistCount}
                  onChange={(event) => setShortlistCount(event.target.value)}
                  className="w-full sm:w-36 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
                <label className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition">
                  {bulkUploading ? "Analyzing..." : "Upload Resumes"}
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.txt"
                    onChange={handleBulkResumeUpload}
                    disabled={bulkUploading}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {bulkSummary && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-gray-200 pt-6">
              <BulkStat label="Uploaded" value={bulkSummary.uploaded} />
              <BulkStat label="Selected" value={bulkSummary.selected?.length || 0} />
              <BulkStat label="Reviewed by AI" value={bulkSummary.candidates?.length || 0} />
            </div>
          )}

          {bulkSummary?.selected?.length > 0 && (
            <div className="mt-5 rounded-lg border border-blue-200 bg-blue-50 p-4">
              <p className="text-sm font-semibold text-blue-900">
                Top shortlisted resumes
              </p>
              <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                {bulkSummary.selected.slice(0, 6).map((candidate) => (
                  <div
                    key={candidate._id}
                    className="flex items-center justify-between rounded-lg bg-white border border-blue-200 px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        #{candidate.rank} {candidate.candidateName}
                      </p>
                      <p className="text-xs text-gray-600">{candidate.fileName}</p>
                    </div>
                    <span className="text-sm font-bold text-blue-700">
                      {candidate.analysis?.score || 0}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Filters and Sorting */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="score">Highest Score</option>
                <option value="rank">Bulk Upload Rank</option>
                <option value="date">Newest First</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filter by Status
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="all">All Candidates</option>
                <option value="pending">Pending Analysis</option>
                <option value="analyzed">Analyzed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Candidates Grid */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Candidates ({sortedAndFilteredCandidates.length})
          </h2>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="inline-block">
                <div className="h-8 w-8 rounded-full border-4 border-gray-200 border-t-blue-600 animate-spin"></div>
              </div>
            </div>
          ) : sortedAndFilteredCandidates.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M17 20h5v-2a3 3 0 00-5.856-1.487M15 6a3 3 0 11-6 0 3 3 0 016 0zM6 20h12a6 6 0 00-6-6 6 6 0 00-6 6z"
                />
              </svg>
              <p className="mt-4 text-lg font-medium text-gray-900">
                No candidates found
              </p>
              <p className="text-gray-600 mt-1">
                Candidates will appear here once they upload their resumes
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {sortedAndFilteredCandidates.map((candidate) => (
                <CandidateAnalysisCard
                  key={candidate._id}
                  candidate={candidate}
                  requiredSkills={job?.requiredSkills || []}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function BulkStat({ label, value }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
      <p className="text-sm font-medium text-gray-600">{label}</p>
      <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
    </div>
  );
}

export default JobDetails;
