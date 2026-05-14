import { useState } from "react";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #F4F6FB;
    --surface: #FFFFFF;
    --surface2: #F0F3FA;
    --border: #E4E8F2;
    --text-primary: #131928;
    --text-secondary: #5A6480;
    --text-muted: #9BA4BA;
    --accent: #4361EE;
    --accent-light: #EEF1FF;
    --accent2: #06D6A0;
    --accent2-light: #E6FAF5;
    --warning: #F4A261;
    --warning-light: #FEF3E9;
    --danger: #EF4444;
    --danger-light: #FEE2E2;
    --purple: #7C3AED;
    --purple-light: #F3EFFF;
    --shadow-sm: 0 1px 3px rgba(19,25,40,0.06), 0 1px 2px rgba(19,25,40,0.04);
    --shadow-md: 0 4px 16px rgba(19,25,40,0.08), 0 2px 6px rgba(19,25,40,0.04);
    --shadow-lg: 0 12px 32px rgba(19,25,40,0.1);
    --radius: 14px;
    --radius-sm: 8px;
    --radius-xs: 6px;
  }

  .dashboard-root {
    font-family: 'DM Sans', sans-serif;
    background: var(--bg);
    min-height: 100vh;
    display: flex;
    color: var(--text-primary);
  }

  /* Sidebar */
  .sidebar {
    width: 240px;
    min-height: 100vh;
    background: var(--surface);
    border-right: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    padding: 24px 0;
    position: sticky;
    top: 0;
    flex-shrink: 0;
  }

  .sidebar-logo {
    padding: 0 20px 28px;
    display: flex;
    align-items: center;
    gap: 10px;
    border-bottom: 1px solid var(--border);
    margin-bottom: 16px;
  }

  .logo-icon {
    width: 36px;
    height: 36px;
    background: var(--accent);
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 18px;
    font-weight: 700;
    font-family: 'Sora', sans-serif;
    letter-spacing: -1px;
    flex-shrink: 0;
  }

  .logo-text {
    font-family: 'Sora', sans-serif;
    font-weight: 700;
    font-size: 17px;
    color: var(--text-primary);
    letter-spacing: -0.4px;
  }

  .logo-text span { color: var(--accent); }

  .sidebar-section-label {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-muted);
    padding: 8px 20px 6px;
  }

  .nav-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 20px;
    border-radius: 0;
    cursor: pointer;
    transition: all 0.15s;
    position: relative;
    font-size: 14px;
    font-weight: 500;
    color: var(--text-secondary);
    border: none;
    background: transparent;
    width: 100%;
    text-align: left;
  }

  .nav-item:hover { background: var(--surface2); color: var(--text-primary); }

  .nav-item.active {
    background: var(--accent-light);
    color: var(--accent);
  }

  .nav-item.active::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 3px;
    background: var(--accent);
    border-radius: 0 3px 3px 0;
  }

  .nav-icon { font-size: 16px; width: 20px; text-align: center; flex-shrink: 0; }
  .nav-badge {
    margin-left: auto;
    background: var(--accent);
    color: white;
    font-size: 10px;
    font-weight: 600;
    padding: 2px 7px;
    border-radius: 20px;
    min-width: 20px;
    text-align: center;
  }

  .sidebar-bottom {
    margin-top: auto;
    padding: 16px 20px 0;
    border-top: 1px solid var(--border);
  }

  .user-avatar-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 0;
    cursor: pointer;
  }

  .avatar {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: linear-gradient(135deg, #4361EE 0%, #7C3AED 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 600;
    color: white;
    flex-shrink: 0;
  }

  .user-info .user-name { font-size: 13px; font-weight: 600; color: var(--text-primary); }
  .user-info .user-role { font-size: 11px; color: var(--text-muted); }

  /* Main Content */
  .main {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  /* Topbar */
  .topbar {
    height: 64px;
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    padding: 0 28px;
    gap: 16px;
    position: sticky;
    top: 0;
    z-index: 10;
  }

  .topbar-title {
    font-family: 'Sora', sans-serif;
    font-size: 17px;
    font-weight: 700;
    color: var(--text-primary);
    letter-spacing: -0.3px;
  }

  .topbar-search {
    margin-left: auto;
    position: relative;
  }

  .search-input {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 8px 14px 8px 36px;
    font-size: 13px;
    color: var(--text-primary);
    width: 220px;
    outline: none;
    font-family: 'DM Sans', sans-serif;
  }

  .search-input:focus { border-color: var(--accent); background: white; }
  .search-icon { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: var(--text-muted); font-size: 14px; }

  .topbar-actions { display: flex; gap: 8px; align-items: center; }

  .icon-btn {
    width: 36px;
    height: 36px;
    border: 1px solid var(--border);
    border-radius: var(--radius-xs);
    background: var(--surface);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: var(--text-secondary);
    font-size: 15px;
    transition: all 0.15s;
    position: relative;
  }

  .icon-btn:hover { background: var(--surface2); border-color: var(--accent); color: var(--accent); }

  .notif-dot {
    position: absolute;
    top: 6px;
    right: 6px;
    width: 7px;
    height: 7px;
    background: var(--danger);
    border-radius: 50%;
    border: 2px solid white;
  }

  .btn-primary {
    background: var(--accent);
    color: white;
    border: none;
    border-radius: var(--radius-xs);
    padding: 8px 16px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
    transition: all 0.15s;
    font-family: 'DM Sans', sans-serif;
  }

  .btn-primary:hover { background: #3451d1; box-shadow: var(--shadow-md); transform: translateY(-1px); }

  /* Page Content */
  .page-content { padding: 24px 28px; flex: 1; }

  /* Stat Cards */
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 24px;
  }

  .stat-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 20px;
    box-shadow: var(--shadow-sm);
    transition: box-shadow 0.2s, transform 0.2s;
  }

  .stat-card:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); }

  .stat-top { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 12px; }

  .stat-icon-wrap {
    width: 40px;
    height: 40px;
    border-radius: var(--radius-sm);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
  }

  .stat-change {
    font-size: 11px;
    font-weight: 600;
    padding: 3px 8px;
    border-radius: 20px;
  }

  .stat-change.up { background: var(--accent2-light); color: #059669; }
  .stat-change.down { background: var(--danger-light); color: var(--danger); }

  .stat-value {
    font-family: 'Sora', sans-serif;
    font-size: 28px;
    font-weight: 700;
    color: var(--text-primary);
    letter-spacing: -1px;
    line-height: 1;
    margin-bottom: 4px;
  }

  .stat-label { font-size: 12px; color: var(--text-muted); font-weight: 500; }

  /* Grid Layout */
  .content-grid {
    display: grid;
    grid-template-columns: 1fr 340px;
    gap: 20px;
    margin-bottom: 20px;
  }

  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    box-shadow: var(--shadow-sm);
  }

  .card-header {
    padding: 18px 20px 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
  }

  .card-title {
    font-family: 'Sora', sans-serif;
    font-size: 14px;
    font-weight: 700;
    color: var(--text-primary);
    letter-spacing: -0.2px;
  }

  .card-subtitle { font-size: 12px; color: var(--text-muted); margin-top: 2px; }

  .see-all {
    font-size: 12px;
    color: var(--accent);
    cursor: pointer;
    font-weight: 600;
    background: none;
    border: none;
    display: flex;
    align-items: center;
    gap: 3px;
  }

  .see-all:hover { text-decoration: underline; }

  /* Pipeline */
  .pipeline-scroll { padding: 0 20px 20px; overflow-x: auto; }

  .pipeline-stages {
    display: flex;
    gap: 12px;
    min-width: 600px;
  }

  .pipeline-stage { flex: 1; }

  .stage-label {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-muted);
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .stage-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .candidate-card {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 12px;
    margin-bottom: 8px;
    cursor: pointer;
    transition: all 0.15s;
  }

  .candidate-card:hover { border-color: var(--accent); box-shadow: var(--shadow-sm); background: white; }

  .candidate-top { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }

  .cand-avatar {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 700;
    color: white;
    flex-shrink: 0;
  }

  .cand-name { font-size: 12px; font-weight: 600; color: var(--text-primary); }
  .cand-role { font-size: 10px; color: var(--text-muted); }

  .match-bar-wrap { margin-top: 6px; }

  .match-label {
    display: flex;
    justify-content: space-between;
    font-size: 10px;
    color: var(--text-muted);
    margin-bottom: 3px;
  }

  .match-score { font-weight: 700; color: var(--accent2) !important; }

  .match-bar {
    height: 3px;
    background: var(--border);
    border-radius: 2px;
    overflow: hidden;
  }

  .match-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--accent2) 0%, #4361EE 100%);
    border-radius: 2px;
    transition: width 0.5s ease;
  }

  /* Activity */
  .activity-list { padding: 0 20px 20px; }

  .activity-item {
    display: flex;
    gap: 12px;
    padding: 10px 0;
    border-bottom: 1px solid var(--border);
    align-items: flex-start;
  }

  .activity-item:last-child { border-bottom: none; }

  .activity-dot-wrap { display: flex; flex-direction: column; align-items: center; padding-top: 2px; }

  .activity-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .activity-line {
    width: 1px;
    flex: 1;
    min-height: 20px;
    background: var(--border);
    margin-top: 4px;
  }

  .activity-text { font-size: 12px; color: var(--text-secondary); line-height: 1.5; }
  .activity-text strong { color: var(--text-primary); font-weight: 600; }
  .activity-time { font-size: 10px; color: var(--text-muted); margin-top: 2px; }

  /* Job Listings */
  .jobs-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-bottom: 20px;
  }

  .job-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 18px;
    box-shadow: var(--shadow-sm);
    cursor: pointer;
    transition: all 0.15s;
  }

  .job-card:hover { box-shadow: var(--shadow-md); border-color: var(--accent); transform: translateY(-2px); }

  .job-card-top { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 10px; }

  .job-dept-badge {
    font-size: 10px;
    font-weight: 600;
    padding: 3px 9px;
    border-radius: 20px;
    letter-spacing: 0.03em;
  }

  .job-title { font-family: 'Sora', sans-serif; font-size: 14px; font-weight: 700; color: var(--text-primary); margin-bottom: 3px; letter-spacing: -0.2px; }
  .job-meta { font-size: 11px; color: var(--text-muted); display: flex; gap: 12px; flex-wrap: wrap; }
  .job-meta span { display: flex; align-items: center; gap: 3px; }

  .job-stats {
    display: flex;
    gap: 16px;
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid var(--border);
  }

  .job-stat-item { text-align: center; }
  .job-stat-val { font-size: 16px; font-weight: 700; font-family: 'Sora', sans-serif; color: var(--text-primary); }
  .job-stat-lbl { font-size: 9px; color: var(--text-muted); font-weight: 500; text-transform: uppercase; letter-spacing: 0.05em; }

  .status-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }

  /* Tabs */
  .tabs { display: flex; gap: 0; border-bottom: 1px solid var(--border); padding: 0 20px; }
  .tab {
    font-size: 13px;
    font-weight: 500;
    color: var(--text-muted);
    padding: 10px 14px;
    cursor: pointer;
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
    transition: all 0.15s;
    background: none;
    border-top: none;
    border-left: none;
    border-right: none;
    font-family: 'DM Sans', sans-serif;
  }
  .tab.active { color: var(--accent); border-bottom-color: var(--accent); font-weight: 600; }
  .tab:hover { color: var(--text-primary); }

  /* Bottom row */
  .bottom-grid {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 16px;
  }

  /* Funnel */
  .funnel-list { padding: 0 20px 20px; }
  .funnel-item { margin-bottom: 14px; }
  .funnel-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px; }
  .funnel-stage-name { font-size: 12px; font-weight: 500; color: var(--text-secondary); }
  .funnel-count { font-size: 12px; font-weight: 700; color: var(--text-primary); }
  .funnel-bar { height: 6px; background: var(--surface2); border-radius: 3px; overflow: hidden; }
  .funnel-fill { height: 100%; border-radius: 3px; }

  /* Top sources */
  .sources-list { padding: 0 20px 20px; }
  .source-item { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--border); }
  .source-item:last-child { border-bottom: none; }
  .source-icon { width: 30px; height: 30px; border-radius: var(--radius-xs); display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; }
  .source-name { font-size: 12px; font-weight: 600; color: var(--text-primary); }
  .source-count { font-size: 11px; color: var(--text-muted); }
  .source-pct { margin-left: auto; font-size: 13px; font-weight: 700; color: var(--accent); }

  /* Match Score Ring */
  .match-ring-wrap { padding: 20px; text-align: center; }
  .ring-outer { display: flex; justify-content: center; margin-bottom: 12px; }
  svg.ring { overflow: visible; }
  .ring-center { font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 700; fill: var(--text-primary); }
  .ring-sub { font-size: 10px; fill: var(--text-muted); }

  .match-breakdown { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .match-item { background: var(--surface2); border-radius: var(--radius-xs); padding: 8px 10px; }
  .match-item-label { font-size: 10px; color: var(--text-muted); margin-bottom: 2px; }
  .match-item-val { font-size: 15px; font-weight: 700; font-family: 'Sora', sans-serif; }
`;

const AVATARS = [
  "#4361EE",
  "#7C3AED",
  "#06D6A0",
  "#F4A261",
  "#EF4444",
  "#0EA5E9",
  "#EC4899",
  "#F59E0B",
];

function InitialAvatar({ name, size = 28, bg }) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const color = bg || AVATARS[name.charCodeAt(0) % AVATARS.length];
  return (
    <div
      className="cand-avatar"
      style={{
        width: size,
        height: size,
        background: color,
        fontSize: size * 0.38,
      }}
    >
      {initials}
    </div>
  );
}

const pipelineData = [
  {
    stage: "Applied",
    color: "#9BA4BA",
    candidates: [
      { name: "Rohan Mehta", role: "Sr. Frontend Dev", match: 82 },
      { name: "Priya Sharma", role: "Product Manager", match: 76 },
      { name: "Arjun Kapoor", role: "UX Designer", match: 70 },
    ],
  },
  {
    stage: "Screening",
    color: "#4361EE",
    candidates: [
      { name: "Neha Verma", role: "Data Scientist", match: 91 },
      { name: "Karan Singh", role: "Backend Eng.", match: 87 },
    ],
  },
  {
    stage: "Interview",
    color: "#F4A261",
    candidates: [
      { name: "Simran Bose", role: "DevOps Eng.", match: 94 },
      { name: "Amit Joshi", role: "Full Stack Dev", match: 89 },
    ],
  },
  {
    stage: "Offer",
    color: "#06D6A0",
    candidates: [{ name: "Divya Nair", role: "ML Engineer", match: 96 }],
  },
];

const activityData = [
  {
    dot: "#4361EE",
    text: (
      <>
        <strong>Rohan Mehta</strong> applied for{" "}
        <strong>Sr. Frontend Dev</strong>
      </>
    ),
    time: "2 min ago",
  },
  {
    dot: "#06D6A0",
    text: (
      <>
        <strong>Offer sent</strong> to Divya Nair for ML Engineer role
      </>
    ),
    time: "15 min ago",
  },
  {
    dot: "#F4A261",
    text: (
      <>
        <strong>Interview scheduled</strong> — Simran Bose, Thursday 2PM
      </>
    ),
    time: "1 hr ago",
  },
  {
    dot: "#7C3AED",
    text: (
      <>
        <strong>New job posted:</strong> Backend Engineer — Bangalore
      </>
    ),
    time: "3 hr ago",
  },
  {
    dot: "#9BA4BA",
    text: (
      <>
        <strong>Karan Singh</strong> moved to Interview stage
      </>
    ),
    time: "5 hr ago",
  },
];

const jobsData = [
  {
    title: "Senior Frontend Developer",
    dept: "Engineering",
    deptColor: "#EEF1FF",
    deptText: "#4361EE",
    loc: "Remote",
    type: "Full-time",
    applied: 48,
    screened: 18,
    matched: 12,
    status: "#06D6A0",
  },
  {
    title: "Product Manager",
    dept: "Product",
    deptColor: "#F3EFFF",
    deptText: "#7C3AED",
    loc: "Bangalore",
    type: "Full-time",
    applied: 61,
    screened: 22,
    matched: 9,
    status: "#06D6A0",
  },
  {
    title: "Data Scientist",
    dept: "AI / ML",
    deptColor: "#FEF3E9",
    deptText: "#F4A261",
    loc: "Hybrid",
    type: "Full-time",
    applied: 35,
    screened: 14,
    matched: 7,
    status: "#F4A261",
  },
  {
    title: "UX Designer",
    dept: "Design",
    deptColor: "#E6FAF5",
    deptText: "#06D6A0",
    loc: "Remote",
    type: "Contract",
    applied: 27,
    screened: 10,
    matched: 5,
    status: "#4361EE",
  },
];

const funnelData = [
  { name: "Applications", count: 247, pct: 100, color: "#4361EE" },
  { name: "Screened", count: 112, pct: 45, color: "#7C3AED" },
  { name: "Interviewed", count: 58, pct: 23, color: "#F4A261" },
  { name: "Offered", count: 14, pct: 6, color: "#06D6A0" },
  { name: "Hired", count: 8, pct: 3, color: "#EF4444" },
];

const sourcesData = [
  {
    icon: "💼",
    name: "LinkedIn",
    count: "94 applicants",
    pct: "38%",
    bg: "#EEF1FF",
  },
  {
    icon: "🔍",
    name: "Indeed",
    count: "61 applicants",
    pct: "25%",
    bg: "#FEF3E9",
  },
  {
    icon: "🌐",
    name: "Career Page",
    count: "48 applicants",
    pct: "19%",
    bg: "#E6FAF5",
  },
  {
    icon: "🤝",
    name: "Referrals",
    count: "30 applicants",
    pct: "12%",
    bg: "#F3EFFF",
  },
  {
    icon: "📦",
    name: "Others",
    count: "14 applicants",
    pct: "6%",
    bg: "#F0F3FA",
  },
];

function Ring({ score }) {
  const r = 52;
  const circum = 2 * Math.PI * r;
  const dash = (score / 100) * circum;
  return (
    <svg className="ring" width="130" height="130" viewBox="0 0 130 130">
      <circle
        cx="65"
        cy="65"
        r={r}
        fill="none"
        stroke="#E4E8F2"
        strokeWidth="10"
      />
      <circle
        cx="65"
        cy="65"
        r={r}
        fill="none"
        stroke="url(#ringGrad)"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${circum}`}
        strokeDashoffset={circum / 4}
        style={{ transition: "stroke-dasharray 0.8s ease" }}
      />
      <defs>
        <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#06D6A0" />
          <stop offset="100%" stopColor="#4361EE" />
        </linearGradient>
      </defs>
      <text x="65" y="61" textAnchor="middle" className="ring-center">
        {score}%
      </text>
      <text x="65" y="76" textAnchor="middle" className="ring-sub">
        Avg Match
      </text>
    </svg>
  );
}

const navItems = [
  { icon: "⊞", label: "Dashboard", active: true },
  { icon: "💼", label: "Jobs", badge: 4 },
  { icon: "👤", label: "Candidates", badge: 12 },
  { icon: "📊", label: "Pipeline" },
  { icon: "📅", label: "Interviews" },
  { icon: "📈", label: "Analytics" },
  { icon: "📣", label: "Messages", badge: 3 },
];

const settingsItems = [
  { icon: "⚙️", label: "Settings" },
  { icon: "🔗", label: "Integrations" },
];

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("all");

  return (
    <>
      <style>{styles}</style>
      <div className="dashboard-root">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-logo">
            <div className="logo-icon">HL</div>
            <div className="logo-text">
              Hire<span>Lens</span>
            </div>
          </div>

          <div className="sidebar-section-label">Main Menu</div>
          {navItems.map((item) => (
            <button
              key={item.label}
              className={`nav-item${item.active ? " active" : ""}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
              {item.badge && <span className="nav-badge">{item.badge}</span>}
            </button>
          ))}

          <div className="sidebar-section-label" style={{ marginTop: 12 }}>
            Settings
          </div>
          {settingsItems.map((item) => (
            <button key={item.label} className="nav-item">
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}

          <div className="sidebar-bottom">
            <div className="user-avatar-row">
              <div className="avatar">RC</div>
              <div className="user-info">
                <div className="user-name">Rahul Choudhary</div>
                <div className="user-role">Lead Recruiter</div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main */}
        <div className="main">
          {/* Topbar */}
          <header className="topbar">
            <div>
              <div className="topbar-title">Recruiter Dashboard</div>
            </div>
            <div className="topbar-search">
              <span className="search-icon">🔍</span>
              <input
                className="search-input"
                placeholder="Search candidates, jobs…"
              />
            </div>
            <div className="topbar-actions">
              <div className="icon-btn">
                🔔
                <span className="notif-dot" />
              </div>
              <div className="icon-btn">📎</div>
              <button className="btn-primary">+ Post Job</button>
            </div>
          </header>

          {/* Content */}
          <div className="page-content">
            {/* Stats */}
            <div className="stats-grid">
              {[
                {
                  icon: "📋",
                  bg: "#EEF1FF",
                  val: "247",
                  label: "Total Applicants",
                  chg: "+18%",
                  up: true,
                },
                {
                  icon: "🎯",
                  bg: "#E6FAF5",
                  val: "89%",
                  label: "Avg Match Score",
                  chg: "+4%",
                  up: true,
                },
                {
                  icon: "📅",
                  bg: "#FEF3E9",
                  val: "12",
                  label: "Interviews This Week",
                  chg: "+3",
                  up: true,
                },
                {
                  icon: "✅",
                  bg: "#F3EFFF",
                  val: "8",
                  label: "Hired This Month",
                  chg: "-2",
                  up: false,
                },
              ].map((s) => (
                <div className="stat-card" key={s.label}>
                  <div className="stat-top">
                    <div
                      className="stat-icon-wrap"
                      style={{ background: s.bg }}
                    >
                      {s.icon}
                    </div>
                    <div className={`stat-change ${s.up ? "up" : "down"}`}>
                      {s.chg}
                    </div>
                  </div>
                  <div className="stat-value">{s.val}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Pipeline + Activity */}
            <div className="content-grid">
              {/* Pipeline */}
              <div className="card">
                <div className="card-header">
                  <div>
                    <div className="card-title">Hiring Pipeline</div>
                    <div className="card-subtitle">Candidates by stage</div>
                  </div>
                  <button className="see-all">View all →</button>
                </div>
                <div className="pipeline-scroll">
                  <div className="pipeline-stages">
                    {pipelineData.map((stage) => (
                      <div className="pipeline-stage" key={stage.stage}>
                        <div className="stage-label">
                          <span
                            className="stage-dot"
                            style={{ background: stage.color }}
                          />
                          {stage.stage} · {stage.candidates.length}
                        </div>
                        {stage.candidates.map((c) => (
                          <div className="candidate-card" key={c.name}>
                            <div className="candidate-top">
                              <InitialAvatar name={c.name} size={28} />
                              <div>
                                <div className="cand-name">{c.name}</div>
                                <div className="cand-role">{c.role}</div>
                              </div>
                            </div>
                            <div className="match-bar-wrap">
                              <div className="match-label">
                                <span>Match</span>
                                <span className="match-score">{c.match}%</span>
                              </div>
                              <div className="match-bar">
                                <div
                                  className="match-fill"
                                  style={{ width: `${c.match}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Activity */}
              <div className="card">
                <div className="card-header">
                  <div>
                    <div className="card-title">Recent Activity</div>
                    <div className="card-subtitle">Live updates</div>
                  </div>
                </div>
                <div className="activity-list">
                  {activityData.map((a, i) => (
                    <div className="activity-item" key={i}>
                      <div className="activity-dot-wrap">
                        <span
                          className="activity-dot"
                          style={{ background: a.dot }}
                        />
                        {i < activityData.length - 1 && (
                          <span className="activity-line" />
                        )}
                      </div>
                      <div>
                        <div className="activity-text">{a.text}</div>
                        <div className="activity-time">{a.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Job Listings */}
            <div className="card" style={{ marginBottom: 20 }}>
              <div className="card-header">
                <div>
                  <div className="card-title">Active Job Listings</div>
                  <div className="card-subtitle">4 open positions</div>
                </div>
                <button className="see-all">Manage Jobs →</button>
              </div>
              <div style={{ padding: "0 20px" }}>
                <div className="tabs">
                  {["all", "engineering", "product", "design"].map((t) => (
                    <button
                      key={t}
                      className={`tab${activeTab === t ? " active" : ""}`}
                      onClick={() => setActiveTab(t)}
                    >
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ padding: "16px 20px 20px" }}>
                <div className="jobs-grid">
                  {jobsData.map((job) => (
                    <div className="job-card" key={job.title}>
                      <div className="job-card-top">
                        <span
                          className="job-dept-badge"
                          style={{
                            background: job.deptColor,
                            color: job.deptText,
                          }}
                        >
                          {job.dept}
                        </span>
                        <span
                          className="status-dot"
                          style={{ background: job.status, marginTop: 4 }}
                        />
                      </div>
                      <div className="job-title">{job.title}</div>
                      <div className="job-meta">
                        <span>📍 {job.loc}</span>
                        <span>🕐 {job.type}</span>
                      </div>
                      <div className="job-stats">
                        {[
                          ["Applied", job.applied],
                          ["Screened", job.screened],
                          ["Matched", job.matched],
                        ].map(([label, val]) => (
                          <div className="job-stat-item" key={label}>
                            <div className="job-stat-val">{val}</div>
                            <div className="job-stat-lbl">{label}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom row */}
            <div className="bottom-grid">
              {/* Funnel */}
              <div className="card">
                <div className="card-header">
                  <div>
                    <div className="card-title">Hiring Funnel</div>
                    <div className="card-subtitle">Conversion by stage</div>
                  </div>
                </div>
                <div className="funnel-list">
                  {funnelData.map((f) => (
                    <div className="funnel-item" key={f.name}>
                      <div className="funnel-row">
                        <span className="funnel-stage-name">{f.name}</span>
                        <span className="funnel-count">{f.count}</span>
                      </div>
                      <div className="funnel-bar">
                        <div
                          className="funnel-fill"
                          style={{ width: `${f.pct}%`, background: f.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sources */}
              <div className="card">
                <div className="card-header">
                  <div>
                    <div className="card-title">Top Sources</div>
                    <div className="card-subtitle">
                      Where candidates come from
                    </div>
                  </div>
                </div>
                <div className="sources-list">
                  {sourcesData.map((s) => (
                    <div className="source-item" key={s.name}>
                      <div className="source-icon" style={{ background: s.bg }}>
                        {s.icon}
                      </div>
                      <div>
                        <div className="source-name">{s.name}</div>
                        <div className="source-count">{s.count}</div>
                      </div>
                      <div className="source-pct">{s.pct}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Match Score */}
              <div className="card">
                <div className="card-header">
                  <div>
                    <div className="card-title">Match Quality</div>
                    <div className="card-subtitle">AI-powered scoring</div>
                  </div>
                </div>
                <div className="match-ring-wrap">
                  <div className="ring-outer">
                    <Ring score={89} />
                  </div>
                  <div className="match-breakdown">
                    {[
                      { label: "Skills", val: "92%", color: "#4361EE" },
                      { label: "Experience", val: "87%", color: "#7C3AED" },
                      { label: "Culture Fit", val: "84%", color: "#06D6A0" },
                      { label: "Education", val: "90%", color: "#F4A261" },
                    ].map((m) => (
                      <div className="match-item" key={m.label}>
                        <div className="match-item-label">{m.label}</div>
                        <div
                          className="match-item-val"
                          style={{ color: m.color }}
                        >
                          {m.val}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
