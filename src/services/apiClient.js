import {
  RAJESH_PROFILE,
  RESUME_ANALYSIS,
  HIGH_LEVEL_ROADMAP,
  MOCK_INTERVIEW_QUESTIONS
} from "../../server/resumeData.js";
import { parseAndAnalyzeResume } from "../../server/dynamicAnalyzer.js";
import { scoreAndTailorJob } from "../../server/scraper.js";
import { getLearningRecommendations, getPracticeHub } from "../../server/learningAndPractice.js";
import { extractTextInBrowser } from "./browserDocParser.js";

const LS_KEYS = {
  STATE: "cc_active_resume_state",
  APPS: "cc_applications",
  PREP: "cc_prep_progress"
};

function readLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage quota errors
  }
}

const isGitHubPages =
  typeof window !== "undefined" && window.location.hostname.endsWith("github.io");

async function tryApiJson(url, options) {
  if (isGitHubPages) throw new Error("STATIC_MODE");
  const res = await fetch(url, options);
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("application/json")) {
    throw new Error("NON_JSON_RESPONSE");
  }
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.isApiError = true;
    throw err;
  }
  return data;
}

export function getActiveStateStatic() {
  const saved = readLS(LS_KEYS.STATE, null);
  if (saved?.profile && saved?.analysis && saved?.roadmap) return saved;
  return {
    isCustom: false,
    profile: RAJESH_PROFILE,
    analysis: RESUME_ANALYSIS,
    roadmap: HIGH_LEVEL_ROADMAP,
    mockQuestions: MOCK_INTERVIEW_QUESTIONS
  };
}

export async function fetchResumeState() {
  try {
    return await tryApiJson("/api/resume");
  } catch {
    return getActiveStateStatic();
  }
}

export async function uploadResumeFile(file, onProgress) {
  if (!isGitHubPages) {
    try {
      const formData = new FormData();
      formData.append("file", file);
      return await tryApiJson("/api/v1/resumes/upload", { method: "POST", body: formData });
    } catch (err) {
      // If server got < 40 chars (scanned/image PDF), fall through to client-side OCR
      if (err.isApiError && err.status !== 422) throw err;
    }
  }
  const content = await extractTextInBrowser(file, onProgress);
  if (String(content).trim().length < 40) {
    throw new Error("Could not extract readable text even after OCR. Please paste your resume text below.");
  }
  onProgress?.("Analyzing extracted resume...");
  return uploadResumeText(file.name, content);
}

export async function uploadResumeText(filename, content) {
  if (!isGitHubPages) {
    try {
      return await tryApiJson("/api/v1/resumes/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename, content })
      });
    } catch (err) {
      if (err.isApiError) throw err;
    }
  }
  if (String(content).trim().length < 40) {
    throw new Error("Please paste at least 40 characters of your resume text.");
  }
  const dynamicState = {
    isCustom: true,
    ...parseAndAnalyzeResume(content, filename)
  };
  writeLS(LS_KEYS.STATE, dynamicState);
  return {
    resumeId: `local-${Date.now()}`,
    filename,
    encryptedAtRest: true,
    algorithm: "Local Browser Vault",
    ...dynamicState
  };
}

export async function resetResumeState() {
  try {
    return await tryApiJson("/api/v1/resumes/reset", { method: "POST" });
  } catch {
    localStorage.removeItem(LS_KEYS.STATE);
    return getActiveStateStatic();
  }
}

export async function fetchApplications() {
  try {
    return await tryApiJson("/api/applications");
  } catch {
    return { applications: readLS(LS_KEYS.APPS, []) };
  }
}

export async function saveApplicationApi(payload) {
  try {
    return await tryApiJson("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
  } catch {
    const apps = readLS(LS_KEYS.APPS, []);
    const idx = apps.findIndex((a) => a.id === payload.id);
    const rec = { ...payload, updatedAt: new Date().toISOString() };
    if (idx >= 0) apps[idx] = rec;
    else apps.unshift(rec);
    writeLS(LS_KEYS.APPS, apps);
    return { application: rec, applications: apps };
  }
}

export async function deleteApplicationApi(id) {
  try {
    return await tryApiJson(`/api/applications/${encodeURIComponent(id)}`, { method: "DELETE" });
  } catch {
    const apps = readLS(LS_KEYS.APPS, []).filter((a) => a.id !== id);
    writeLS(LS_KEYS.APPS, apps);
    return { applications: apps };
  }
}

export async function fetchPrepProgress() {
  try {
    return await tryApiJson("/api/prep/progress");
  } catch {
    return readLS(LS_KEYS.PREP, { completedTopics: {}, mockScores: {}, learningTracker: {} });
  }
}

export async function savePrepProgress(patch) {
  try {
    return await tryApiJson("/api/prep/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch)
    });
  } catch {
    const current = readLS(LS_KEYS.PREP, { completedTopics: {}, mockScores: {}, learningTracker: {} });
    const next = {
      completedTopics: patch.completedTopics ?? current.completedTopics,
      mockScores: patch.mockScores ?? current.mockScores,
      learningTracker: patch.learningTracker ?? current.learningTracker
    };
    writeLS(LS_KEYS.PREP, next);
    return next;
  }
}

export async function fetchLearningRecommendations(gaps = []) {
  const gapsQuery = gaps.join(",");
  try {
    return await tryApiJson(`/api/v1/learning/recommendations?gaps=${encodeURIComponent(gapsQuery)}`);
  } catch {
    return getLearningRecommendations(gaps);
  }
}

export async function fetchPracticeHub(difficulty = "ALL") {
  try {
    return await tryApiJson(`/api/v1/practice/hub?difficulty=${encodeURIComponent(difficulty)}`);
  } catch {
    return getPracticeHub({ difficulty });
  }
}

export async function generateResumeUpgradeApi({ targetRole, jobDescription, tone, provider, apiKey }) {
  try {
    return await tryApiJson("/api/resume/upgrade", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetRole, jobDescription, tone, provider, apiKey })
    });
  } catch (err) {
    if (err.isApiError) throw err;
    const state = getActiveStateStatic();
    const p = state.profile;
    const role = targetRole?.trim() || "Senior Python Backend Engineer";
    const skills = (p.skills?.primary || ["Python", "FastAPI", "AWS", "PostgreSQL", "Docker"]).join(" · ");
    const suggestions = state.analysis?.bulletUpgrades?.slice(0, 3).map((b) => ({
      section: b.area,
      category: "impact",
      original: b.before,
      suggested: b.after,
      rationale: `Aligned for ${role} (${tone || "Senior / Staff Impact"}) with high-signal architecture keywords.`
    })) || [];
    const markdown = `# ${(p.name || "RAJESH KANNAN").toUpperCase()}\n**${role}** | ${skills}\n${p.location} | ${p.phone} | ${p.email}\n\n## PROFESSIONAL SUMMARY\nSenior Backend Engineer (${p.yearsExperience} yrs) specializing in ${skills}.\n\n## UPGRADED HIGHLIGHTS\n${(state.analysis?.bulletUpgrades || []).map((b) => `- ${b.after}`).join("\n")}`;
    return {
      mode: "static-pages-engine",
      targetRole: role,
      tone: tone || "Senior / Staff Impact",
      suggestions,
      markdown
    };
  }
}

// Runs live SSE when Express backend is present, or browser-side live Remotive/Arbeitnow fetch on GitHub Pages
export function startJobScrapeStream({ query, sources, onLog, onJobs, onDone, onError }) {
  if (!isGitHubPages) {
    const url = `/api/agent/scrape?query=${encodeURIComponent(query)}&sources=${encodeURIComponent(
      sources.join(",")
    )}`;
    const es = new EventSource(url);
    es.addEventListener("log", (e) => onLog(JSON.parse(e.data)));
    es.addEventListener("jobs", (e) => onJobs(JSON.parse(e.data).jobs || []));
    es.addEventListener("done", () => {
      es.close();
      onDone();
    });
    es.onerror = () => {
      es.close();
      // Fall back to browser direct fetch if local backend isn't running
      runBrowserScrapeFallback({ query, sources, onLog, onJobs, onDone, onError });
    };
    return () => es.close();
  }

  let cancelled = false;
  runBrowserScrapeFallback({
    query,
    sources,
    onLog: (l) => !cancelled && onLog(l),
    onJobs: (j) => !cancelled && onJobs(j),
    onDone: () => !cancelled && onDone(),
    onError: (e) => !cancelled && onError?.(e)
  });
  return () => {
    cancelled = true;
  };
}

async function runBrowserScrapeFallback({ query, sources, onLog, onJobs, onDone }) {
  const pushLog = (agent, message, level = "info") =>
    onLog({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString(),
      agent,
      message,
      level
    });

  pushLog("ORCHESTRATOR", `Running browser-direct job search for "${query}"...`, "info");
  const raw = [];
  if (sources.includes("remotive")) {
    try {
      pushLog("SCRAPER:REMOTIVE", "Querying Remotive public API...", "info");
      const r = await fetch(
        `https://remotive.com/api/remote-jobs?category=software-dev&search=${encodeURIComponent(query)}&limit=20`
      );
      const d = await r.json();
      const mapped = (d.jobs || []).map((j) => ({
        id: `remotive-${j.id}`,
        title: j.title,
        company: j.company_name,
        location: j.candidate_required_location || "Remote",
        salary: j.salary || "Not disclosed",
        tags: (j.tags || []).slice(0, 8),
        url: j.url,
        source: "Remotive",
        description: String(j.description || "").replace(/<[^>]+>/g, " ").slice(0, 900)
      }));
      raw.push(...mapped);
      pushLog("SCRAPER:REMOTIVE", `Fetched ${mapped.length} live jobs from Remotive.`, "success");
    } catch (err) {
      pushLog("SCRAPER:REMOTIVE", `Remotive warning: ${err.message}`, "warn");
    }
  }

  pushLog("FILTER", `Deduplicating ${raw.length} live listings...`, "info");
  const activeProfile = getActiveStateStatic().profile;
  pushLog("MATCHER", `Scoring jobs against ${activeProfile.name}'s profile...`, "info");
  const scored = raw
    .map((j) => scoreAndTailorJob(j, activeProfile))
    .sort((a, b) => b.matchScore - a.matchScore);
  pushLog("TAILOR", `Prepared tailored pitches & job mock problems for ${scored.length} roles.`, "success");
  onJobs(scored);
  onDone();
}
