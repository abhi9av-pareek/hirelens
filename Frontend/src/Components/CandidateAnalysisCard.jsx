import { useState } from "react";
import ResumeAnalysisReport from "./ResumeAnalysisReport";
import "./ResumeAnalysis.css";

const scoreTone = (score) => {
  if (score >= 80) return "text-green-700 bg-green-50 border-green-200";
  if (score >= 60) return "text-amber-700 bg-amber-50 border-amber-200";
  return "text-red-700 bg-red-50 border-red-200";
};

export default function CandidateAnalysisCard({ candidate }) {
  const analysis = candidate.analysis;
  const score = analysis?.score || 0;
  const [showReport, setShowReport] = useState(false);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-bold text-gray-900">{candidate.candidateName}</h3>
              {candidate.shortlisted && (
                <span className="rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                  Shortlisted
                </span>
              )}
              {candidate.rank && (
                <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                  Rank #{candidate.rank}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-600 mt-1">{candidate.candidateEmail}</p>
            <p className="text-sm text-gray-500 mt-2">
              Uploaded {new Date(candidate.uploadedAt).toLocaleString()} · {candidate.fileName}
            </p>
            {candidate.source === "recruiter-bulk-upload" && (
              <p className="mt-2 text-xs font-medium uppercase tracking-wide text-blue-600">
                Recruiter bulk upload
              </p>
            )}
          </div>

          <div className={`rounded-lg border px-5 py-4 min-w-36 text-center ${scoreTone(score)}`}>
            <p className="text-3xl font-bold">{score}</p>
            <p className="text-xs font-semibold uppercase tracking-wide">Match score</p>
          </div>
        </div>

        {analysis && (
          <div className="mt-6 space-y-5">
            <div>
              <p className="text-sm font-semibold text-gray-900">{analysis.recommendation}</p>
              <p className="text-sm text-gray-600 mt-1">{analysis.summary}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SkillList title="Matched Requirements" skills={analysis.matchedSkills} tone="green" />
              <SkillList title="Missing or Weak Evidence" skills={analysis.missingSkills} tone="red" />
            </div>

            {/* Resume Analysis Summary Bar */}
            {analysis.resumeAnalysis && (
              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-gray-100">
                <ScorePill label="Content" score={analysis.resumeAnalysis.content?.score} />
                <ScorePill label="Sections" score={analysis.resumeAnalysis.sections?.score} />
                <ScorePill label="ATS" score={analysis.resumeAnalysis.style?.score} />
                <ScorePill label="Tailoring" score={analysis.resumeAnalysis.tailoring?.score} />

                <button
                  onClick={() => setShowReport(!showReport)}
                  className="ml-auto inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition"
                >
                  <span>🤖</span>
                  {showReport ? "Hide Analysis" : "View Full AI Analysis"}
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    style={{
                      transition: "transform 0.25s",
                      transform: showReport ? "rotate(180deg)" : "rotate(0deg)",
                    }}
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
              </div>
            )}

            {analysis.evidence?.length > 0 && !showReport && (
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Evidence</h4>
                <div className="space-y-2">
                  {analysis.evidence.map((item) => (
                    <div key={item.requirement} className="rounded-lg border border-gray-200 p-3">
                      <p className="text-sm font-medium text-gray-900">{item.requirement}</p>
                      <p className="text-sm text-gray-600 mt-1">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Expanded Full Report */}
      {showReport && analysis?.resumeAnalysis && (
        <div className="border-t border-gray-200 p-6 bg-gray-50">
          <ResumeAnalysisReport
            analysis={analysis}
            fileName={candidate.fileName}
          />
        </div>
      )}
    </div>
  );
}

function SkillList({ title, skills = [], tone }) {
  const classes =
    tone === "green"
      ? "bg-green-50 text-green-700 border-green-200"
      : "bg-red-50 text-red-700 border-red-200";

  return (
    <div>
      <h4 className="text-sm font-semibold text-gray-900 mb-2">{title}</h4>
      <div className="flex flex-wrap gap-2">
        {skills.length ? (
          skills.map((skill) => (
            <span key={skill} className={`px-2.5 py-1 rounded-full text-xs font-medium border ${classes}`}>
              {skill}
            </span>
          ))
        ) : (
          <span className="text-sm text-gray-500">None</span>
        )}
      </div>
    </div>
  );
}

function ScorePill({ label, score }) {
  if (score == null) return null;
  const color =
    score >= 70 ? "#10b981" : score >= 50 ? "#f59e0b" : "#ef4444";
  const bgColor =
    score >= 70
      ? "rgba(16, 185, 129, 0.1)"
      : score >= 50
        ? "rgba(245, 158, 11, 0.1)"
        : "rgba(239, 68, 68, 0.1)";

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        fontSize: 12,
        fontWeight: 600,
        padding: "4px 10px",
        borderRadius: 20,
        color,
        background: bgColor,
        border: `1px solid ${color}30`,
      }}
    >
      {label} {score}%
    </span>
  );
}
