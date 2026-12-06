import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  Sparkles,
  ArrowRight,
  Layers,
  Wand2,
  Download,
  Loader2
} from "lucide-react";

const RADIUS = 44;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const ROLE_PRESETS = [
  "Senior Python Backend Engineer",
  "FastAPI & AWS Microservices Engineer",
  "Platform & API Security Engineer"
];

export default function ResumeAnalyzer({
  profile,
  analysis,
  isCustom = false,
  onUploadResume,
  onResetResume
}) {
  const [copiedId, setCopiedId] = useState(null);
  const [targetRole, setTargetRole] = useState("Senior Python Backend Engineer");
  const [tone, setTone] = useState("Senior / Staff Impact");
  const [jobDescription, setJobDescription] = useState("");
  const [provider, setProvider] = useState("builtin");
  const [apiKey, setApiKey] = useState("");
  const [generating, setGenerating] = useState(false);
  const [upgradeResult, setUpgradeResult] = useState(null);
  const [upgradeError, setUpgradeError] = useState("");
  const [uploadStatus, setUploadStatus] = useState(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !onUploadResume) return;
    try {
      const data = await onUploadResume(file);
      if (!data) return;
      setUploadStatus(`Encrypted at rest (${data.algorithm}) · Dynamically updated all topics for ${data.profile?.name}!`);
    } catch (err) {
      setUploadStatus(`Error: ${err.message}`);
    }
  };

  if (!profile || !analysis) return null;

  const copyText = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore clipboard error
    }
  };

  const handleGenerateUpgrade = async () => {
    setGenerating(true);
    setUpgradeError("");
    try {
      const res = await fetch("/api/resume/upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetRole,
          jobDescription,
          tone,
          provider: provider === "builtin" ? undefined : provider,
          apiKey: provider === "builtin" ? undefined : apiKey
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate upgraded resume");
      }
      setUpgradeResult(data);
    } catch (err) {
      setUpgradeError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const downloadMarkdown = () => {
    if (!upgradeResult?.markdown) return;
    const blob = new Blob([upgradeResult.markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Rajesh_Kannan_${targetRole.replace(/\s+/g, "_")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const scoreOffset = CIRCUMFERENCE - (analysis.overallScore / 100) * CIRCUMFERENCE;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Top Hero Summary with Animated Radial Score Gauge */}
      <motion.div
        className="card"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 20, alignItems: "center" }}
      >
        <div style={{ flex: "1 1 460px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <span className="badge blue">Target Positioning</span>
            <span className="badge green">{profile.yearsExperience} Years Experience</span>
          </div>
          <h2 style={{ margin: "0 0 6px", fontSize: "1.35rem", letterSpacing: "-0.02em" }}>
            {analysis.targetTier}
          </h2>
          <p className="muted" style={{ margin: 0 }}>
            <strong>{profile.name}</strong> · {profile.currentRole} · {profile.location}. Strong enterprise telecom
            microservices foundation (500+ clients, APISIX, Keycloak, AWS, PostgreSQL). Closing Python depth &amp;
            distributed systems signals will unlock top-tier Senior Backend interviews.
          </p>
        </div>

        {/* Animated Circular SVG Gauge */}
        <div
          style={{
            minWidth: 200,
            padding: "14px 20px",
            borderRadius: 14,
            background: "var(--surface-white)",
            border: "1px solid var(--border)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4
          }}
        >
          <div style={{ position: "relative", width: 108, height: 108 }}>
            <svg width="108" height="108" viewBox="0 0 108 108" style={{ transform: "rotate(-90deg)" }}>
              <defs>
                <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#5e39e0" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>
              <circle
                cx="54"
                cy="54"
                r={RADIUS}
                fill="none"
                stroke="var(--bg-card-hover)"
                strokeWidth="8"
              />
              <motion.circle
                cx="54"
                cy="54"
                r={RADIUS}
                fill="none"
                stroke="url(#scoreGrad)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                initial={{ strokeDashoffset: CIRCUMFERENCE }}
                animate={{ strokeDashoffset: scoreOffset }}
                transition={{ duration: 1.1, ease: [0.2, 0, 0, 1], delay: 0.15 }}
              />
            </svg>
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <span style={{ fontSize: "1.55rem", fontWeight: 800, color: "var(--text)", lineHeight: 1 }}>
                {analysis.overallScore}
              </span>
              <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>/ 100</span>
            </div>
          </div>
          <div style={{ fontSize: "0.76rem", color: "var(--accent-2)", fontWeight: 600 }}>
            Senior Readiness Score
          </div>
        </div>
      </motion.div>

      {/* 4 Staggered Pillar Breakdown Cards */}
      <div className="grid-4">
        {analysis.pillars.map((p, idx) => {
          const badgeClass =
            p.score >= 85 ? "green" : p.score >= 65 ? "amber" : "red";
          return (
            <motion.div
              className="card"
              key={p.name}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.32, delay: idx * 0.06 }}
            >
              <div className="card-header" style={{ marginBottom: 6 }}>
                <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>{p.name}</span>
                <span className={`badge ${badgeClass}`}>{p.score}%</span>
              </div>
              <div className="progress-track">
                <motion.div
                  className="progress-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${p.score}%` }}
                  transition={{ duration: 0.85, delay: 0.15 + idx * 0.07, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
              <div style={{ fontSize: "0.76rem", fontWeight: 600, marginBottom: 6, color: "var(--text)" }}>
                {p.status}
              </div>
              <p className="muted" style={{ margin: 0, fontSize: "0.8rem" }}>
                {p.summary}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Red Flags & Actionable Fixes */}
      <motion.div
        className="card"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.2 }}
      >
        <div className="card-header">
          <h3 className="card-title">
            <AlertTriangle size={18} color="#f59e0b" />
            Critical Resume Gaps &amp; Immediate Fixes
          </h3>
          <span className="badge amber">{analysis.redFlagsAndFixes.length} Action Items</span>
        </div>

        <div className="grid-2">
          {analysis.redFlagsAndFixes.map((item, idx) => (
            <motion.div
              key={idx}
              whileHover={{ scale: 1.01 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              style={{
                padding: 15,
                borderRadius: 12,
                background: "var(--surface-white)",
                border: "1px solid var(--border-subtle)"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <strong style={{ fontSize: "0.9rem" }}>{item.issue}</strong>
                <span className={`badge ${item.severity === "High" ? "red" : item.severity === "Medium" ? "amber" : "blue"}`}>
                  {item.severity}
                </span>
              </div>
              <p className="muted" style={{ margin: "0 0 8px", fontSize: "0.82rem" }}>
                {item.detail}
              </p>
              <div style={{ fontSize: "0.82rem", color: "var(--accent-2)", display: "flex", gap: 6, alignItems: "flex-start" }}>
                <CheckCircle2 size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  <strong>Fix:</strong> {item.fix}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* AI Resume Upgrade Generator */}
      <motion.div
        className="card"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.22 }}
        style={{
          border: "1px solid var(--border)"
        }}
      >
        <div className="card-header">
          <h3 className="card-title">
            <Wand2 size={18} color="var(--primary)" />
            AI Resume Upgrade Generator (Full Tailored Rewrite)
          </h3>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <label className="btn btn-sm" style={{ cursor: "pointer" }}>
              Upload Resume (.pdf/.docx/.txt)
              <input type="file" accept=".pdf,.docx,.txt,.md" hidden onChange={handleFileUpload} />
            </label>
            {isCustom && onResetResume && (
              <button className="btn btn-sm" onClick={onResetResume}>
                Reset Default
              </button>
            )}
            <span className="badge purple">AES-256-GCM Vault</span>
          </div>
        </div>
        {uploadStatus && (
          <div style={{ marginBottom: 10, fontSize: "0.8rem", color: "var(--accent-2)" }}>
            {uploadStatus}
          </div>
        )}

        <div className="grid-2" style={{ marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: 6 }}>
              Target Role Title
            </div>
            <input
              className="input"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Senior Python Backend Engineer"
            />
            <div className="tag-row" style={{ marginTop: 8 }}>
              {ROLE_PRESETS.map((r) => (
                <button
                  key={r}
                  className="btn btn-sm"
                  onClick={() => setTargetRole(r)}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="grid-2" style={{ gap: 10 }}>
              <div>
                <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: 6 }}>
                  Rewrite Tone
                </div>
                <select className="select" value={tone} onChange={(e) => setTone(e.target.value)}>
                  <option value="Senior / Staff Impact">Senior / Staff Impact</option>
                  <option value="Quantified Metrics-Heavy">Quantified Metrics-Heavy</option>
                  <option value="ATS Keyword-Optimized">ATS Keyword-Optimized</option>
                </select>
              </div>
              <div>
                <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: 6 }}>
                  AI Engine
                </div>
                <select className="select" value={provider} onChange={(e) => setProvider(e.target.value)}>
                  <option value="builtin">Built-in Instant AI (Free)</option>
                  <option value="gemini">Gemini 2.5 Flash (API Key)</option>
                  <option value="openai">OpenAI GPT-4o-mini (API Key)</option>
                </select>
              </div>
            </div>

            {provider !== "builtin" && (
              <input
                type="password"
                className="input"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={`Paste ${provider === "gemini" ? "Gemini" : "OpenAI"} API key (used per-request only)`}
              />
            )}
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: 6 }}>
            Optional: Paste Target Job Description (AI will align keywords &amp; bullets)
          </div>
          <textarea
            className="textarea"
            rows={3}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste job requirements here (e.g., FastAPI, PostgreSQL, AWS Lambda, Docker, Microservices)..."
          />
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", justifyContent: "space-between" }}>
          <button
            className="btn btn-primary"
            onClick={handleGenerateUpgrade}
            disabled={generating}
          >
            {generating ? (
              <>
                <Loader2 size={15} style={{ animation: "spin 1s linear infinite" }} /> Generating Upgraded Resume...
              </>
            ) : (
              <>
                <Wand2 size={15} /> Generate AI-Upgraded Resume
              </>
            )}
          </button>

          {upgradeResult && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <span className="badge green">Engine: {upgradeResult.mode}</span>
              <button
                className="btn btn-sm"
                onClick={() => copyText("full-resume", upgradeResult.markdown)}
              >
                {copiedId === "full-resume" ? <Check size={14} color="#34d399" /> : <Copy size={14} />}
                {copiedId === "full-resume" ? "Copied Full Resume!" : "Copy Markdown"}
              </button>
              <button className="btn btn-sm" onClick={downloadMarkdown}>
                <Download size={14} /> Download .md
              </button>
            </div>
          )}
        </div>

        {upgradeError && (
          <div style={{ marginTop: 10, color: "var(--danger)", fontSize: "0.84rem" }}>
            {upgradeError}
          </div>
        )}

        {upgradeResult?.suggestions?.length > 0 && (
          <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--primary)" }}>
              Explainable AI Rationale (Original vs. Suggested):
            </div>
            {upgradeResult.suggestions.map((s, idx) => (
              <div key={idx} className="diff-box" style={{ borderLeft: "3px solid var(--primary)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <strong style={{ fontSize: "0.8rem" }}>{s.section}</strong>
                  <span className="badge purple">{s.category}</span>
                </div>
                <div style={{ fontSize: "0.78rem", color: "var(--warn)", marginBottom: 4 }}>
                  <strong>Original:</strong> {s.original}
                </div>
                <div style={{ fontSize: "0.8rem", color: "var(--accent-2)", marginBottom: 4 }}>
                  <strong>Suggested:</strong> {s.suggested}
                </div>
                <div className="muted" style={{ fontSize: "0.78rem" }}>
                  <strong>Rationale:</strong> {s.rationale}
                </div>
              </div>
            ))}
          </div>
        )}

        {upgradeResult?.markdown && (
          <div style={{ marginTop: 14 }}>
            <textarea
              className="textarea"
              rows={14}
              style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem", lineHeight: 1.55 }}
              value={upgradeResult.markdown}
              onChange={(e) =>
                setUpgradeResult((prev) => ({ ...prev, markdown: e.target.value }))
              }
            />
          </div>
        )}
      </motion.div>

      {/* High-Level Bullet Upgrades */}
      <motion.div
        className="card"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.25 }}
      >
        <div className="card-header">
          <h3 className="card-title">
            <Sparkles size={18} color="#38bdf8" />
            High-Level Resume Bullet Upgrades (Copy-Ready)
          </h3>
          <span className="badge blue">Staff / Senior Framing</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {analysis.bulletUpgrades.map((b, idx) => (
            <div key={idx} className="grid-2" style={{ gap: 12 }}>
              <div className="diff-box diff-before">
                <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--warn)", marginBottom: 4, textTransform: "uppercase" }}>
                  Current · {b.area}
                </div>
                {b.before}
              </div>

              <div className="diff-box diff-after" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 8 }}>
                <div>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--accent-2)", marginBottom: 4, textTransform: "uppercase", display: "flex", alignItems: "center", gap: 6 }}>
                    <ArrowRight size={13} /> Upgraded High-Level Bullet
                  </div>
                  {b.after}
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <button
                    className="btn btn-sm"
                    onClick={() => copyText(`bullet-${idx}`, b.after)}
                  >
                    {copiedId === `bullet-${idx}` ? <Check size={14} color="#34d399" /> : <Copy size={14} />}
                    {copiedId === `bullet-${idx}` ? "Copied!" : "Copy Bullet"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Verified Experience / Detected Skills Snapshot */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <Layers size={18} color="#a78bfa" />
            {profile.experience?.[0]?.projects
              ? "Verified Project Portfolio Mapped from Your Resume"
              : "Detected Technical Stack & Skill Gaps"}
          </h3>
          <span className="badge purple">
            {profile.sourceFilename || "Active Profile"}
          </span>
        </div>

        {profile.experience?.[0]?.projects ? (
          <div className="grid-4">
            {profile.experience[0].projects.map((proj) => (
              <motion.div
                key={proj.name}
                whileHover={{ y: -3, borderColor: "rgba(56, 189, 248, 0.45)" }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                style={{
                  padding: 13,
                  borderRadius: 12,
                  background: "var(--surface-white)",
                  border: "1px solid var(--border-subtle)"
                }}
              >
                <div style={{ fontWeight: 600, fontSize: "0.88rem", marginBottom: 4 }}>{proj.name}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--accent-2)", marginBottom: 8 }}>{proj.impact}</div>
                <div className="tag-row">
                  {proj.stack.map((s) => (
                    <span key={s} className="badge">
                      {s}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="tag-row">
              {(profile.skills?.primary || []).map((s) => (
                <span key={s} className="badge green">
                  ✓ {s}
                </span>
              ))}
            </div>
            {(profile.detectedGaps || []).length > 0 && (
              <div className="tag-row">
                {profile.detectedGaps.map((g) => (
                  <span key={g} className="badge amber">
                    Gap to Prep: {g}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
