import { analyzeResumeForJob } from "../services/analysisService.js";

const now = () => new Date().toISOString();

export const users = [
  {
    _id: "user-recruiter",
    name: "Demo Recruiter",
    email: "recruiter@hirelens.com",
    password: "password123",
    role: "recruiter",
  },
  {
    _id: "user-admin",
    name: "Demo Admin",
    email: "admin@hirelens.com",
    password: "password123",
    role: "admin",
  },
  {
    _id: "user-candidate",
    name: "Demo Candidate",
    email: "candidate@hirelens.com",
    password: "password123",
    role: "candidate",
  },
];

export const jobs = [
  {
    _id: "job-product-engineer",
    title: "Full Stack Product Engineer",
    description:
      "Build customer-facing hiring workflows, REST APIs, dashboards, and AI-assisted resume analysis features.",
    requiredSkills: ["React", "Node.js", "Express", "REST APIs", "PostgreSQL"],
    requirements: ["3+ years full stack engineering", "Experience shipping SaaS products"],
    responsibilities: ["Build recruiter dashboards", "Integrate LLM-based candidate scoring"],
    experienceLevel: "3+ years",
    status: "open",
    createdAt: now(),
    recruiterId: "user-recruiter",
  },
];

export const applications = [
  {
    _id: "app-demo-1",
    jobId: "job-product-engineer",
    candidateId: "user-candidate",
    candidateName: "Aarav Mehta",
    candidateEmail: "candidate@hirelens.com",
    fileName: "aarav-mehta-resume.txt",
    resumeText:
      "Aarav Mehta is a full stack engineer with 4 years of experience building SaaS products. He has shipped React dashboards, Node.js and Express services, REST APIs, PostgreSQL-backed workflows, and AI-assisted hiring tools using LLM-based candidate scoring.",
    uploadedAt: now(),
    status: "analyzed",
  },
];

applications[0].analysis = analyzeResumeForJob(jobs[0], applications[0]);

export const createId = (prefix) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
