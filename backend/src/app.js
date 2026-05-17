import express from "express";
import cors from "cors";
import multer from "multer";

import userRoutes from "./routes/userRoutes.js";
import { applications, createId, jobs, users } from "./data/demoStore.js";
import { analyzeResumeForJob, scanResumeStandalone } from "./services/analysisService.js";

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: 1000,
    fileSize: 8 * 1024 * 1024,
  },
});

const toReadableText = (file) => {
  const rawText = file?.buffer?.toString("utf8").replace(/[^\x09\x0A\x0D\x20-\x7E]/g, " ") || "";
  const cleanedText = rawText.replace(/\s+/g, " ").trim();

  if (cleanedText.length >= 20) {
    return cleanedText;
  }

  const nameText = String(file?.originalname || "resume")
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return `${nameText} resume uploaded for AI screening. The document may be a scanned PDF or binary file, so HireLens could not extract full text in this local demo. Recruiter should review the original file if shortlisted.`;
};

const nameFromFile = (fileName = "Candidate resume") =>
  fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .trim() || "Candidate";

// Extract user from demo token (format: "demo-token-{userId}")
const getUserFromToken = (req) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : authHeader;
  if (!token) return null;
  const userId = token.replace("demo-token-", "");
  return users.find((u) => u._id === userId) || null;
};

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.redirect("http://127.0.0.1:5173/login");
});

app.use("/api/users", userRoutes);

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const user = users.find(
    (item) => item.email.toLowerCase() === String(email || "").toLowerCase(),
  );

  if (!user || user.password !== password) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const { password: _password, ...safeUser } = user;

  res.json({
    token: `demo-token-${safeUser._id}`,
    user: safeUser,
  });
});

app.post("/api/auth/register", (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: "Name, email, password and role are required" });
  }

  if (users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ message: "User already exists" });
  }

  const user = {
    _id: createId("user"),
    name,
    email,
    password,
    role,
  };

  users.push(user);

  const { password: _password, ...safeUser } = user;
  res.status(201).json(safeUser);
});

app.get("/api/jobs/recruiter", (_req, res) => {
  res.json([...jobs].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

app.get("/api/jobs/all", (_req, res) => {
  res.json(jobs.filter((job) => job.status === "open"));
});

app.post("/api/jobs/create", (req, res) => {
  const {
    title,
    description,
    experienceLevel,
    requiredSkills = [],
    requirements = [],
    responsibilities = [],
  } = req.body;

  if (!title || !description) {
    return res.status(400).json({ message: "Title and description are required" });
  }

  const job = {
    _id: createId("job"),
    title,
    description,
    requiredSkills,
    requirements,
    responsibilities,
    experienceLevel,
    status: "open",
    createdAt: new Date().toISOString(),
    recruiterId: "user-recruiter",
  };

  jobs.unshift(job);
  res.status(201).json(job);
});

app.get("/api/jobs/:jobId", (req, res) => {
  const job = jobs.find((item) => item._id === req.params.jobId);

  if (!job) {
    return res.status(404).json({ message: "Job not found" });
  }

  res.json(job);
});

app.get("/api/jobs/:jobId/candidates", (req, res) => {
  const candidates = applications.filter((application) => application.jobId === req.params.jobId);
  res.json(candidates);
});

app.get("/api/recruiter/stats", (_req, res) => {
  res.json({
    totalJobs: jobs.length,
    openJobs: jobs.filter((job) => job.status === "open").length,
    totalCandidates: applications.length,
    pendingAnalysis: applications.filter((application) => application.status === "pending").length,
  });
});

app.get("/api/candidate/applications", (req, res) => {
  const user = getUserFromToken(req);
  const userId = user?._id || "__none__";
  res.json(applications.filter((application) => application.candidateId === userId));
});

app.post("/api/candidate/apply", upload.single("resume"), (req, res) => {
  const { jobId } = req.body;
  const job = jobs.find((item) => item._id === jobId);
  const user = getUserFromToken(req);

  if (!job) {
    return res.status(404).json({ message: "Job not found" });
  }

  const file = req.file;
  const resumeText = toReadableText(file);

  if (!file) {
    return res.status(400).json({
      message: "Please upload a resume file.",
    });
  }

  const application = {
    _id: createId("app"),
    jobId,
    candidateId: user?._id || createId("anon"),
    candidateName: user?.name || nameFromFile(file.originalname),
    candidateEmail: user?.email || "unknown@hirelens.com",
    fileName: file.originalname,
    resumeText,
    uploadedAt: new Date().toISOString(),
    status: "analyzed",
  };

  application.analysis = analyzeResumeForJob(job, application);
  applications.unshift(application);

  res.status(201).json(application);
});

// Standalone resume scan (not tied to a job) — returns dynamic AI recommendations
app.post("/api/candidate/scan-resume", upload.single("resume"), (req, res) => {
  const file = req.file;

  if (!file) {
    return res.status(400).json({ message: "Please upload a resume file." });
  }

  const resumeText = toReadableText(file);
  const result = scanResumeStandalone(resumeText, file.originalname);

  res.status(200).json({
    fileName: file.originalname,
    uploadedAt: new Date().toISOString(),
    ...result,
  });
});

app.post("/api/jobs/:jobId/bulk-resumes", upload.array("resumes", 1000), (req, res) => {
  const job = jobs.find((item) => item._id === req.params.jobId);

  if (!job) {
    return res.status(404).json({ message: "Job not found" });
  }

  const files = req.files || [];
  const requestedCount = Number(req.body.shortlistCount || 10);
  const shortlistCount = Math.max(1, Math.min(files.length || 1, requestedCount));

  if (files.length === 0) {
    return res.status(400).json({ message: "Upload at least one resume." });
  }

  if (files.length > 1000) {
    return res.status(400).json({ message: "You can upload up to 1000 resumes at once." });
  }

  const analyzedApplications = files.map((file, index) => {
    const application = {
      _id: createId("app"),
      jobId: job._id,
      candidateId: createId("bulk-candidate"),
      candidateName: nameFromFile(file.originalname),
      candidateEmail: `bulk-candidate-${Date.now()}-${index + 1}@hirelens.local`,
      fileName: file.originalname,
      resumeText: toReadableText(file),
      uploadedAt: new Date().toISOString(),
      status: "analyzed",
      source: "recruiter-bulk-upload",
    };

    application.analysis = analyzeResumeForJob(job, application);
    return application;
  });

  const rankedApplications = analyzedApplications
    .sort((a, b) => (b.analysis?.score || 0) - (a.analysis?.score || 0))
    .map((application, index) => ({
      ...application,
      rank: index + 1,
      shortlisted: index < shortlistCount,
    }));

  applications.unshift(...rankedApplications);

  res.status(201).json({
    uploaded: rankedApplications.length,
    shortlistCount,
    selected: rankedApplications.filter((application) => application.shortlisted),
    rejected: rankedApplications.filter((application) => !application.shortlisted),
    candidates: rankedApplications,
  });
});

export default app;
