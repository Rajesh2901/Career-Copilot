import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutGrid,
  Compass,
  FileText,
  FolderOpen,
  Send,
  Code2,
  DraftingCompass,
  FileUp,
  Cpu,
  ShieldCheck,
  X,
  Copy,
  Check,
  ExternalLink,
  Upload,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import AgentCommandCenter from "./components/AgentCommandCenter.jsx";
import ResumeAnalyzer from "./components/ResumeAnalyzer.jsx";
import LiveJobAgent from "./components/LiveJobAgent.jsx";
import ApplyPipeline from "./components/ApplyPipeline.jsx";
import HighLevelPrep from "./components/HighLevelPrep.jsx";
import LearningAndPracticeHub from "./components/LearningAndPracticeHub.jsx";
import PortfolioShowcase from "./components/PortfolioShowcase.jsx";

const NAV_GROUPS = [
  {
    group: "AI Agent Studio",
    items: [
      { id: "command", label: "Command Center", icon: LayoutGrid },
      { id: "agent", label: "Job Scraper", icon: Compass }
    ]
  },
  {
    group: "Career Assets",
    items: [
      { id: "resume", label: "Resume Analyzer", icon: FileText },
      { id: "portfolio", label: "Saved Resumes", icon: FolderOpen },
      { id: "pipeline", label: "Application Pipeline", icon: Send }
    ]
  },
  {
    group: "Seniority & Prep",
    items: [
      { id: "learning", label: "Skill Practice", icon: Code2 },
      { id: "prep", label: "System Design Prep", icon: DraftingCompass }
    ]
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState("command");
  const [resumeData, setResumeData] = useState({
    profile: null,
    analysis: null,
    roadmap: null,
    mockQuestions: null
  });
  const [jobs, setJobs] = useState([]);
  const [logs, setLogs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [completedTopics, setCompletedTopics] = useState({});
  const [mockScores, setMockScores] = useState({});
  const [learningTracker, setLearningTracker] = useState({});
  const [selectedMockJobId, setSelectedMockJobId] = useState(null);
  const [applyModalJob, setApplyModalJob] = useState(null);
  const [modalCoverLetter, setModalCoverLetter] = useState("");
  const [copiedModal, setCopiedModal] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [resumeModalOpen, setResumeModalOpen] = useState(false);
  const [pastedResumeText, setPastedResumeText] = useState("");
  const [resumeModalNotice, setResumeModalNotice] = useState("");
  const [uploadingResume, setUploadingResume] = useState(false);

  const addToast = (message, type = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setApplyModalJob(null);
        setResumeModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    fetch("/api/resume")
      .then((r) => r.json())
      .then(setResumeData)
      .catch(() => {});

    fetch("/api/applications")
      .then((r) => r.json())
      .then((d) => setApplications(d.applications || []))
      .catch(() => {});

    fetch("/api/prep/progress")
      .then((r) => r.json())
      .then((d) => {
        setCompletedTopics(d.completedTopics || {});
        setMockScores(d.mockScores || {});
        setLearningTracker(d.learningTracker || {});
      })
      .catch(() => {});
  }, []);

  const saveApplication = async (job, statusOverride) => {
    const existing = applications.find((a) => a.id === job.id);
    const payload = {
      ...job,
      status: statusOverride || existing?.status || "Saved"
    };
    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.applications) setApplications(data.applications);
  };

  const deleteApplication = async (id) => {
    const res = await fetch(`/api/applications/${encodeURIComponent(id)}`, {
      method: "DELETE"
    });
    const data = await res.json();
    if (data.applications) setApplications(data.applications);
  };

  const openApplyModal = (job) => {
    setApplyModalJob(job);
    setModalCoverLetter(job.tailoredCoverLetter || "");
    setCopiedModal(false);
  };

  const copyCoverLetter = async () => {
    try {
      await navigator.clipboard.writeText(modalCoverLetter);
      setCopiedModal(true);
      setTimeout(() => setCopiedModal(false), 1600);
    } catch {
      // ignore
    }
  };

  const handleToggleTopic = async (topicId) => {
    const next = { ...completedTopics, [topicId]: !completedTopics[topicId] };
    setCompletedTopics(next);
    await fetch("/api/prep/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completedTopics: next })
    });
  };

  const handleRateMock = async (qId, level) => {
    const next = { ...mockScores, [qId]: level };
    setMockScores(next);
    await fetch("/api/prep/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mockScores: next })
    });
  };

  const handleUpdateLearningTracker = async (resourceId, status) => {
    const next = { ...learningTracker, [resourceId]: status };
    setLearningTracker(next);
    await fetch("/api/prep/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ learningTracker: next })
    });
  };

  const handleResumeUpload = async (file) => {
    if (!file) return;
    setUploadingResume(true);
    setResumeModalNotice("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/v1/resumes/upload", {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      if (!res.ok) {
        setResumeModalNotice(data.error || "Could not extract text from file. Paste your resume text below.");
        setResumeModalOpen(true);
        addToast("Scanned/image PDF detected — paste your resume text in the modal.", "warn");
        return null;
      }
      setResumeData({
        isCustom: true,
        profile: data.profile,
        analysis: data.analysis,
        roadmap: data.roadmap,
        mockQuestions: data.mockQuestions
      });
      setResumeModalOpen(false);
      addToast(`Loaded "${data.profile?.name}" (${data.algorithm} encrypted). All modules updated!`, "success");
      return data;
    } finally {
      setUploadingResume(false);
    }
  };

  const handleResumeTextSubmit = async () => {
    if (pastedResumeText.trim().length < 40) {
      setResumeModalNotice("Please paste at least 40 characters of your resume text.");
      return;
    }
    setUploadingResume(true);
    setResumeModalNotice("");
    try {
      const res = await fetch("/api/v1/resumes/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: "pasted_resume.txt", content: pastedResumeText })
      });
      const data = await res.json();
      if (!res.ok) {
        setResumeModalNotice(data.error || "Failed to analyze resume text.");
        return;
      }
      setResumeData({
        isCustom: true,
        profile: data.profile,
        analysis: data.analysis,
        roadmap: data.roadmap,
        mockQuestions: data.mockQuestions
      });
      setResumeModalOpen(false);
      setPastedResumeText("");
      setActiveTab("resume");
      addToast(`Loaded "${data.profile?.name}" (${data.algorithm} encrypted). All modules updated!`, "success");
    } finally {
      setUploadingResume(false);
    }
  };

  const handleResetResume = async () => {
    const res = await fetch("/api/v1/resumes/reset", { method: "POST" });
    const data = await res.json();
    setResumeData(data);
    addToast("Restored default profile (Rajesh Kannan).", "success");
  };

  const appliedCount = applications.filter((a) =>
    ["Applied", "Interviewing", "Offer"].includes(a.status)
  ).length;

  return (
    <>
      <div className="ambient-bg" aria-hidden="true">
        <div className="ambient-orb one" />
        <div className="ambient-orb two" />
        <div className="ambient-orb three" />
      </div>

      <div className="studio-layout">
        {/* Left Studio Sidebar (Inspired by Reference 3) */}
        <aside className="studio-sidebar">
          <div className="brand">
            <motion.div
              className="brand-icon"
              whileHover={{ rotate: 8, scale: 1.06 }}
              transition={{ type: "spring", stiffness: 320, damping: 18 }}
            >
              <Cpu size={20} />
            </motion.div>
            <div>
              <h1>Career Copilot</h1>
              <p>Multi-Agent Studio</p>
            </div>
          </div>

          {NAV_GROUPS.map((grp) => (
            <div key={grp.group}>
              <div className="sidebar-section-label">{grp.group}</div>
              <div className="sidebar-nav">
                {grp.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      className={`sidebar-item ${isActive ? "active" : ""}`}
                      onClick={() => setActiveTab(item.id)}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="sidebarActivePill"
                          className="sidebar-active-pill"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        />
                      )}
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
                        <Icon size={16} />
                        {item.label}
                      </span>
                      {item.id === "agent" && jobs.length > 0 && (
                        <span className="badge blue">{jobs.length}</span>
                      )}
                      {item.id === "pipeline" && applications.length > 0 && (
                        <span className="badge green">{applications.length}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="sidebar-footer-card">
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span className="pulse-dot active" />
              <strong style={{ fontSize: "0.84rem" }}>
                {resumeData.profile?.name || "Rajesh Kannan"}
              </strong>
            </div>
            <div className="muted" style={{ fontSize: "0.74rem", lineHeight: 1.45, marginBottom: 10 }}>
              {resumeData.profile?.yearsExperience || "4+"} yrs ·{" "}
              {(resumeData.profile?.skills?.primary || ["Python", "Node.js", "AWS"]).slice(0, 3).join(" · ")}
              <br />
              {resumeData.isCustom ? "Dynamic Uploaded Resume" : "Default Profile Active"}
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button
                className="btn btn-sm"
                style={{ flex: 1, fontSize: "0.76rem" }}
                onClick={() => {
                  setResumeModalNotice("");
                  setResumeModalOpen(true);
                }}
              >
                <FileUp size={14} /> Update Resume
              </button>
              {resumeData.isCustom && (
                <button
                  className="btn btn-sm"
                  style={{ fontSize: "0.74rem" }}
                  onClick={handleResetResume}
                >
                  Reset
                </button>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 10, paddingTop: 8, borderTop: "1px solid var(--border-subtle)", fontSize: "0.7rem", color: "var(--accent-2)" }}>
              <ShieldCheck size={13} />
              <span>Portal Secured · AES-256 · CSP</span>
            </div>
          </div>
        </aside>

        {/* Main Studio Workspace */}
        <div className="studio-main">
          {activeTab !== "command" && (
            <motion.header
              className="topbar"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            >
              <div>
                <div style={{ fontSize: "0.72rem", color: "var(--primary)", fontWeight: 600 }}>
                  ACTIVE WORKSPACE
                </div>
                <div style={{ fontSize: "1.08rem", fontWeight: 700 }}>
                  {NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label}
                </div>
              </div>

              <div className="topbar-stats">
                <div className="stat-pill">
                  Live Jobs: <strong>{jobs.length}</strong>
                </div>
                <div className="stat-pill">
                  Applied: <strong>{appliedCount}</strong>
                </div>
              </div>
            </motion.header>
          )}

          <main>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
              >
                {activeTab === "command" && (
                  <AgentCommandCenter
                    jobs={jobs}
                    setJobs={setJobs}
                    logs={logs}
                    setLogs={setLogs}
                    profile={resumeData.profile}
                    analysis={resumeData.analysis}
                    applications={applications}
                    learningTracker={learningTracker}
                    onNavigate={setActiveTab}
                    onOpenApplyModal={openApplyModal}
                  />
                )}

                {activeTab === "resume" && (
                  <ResumeAnalyzer
                    profile={resumeData.profile}
                    analysis={resumeData.analysis}
                    isCustom={resumeData.isCustom}
                    onUploadResume={handleResumeUpload}
                    onResetResume={handleResetResume}
                  />
                )}

                {activeTab === "portfolio" && (
                  <PortfolioShowcase
                    profile={resumeData.profile}
                    analysis={resumeData.analysis}
                  />
                )}

                {activeTab === "agent" && (
                  <LiveJobAgent
                    jobs={jobs}
                    setJobs={setJobs}
                    logs={logs}
                    setLogs={setLogs}
                    applications={applications}
                    onSaveApplication={saveApplication}
                    onOpenApplyModal={openApplyModal}
                    onOpenJobMockPrep={(jobId) => {
                      setSelectedMockJobId(jobId);
                      setActiveTab("learning");
                    }}
                  />
                )}

                {activeTab === "pipeline" && (
                  <ApplyPipeline
                    profile={resumeData.profile}
                    applications={applications}
                    onUpdateStatus={saveApplication}
                    onDeleteApplication={deleteApplication}
                    onOpenApplyModal={openApplyModal}
                  />
                )}

                {activeTab === "learning" && (
                  <LearningAndPracticeHub
                    jobs={jobs}
                    profile={resumeData.profile}
                    learningTracker={learningTracker}
                    onUpdateLearningTracker={handleUpdateLearningTracker}
                    selectedMockJobId={selectedMockJobId}
                  />
                )}

                {activeTab === "prep" && (
                  <HighLevelPrep
                    roadmap={resumeData.roadmap}
                    mockQuestions={resumeData.mockQuestions}
                    completedTopics={completedTopics}
                    mockScores={mockScores}
                    onToggleTopic={handleToggleTopic}
                    onRateMock={handleRateMock}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Global Toast Notifications */}
      <div className="toast-container">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              className={`toast ${t.type}`}
              initial={{ opacity: 0, x: 24, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.95 }}
              transition={{ duration: 0.22 }}
            >
              {t.type === "warn" || t.type === "error" ? (
                <AlertTriangle size={16} color="var(--warn)" style={{ flexShrink: 0, marginTop: 2 }} />
              ) : (
                <CheckCircle2 size={16} color="var(--accent-2)" style={{ flexShrink: 0, marginTop: 2 }} />
              )}
              <span>{t.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Upload or Paste Resume Modal (Zero Native Alerts) */}
      <AnimatePresence>
        {resumeModalOpen && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setResumeModalOpen(false)}
          >
            <motion.div
              className="modal-panel"
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="card-header">
                <div>
                  <h3 style={{ margin: "0 0 4px", fontSize: "1.15rem" }}>
                    Upload or Paste Resume (AES-256-GCM Encrypted)
                  </h3>
                  <div className="muted" style={{ fontSize: "0.82rem" }}>
                    Dynamically updates ATS Analysis, Portfolio, Live Job Matching, Learning Tracker &amp; Prep Hub.
                  </div>
                </div>
                <button className="btn btn-sm" onClick={() => setResumeModalOpen(false)}>
                  <X size={16} />
                </button>
              </div>

              {resumeModalNotice && (
                <div
                  style={{
                    padding: "10px 13px",
                    borderRadius: 10,
                    background: "var(--warn-container)",
                    border: "1px solid var(--warn)",
                    color: "var(--warn)",
                    fontSize: "0.82rem",
                    marginBottom: 14,
                    display: "flex",
                    alignItems: "center",
                    gap: 8
                  }}
                >
                  <AlertTriangle size={15} style={{ flexShrink: 0 }} />
                  <span>{resumeModalNotice}</span>
                </div>
              )}

              <label className="dropzone" style={{ display: "block", marginBottom: 16 }}>
                <Upload size={22} color="var(--primary)" style={{ marginBottom: 6 }} />
                <div style={{ fontWeight: 600, fontSize: "0.9rem", marginBottom: 3 }}>
                  {uploadingResume ? "Parsing & Encrypting..." : "Click to choose .PDF, .DOCX, .TXT, or .MD file"}
                </div>
                <div className="muted" style={{ fontSize: "0.76rem" }}>
                  Text-based PDFs &amp; DOCX are parsed automatically. Encrypted at rest with AES-256-GCM.
                </div>
                <input
                  type="file"
                  accept=".pdf,.docx,.txt,.md"
                  hidden
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const ok = await handleResumeUpload(f);
                      if (ok) setActiveTab("resume");
                    }
                  }}
                />
              </label>

              <div style={{ fontSize: "0.82rem", fontWeight: 600, marginBottom: 6 }}>
                Or Paste Resume Text Directly (Recommended for Scanned/Image PDFs):
              </div>
              <textarea
                className="textarea"
                rows={8}
                placeholder="Paste your full resume text here..."
                value={pastedResumeText}
                onChange={(e) => setPastedResumeText(e.target.value)}
                style={{ marginBottom: 14 }}
              />

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                <button className="btn btn-sm" onClick={() => setResumeModalOpen(false)}>
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  disabled={uploadingResume}
                  onClick={handleResumeTextSubmit}
                >
                  {uploadingResume ? "Analyzing..." : "Analyze & Update All Modules"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Human-in-the-Loop Prepare & Apply Modal */}
      <AnimatePresence>
        {applyModalJob && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setApplyModalJob(null)}
          >
            <motion.div
              className="modal-panel"
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="card-header">
                <div>
                  <h3 style={{ margin: "0 0 4px", fontSize: "1.15rem" }}>{applyModalJob.title}</h3>
                  <div className="muted" style={{ fontSize: "0.84rem" }}>
                    {applyModalJob.company} · {applyModalJob.location} ·{" "}
                    <strong style={{ color: "var(--accent-2)" }}>{applyModalJob.matchScore}% Match</strong>
                  </div>
                </div>
                <button className="btn btn-sm" onClick={() => setApplyModalJob(null)}>
                  <X size={16} />
                </button>
              </div>

              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: "0.82rem", fontWeight: 600, marginBottom: 6 }}>
                  Tailored Cover Letter / Application Note (Editable)
                </div>
                <textarea
                  className="textarea"
                  rows={12}
                  value={modalCoverLetter}
                  onChange={(e) => setModalCoverLetter(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button className="btn btn-sm" onClick={copyCoverLetter}>
                    {copiedModal ? <Check size={14} color="var(--accent-2)" /> : <Copy size={14} />}
                    {copiedModal ? "Copied Cover Letter!" : "Copy Cover Letter"}
                  </button>

                  <button
                    className="btn btn-sm"
                    onClick={async () => {
                      await saveApplication(
                        { ...applyModalJob, tailoredCoverLetter: modalCoverLetter },
                        "Tailored"
                      );
                    }}
                  >
                    Save as Tailored
                  </button>
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <a
                    className="btn btn-primary"
                    href={/^https?:\/\//i.test(applyModalJob.url || "") ? applyModalJob.url : "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      saveApplication(
                        { ...applyModalJob, tailoredCoverLetter: modalCoverLetter },
                        "Applied"
                      );
                    }}
                  >
                    Open Application Portal &amp; Mark Applied <ExternalLink size={15} />
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
