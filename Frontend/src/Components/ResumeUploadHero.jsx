import { useState, useRef } from "react";

export default function ResumeUploadHero({ onFileSelect, uploading, jobTitle }) {
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => {
    setDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) onFileSelect(file);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (file) onFileSelect(file);
  };

  const previewCategories = [
    { name: "CONTENT", pct: 63, color: "#f59e0b" },
    { name: "SECTIONS", pct: 86, color: "#10b981" },
    { name: "ATS ESSENTIALS", pct: 83, color: "#10b981" },
    { name: "STYLE", pct: 100, color: "#10b981" },
    { name: "TAILORING", pct: 72, color: "#f59e0b" },
  ];

  return (
    <div className="upload-hero-section" id="resume-upload-hero">
      <div className="upload-hero-card">
        <div className="upload-hero-inner">
          {/* Left */}
          <div className="upload-hero-left">
            <span className="upload-hero-badge">
              <span className="upload-hero-badge-dot" />
              AI RESUME CHECKER
            </span>

            <h2 className="upload-hero-title">
              Is your resume
              <br />
              good enough?
            </h2>

            <p className="upload-hero-subtitle">
              A free and fast AI resume checker doing{" "}
              <strong>19 crucial checks</strong> to ensure your resume is ready
              to perform and get you interview callbacks
              {jobTitle ? ` for ${jobTitle}` : ""}.
            </p>

            <div
              className={`upload-hero-dropzone ${dragging ? "dragging" : ""}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={handleClick}
            >
              <div className="upload-dropzone-icon">📄</div>
              <p className="upload-dropzone-text">
                Drop your resume here or choose a file.
              </p>
              <p className="upload-dropzone-hint">
                PDF, DOC, DOCX, or TXT only. Max 2MB file size.
              </p>

              <button
                type="button"
                className="upload-hero-cta"
                disabled={uploading}
              >
                {uploading ? (
                  <>
                    <span className="ra-spinner" style={{ width: 18, height: 18, borderWidth: 2, margin: 0 }} />
                    Analyzing...
                  </>
                ) : (
                  "Upload Your Resume"
                )}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleChange}
                disabled={uploading}
                style={{ display: "none" }}
              />

              <p className="upload-hero-privacy">
                🔒 Privacy guaranteed
              </p>
            </div>
          </div>

          {/* Right — Preview mockup */}
          <div className="upload-hero-right">
            <div className="upload-hero-preview">
              <div className="upload-preview-header">
                <p className="upload-preview-title">Resume Score</p>
                <p>
                  <span className="upload-preview-score">92</span>
                  <span className="upload-preview-max">/100</span>
                </p>
              </div>
              <div className="upload-preview-categories">
                {previewCategories.map((cat) => (
                  <div key={cat.name} className="upload-preview-cat">
                    <span className="upload-preview-cat-name">{cat.name}</span>
                    <div className="upload-preview-cat-bar">
                      <div
                        className="upload-preview-cat-fill"
                        style={{
                          width: `${cat.pct}%`,
                          background: cat.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
