import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";
import multer from "multer";
import mammoth from "mammoth";
import {
  RAJESH_PROFILE,
  RESUME_ANALYSIS,
  HIGH_LEVEL_ROADMAP,
  MOCK_INTERVIEW_QUESTIONS
} from "./resumeData.js";
import {
  scrapeRemotive,
  scrapeArbeitnow,
  scrapeRemoteOK,
  scoreAndTailorJob
} from "./scraper.js";
import { generateUpgradedResume } from "./resumeUpgrader.js";
import { encryptResumeText } from "./security.js";
import { getLearningRecommendations, getPracticeHub } from "./learningAndPractice.js";
import { parseAndAnalyzeResume } from "./dynamicAnalyzer.js";

const require = createRequire(import.meta.url);
const pdfParseMod = require("pdf-parse");
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

async function extractPdfText(buffer) {
  if (typeof pdfParseMod === "function") {
    const res = await pdfParseMod(buffer);
    return res?.text || "";
  }
  const PDFParse = pdfParseMod.PDFParse || pdfParseMod.default;
  const parser = new PDFParse({ data: buffer });
  try {
    const res = await parser.getText();
    return res?.text || "";
  } finally {
    await parser.destroy?.();
  }
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, "..", "data");
const APPS_FILE = path.join(DATA_DIR, "applications.json");
const PREP_FILE = path.join(DATA_DIR, "prep.json");
const RESUMES_FILE = path.join(DATA_DIR, "resumes.json");
const ACTIVE_STATE_FILE = path.join(DATA_DIR, "active_resume_state.json");

function getActiveResumeState() {
  const saved = readJson(ACTIVE_STATE_FILE, null);
  if (saved && saved.profile && saved.analysis && saved.roadmap) {
    return saved;
  }
  return {
    isCustom: false,
    profile: RAJESH_PROFILE,
    analysis: RESUME_ANALYSIS,
    roadmap: HIGH_LEVEL_ROADMAP,
    mockQuestions: MOCK_INTERVIEW_QUESTIONS
  };
}

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readJson(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch {
    return fallback;
  }
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

const app = express();
app.disable("x-powered-by");

// Strict CORS allowlist for local UI origin only
const ALLOWED_ORIGINS = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173"
]);
app.use(
  cors({
    origin(origin, cb) {
      if (!origin || ALLOWED_ORIGINS.has(origin)) return cb(null, true);
      return cb(new Error("CORS origin denied by portal security policy"));
    },
    credentials: true
  })
);

// Production Security Headers (CSP, Frame Guard, MIME Sniffing, Referrer & Permissions)
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
  );

  // CSRF / Origin check on state-changing requests
  if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    const origin = req.headers.origin;
    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return res.status(403).json({ error: "Cross-origin state modification blocked." });
    }
  }
  next();
});

// Sliding-window Rate Limiter (protects API & scraping endpoints)
const rateBuckets = new Map();
function createRateLimiter(maxRequests, windowMs) {
  return (req, res, next) => {
    const ip = req.ip || "local";
    const key = `${ip}:${req.path}`;
    const now = Date.now();
    const bucket = (rateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
    if (bucket.length >= maxRequests) {
      return res.status(429).json({ error: "Rate limit exceeded. Please wait a moment and retry." });
    }
    bucket.push(now);
    rateBuckets.set(key, bucket);
    next();
  };
}

app.use("/api/", createRateLimiter(120, 60_000));
app.use("/api/agent/scrape", createRateLimiter(15, 60_000));
app.use("/api/v1/resumes/upload", createRateLimiter(15, 60_000));

app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    security: {
      encryption: "AES-256-GCM",
      csp: true,
      corsAllowlist: true,
      rateLimiter: true
    },
    timestamp: new Date().toISOString()
  });
});

app.get("/api/resume", (_req, res) => {
  res.json(getActiveResumeState());
});

app.post("/api/resume/upgrade", async (req, res) => {
  try {
    const active = getActiveResumeState();
    const result = await generateUpgradedResume({
      ...(req.body || {}),
      customResumeText: active.isCustom ? active.profile.rawTextPreview : undefined
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to generate resume upgrade" });
  }
});

// Encrypted Resume Upload (PDF, DOCX, TXT, MD) + Dynamic Full-App Adaptation
const ALLOWED_UPLOAD_EXTS = new Set([".pdf", ".docx", ".txt", ".md"]);
function sanitizeFilename(name = "resume.txt") {
  return path.basename(String(name)).replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120) || "resume.txt";
}

app.post("/api/v1/resumes/upload", upload.single("file"), async (req, res) => {
  try {
    let filename = sanitizeFilename(req.file?.originalname || req.body?.filename || "resume.txt");
    let content = req.body?.content ? String(req.body.content) : "";

    if (req.file) {
      const ext = path.extname(filename).toLowerCase();
      if (!ALLOWED_UPLOAD_EXTS.has(ext)) {
        return res.status(415).json({ error: "Unsupported file type. Allowed: .pdf, .docx, .txt, .md" });
      }
      if (ext === ".pdf") {
        content = await extractPdfText(req.file.buffer);
      } else if (ext === ".docx") {
        const parsed = await mammoth.extractRawText({ buffer: req.file.buffer });
        content = parsed.value || "";
      } else {
        content = req.file.buffer.toString("utf-8");
      }
    }

    if (content.trim().length < 40) {
      return res.status(422).json({
        error: "Could not extract enough text (< 40 chars). If uploading a scanned PDF, please paste text or use a text-based PDF/DOCX."
      });
    }

    const encrypted = encryptResumeText(content);
    const resumes = readJson(RESUMES_FILE, []);
    const record = {
      id: `res-${Date.now()}`,
      filename,
      encrypted,
      charCount: content.length,
      createdAt: new Date().toISOString()
    };
    resumes.unshift(record);
    writeJson(RESUMES_FILE, resumes.slice(0, 10));

    // Dynamically analyze & build profile, ATS score, 6-week roadmap, and mock questions
    const dynamicState = {
      isCustom: true,
      ...parseAndAnalyzeResume(content, filename)
    };
    writeJson(ACTIVE_STATE_FILE, dynamicState);

    res.status(201).json({
      resumeId: record.id,
      filename: record.filename,
      encryptedAtRest: true,
      algorithm: "AES-256-GCM",
      charCount: record.charCount,
      ...dynamicState
    });
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to parse uploaded resume" });
  }
});

app.post("/api/v1/resumes/reset", (_req, res) => {
  if (fs.existsSync(ACTIVE_STATE_FILE)) {
    fs.unlinkSync(ACTIVE_STATE_FILE);
  }
  res.json(getActiveResumeState());
});

// Personalized Learning Recommendations (Skill Gap -> Curated Online Resources)
app.get("/api/v1/learning/recommendations", async (req, res) => {
  const gapsParam = String(req.query.gaps || "").trim();
  const activeGaps = getActiveResumeState().profile?.detectedGaps || [];
  const gaps = gapsParam
    ? gapsParam.split(",").map((g) => g.trim()).filter(Boolean)
    : activeGaps;
  const data = await getLearningRecommendations(gaps);
  res.json(data);
});

// Practice Hub (Live Codeforces Coding Problems + OpenTDB / Senior Backend MCQs)
app.get("/api/v1/practice/hub", async (req, res) => {
  try {
    const topic = String(req.query.topic || "ALL");
    const difficulty = String(req.query.difficulty || "ALL");
    const data = await getPracticeHub({ topic, difficulty });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to load practice hub" });
  }
});

// Live Agent SSE endpoint for real-time scraping, filtering, scoring, and tailoring
app.get("/api/agent/scrape", async (req, res) => {
  const query = String(req.query.query || "python backend").trim();
  const sourcesParam = String(req.query.sources || "remotive,arbeitnow,remoteok");
  const enabledSources = sourcesParam.split(",").map((s) => s.trim().toLowerCase());

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  let closed = false;
  req.on("close", () => {
    closed = true;
  });

  const emit = (event, payload) => {
    if (closed) return;
    res.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
  };

  const log = (agent, message, level = "info") => {
    emit("log", {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toLocaleTimeString(),
      agent,
      message,
      level
    });
  };

  try {
    log("ORCHESTRATOR", `Initializing Live Job Agent for query "${query}" across [${enabledSources.join(", ")}]`, "info");

    const rawJobs = [];
    const tasks = [];

    if (enabledSources.includes("remotive")) {
      tasks.push(
        (async () => {
          log("SCRAPER:REMOTIVE", "Querying Remotive live software-dev API...", "info");
          try {
            const jobs = await scrapeRemotive(query);
            log("SCRAPER:REMOTIVE", `Fetched ${jobs.length} live jobs from Remotive.`, "success");
            rawJobs.push(...jobs);
          } catch (err) {
            log("SCRAPER:REMOTIVE", `Remotive fetch warning: ${err.message}`, "warn");
          }
        })()
      );
    }

    if (enabledSources.includes("arbeitnow")) {
      tasks.push(
        (async () => {
          log("SCRAPER:ARBEITNOW", "Querying Arbeitnow live job board API...", "info");
          try {
            const jobs = await scrapeArbeitnow();
            log("SCRAPER:ARBEITNOW", `Fetched ${jobs.length} live jobs from Arbeitnow.`, "success");
            rawJobs.push(...jobs);
          } catch (err) {
            log("SCRAPER:ARBEITNOW", `Arbeitnow fetch warning: ${err.message}`, "warn");
          }
        })()
      );
    }

    if (enabledSources.includes("remoteok")) {
      tasks.push(
        (async () => {
          log("SCRAPER:REMOTEOK", "Querying RemoteOK live JSON feed...", "info");
          try {
            const jobs = await scrapeRemoteOK();
            log("SCRAPER:REMOTEOK", `Fetched ${jobs.length} live jobs from RemoteOK.`, "success");
            rawJobs.push(...jobs);
          } catch (err) {
            log("SCRAPER:REMOTEOK", `RemoteOK fetch warning: ${err.message}`, "warn");
          }
        })()
      );
    }

    await Promise.all(tasks);
    if (closed) return;

    log("FILTER", `Deduplicating and filtering ${rawJobs.length} raw listings for relevance...`, "info");

    const terms = query
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 1);

    const seenUrls = new Set();
    const filtered = rawJobs.filter((job) => {
      if (!job.url || seenUrls.has(job.url)) return false;
      seenUrls.add(job.url);

      const text = `${job.title} ${job.tags.join(" ")} ${job.description}`.toLowerCase();
      // Keep if matches user query terms OR core Rajesh backend keywords
      const matchesQuery = terms.length === 0 || terms.some((t) => text.includes(t));
      const matchesCore = /(python|django|fastapi|flask|node|backend|back-end|api|microservice|aws|postgres)/.test(text);
      return matchesQuery && matchesCore;
    });

    const activeProfile = getActiveResumeState().profile;
    log("MATCHER", `Scoring ${filtered.length} relevant jobs against ${activeProfile?.name || "active"}'s resume profile...`, "info");

    const scored = filtered
      .map((j) => scoreAndTailorJob(j, activeProfile))
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 45);

    const highMatchCount = scored.filter((j) => j.matchScore >= 70).length;
    log(
      "TAILOR",
      `Generated tailored pitches & cover letters for ${scored.length} roles (${highMatchCount} high-match >=70%).`,
      "success"
    );

    emit("jobs", { jobs: scored, totalRaw: rawJobs.length });
    log("ORCHESTRATOR", "Live agent run complete. Ready for human-in-the-loop apply.", "success");
    emit("done", { count: scored.length });
  } catch (err) {
    log("ORCHESTRATOR", `Agent error: ${err.message}`, "error");
    emit("done", { count: 0, error: err.message });
  } finally {
    if (!closed) res.end();
  }
});

// Persistent Application Pipeline API
app.get("/api/applications", (_req, res) => {
  const apps = readJson(APPS_FILE, []);
  res.json({ applications: apps });
});

function isSafeHttpUrl(raw = "") {
  try {
    const parsed = new URL(String(raw));
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

app.post("/api/applications", (req, res) => {
  const incoming = req.body;
  if (!incoming || !incoming.id) {
    return res.status(400).json({ error: "Application id is required" });
  }
  if (incoming.url && !isSafeHttpUrl(incoming.url)) {
    return res.status(400).json({ error: "Invalid application URL protocol" });
  }
  const apps = readJson(APPS_FILE, []);
  const idx = apps.findIndex((a) => a.id === incoming.id);
  const record = {
    ...incoming,
    updatedAt: new Date().toISOString(),
    createdAt: idx >= 0 ? apps[idx].createdAt : new Date().toISOString()
  };
  if (idx >= 0) {
    apps[idx] = record;
  } else {
    apps.unshift(record);
  }
  writeJson(APPS_FILE, apps);
  res.json({ application: record, applications: apps });
});

app.delete("/api/applications/:id", (req, res) => {
  const apps = readJson(APPS_FILE, []);
  const next = apps.filter((a) => a.id !== req.params.id);
  writeJson(APPS_FILE, next);
  res.json({ applications: next });
});

// Persistent High-Level Prep & Learning Tracker Progress API
app.get("/api/prep/progress", (_req, res) => {
  const progress = readJson(PREP_FILE, {
    completedTopics: {},
    mockScores: {},
    learningTracker: {}
  });
  res.json(progress);
});

app.post("/api/prep/progress", (req, res) => {
  const current = readJson(PREP_FILE, {
    completedTopics: {},
    mockScores: {},
    learningTracker: {}
  });
  const next = {
    completedTopics: req.body.completedTopics ?? current.completedTopics,
    mockScores: req.body.mockScores ?? current.mockScores,
    learningTracker: req.body.learningTracker ?? current.learningTracker
  };
  writeJson(PREP_FILE, next);
  res.json(next);
});

// Production static SPA serving (for Render / Railway / single-server hosting)
const DIST_DIR = path.join(__dirname, "..", "dist");
if (process.env.NODE_ENV === "production" && fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get(/^\/(?!api\/).*/, (_req, res) => {
    res.sendFile(path.join(DIST_DIR, "index.html"));
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Rajesh Career Copilot API running on http://localhost:${PORT}`);
});
