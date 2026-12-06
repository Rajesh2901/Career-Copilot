import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  Terminal,
  Play,
  Square,
  Radar,
  CheckCircle2,
  TrendingUp,
  Network,
  UserSearch,
  BadgeCheck,
  FilePenLine,
  Mail,
  ArrowRight,
  Sliders,
  Loader2
} from "lucide-react";

const DEFAULT_GOAL =
  "Find Senior Python / FastAPI / AWS remote roles (>65% match) & tailor cover letters";

const GOAL_PRESETS = [
  "Target Django & PostgreSQL microservices roles and prep my system design guide",
  "Scan Python + Node.js platform engineering jobs and highlight skill gaps"
];

const SURFACE_TRANSITION = { duration: 0.22, ease: [0.2, 0, 0, 1] };

export default function AgentCommandCenter({
  jobs,
  setJobs,
  logs,
  setLogs,
  profile,
  analysis,
  applications = [],
  learningTracker = {},
  onNavigate,
  onOpenApplyModal
}) {
  const [goal, setGoal] = useState(DEFAULT_GOAL);
  const [minMatch, setMinMatch] = useState(60);
  const [seniorityBias, setSeniorityBias] = useState(80);
  const [running, setRunning] = useState(false);
  const [agentStates, setAgentStates] = useState({
    researcher: "idle",
    profiler: "idle",
    strategist: "idle",
    coach: "idle"
  });

  const eventSourceRef = useRef(null);

  useEffect(() => {
    return () => eventSourceRef.current?.close();
  }, []);

  const extractQueryFromGoal = (text) => {
    const lower = text.toLowerCase();
    const keywords = ["python", "fastapi", "django", "aws", "node", "backend", "microservices", "senior"];
    const found = keywords.filter((k) => lower.includes(k));
    return found.length > 0 ? found.slice(0, 3).join(" ") : "python backend";
  };

  const stopCrew = () => {
    eventSourceRef.current?.close();
    eventSourceRef.current = null;
    setRunning(false);
  };

  const launchCrew = (customGoal) => {
    const activeGoal = customGoal ?? goal;
    const query = extractQueryFromGoal(activeGoal);
    stopCrew();
    setLogs([]);
    setRunning(true);
    setAgentStates({
      researcher: "running",
      profiler: "running",
      strategist: "idle",
      coach: "idle"
    });

    const url = `/api/agent/scrape?query=${encodeURIComponent(query)}&sources=remotive,arbeitnow,remoteok`;
    const es = new EventSource(url);
    eventSourceRef.current = es;

    es.addEventListener("log", (e) => {
      try {
        const entry = JSON.parse(e.data);
        setLogs((prev) => [...prev, entry]);

        if (entry.agent.includes("FILTER")) {
          setAgentStates((s) => ({ ...s, researcher: "done", profiler: "done", strategist: "running" }));
        } else if (entry.agent.includes("MATCHER")) {
          setAgentStates((s) => ({ ...s, strategist: "running", coach: "running" }));
        } else if (entry.agent.includes("TAILOR")) {
          setAgentStates((s) => ({ ...s, strategist: "done", coach: "done" }));
        }
      } catch {
        // ignore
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
      setAgentStates({
        researcher: "done",
        profiler: "done",
        strategist: "done",
        coach: "done"
      });
    });

    es.onerror = () => {
      es.close();
      eventSourceRef.current = null;
      setRunning(false);
    };
  };

  const topMatches = jobs.filter((j) => j.matchScore >= minMatch).slice(0, 4);
  const avgMatch =
    jobs.length > 0
      ? Math.round(jobs.reduce((acc, j) => acc + (j.matchScore || 0), 0) / jobs.length)
      : 0;
  const remotePct =
    jobs.length > 0
      ? Math.round((jobs.filter((j) => j.isRemote).length / jobs.length) * 100)
      : 100;
  const masteredResources = Object.values(learningTracker).filter((v) => v === "mastered").length;
  const totalLearningResources = 8;
  const appliedCount = applications.filter((a) =>
    ["Applied", "Interviewing", "Offer"].includes(a.status)
  ).length;
  const savedCount = applications.filter((a) => (a.status || "Saved") === "Saved").length;

  const readinessScore = analysis?.overallScore ?? 78;
  const miniCircumference = 2 * Math.PI * 22;
  const miniOffset = miniCircumference - (readinessScore / 100) * miniCircumference;

  const renderStatusBadge = (st) => {
    if (st === "running") {
      return (
        <span className="badge purple">
          <Loader2 size={11} style={{ animation: "spin 1s linear infinite" }} /> Running
        </span>
      );
    }
    if (st === "done") {
      return (
        <span className="badge green">
          <CheckCircle2 size={11} /> Done
        </span>
      );
    }
    return <span className="badge">Standby</span>;
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Consolidated Command Header + Hero */}
      <motion.section
        aria-label="Agent Command Bar"
        className="card"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SURFACE_TRANSITION}
        style={{ padding: "22px 24px" }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
            <h1 style={{ margin: 0, fontSize: "1.45rem", fontWeight: 700, letterSpacing: "-0.02em" }}>
              Multi-Agent Command
            </h1>
            <span className="muted" style={{ fontSize: "0.78rem" }}>
              Goal-First UX · 4 Autonomous Sub-Agents
            </span>
          </div>

          <div className="topbar-stats">
            <span className="stat-pill">
              Live Jobs: <strong>{jobs.length}</strong>
            </span>
            <span className="stat-pill">
              Applied: <strong>{appliedCount}</strong>
            </span>
          </div>
        </div>

        {/* Prompt Input + Primary CTA */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
          <div
            style={{
              flex: "1 1 360px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "var(--surface-white)",
              border: "1px solid var(--border)",
              borderRadius: 10,
              padding: "0 14px"
            }}
          >
            <Terminal size={16} color="var(--primary)" style={{ flexShrink: 0 }} />
            <input
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Describe your target roles and agent goal..."
              onKeyDown={(e) => {
                if (e.key === "Enter" && !running) launchCrew();
              }}
              style={{
                width: "100%",
                border: "none",
                background: "transparent",
                padding: "11px 0",
                fontSize: "0.9rem",
                color: "var(--text)",
                outline: "none",
                fontFamily: "var(--font-sans)"
              }}
            />
          </div>

          {running ? (
            <button className="btn" onClick={stopCrew} style={{ borderColor: "var(--danger)", color: "var(--danger)" }}>
              <Square size={15} /> Stop Crew
            </button>
          ) : (
            <button className="btn btn-primary" onClick={() => launchCrew()} style={{ padding: "10px 20px" }}>
              <Play size={15} fill="currentColor" /> Launch Multi-Agent Crew
            </button>
          )}
        </div>

        {/* Two Distinct Quick Presets */}
        <div className="tag-row" style={{ alignItems: "center" }}>
          <span className="muted" style={{ fontSize: "0.78rem", fontWeight: 500, marginRight: 4 }}>
            Presets:
          </span>
          {GOAL_PRESETS.map((preset, i) => (
            <button
              key={i}
              className="btn btn-sm"
              style={{ borderRadius: 999, background: "var(--bg-card-inner)", borderColor: "transparent" }}
              onClick={() => {
                setGoal(preset);
                if (!running) launchCrew(preset);
              }}
            >
              <Sparkles size={12} color="var(--primary)" /> {preset}
            </button>
          ))}
        </div>
      </motion.section>

      {/* 4 Equal-Height KPI Cards */}
      <section aria-label="Workspace Metrics" className="grid-4">
        <motion.article
          className="card"
          whileHover={{ y: -2 }}
          transition={SURFACE_TRANSITION}
          onClick={() => onNavigate("resume")}
          style={{ display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}
        >
          <div style={{ position: "relative", width: 56, height: 56, flexShrink: 0 }}>
            <svg width="56" height="56" viewBox="0 0 56 56" style={{ transform: "rotate(-90deg)" }}>
              <circle cx="28" cy="28" r="22" fill="none" stroke="var(--bg-card-hover)" strokeWidth="5" />
              <motion.circle
                cx="28"
                cy="28"
                r="22"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={miniCircumference}
                initial={{ strokeDashoffset: miniCircumference }}
                animate={{ strokeDashoffset: miniOffset }}
                transition={{ duration: 0.85, ease: [0.2, 0, 0, 1] }}
              />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.85rem", fontWeight: 700 }}>
              {readinessScore}
            </div>
          </div>
          <div>
            <div style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              ATS Readiness
            </div>
            <div style={{ fontWeight: 700, fontSize: "1.25rem", margin: "2px 0" }}>
              {readinessScore} / 100
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--accent-2)", fontWeight: 500, display: "inline-flex", alignItems: "center", gap: 4 }}>
              Boost score <ArrowRight size={12} />
            </div>
          </div>
        </motion.article>

        <motion.article className="card" whileHover={{ y: -2 }} transition={SURFACE_TRANSITION} style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Live Market Pulse
            </span>
            <Radar size={17} color={running ? "var(--primary)" : "var(--text-muted)"} />
          </div>
          <div style={{ fontSize: "1.25rem", fontWeight: 700, color: running || jobs.length > 0 ? "var(--primary)" : "var(--text)" }}>
            {running ? "Scanning" : jobs.length > 0 ? `${avgMatch}% Avg Fit` : "Standby"}
          </div>
          <div className="muted" style={{ fontSize: "0.78rem" }}>
            {running
              ? "Querying Remotive, Arbeitnow & RemoteOK..."
              : jobs.length > 0
              ? `${jobs.length} live jobs · ${remotePct}% remote`
              : "Ready · 3 job boards connected"}
          </div>
        </motion.article>

        <motion.article
          className="card"
          whileHover={{ y: -2 }}
          transition={SURFACE_TRANSITION}
          onClick={() => onNavigate("learning")}
          style={{ cursor: "pointer", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 8 }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Learning Tracker
            </span>
            <CheckCircle2 size={17} color="var(--accent-2)" />
          </div>
          <div style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--accent-2)" }}>
            {masteredResources} / {totalLearningResources} Mastered
          </div>
          <div className="muted" style={{ fontSize: "0.78rem" }}>
            {(profile?.detectedGaps || ["Kubernetes", "Celery", "System Design"]).slice(0, 3).join(" · ")}
          </div>
        </motion.article>

        <motion.article
          className="card"
          whileHover={{ y: -2 }}
          transition={SURFACE_TRANSITION}
          onClick={() => onNavigate("pipeline")}
          style={{ cursor: "pointer", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 8 }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Apply Velocity
            </span>
            <TrendingUp size={17} color="var(--accent)" />
          </div>
          <div>
            <div style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--accent)" }}>
              {applications.length} Tracked
            </div>
            <div className="muted" style={{ fontSize: "0.78rem" }}>
              {savedCount} Saved · {appliedCount} Applied
            </div>
          </div>
          <div style={{ fontSize: "0.78rem", color: "var(--primary)", fontWeight: 500, display: "inline-flex", alignItems: "center", gap: 4 }}>
            Open Apply Pipeline <ArrowRight size={12} />
          </div>
        </motion.article>
      </section>

      {/* Live Multi-Agent Orchestration Graph */}
      <section aria-label="Live Multi-Agent Orchestration Graph" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Network size={18} color="var(--primary)" />
            <h2 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 600 }}>
              Live Multi-Agent Orchestration Graph
            </h2>
          </div>
          <span className="muted" style={{ fontSize: "0.78rem" }}>
            Human-in-the-loop · Live APIs + Resume RAG
          </span>
        </div>

        <div className="agent-flow-grid">
          {/* Stage 1: Input Context */}
          <article className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <span style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--accent-2)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  1. Input Context
                </span>
                <ArrowRight size={15} color="var(--text-muted)" />
              </div>
              <h3 style={{ margin: "0 0 4px", fontSize: "0.96rem" }}>{profile?.name || "Backend Profile"}</h3>
              <p className="muted" style={{ margin: 0, fontSize: "0.78rem" }}>
                {profile?.yearsExperience || "4+"} yrs {(profile?.skills?.primary || ["Python", "AWS", "PostgreSQL"]).slice(0, 3).join(", ")}
              </p>
            </div>
            <div style={{ padding: "8px 10px", borderRadius: 8, background: "var(--bg-card-inner)" }}>
              <div style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>Target Threshold</div>
              <div style={{ fontSize: "0.8rem", fontWeight: 600 }}>&gt;{minMatch}% match · Remote</div>
            </div>
          </article>

          <div className="flow-arrow-col" aria-hidden="true">
            <ArrowRight size={18} color={running ? "var(--primary)" : "var(--text-dim)"} />
          </div>

          {/* Stage 2: AI Orchestrator Crew */}
          <article className="orchestrator-hub">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span className={`pulse-dot ${running ? "active" : ""}`} style={{ background: running ? "var(--accent-2)" : "var(--text-dim)" }} />
                <span style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--primary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  2. AI Orchestrator Crew
                </span>
              </div>
              <ArrowRight size={15} color="var(--text-muted)" />
            </div>

            <div className="subagent-grid">
              <div className={`subagent-node ${agentStates.researcher}`}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600, fontSize: "0.84rem" }}>
                    <UserSearch size={15} color="var(--accent)" /> Job Researcher
                  </span>
                  {renderStatusBadge(agentStates.researcher)}
                </div>
                <div className="muted" style={{ fontSize: "0.74rem" }}>
                  Scans Remotive, Arbeitnow &amp; RemoteOK
                </div>
              </div>

              <div className={`subagent-node ${agentStates.profiler}`}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600, fontSize: "0.84rem" }}>
                    <BadgeCheck size={15} color="var(--primary)" /> Personal Profiler
                  </span>
                  {renderStatusBadge(agentStates.profiler)}
                </div>
                <div className="muted" style={{ fontSize: "0.74rem" }}>
                  Maps {(profile?.skills?.primary || ["Python", "AWS"]).slice(0, 2).join(", ")} &amp; stack fit
                </div>
              </div>

              <div className={`subagent-node ${agentStates.strategist}`}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600, fontSize: "0.84rem" }}>
                    <FilePenLine size={15} color="var(--accent-2)" /> Resume Tailor
                  </span>
                  {renderStatusBadge(agentStates.strategist)}
                </div>
                <div className="muted" style={{ fontSize: "0.74rem" }}>
                  Aligns ATS keywords per role
                </div>
              </div>

              <div className={`subagent-node ${agentStates.coach}`}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600, fontSize: "0.84rem" }}>
                    <Mail size={15} color="var(--warn)" /> Cover Letter &amp; Prep
                  </span>
                  {renderStatusBadge(agentStates.coach)}
                </div>
                <div className="muted" style={{ fontSize: "0.74rem" }}>
                  Drafts outreach &amp; job mock problems
                </div>
              </div>
            </div>
          </article>

          <div className="flow-arrow-col" aria-hidden="true">
            <ArrowRight size={18} color={jobs.length > 0 ? "var(--accent-2)" : "var(--text-dim)"} />
          </div>

          {/* Stage 3: Outcomes Ready */}
          <article className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10 }}>
            <div>
              <div style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--accent-2)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>
                3. Outcomes Ready
              </div>
              <h3 style={{ margin: "0 0 8px", fontSize: "0.96rem" }}>Deliverables</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: "0.8rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span className="muted">Matched Roles</span>
                  <strong>{jobs.length}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span className="muted">Tailored Letters</span>
                  <strong>{topMatches.length}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span className="muted">Skill Gap Brief</span>
                  <strong style={{ color: jobs.length > 0 ? "var(--accent-2)" : "var(--text-muted)" }}>
                    {jobs.length > 0 ? "Ready" : "Pending"}
                  </strong>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button className="btn btn-sm" style={{ flex: 1 }} onClick={() => onNavigate("agent")}>
                Jobs <ArrowRight size={12} />
              </button>
              <button className="btn btn-sm" style={{ flex: 1 }} onClick={() => onNavigate("learning")}>
                Mocks <ArrowRight size={12} />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* Agent Controls & Top Tailored Outcomes */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Sliders size={17} color="var(--primary)" />
              Agent Studio Controls
            </h3>
            <span className="muted" style={{ fontSize: "0.76rem" }}>Live tuning</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem", marginBottom: 4 }}>
                <span>Minimum Match Threshold</span>
                <strong style={{ color: "var(--primary)" }}>{minMatch}%</strong>
              </div>
              <input
                type="range"
                min={30}
                max={85}
                step={5}
                value={minMatch}
                onChange={(e) => setMinMatch(Number(e.target.value))}
                style={{ width: "100%", accentColor: "var(--primary)" }}
              />
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem", marginBottom: 4 }}>
                <span>Seniority Positioning Bias (Mid → Staff)</span>
                <strong style={{ color: "var(--accent)" }}>{seniorityBias}%</strong>
              </div>
              <input
                type="range"
                min={40}
                max={100}
                step={5}
                value={seniorityBias}
                onChange={(e) => setSeniorityBias(Number(e.target.value))}
                style={{ width: "100%", accentColor: "var(--accent)" }}
              />
            </div>

            <div className="terminal" style={{ maxHeight: 130 }}>
              {logs.length === 0 ? (
                <div style={{ color: "#938ea1" }}>
                  Agent telemetry idle. Click &ldquo;Launch Multi-Agent Crew&rdquo; above to stream live actions.
                </div>
              ) : (
                logs.slice(-6).map((l) => (
                  <div className="log-line" key={l.id}>
                    <span className="log-agent">[{l.agent}]</span>
                    <span className={`log-msg ${l.level}`}>{l.message}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <CheckCircle2 size={17} color="var(--accent-2)" />
              Top Tailored Outcomes ({topMatches.length})
            </h3>
            <button className="btn btn-sm" onClick={() => onNavigate("agent")}>
              View All Jobs <ArrowRight size={13} />
            </button>
          </div>

          {topMatches.length === 0 ? (
            <div className="muted" style={{ padding: "24px 0", textAlign: "center" }}>
              Launch the Multi-Agent Crew to populate top-matched roles with ready-to-send cover letters.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {topMatches.map((job) => (
                <div
                  key={job.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    padding: "10px 12px",
                    borderRadius: 10,
                    background: "var(--surface-white)",
                    border: "1px solid var(--border-subtle)"
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: "0.88rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {job.title}
                    </div>
                    <div className="muted" style={{ fontSize: "0.76rem" }}>
                      {job.company} · {job.source}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                    <span className="badge green">{job.matchScore}%</span>
                    <button className="btn btn-primary btn-sm" onClick={() => onOpenApplyModal(job)}>
                      Apply
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
