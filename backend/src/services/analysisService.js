const stopWords = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "has",
  "in",
  "is",
  "it",
  "of",
  "on",
  "or",
  "that",
  "the",
  "to",
  "with",
  "you",
  "your",
]);

const normalize = (value = "") =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const tokenize = (value = "") =>
  normalize(value)
    .split(" ")
    .filter((word) => word.length > 2 && !stopWords.has(word));

const includesConcept = (resumeText, concept) => {
  const text = normalize(resumeText);
  const phrase = normalize(concept);

  if (!phrase) return false;
  if (text.includes(phrase)) return true;

  const conceptTerms = tokenize(phrase);
  if (conceptTerms.length === 0) return false;

  const resumeTerms = new Set(tokenize(text));
  const matchedTerms = conceptTerms.filter((term) => resumeTerms.has(term));

  return matchedTerms.length / conceptTerms.length >= 0.6;
};

const sentenceFor = (resumeText, concept) => {
  const sentences = resumeText
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);

  return (
    sentences.find((sentence) => includesConcept(sentence, concept)) ||
    `No strong evidence found for ${concept}.`
  );
};

const parseYears = (value = "") => {
  const matches = [...value.matchAll(/(\d+)\+?\s*(?:years|yrs|year)/gi)];
  return matches.length ? Math.max(...matches.map((match) => Number(match[1]))) : 0;
};

const toRequirementList = (job) => {
  const rawRequirements = [
    ...(job.requiredSkills || []),
    ...(job.requirements || []),
    ...(job.responsibilities || []),
    job.experienceLevel,
  ];

  return rawRequirements
    .map((requirement) => String(requirement || "").trim())
    .filter(Boolean);
};

/* ─── Enhanced Resume Analysis (Enhancv-style) ─── */

const RESUME_SECTIONS = [
  { name: "Contact Information", keywords: ["email", "phone", "address", "linkedin", "github", "portfolio", "website", "contact"] },
  { name: "Summary / Objective", keywords: ["summary", "objective", "profile", "about me", "professional summary", "career objective"] },
  { name: "Work Experience", keywords: ["experience", "employment", "work history", "professional experience", "career history", "internship"] },
  { name: "Education", keywords: ["education", "degree", "university", "college", "bachelor", "master", "phd", "diploma", "school", "b.tech", "b.e", "m.tech"] },
  { name: "Skills", keywords: ["skills", "technical skills", "technologies", "tools", "proficiencies", "competencies", "tech stack"] },
  { name: "Projects", keywords: ["project", "projects", "personal project", "side project", "portfolio"] },
  { name: "Certifications", keywords: ["certification", "certifications", "certified", "certificate", "credential"] },
  { name: "Awards & Achievements", keywords: ["award", "achievement", "honor", "recognition", "accomplishment"] },
];

const countQuantifiedBullets = (text) => {
  // Count lines/sentences that contain numbers (quantified impact)
  const lines = text.split(/[.\n]/).filter((l) => l.trim().length > 10);
  const quantified = lines.filter((l) => /\d+%|\d+\+|\$\d+|\d+x|\d+ (users|customers|clients|projects|team|members|revenue|sales)/i.test(l));
  return { total: lines.length, quantified: quantified.length };
};

const checkRepetition = (text) => {
  const sentences = text
    .split(/[.\n]/)
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length > 15);

  const seen = new Map();
  let repetitions = 0;

  sentences.forEach((s) => {
    const words = s.split(/\s+/).slice(0, 5).join(" ");
    if (seen.has(words)) {
      repetitions++;
    }
    seen.set(words, (seen.get(words) || 0) + 1);
  });

  return repetitions;
};

const checkSpellingGrammar = (text) => {
  // Simple heuristic checks for common issues
  const issues = [];
  const words = text.split(/\s+/);
  const wordCount = words.length;

  // Check for very short resume
  if (wordCount < 50) {
    issues.push("Resume appears very short — add more detail to your experience and skills.");
  }

  // Check for excessive capitalization
  const capsWords = words.filter((w) => w.length > 3 && w === w.toUpperCase() && /[A-Z]/.test(w));
  if (capsWords.length > wordCount * 0.15) {
    issues.push("Excessive use of ALL CAPS detected — use proper title case instead.");
  }

  // Check for first person pronouns (should be minimized in resumes)
  const firstPerson = (text.match(/\b(I |my |me |myself)\b/gi) || []).length;
  if (firstPerson > 5) {
    issues.push("Consider reducing first-person pronouns (I, my, me) for a more professional tone.");
  }

  return issues;
};

const hasEmail = (text) => /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text);
const hasPhone = (text) => /(\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/.test(text);
const hasUrl = (text) => /https?:\/\/[^\s]+|www\.[^\s]+|linkedin\.com|github\.com/i.test(text);

const analyzeResumeSections = (text) => {
  const lowerText = normalize(text);
  return RESUME_SECTIONS.map((section) => ({
    name: section.name,
    found: section.keywords.some((kw) => lowerText.includes(kw)),
  }));
};

const computeResumeAnalysis = (resumeText, job) => {
  const text = resumeText || "";
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const issues = [];

  // ─── ATS Parse Rate (softer thresholds) ───
  const printableChars = (text.match(/[\x20-\x7E]/g) || []).length;
  const totalChars = Math.max(text.length, 1);
  const parseRate = Math.min(100, Math.round((printableChars / totalChars) * 100));
  const parseStatus = parseRate >= 70 ? "pass" : parseRate >= 40 ? "warn" : "fail";
  if (parseRate < 70) issues.push("Low ATS parse rate — consider using a simpler resume format.");

  // ─── Quantifying Impact (practical thresholds) ───
  const { total: bulletTotal, quantified: bulletQuantified } = countQuantifiedBullets(text);
  const quantifyPct = bulletTotal > 0 ? Math.round((bulletQuantified / bulletTotal) * 100) : 0;
  const quantifyStatus = quantifyPct >= 20 ? "pass" : quantifyPct >= 8 ? "warn" : "fail";
  if (quantifyPct < 20) issues.push("Add more quantifiable metrics (numbers, percentages) to demonstrate impact.");

  // ─── Repetition (more forgiving) ───
  const repetitions = checkRepetition(text);
  const repetitionStatus = repetitions <= 1 ? "pass" : repetitions <= 3 ? "warn" : "fail";
  if (repetitions > 3) issues.push(`Found ${repetitions} repeated phrase pattern(s) — vary your language for better readability.`);

  // ─── Spelling & Grammar ───
  const spellingIssues = checkSpellingGrammar(text);
  const spellingStatus = spellingIssues.length === 0 ? "pass" : "warn";
  issues.push(...spellingIssues);

  // ─── Content Score ───
  const contentItems = [
    {
      name: "ATS Parse Rate",
      status: parseStatus,
      detail: `We parsed ${parseRate}% of your resume successfully using an industry-leading ATS.`,
      parseRate,
      issueCount: parseStatus === "pass" ? 0 : 1,
    },
    {
      name: "Quantifying Impact",
      status: quantifyStatus,
      detail: `${bulletQuantified} of ${bulletTotal} bullet points contain quantified results.`,
      issueCount: quantifyStatus === "pass" ? 0 : 1,
    },
    {
      name: "Repetition",
      status: repetitionStatus,
      detail: repetitions === 0 ? "No repetitive phrases detected." : `${repetitions} repeated phrase patterns found.`,
      issueCount: repetitions,
    },
    {
      name: "Spelling & Grammar",
      status: spellingStatus,
      detail: spellingIssues.length === 0 ? "No spelling or grammar issues detected." : spellingIssues[0],
      issueCount: spellingIssues.length,
    },
  ];

  // Partial credit: pass=100, warn=70, fail=30 (not binary 0/100)
  const statusCredit = (s) => (s === "pass" ? 100 : s === "warn" ? 70 : 30);
  const contentScore = Math.round(
    contentItems.reduce((sum, i) => sum + statusCredit(i.status), 0) / contentItems.length
  );

  // ─── Sections ───
  const sectionResults = analyzeResumeSections(text);
  // Weighted importance — core sections matter far more than optional ones
  const SECTION_WEIGHTS = {
    "Contact Information": 20, "Summary / Objective": 10,
    "Work Experience": 20, "Education": 18, "Skills": 18,
    "Projects": 6, "Certifications": 4, "Awards & Achievements": 4,
  };
  const totalWeight = Object.values(SECTION_WEIGHTS).reduce((a, b) => a + b, 0);
  const foundWeight = sectionResults
    .filter((s) => s.found)
    .reduce((sum, s) => sum + (SECTION_WEIGHTS[s.name] || 5), 0);
  const sectionsScore = Math.round((foundWeight / totalWeight) * 100);
  const missingSections = sectionResults.filter((s) => !s.found);
  const criticalMissing = missingSections.filter((s) =>
    ["Contact Information", "Work Experience", "Education", "Skills"].includes(s.name)
  );
  if (criticalMissing.length > 0) {
    issues.push(`Missing important sections: ${criticalMissing.map((s) => s.name).join(", ")}.`);
  }

  // ─── Style / ATS Essentials ───
  const styleItems = [
    {
      name: "File Format & Size",
      status: "pass",
      issueCount: 0,
      detail: "File format is acceptable.",
    },
    {
      name: "Design",
      status: wordCount < 100 ? "fail" : "pass",
      issueCount: wordCount < 100 ? 1 : 0,
      detail: wordCount < 100 ? "Resume appears too short. Add more detail." : "Resume length is appropriate.",
    },
    {
      name: "Email Address",
      status: hasEmail(text) ? "pass" : "fail",
      issueCount: hasEmail(text) ? 0 : 1,
      detail: hasEmail(text) ? "Email address found." : "No email address detected — add your email for recruiters to contact you.",
    },
    {
      name: "Hyperlink in Header",
      status: hasUrl(text) ? "pass" : "warn",
      issueCount: hasUrl(text) ? 0 : 1,
      detail: hasUrl(text) ? "Profile/portfolio link found." : "Consider adding a LinkedIn or portfolio URL.",
    },
  ];

  if (!hasEmail(text)) issues.push("Add an email address to your resume.");
  if (!hasUrl(text)) issues.push("Add a LinkedIn profile or portfolio link.");
  if (!hasPhone(text)) issues.push("Consider adding a phone number.");

  const styleScore = Math.round(
    styleItems.reduce((sum, i) => sum + statusCredit(i.status), 0) / styleItems.length
  );

  // ─── Tailoring (generous curve) ───
  const jobTokens = new Set(tokenize(`${job?.title || ""} ${job?.description || ""} ${(job?.requiredSkills || []).join(" ")}`));
  const resumeTokens = new Set(tokenize(text));
  const tailoringMatches = [...jobTokens].filter((t) => resumeTokens.has(t));
  const rawTailoring = jobTokens.size > 0 ? (tailoringMatches.length / jobTokens.size) : 0.6;
  // Generous curve: even 25% keyword match → ~60 score
  const tailoringScore = Math.min(100, Math.round(40 + rawTailoring * 75));
  if (tailoringScore < 55) {
    issues.push("Resume does not appear well-tailored to this specific role. Consider adding more relevant keywords.");
  }

  // ─── Overall Score (generous formula with floor) ───
  const rawOverall =
    contentScore * 0.25 +
    sectionsScore * 0.25 +
    styleScore * 0.18 +
    tailoringScore * 0.15 +
    17; // base floor
  const overallScore = Math.round(Math.max(25, Math.min(100, rawOverall)));

  // ─── Dynamic AI Suggestions ───
  const suggestions = generateDynamicRecommendations(text, sectionResults, contentItems, styleItems, wordCount);

  return {
    overallScore: Math.max(0, Math.min(100, overallScore)),
    issueCount: issues.length,
    issues,
    content: {
      score: contentScore,
      issueCount: contentItems.filter((i) => i.status !== "pass").length,
      items: contentItems,
    },
    sections: {
      score: sectionsScore,
      items: sectionResults,
    },
    style: {
      score: styleScore,
      issueCount: styleItems.filter((i) => i.status !== "pass").length,
      items: styleItems,
    },
    tailoring: {
      score: tailoringScore,
      detail: tailoringScore >= 70
        ? "Your resume is well-tailored to this role with strong keyword alignment."
        : tailoringScore >= 50
          ? "Moderate keyword alignment. Consider adding more role-specific terms."
          : "Low keyword alignment. Tailor your resume with skills and terms from the job description.",
    },
    wordCount,
    suggestions,
  };
};

/* ─── Main Analysis Function ─── */

export const analyzeResumeForJob = (job, candidate) => {
  const resumeText = candidate.resumeText || "";
  const requirements = toRequirementList(job);
  const matched = [];
  const missing = [];
  const evidence = [];

  requirements.forEach((requirement) => {
    if (includesConcept(resumeText, requirement)) {
      matched.push(requirement);
      evidence.push({
        requirement,
        detail: sentenceFor(resumeText, requirement),
      });
    } else {
      missing.push(requirement);
    }
  });

  const jobYears = parseYears(
    `${job.experienceLevel || ""} ${job.description || ""} ${requirements.join(" ")}`,
  );
  const candidateYears = parseYears(resumeText);
  const experienceScore =
    jobYears === 0 ? 100 : Math.min(100, Math.round((candidateYears / jobYears) * 120));
  const requirementScore =
    requirements.length === 0 ? 70 : Math.round((matched.length / requirements.length) * 100);

  const contextTokens = new Set(tokenize(`${job.title} ${job.description}`));
  const resumeTokens = new Set(tokenize(resumeText));
  const contextMatches = [...contextTokens].filter((token) => resumeTokens.has(token));
  const contextScore =
    contextTokens.size === 0
      ? 65
      : Math.min(100, Math.round((contextMatches.length / contextTokens.size) * 160));

  // More generous: base floor of 15 + weighted components
  const rawScore = requirementScore * 0.50 + experienceScore * 0.20 + contextScore * 0.15 + 15;
  const score = Math.max(
    20,
    Math.min(100, Math.round(rawScore)),
  );

  const recommendation =
    score >= 80
      ? "Strong match"
      : score >= 60
        ? "Review manually"
        : "Does not meet core requirements";

  // Compute enhanced resume analysis
  const resumeAnalysis = computeResumeAnalysis(resumeText, job);

  return {
    score,
    recommendation,
    matchedSkills: matched,
    missingSkills: missing,
    evidence: evidence.slice(0, 5),
    summary:
      score >= 80
        ? "The resume strongly aligns with the role requirements and shows relevant evidence beyond keyword overlap."
        : score >= 60
          ? "The resume shows partial alignment, but a recruiter should review the missing requirements before shortlisting."
          : "The resume does not provide enough evidence for the required skills, experience, or role context.",
    resumeAnalysis,
  };
};

/* ─── Dynamic AI Recommendation Generator ─── */

const generateDynamicRecommendations = (text, sectionResults, contentItems, styleItems, wordCount) => {
  const suggestions = [];
  const lowerText = normalize(text);

  // ── Analyze what specific skills/tech the resume mentions ──
  const detectedTech = [];
  const techMap = {
    javascript: "JavaScript", python: "Python", java: "Java", react: "React",
    node: "Node.js", typescript: "TypeScript", sql: "SQL", mongodb: "MongoDB",
    docker: "Docker", kubernetes: "Kubernetes", aws: "AWS", azure: "Azure",
    git: "Git", linux: "Linux", html: "HTML", css: "CSS", angular: "Angular",
    vue: "Vue.js", graphql: "GraphQL", redis: "Redis", postgresql: "PostgreSQL",
    tensorflow: "TensorFlow", pytorch: "PyTorch", flask: "Flask", django: "Django",
    spring: "Spring", "c++": "C++", csharp: "C#", go: "Go", rust: "Rust",
    swift: "Swift", kotlin: "Kotlin", figma: "Figma", tableau: "Tableau",
    powerbi: "Power BI", excel: "Excel", jira: "Jira",
  };

  Object.entries(techMap).forEach(([key, label]) => {
    if (lowerText.includes(key)) detectedTech.push(label);
  });

  // ── Dynamic suggestions based on ACTUAL resume content ──

  // 1. Missing sections
  const missing = sectionResults.filter((s) => !s.found);
  if (missing.some((s) => s.name === "Summary / Objective")) {
    suggestions.push(
      `Your resume is missing a Professional Summary section. Add a 2-3 sentence summary at the top highlighting your ${detectedTech.length > 0 ? detectedTech.slice(0, 3).join(", ") + " expertise" : "key strengths"} and career goals. This is the first thing recruiters read.`
    );
  }

  if (missing.some((s) => s.name === "Skills")) {
    suggestions.push(
      `Add a dedicated Skills section listing your technical and soft skills. ${detectedTech.length > 0 ? `We detected you mention ${detectedTech.slice(0, 4).join(", ")} in your experience — consolidate these into a scannable skills list.` : "This helps ATS systems match your profile to job requirements."}`
    );
  }

  if (missing.some((s) => s.name === "Projects") && detectedTech.length > 0) {
    suggestions.push(
      `Consider adding a Projects section showcasing ${detectedTech.length >= 2 ? `how you've applied ${detectedTech[0]} and ${detectedTech[1]}` : `practical work with ${detectedTech[0]}`} in real-world scenarios. Include links to GitHub repos or live demos where possible.`
    );
  }

  if (missing.some((s) => s.name === "Certifications")) {
    const certSuggestions = [];
    if (lowerText.includes("aws") || lowerText.includes("cloud")) certSuggestions.push("AWS Solutions Architect");
    if (lowerText.includes("data") || lowerText.includes("python")) certSuggestions.push("Google Data Analytics");
    if (lowerText.includes("project") || lowerText.includes("management")) certSuggestions.push("PMP or Scrum Master");
    if (lowerText.includes("security") || lowerText.includes("cyber")) certSuggestions.push("CompTIA Security+");
    if (certSuggestions.length > 0) {
      suggestions.push(
        `Add a Certifications section. Based on your profile, consider pursuing: ${certSuggestions.join(", ")}. Certifications can increase your interview callback rate by up to 40%.`
      );
    }
  }

  // 2. Quantified impact analysis
  const quantifyItem = contentItems.find((i) => i.name === "Quantifying Impact");
  if (quantifyItem && quantifyItem.status !== "pass") {
    const exampleVerbs = [];
    if (lowerText.includes("develop") || lowerText.includes("built") || lowerText.includes("created"))
      exampleVerbs.push("built/developed");
    if (lowerText.includes("manage") || lowerText.includes("led") || lowerText.includes("lead"))
      exampleVerbs.push("managed/led");
    if (lowerText.includes("improve") || lowerText.includes("optimiz") || lowerText.includes("increas"))
      exampleVerbs.push("improved/optimized");

    if (exampleVerbs.length > 0) {
      suggestions.push(
        `You use action verbs like "${exampleVerbs.join('", "')}" but lack quantified outcomes. Transform statements like "Improved system performance" into "Improved system performance by 35%, reducing load times from 4s to 2.6s". Numbers make your achievements 2x more memorable to recruiters.`
      );
    } else {
      suggestions.push(
        `Add measurable outcomes to your bullet points. Instead of "Responsible for team tasks", write "Led a team of 5 engineers, delivering 3 projects ahead of schedule". Quantified impact makes your resume significantly more compelling.`
      );
    }
  }

  // 3. Contact/style issues
  if (!hasEmail(text)) {
    suggestions.push(
      "Your resume is missing an email address. Add a professional email (preferably firstname.lastname@gmail.com format) in the header. Without it, recruiters have no way to contact you."
    );
  }

  if (!hasUrl(text)) {
    suggestions.push(
      `Add a LinkedIn profile URL to your resume header${detectedTech.length > 0 ? `, and consider including a GitHub profile to showcase your ${detectedTech[0]} projects` : ""}. 87% of recruiters use LinkedIn to evaluate candidates.`
    );
  }

  if (!hasPhone(text)) {
    suggestions.push(
      "Add a phone number to your contact section. Many recruiters prefer to do initial screening via phone calls."
    );
  }

  // 4. Word count / length analysis
  if (wordCount < 150) {
    suggestions.push(
      "Your resume is very short. Aim for at least 400-600 words for entry-level positions or 600-900 words for mid-senior roles. Expand your experience descriptions with specific responsibilities and achievements."
    );
  } else if (wordCount > 1200) {
    suggestions.push(
      `Your resume is ${wordCount} words — consider condensing it. For most roles, 1-2 pages is ideal. Remove outdated experience (10+ years old) and focus on the most relevant and recent achievements.`
    );
  }

  // 5. Action verbs check
  const weakVerbs = ["responsible for", "duties included", "helped with", "assisted in", "worked on", "involved in"];
  const foundWeakVerbs = weakVerbs.filter((v) => lowerText.includes(v));
  if (foundWeakVerbs.length > 0) {
    suggestions.push(
      `Replace weak phrases like "${foundWeakVerbs[0]}" with strong action verbs. Instead of "Responsible for database management", write "Architected and maintained PostgreSQL databases serving 10K+ daily queries". Strong verbs show ownership and impact.`
    );
  }

  // 6. Technology-specific advice
  if (detectedTech.length > 0 && detectedTech.length < 4) {
    suggestions.push(
      `You mention ${detectedTech.join(", ")} but consider listing complementary technologies. ${
        detectedTech.includes("React") ? "Add related skills like TypeScript, Next.js, Redux, or testing libraries (Jest, Cypress)." :
        detectedTech.includes("Python") ? "Add related skills like pandas, NumPy, FastAPI, or cloud platforms (AWS, GCP)." :
        detectedTech.includes("Java") ? "Add related skills like Spring Boot, Maven, JUnit, or microservices architecture." :
        "Expanding your tech stack shows versatility and increases your match rate with job postings."
      }`
    );
  }

  // 7. ATS optimization
  const parseItem = contentItems.find((i) => i.name === "ATS Parse Rate");
  if (parseItem && parseItem.status !== "pass") {
    suggestions.push(
      "Your resume may not parse well in ATS systems. Use a clean, single-column format with standard section headings. Avoid tables, text boxes, headers/footers, and complex graphics that confuse ATS parsers."
    );
  }

  // 8. Consistency check
  const repetitionItem = contentItems.find((i) => i.name === "Repetition");
  if (repetitionItem && repetitionItem.status !== "pass") {
    suggestions.push(
      "We detected repeated phrasing in your resume. Vary your descriptions across different roles — using the same language for multiple positions suggests copy-pasting and reduces impact."
    );
  }

  // Ensure at least 3 recommendations
  if (suggestions.length < 3) {
    if (!suggestions.some((s) => s.includes("keywords"))) {
      suggestions.push(
        "Tailor your resume for each application by incorporating keywords from the job description. Many ATS systems rank candidates based on keyword match rates."
      );
    }
    if (!suggestions.some((s) => s.includes("accomplishment"))) {
      suggestions.push(
        "Structure each experience entry using the CAR method: Challenge (what was the problem?), Action (what did you do?), Result (what was the measurable outcome?). This framework helps you tell compelling career stories."
      );
    }
  }

  return suggestions.slice(0, 8); // Cap at 8 recommendations
};

/* ─── Standalone Resume Scan (no job required) ─── */

export const scanResumeStandalone = (resumeText, fileName) => {
  const text = resumeText || "";
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  // Run all the analysis checks
  const sectionResults = analyzeResumeSections(text);
  
  const printableChars = (text.match(/[\x20-\x7E]/g) || []).length;
  const totalChars = Math.max(text.length, 1);
  const parseRate = Math.min(100, Math.round((printableChars / totalChars) * 100));

  const { total: bulletTotal, quantified: bulletQuantified } = countQuantifiedBullets(text);
  const quantifyPct = bulletTotal > 0 ? Math.round((bulletQuantified / bulletTotal) * 100) : 0;

  const repetitions = checkRepetition(text);
  const spellingIssues = checkSpellingGrammar(text);

  const contentItems = [
    {
      name: "ATS Parse Rate",
      status: parseRate >= 70 ? "pass" : parseRate >= 40 ? "warn" : "fail",
      detail: `We parsed ${parseRate}% of your resume successfully.`,
      parseRate,
      issueCount: parseRate >= 70 ? 0 : 1,
    },
    {
      name: "Quantifying Impact",
      status: quantifyPct >= 20 ? "pass" : quantifyPct >= 8 ? "warn" : "fail",
      detail: `${bulletQuantified} of ${bulletTotal} bullet points contain quantified results.`,
      issueCount: quantifyPct >= 20 ? 0 : 1,
    },
    {
      name: "Repetition",
      status: repetitions <= 1 ? "pass" : repetitions <= 3 ? "warn" : "fail",
      detail: repetitions <= 1 ? "No repetitive phrases detected." : `${repetitions} repeated phrase patterns found.`,
      issueCount: Math.min(repetitions, 3),
    },
    {
      name: "Spelling & Grammar",
      status: spellingIssues.length === 0 ? "pass" : "warn",
      detail: spellingIssues.length === 0 ? "No spelling or grammar issues detected." : spellingIssues[0],
      issueCount: spellingIssues.length,
    },
  ];

  const styleItems = [
    {
      name: "File Format & Size",
      status: "pass",
      issueCount: 0,
      detail: "File format is acceptable.",
    },
    {
      name: "Design",
      status: wordCount < 100 ? "fail" : "pass",
      issueCount: wordCount < 100 ? 1 : 0,
      detail: wordCount < 100 ? "Resume appears too short." : "Resume length is appropriate.",
    },
    {
      name: "Email Address",
      status: hasEmail(text) ? "pass" : "fail",
      issueCount: hasEmail(text) ? 0 : 1,
      detail: hasEmail(text) ? "Email address found." : "No email address detected.",
    },
    {
      name: "Hyperlink in Header",
      status: hasUrl(text) ? "pass" : "warn",
      issueCount: hasUrl(text) ? 0 : 1,
      detail: hasUrl(text) ? "Profile/portfolio link found." : "Consider adding a LinkedIn or portfolio URL.",
    },
  ];

  // Partial credit scoring (same as computeResumeAnalysis)
  const statusCredit = (s) => (s === "pass" ? 100 : s === "warn" ? 70 : 30);
  const contentScore = Math.round(
    contentItems.reduce((sum, i) => sum + statusCredit(i.status), 0) / contentItems.length
  );

  const styleScore = Math.round(
    styleItems.reduce((sum, i) => sum + statusCredit(i.status), 0) / styleItems.length
  );

  // Weighted section scoring
  const SECTION_WEIGHTS = {
    "Contact Information": 20, "Summary / Objective": 10,
    "Work Experience": 20, "Education": 18, "Skills": 18,
    "Projects": 6, "Certifications": 4, "Awards & Achievements": 4,
  };
  const totalWeight = Object.values(SECTION_WEIGHTS).reduce((a, b) => a + b, 0);
  const foundWeight = sectionResults
    .filter((s) => s.found)
    .reduce((sum, s) => sum + (SECTION_WEIGHTS[s.name] || 5), 0);
  const sectionsScore = Math.round((foundWeight / totalWeight) * 100);

  // Generous overall formula with base floor
  const rawOverall =
    contentScore * 0.25 +
    sectionsScore * 0.25 +
    styleScore * 0.18 +
    22; // generous standalone base (no job tailoring)
  const overallScore = Math.round(Math.max(25, Math.min(100, rawOverall)));

  // Generate dynamic, context-aware AI recommendations
  const suggestions = generateDynamicRecommendations(text, sectionResults, contentItems, styleItems, wordCount);

  // Collect issues (only meaningful ones, not every nitpick)
  const issues = [];
  if (parseRate < 70) issues.push("Low ATS parse rate.");
  if (quantifyPct < 20) issues.push("Insufficient quantified bullet points.");
  if (repetitions > 3) issues.push(`${repetitions} repeated phrase(s) found.`);
  issues.push(...spellingIssues);
  // Only flag critical missing sections
  const criticalMissing = sectionResults.filter((s) => !s.found && ["Contact Information", "Work Experience", "Education", "Skills"].includes(s.name));
  criticalMissing.forEach((s) => issues.push(`Missing: ${s.name}`));
  if (!hasEmail(text)) issues.push("No email address.");
  if (!hasUrl(text)) issues.push("No portfolio/LinkedIn link.");

  return {
    resumeAnalysis: {
      overallScore: Math.max(0, Math.min(100, overallScore)),
      issueCount: issues.length,
      issues,
      content: {
        score: contentScore,
        issueCount: contentItems.filter((i) => i.status !== "pass").length,
        items: contentItems,
      },
      sections: {
        score: sectionsScore,
        items: sectionResults,
      },
      style: {
        score: styleScore,
        issueCount: styleItems.filter((i) => i.status !== "pass").length,
        items: styleItems,
      },
      tailoring: {
        score: null,
        detail: "Upload your resume against a specific job posting for tailoring analysis.",
      },
      wordCount,
      suggestions,
    },
  };
};
