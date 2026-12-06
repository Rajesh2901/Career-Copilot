import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Bot,
  Play,
  Square,
  ExternalLink,
  BookmarkPlus,
  Check,
  Sparkles,
  Terminal,
  SlidersHorizontal
} from "lucide-react";

const PRESET_QUERIES = [
  "python backend",
  "fastapi django",
  "python aws microservices",
  "senior backend engineer",
  "node python"
];

export default function LiveJobAgent({
  jobs,
  setJobs,
  logs,
  setLogs,
  applications,
  onSaveApplication,
  onOpenApplyModal,
  onOpenJobMockPrep
}) {
  const [query, setQuery] = useState("python backend");
  const [sources, setSources] = useState({
    remotive: true,
    arbeitnow: true,
    remoteok: true
  });
  const [minScore, setMinScore] = useState(50);
  const [seniorityFilter, setSeniorityFilter] = useState("ALL");
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [running, setRunning] = useState(false);
  const eventSourceRef = useRef(null);
  const terminalRef = useRef(null);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs]);

  useEffect(() => {
    return () => {
      eventSourceRef.current?.close();
    };
  }, []);

  const stopAgent = () => {
    eventSourceRef.current?.close();
    eventSourceRef.current = null;
    setRunning(false);
  };

  const runLiveAgent = (customQuery) => {
    const q = (customQuery ?? query).trim() || "python backend";
    const activeSources = Object.entries(sources)
      .filter(([, enabled]) => enabled)
      .map(([name]) => name);

    if (activeSources.length === 0) return;

    stopAgent();
    setLogs([]);
    setRunning(true);

    const url = `/api/agent/scrape?query=${encodeURIComponent(q)}&sources=${encodeURIComponent(
      activeSources.join(",")
    )}`;
    const es = new EventSource(url);
    eventSourceRef.current = es;

    es.addEventListener("log", (e) => {
      try {
        const entry = JSON.parse(e.data);
        setLogs((prev) => [...prev, entry]);
      } catch {
        // ignore parse error
      }
    });

    es.addEventListener("jobs", (e) => {
      try {
        const payload = JSON.parse(e.data);
        setJobs(payload.jobs || []);
      } catch {
        // ignore
      }
    });

    es.addEventListener("done", () => {
      es.close();
      eventSourceRef.current = null;
      setRunning(false);
    });

    es.onerror = () => {
      setLogs((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString(),
          agent: "SYSTEM",
          message: "Stream connection closed or API unreachable.",
          level: "error"
        }
      ]);
      es.close();
      eventSourceRef.current = null;
      setRunning(false);
    };
  };

  const savedIds = new Set(applications.map((a) => a.id));
  const filteredJobs = jobs.filter((j) => {
    if (j.matchScore < minScore) return false;
    if (seniorityFilter !== "ALL" && j.seniority !== seniorityFilter) return false;
    if (remoteOnly && !j.isRemote) return false;
    return true;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Agent Control Panel */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Bot size={19} color="#38bdf8" />
            Live Job Scraping &amp; Resume-Matching Agent
          </h2>
          <span className={`badge ${running ? "green" : "blue"}`}>
            <span className={`pulse-dot ${running ? "active" : ""}`} style={{ marginRight: 4 }} />
            {running ? "Agent Streaming Live..." : "Ready"}
          </span>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
          <input
            className="input"
            style={{ flex: "1 1 280px" }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search role or stack (e.g. python backend, fastapi aws)"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !running) runLiveAgent();
            }}
          />

          {running ? (
            <button className="btn" onClick={stopAgent} style={{ borderColor: "var(--danger)", color: "#f87171" }}>
              <Square size={15} /> Stop Agent
            </button>
          ) : (
            <button className="btn btn-primary" onClick={() => runLiveAgent()}>
              <Play size={15} /> Run Live Agent
            </button>
          )}
        </div>

        {/* Presets + Sources + Score Filter */}
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 14, alignItems: "center" }}>
          <div className="tag-row">
            {PRESET_QUERIES.map((preset) => (
              <button
                key={preset}
                className="btn btn-sm"
                onClick={() => {
                  setQuery(preset);
                  if (!running) runLiveAgent(preset);
                }}
              >
                {preset}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center", fontSize: "0.82rem" }}>
            {["remotive", "arbeitnow", "remoteok"].map((src) => (
              <label key={src} style={{ display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={sources[src]}
                  onChange={(e) => setSources((s) => ({ ...s, [src]: e.target.checked }))}
                />
                <span style={{ textTransform: "capitalize" }}>{src}</span>
              </label>
            ))}

            <select
              className="select"
              style={{ width: 128, padding: "5px 9px", fontSize: "0.8rem" }}
              value={seniorityFilter}
              onChange={(e) => setSeniorityFilter(e.target.value)}
            >
              <option value="ALL">All Seniority</option>
              <option value="junior">Junior</option>
              <option value="mid">Mid-Level</option>
              <option value="senior">Senior</option>
              <option value="staff">Staff / Lead</option>
            </select>

            <label style={{ display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={remoteOnly}
                onChange={(e) => setRemoteOnly(e.target.checked)}
              />
              <span>Remote Only</span>
            </label>

            <label style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "var(--text-muted)" }}>
              <SlidersHorizontal size={14} />
              Min Match: <strong style={{ color: "var(--text)" }}>{minScore}%</strong>
              <input
                type="range"
                min={20}
                max={90}
                step={5}
                value={minScore}
                onChange={(e) => setMinScore(Number(e.target.value))}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Live Agent Stream Terminal */}
      <div className="card" style={{ padding: 14 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.84rem", fontWeight: 600 }}>
            <Terminal size={15} color="#38bdf8" />
            Live Agent Execution Stream (SSE)
          </div>
          <span className="muted" style={{ fontSize: "0.76rem" }}>
            {filteredJobs.length} matched jobs shown ({jobs.length} total)
          </span>
        </div>

        <div className="terminal" ref={terminalRef}>
          {logs.length === 0 ? (
            <div style={{ color: "#938ea1" }}>
              Click &ldquo;Run Live Agent&rdquo; to scrape real-time jobs from Remotive, Arbeitnow &amp; RemoteOK, score
              them against your active resume, and auto-generate tailored pitches.
            </div>
          ) : (
            logs.map((l) => (
              <motion.div
                className="log-line"
                key={l.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
              >
                <span className="log-time">[{l.timestamp}]</span>
                <span className="log-agent">[{l.agent}]</span>
                <span className={`log-msg ${l.level}`}>{l.message}</span>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Staggered Matched Job Cards */}
      {filteredJobs.length > 0 && (
        <div className="grid-2">
          {filteredJobs.map((job, idx) => {
            const isSaved = savedIds.has(job.id);
            const scoreBadge =
              job.matchScore >= 75 ? "green" : job.matchScore >= 55 ? "blue" : "amber";

            return (
              <motion.div
                className="job-card"
                key={job.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.28, delay: Math.min(idx * 0.035, 0.35) }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                  <div>
                    <h3 style={{ margin: "0 0 4px", fontSize: "1.02rem" }}>{job.title}</h3>
                    <div className="muted" style={{ fontSize: "0.82rem" }}>
                      <strong>{job.company}</strong> · {job.location} ·{" "}
                      <span style={{ color: "var(--accent)" }}>{job.source}</span>
                    </div>
                  </div>
                  <span className={`badge ${scoreBadge}`} style={{ fontSize: "0.8rem", padding: "5px 10px" }}>
                    {job.matchScore}% Match
                  </span>
                </div>

                {job.salary && job.salary !== "Not disclosed" && (
                  <div style={{ fontSize: "0.8rem", color: "var(--accent-2)", fontWeight: 600 }}>
                    Compensation: {job.salary}
                  </div>
                )}

                <div className="tag-row">
                  {job.matchedSkills.map((s) => (
                    <span className="badge green" key={s}>
                      ✓ {s}
                    </span>
                  ))}
                  {job.missingSkills.map((s) => (
                    <span className="badge amber" key={s}>
                      Gap: {s}
                    </span>
                  ))}
                </div>

                <div
                  style={{
                    padding: "10px 12px",
                    borderRadius: 10,
                    background: "var(--bg-card)",
                    border: "1px solid var(--border-subtle)",
                    fontSize: "0.8rem",
                    color: "var(--text-muted)",
                    lineHeight: 1.45
                  }}
                >
                  <strong style={{ color: "var(--accent)" }}>Agent Pitch:</strong> {job.tailoredPitch}
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: "auto", paddingTop: 4 }}>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => onOpenApplyModal(job)}
                  >
                    <Sparkles size={14} /> Prepare &amp; Apply
                  </button>

                  <button
                    className="btn btn-sm"
                    onClick={() => onSaveApplication(job, isSaved ? undefined : "Saved")}
                  >
                    {isSaved ? <Check size={14} color="#34d399" /> : <BookmarkPlus size={14} />}
                    {isSaved ? "Saved in Pipeline" : "Save"}
                  </button>

                  {onOpenJobMockPrep && (
                    <button
                      className="btn btn-sm"
                      onClick={() => onOpenJobMockPrep(job.id)}
                    >
                      Job Mock Prep ({job.mockProblems?.length || 2})
                    </button>
                  )}

                  <a
                    className="btn btn-sm"
                    href={/^https?:\/\//i.test(job.url || "") ? job.url : "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ marginLeft: "auto" }}
                  >
                    Open Listing <ExternalLink size={13} />
                  </a>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
