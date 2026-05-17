import { useState } from "react";

/* ─── Circular Score Ring ─── */
function ScoreRing({ score, size = 120, strokeWidth = 10 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color =
    score >= 70 ? "#10b981" : score >= 50 ? "#f59e0b" : "#ef4444";

  return (
    <svg width={size} height={size} className="score-ring">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#e5e7eb"
        strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{
          transform: "rotate(-90deg)",
          transformOrigin: "50% 50%",
          transition: "stroke-dashoffset 1s ease-out",
        }}
      />
      <text
        x="50%"
        y="44%"
        textAnchor="middle"
        dominantBaseline="middle"
        className="score-ring-value"
      >
        {score}
      </text>
      <text
        x="50%"
        y="62%"
        textAnchor="middle"
        dominantBaseline="middle"
        className="score-ring-label"
      >
        /100
      </text>
    </svg>
  );
}

/* ─── Progress Bar ─── */
function ParseRateBar({ rate }) {
  const color =
    rate >= 80 ? "#10b981" : rate >= 50 ? "#f59e0b" : "#ef4444";

  return (
    <div className="parse-rate-bar-wrap">
      <div className="parse-rate-track">
        <div
          className="parse-rate-fill"
          style={{ width: `${rate}%`, background: color }}
        />
        <div
          className="parse-rate-marker"
          style={{ left: `${rate}%` }}
        >
          <div className="parse-rate-pin" style={{ background: color }} />
        </div>
      </div>
    </div>
  );
}

/* ─── Status Badge ─── */
function StatusBadge({ status, issueCount }) {
  if (status === "pass") {
    return (
      <span className="ra-badge ra-badge-pass">
        <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
            clipRule="evenodd"
          />
        </svg>
        No Issues
      </span>
    );
  }
  return (
    <span className="ra-badge ra-badge-issue">
      <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
        <path
          fillRule="evenodd"
          d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
          clipRule="evenodd"
        />
      </svg>
      {issueCount || 1} Issue{(issueCount || 1) > 1 ? "s" : ""}
    </span>
  );
}

/* ─── Category Score Badge ─── */
function CategoryScore({ score }) {
  const color =
    score >= 70 ? "#10b981" : score >= 50 ? "#f59e0b" : "#ef4444";
  const bgColor =
    score >= 70
      ? "rgba(16, 185, 129, 0.12)"
      : score >= 50
        ? "rgba(245, 158, 11, 0.12)"
        : "rgba(239, 68, 68, 0.12)";

  return (
    <span
      className="ra-category-score"
      style={{ color, background: bgColor }}
    >
      {score}%
    </span>
  );
}

/* ─── Chevron Icon ─── */
function ChevronIcon({ open }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        transition: "transform 0.25s ease",
        transform: open ? "rotate(180deg)" : "rotate(0deg)",
      }}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

/* ─── Main Component ─── */
export default function ResumeAnalysisReport({ analysis, fileName }) {
  const ra = analysis?.resumeAnalysis;
  const [activeCategory, setActiveCategory] = useState("content");
  const [expandedSections, setExpandedSections] = useState({
    content: true,
    sections: false,
    style: true,
    tailoring: false,
  });

  if (!ra) {
    return (
      <div className="ra-report ra-empty">
        <p>No detailed analysis available.</p>
      </div>
    );
  }

  const toggleSection = (key) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
    setActiveCategory(key);
  };

  const categories = [
    {
      key: "content",
      label: "CONTENT",
      score: ra.content.score,
      issueCount: ra.content.issueCount,
    },
    {
      key: "sections",
      label: "SECTIONS",
      score: ra.sections.score,
      issueCount: ra.sections.items.filter((s) => !s.found).length,
    },
    {
      key: "style",
      label: "ATS ESSENTIALS",
      score: ra.style.score,
      issueCount: ra.style.issueCount,
    },
  ];

  // Only show tailoring when a job was involved (score is not null)
  if (ra.tailoring.score != null) {
    categories.push({
      key: "tailoring",
      label: "TAILORING",
      score: ra.tailoring.score,
      issueCount: ra.tailoring.score < 60 ? 1 : 0,
    });
  }

  return (
    <div className="ra-report" id="resume-analysis-report">
      {/* Two Column Layout */}
      <div className="ra-layout">
        {/* ─── Left Sidebar ─── */}
        <aside className="ra-sidebar">
          <div className="ra-sidebar-score">
            <h3 className="ra-sidebar-title">Your Score</h3>
            <ScoreRing score={ra.overallScore} />
            <p className="ra-issue-count">
              {ra.issueCount} Issue{ra.issueCount !== 1 ? "s" : ""}
            </p>
          </div>

          <div className="ra-sidebar-categories">
            {categories.map((cat) => (
              <button
                key={cat.key}
                className={`ra-cat-btn ${activeCategory === cat.key ? "ra-cat-active" : ""}`}
                onClick={() => toggleSection(cat.key)}
              >
                <span className="ra-cat-label">{cat.label}</span>
                <CategoryScore score={cat.score} />
                <ChevronIcon open={expandedSections[cat.key]} />
              </button>
            ))}
          </div>

          {fileName && (
            <div className="ra-file-info">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              <span className="ra-file-name">{fileName}</span>
            </div>
          )}
        </aside>

        {/* ─── Main Content ─── */}
        <main className="ra-main">
          {/* Content Section */}
          {(activeCategory === "content" || expandedSections.content) && (
            <section className="ra-section" id="ra-content-section">
              <div className="ra-section-header">
                <div className="ra-section-title-row">
                  <span className="ra-section-icon">📝</span>
                  <h3 className="ra-section-title">CONTENT</h3>
                </div>
                <StatusBadge
                  status={ra.content.issueCount === 0 ? "pass" : "fail"}
                  issueCount={ra.content.issueCount}
                />
              </div>

              {/* ATS Parse Rate */}
              <div className="ra-check-card ra-check-highlight">
                <h4 className="ra-check-title">
                  <span className="ra-check-icon">📊</span>
                  ATS PARSE RATE
                </h4>
                <p className="ra-check-desc">
                  An <strong>Applicant Tracking System</strong> commonly referred to as{" "}
                  <strong>ATS</strong> is a system used by employers and recruiters to quickly
                  scan a large number of job applications.
                </p>
                <p className="ra-check-desc">
                  A high parse rate ensures that the ATS can read your resume, experience, and
                  skills. This increases the chance of getting your resume seen by recruiters.
                </p>
                <div className="ra-parse-rate-card">
                  <ParseRateBar rate={ra.content.items[0]?.parseRate || 0} />
                  <p className="ra-parse-rate-result">
                    {ra.content.items[0]?.parseRate >= 80 ? "Great!" : "Needs Improvement"}
                  </p>
                  <p className="ra-parse-rate-detail">
                    We parsed <strong>{ra.content.items[0]?.parseRate || 0}%</strong> of your
                    resume successfully using an industry-leading ATS.
                  </p>
                </div>
              </div>

              {/* Other content checks */}
              {ra.content.items.slice(1).map((item) => (
                <div key={item.name} className="ra-check-card">
                  <div className="ra-check-header">
                    <h4 className="ra-check-title">
                      {item.status === "pass" ? (
                        <span className="ra-icon-pass">✅</span>
                      ) : (
                        <span className="ra-icon-fail">❌</span>
                      )}
                      {item.name}
                    </h4>
                    <StatusBadge status={item.status} issueCount={item.issueCount} />
                  </div>
                  <p className="ra-check-desc">{item.detail}</p>
                </div>
              ))}
            </section>
          )}

          {/* Sections */}
          {(activeCategory === "sections" || expandedSections.sections) && (
            <section className="ra-section" id="ra-sections-section">
              <div className="ra-section-header">
                <div className="ra-section-title-row">
                  <span className="ra-section-icon">📋</span>
                  <h3 className="ra-section-title">SECTIONS</h3>
                </div>
                <CategoryScore score={ra.sections.score} />
              </div>
              <p className="ra-section-desc">
                A well-structured resume should include these key sections. Missing sections
                may cause your resume to be overlooked by recruiters and ATS systems.
              </p>
              <div className="ra-sections-grid">
                {ra.sections.items.map((item) => (
                  <div
                    key={item.name}
                    className={`ra-section-item ${item.found ? "ra-found" : "ra-missing"}`}
                  >
                    <span className="ra-section-status-icon">
                      {item.found ? "✅" : "❌"}
                    </span>
                    <span className="ra-section-item-name">{item.name}</span>
                    <StatusBadge
                      status={item.found ? "pass" : "fail"}
                      issueCount={item.found ? 0 : 1}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ATS Essentials / Style */}
          {(activeCategory === "style" || expandedSections.style) && (
            <section className="ra-section" id="ra-style-section">
              <div className="ra-section-header">
                <div className="ra-section-title-row">
                  <span className="ra-section-icon">🎯</span>
                  <h3 className="ra-section-title">ATS ESSENTIALS</h3>
                </div>
                <StatusBadge
                  status={ra.style.issueCount === 0 ? "pass" : "fail"}
                  issueCount={ra.style.issueCount}
                />
              </div>
              <div className="ra-essentials-list">
                {ra.style.items.map((item) => (
                  <div key={item.name} className="ra-essential-item">
                    <span className="ra-essential-icon">
                      {item.status === "pass" ? "✅" : "❌"}
                    </span>
                    <span className="ra-essential-name">{item.name}</span>
                    <StatusBadge status={item.status} issueCount={item.issueCount} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Tailoring */}
          {(activeCategory === "tailoring" || expandedSections.tailoring) && (
            <section className="ra-section" id="ra-tailoring-section">
              <div className="ra-section-header">
                <div className="ra-section-title-row">
                  <span className="ra-section-icon">🎯</span>
                  <h3 className="ra-section-title">TAILORING</h3>
                </div>
                <CategoryScore score={ra.tailoring.score} />
              </div>
              <div className="ra-tailoring-card">
                <div className="ra-tailoring-score-visual">
                  <ScoreRing score={ra.tailoring.score} size={80} strokeWidth={7} />
                </div>
                <div className="ra-tailoring-detail">
                  <p className="ra-check-desc">{ra.tailoring.detail}</p>
                </div>
              </div>
            </section>
          )}

          {/* AI Improvement Suggestions (Dynamic) */}
          {(ra.suggestions?.length > 0 || ra.issues?.length > 0) && (
            <section className="ra-section ra-ai-section" id="ra-ai-suggestions">
              <div className="ra-section-header">
                <div className="ra-section-title-row">
                  <span className="ra-section-icon">🤖</span>
                  <h3 className="ra-section-title">AI RECOMMENDATIONS</h3>
                </div>
                <span className="ra-badge ra-badge-ai">
                  {(ra.suggestions || ra.issues).length} Suggestion{(ra.suggestions || ra.issues).length !== 1 ? "s" : ""}
                </span>
              </div>
              <p className="ra-section-desc" style={{ marginBottom: 16 }}>
                Personalized recommendations generated from analyzing your resume content, structure, and style.
              </p>
              <div className="ra-suggestions-list">
                {(ra.suggestions || ra.issues).map((item, idx) => (
                  <div key={idx} className="ra-suggestion-item">
                    <span className="ra-suggestion-number">{idx + 1}</span>
                    <p className="ra-suggestion-text">{item}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
