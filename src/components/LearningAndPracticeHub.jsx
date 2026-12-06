import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Code2,
  CheckCircle2,
  XCircle,
  ExternalLink,
  RefreshCw,
  Sparkles,
  HelpCircle,
  Briefcase,
  Eye,
  EyeOff
} from "lucide-react";

const TRACKER_STATUSES = [
  { id: "todo", label: "Not Started", badge: "" },
  { id: "in_progress", label: "In Progress", badge: "amber" },
  { id: "mastered", label: "Mastered", badge: "green" }
];

export default function LearningAndPracticeHub({
  jobs = [],
  profile = null,
  learningTracker = {},
  onUpdateLearningTracker,
  selectedMockJobId = null
}) {
  const [learning, setLearning] = useState({ gaps: [], resources: [] });
  const [practice, setPractice] = useState({ problems: [], mcqs: [] });
  const [difficulty, setDifficulty] = useState("ALL");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loadingPractice, setLoadingPractice] = useState(false);
  const [activeJobId, setActiveJobId] = useState(selectedMockJobId || "");
  const [revealedHints, setRevealedHints] = useState({});
  const [jobDrafts, setJobDrafts] = useState({});

  useEffect(() => {
    if (selectedMockJobId) {
      setActiveJobId(selectedMockJobId);
    } else if (!activeJobId && jobs.length > 0) {
      setActiveJobId(jobs[0].id);
    }
  }, [selectedMockJobId, jobs]);

  const detectedGaps = Array.from(
    new Set([
      ...(profile?.detectedGaps || []),
      ...jobs.flatMap((j) => j.missingSkills || [])
    ])
  ).slice(0, 6);

  useEffect(() => {
    const gapsQuery = detectedGaps.join(",");
    fetch(`/api/v1/learning/recommendations?gaps=${encodeURIComponent(gapsQuery)}`)
      .then((r) => r.json())
      .then(setLearning)
      .catch(() => {});
  }, [jobs.length, profile?.name, profile?.sourceFilename]);

  const loadPractice = (diff = difficulty) => {
    setLoadingPractice(true);
    fetch(`/api/v1/practice/hub?difficulty=${encodeURIComponent(diff)}`)
      .then((r) => r.json())
      .then(setPractice)
      .catch(() => {})
      .finally(() => setLoadingPractice(false));
  };

  useEffect(() => {
    loadPractice(difficulty);
  }, [difficulty]);

  const correctCount = practice.mcqs.filter(
    (q) => selectedAnswers[q.id] !== undefined && selectedAnswers[q.id] === q.correctIndex
  ).length;
  const answeredCount = practice.mcqs.filter((q) => selectedAnswers[q.id] !== undefined).length;

  const totalResources = learning.resources.length;
  const masteredCount = learning.resources.filter(
    (r) => learningTracker[r.id] === "mastered"
  ).length;
  const inProgressCount = learning.resources.filter(
    (r) => learningTracker[r.id] === "in_progress"
  ).length;
  const trackerPct = totalResources > 0 ? Math.round((masteredCount / totalResources) * 100) : 0;

  const activeJob = jobs.find((j) => j.id === activeJobId) || jobs[0] || null;
  const jobMockProblems = activeJob?.mockProblems || [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Resume-Based Learning Tracker */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <BookOpen size={19} color="#38bdf8" />
              Resume-Based Learning Tracker &amp; Gap Resources
            </h2>
            <p className="muted" style={{ margin: "4px 0 0" }}>
              Track your mastery across resources ranked by gaps in{" "}
              <strong>{profile?.name || "your"}</strong>&apos;s resume and live scraped jobs.
            </p>
          </div>
          <div style={{ textAlign: "right", minWidth: 150 }}>
            <div style={{ fontSize: "1.45rem", fontWeight: 800, color: "#34d399" }}>{trackerPct}%</div>
            <div className="muted" style={{ fontSize: "0.75rem" }}>
              {masteredCount} mastered · {inProgressCount} active
            </div>
          </div>
        </div>

        <div className="progress-track">
          <motion.div
            className="progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${trackerPct}%` }}
            transition={{ duration: 0.6 }}
          />
        </div>

        <div className="tag-row" style={{ marginBottom: 14 }}>
          {(learning.gaps || []).map((g) => (
            <span className="badge amber" key={g}>
              Gap: {g}
            </span>
          ))}
        </div>

        <div className="grid-2">
          {learning.resources.map((res, idx) => {
            const status = learningTracker[res.id] || "todo";
            return (
              <motion.div
                key={res.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.04 }}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 10,
                  padding: 14,
                  borderRadius: 12,
                  background: "var(--surface-white)",
                  border:
                    status === "mastered"
                      ? "1px solid var(--accent-2)"
                      : status === "in_progress"
                      ? "1px solid var(--warn)"
                      : "1px solid var(--border-subtle)"
                }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <span className="badge purple">{res.provider}</span>
                    <span className="badge blue">
                      {res.type} · {res.durationMin}m
                    </span>
                  </div>
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontWeight: 600, fontSize: "0.92rem", lineHeight: 1.4, color: "var(--text)", display: "inline-flex", alignItems: "center", gap: 6 }}
                  >
                    {res.title} <ExternalLink size={13} color="var(--accent)" />
                  </a>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                  <div className="tag-row">
                    {res.skillTags.map((t) => (
                      <span className="badge green" key={t}>
                        {t}
                      </span>
                    ))}
                  </div>

                  <div style={{ display: "flex", gap: 4 }}>
                    {TRACKER_STATUSES.map((st) => (
                      <button
                        key={st.id}
                        className={`btn btn-sm ${status === st.id ? "btn-primary" : ""}`}
                        style={{ padding: "4px 8px", fontSize: "0.72rem" }}
                        onClick={() => onUpdateLearningTracker?.(res.id, st.id)}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Job-Specific Mock Problems (For Every Scraped Job!) */}
      <div className="card" style={{ border: "1px solid var(--border)" }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Briefcase size={19} color="var(--primary)" />
              Job-Specific Mock Problems (Tailored Per Scraped Job)
            </h2>
            <p className="muted" style={{ margin: "4px 0 0" }}>
              Every job scraped from online generates custom System Design, Coding &amp; Gap Deep-Dive mock problems.
            </p>
          </div>
          {jobs.length > 0 && (
            <select
              className="select"
              style={{ maxWidth: 320 }}
              value={activeJob?.id || ""}
              onChange={(e) => setActiveJobId(e.target.value)}
            >
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} — {j.company} ({j.matchScore}%)
                </option>
              ))}
            </select>
          )}
        </div>

        {jobs.length === 0 ? (
          <div className="muted" style={{ padding: "18px 0", textAlign: "center" }}>
            Run the <strong>Multi-Agent Command</strong> or <strong>Live Job Scraper</strong> to generate custom
            mock problems for each live job listing!
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {jobMockProblems.map((mp) => (
              <div
                key={mp.id}
                style={{
                  padding: 15,
                  borderRadius: 12,
                  background: "var(--surface-white)",
                  border: "1px solid var(--border-subtle)"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span className="badge purple">{mp.type}</span>
                    <span className="badge blue">{mp.company}</span>
                  </div>
                  <span className={`badge ${mp.difficulty === "hard" ? "red" : "amber"}`}>{mp.difficulty}</span>
                </div>

                <div style={{ fontWeight: 600, fontSize: "0.95rem", marginBottom: 6 }}>{mp.title}</div>
                <p className="muted" style={{ margin: "0 0 10px", fontSize: "0.84rem" }}>
                  {mp.prompt}
                </p>

                <textarea
                  className="textarea"
                  rows={3}
                  placeholder="Draft your architecture / code solution here..."
                  value={jobDrafts[mp.id] || ""}
                  onChange={(e) => setJobDrafts((p) => ({ ...p, [mp.id]: e.target.value }))}
                  style={{ marginBottom: 8 }}
                />

                <button
                  className="btn btn-sm"
                  onClick={() => setRevealedHints((p) => ({ ...p, [mp.id]: !p[mp.id] }))}
                >
                  {revealedHints[mp.id] ? <EyeOff size={13} /> : <Eye size={13} />}
                  {revealedHints[mp.id] ? "Hide Senior Hint" : "Reveal Senior Hint"}
                </button>

                {revealedHints[mp.id] && (
                  <div style={{ marginTop: 8, fontSize: "0.82rem", color: "var(--accent-2)" }}>
                    <strong>Hint:</strong> {mp.hint}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Global Live Practice Hub (Codeforces + OpenTDB MCQs) */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Code2 size={19} color="#10b981" />
              Online Coding &amp; Technical MCQ Bank
            </h2>
            <p className="muted" style={{ margin: "4px 0 0" }}>
              Live algorithmic challenges from Codeforces &amp; CS MCQs from OpenTDB + Senior Backend Bank.
            </p>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            {["ALL", "easy", "medium", "hard"].map((d) => (
              <button
                key={d}
                className={`btn btn-sm ${difficulty === d ? "btn-primary" : ""}`}
                onClick={() => setDifficulty(d)}
              >
                {d === "ALL" ? "All Levels" : d.toUpperCase()}
              </button>
            ))}
            <button className="btn btn-sm" onClick={() => loadPractice(difficulty)} disabled={loadingPractice}>
              <RefreshCw size={13} /> Refresh
            </button>
          </div>
        </div>

        {/* Interactive MCQ Quizzer */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <h3 className="card-title" style={{ fontSize: "0.95rem" }}>
              <HelpCircle size={16} color="#a78bfa" />
              Interactive Technical MCQs ({practice.mcqs.length})
            </h3>
            <span className="badge green">
              Score: {correctCount}/{answeredCount} answered
            </span>
          </div>

          <div className="grid-2">
            {practice.mcqs.slice(0, 6).map((q) => {
              const chosen = selectedAnswers[q.id];
              const hasAnswered = chosen !== undefined;
              return (
                <div
                  key={q.id}
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: "var(--surface-white)",
                    border: "1px solid var(--border-subtle)"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 8 }}>
                    <span className="badge purple">{q.topic}</span>
                    <span className="badge amber">{q.difficulty}</span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: "0.88rem", marginBottom: 10, lineHeight: 1.45 }}>
                    {q.question}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {q.options.map((opt, idx) => {
                      const isSelected = chosen === idx;
                      const isCorrect = idx === q.correctIndex;
                      let border = "1px solid var(--border-subtle)";
                      let bg = "var(--bg-card)";
                      if (hasAnswered) {
                        if (isCorrect) {
                          border = "1px solid var(--accent-2)";
                          bg = "var(--success-container)";
                        } else if (isSelected) {
                          border = "1px solid var(--danger)";
                          bg = "var(--danger-container)";
                        }
                      }
                      return (
                        <button
                          key={idx}
                          onClick={() => setSelectedAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                          style={{
                            textAlign: "left",
                            padding: "8px 10px",
                            borderRadius: 9,
                            border,
                            background: bg,
                            color: "var(--text)",
                            fontSize: "0.8rem",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 8
                          }}
                        >
                          <span>{opt}</span>
                          {hasAnswered && isCorrect && <CheckCircle2 size={14} color="var(--accent-2)" />}
                          {hasAnswered && isSelected && !isCorrect && <XCircle size={14} color="var(--danger)" />}
                        </button>
                      );
                    })}
                  </div>
                  {hasAnswered && (
                    <div style={{ marginTop: 8, fontSize: "0.78rem", color: "var(--accent-2)" }}>
                      <Sparkles size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Coding Problems */}
        <div>
          <h3 className="card-title" style={{ fontSize: "0.95rem", marginBottom: 10 }}>
            <Code2 size={16} color="#38bdf8" />
            Coding Problems ({practice.problems.length})
          </h3>
          <div className="grid-3">
            {practice.problems.slice(0, 9).map((prob) => (
              <a
                key={prob.id}
                href={prob.url}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 8,
                  padding: 13,
                  borderRadius: 12,
                  background: "var(--surface-white)",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--text)"
                }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 6, marginBottom: 6 }}>
                    <span className="badge blue">{prob.source}</span>
                    <span className={`badge ${prob.difficulty === "hard" ? "red" : prob.difficulty === "medium" ? "amber" : "green"}`}>
                      {prob.difficulty}
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: "0.88rem", marginBottom: 4 }}>{prob.title}</div>
                  <div className="muted" style={{ fontSize: "0.76rem" }}>
                    {prob.prompt}
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div className="tag-row">
                    {prob.topics.map((t) => (
                      <span className="badge" key={t}>
                        {t}
                      </span>
                    ))}
                  </div>
                  <ExternalLink size={13} color="var(--accent)" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
