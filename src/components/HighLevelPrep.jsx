import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  GraduationCap,
  CheckCircle2,
  Circle,
  BrainCircuit,
  Eye,
  EyeOff,
  Award
} from "lucide-react";

export default function HighLevelPrep({
  roadmap,
  mockQuestions,
  completedTopics,
  mockScores,
  onToggleTopic,
  onRateMock
}) {
  const [selectedQId, setSelectedQId] = useState(mockQuestions?.[0]?.id || "q1");
  const [userDrafts, setUserDrafts] = useState({});
  const [revealed, setRevealed] = useState({});

  if (!roadmap || !mockQuestions) return null;

  const totalTopics = roadmap.reduce((acc, w) => acc + w.topics.length, 0);
  const doneCount = Object.values(completedTopics).filter(Boolean).length;
  const pct = totalTopics > 0 ? Math.round((doneCount / totalTopics) * 100) : 0;

  const activeQ = mockQuestions.find((q) => q.id === selectedQId) || mockQuestions[0];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Prep Readiness Header */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <GraduationCap size={20} color="#a78bfa" />
              High-Level Resource Prep Hub (Senior / Staff Backend Track)
            </h2>
            <p className="muted" style={{ margin: "4px 0 0" }}>
              Tailored to upgrade your 4+ years of Tata Communications microservices &amp; telecom experience into
              tier-1 Python, Distributed Systems, and System Design mastery.
            </p>
          </div>
          <div style={{ textAlign: "right", minWidth: 130 }}>
            <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#34d399" }}>{pct}%</div>
            <div className="muted" style={{ fontSize: "0.78rem" }}>
              {doneCount}/{totalTopics} topics mastered
            </div>
          </div>
        </div>
        <div className="progress-track">
          <motion.div
            className="progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>

      {/* 6-Week Interactive Roadmap */}
      <div className="grid-2">
        {roadmap.map((week, wIdx) => {
          const weekDone = week.topics.filter((t) => completedTopics[t.id]).length;
          return (
            <motion.div
              className="card"
              key={week.week}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: wIdx * 0.05 }}
            >
              <div className="card-header">
                <div>
                  <span className="badge purple" style={{ marginBottom: 6 }}>
                    Week {week.week}
                  </span>
                  <h3 style={{ margin: 0, fontSize: "1rem" }}>{week.title}</h3>
                </div>
                <span className={`badge ${weekDone === week.topics.length ? "green" : "blue"}`}>
                  {weekDone}/{week.topics.length}
                </span>
              </div>
              <p className="muted" style={{ margin: "0 0 12px", fontSize: "0.82rem" }}>
                {week.goal}
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {week.topics.map((topic) => {
                  const isDone = Boolean(completedTopics[topic.id]);
                  return (
                    <motion.div
                      key={topic.id}
                      whileTap={{ scale: 0.99 }}
                      className={`checklist-item ${isDone ? "done" : ""}`}
                      onClick={() => onToggleTopic(topic.id)}
                    >
                      {isDone ? (
                        <CheckCircle2 size={17} color="#34d399" style={{ flexShrink: 0, marginTop: 2 }} />
                      ) : (
                        <Circle size={17} color="#64748b" style={{ flexShrink: 0, marginTop: 2 }} />
                      )}
                      <span
                        style={{
                          fontSize: "0.83rem",
                          lineHeight: 1.4,
                          textDecoration: isDone ? "line-through" : "none"
                        }}
                      >
                        {topic.label}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Interactive Mock Interview Simulator */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <BrainCircuit size={19} color="#38bdf8" />
            Domain-Anchored Senior Mock Interview Simulator
          </h3>
          <span className="badge blue">
            {Object.keys(mockScores).length}/{mockQuestions.length} Practiced
          </span>
        </div>

        <div className="tag-row" style={{ marginBottom: 16 }}>
          {mockQuestions.map((q, idx) => {
            const rating = mockScores[q.id];
            return (
              <button
                key={q.id}
                className={`btn btn-sm ${selectedQId === q.id ? "btn-primary" : ""}`}
                onClick={() => setSelectedQId(q.id)}
              >
                Q{idx + 1}: {q.category}
                {rating ? ` (${rating})` : ""}
              </button>
            );
          })}
        </div>

        {activeQ && (
          <motion.div
            key={activeQ.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            style={{
              padding: 16,
              borderRadius: 12,
              background: "var(--surface-white)",
              border: "1px solid var(--border-subtle)"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span className="badge purple">{activeQ.category}</span>
              <span className="badge amber">{activeQ.difficulty}</span>
            </div>

            <h4 style={{ margin: "0 0 12px", fontSize: "1.02rem", lineHeight: 1.45 }}>
              {activeQ.question}
            </h4>

            <textarea
              className="textarea"
              rows={4}
              placeholder="Draft your spoken/whiteboard answer here before revealing the Senior rubric..."
              value={userDrafts[activeQ.id] || ""}
              onChange={(e) =>
                setUserDrafts((prev) => ({ ...prev, [activeQ.id]: e.target.value }))
              }
              style={{ marginBottom: 12 }}
            />

            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
              <button
                className="btn btn-sm"
                onClick={() =>
                  setRevealed((prev) => ({ ...prev, [activeQ.id]: !prev[activeQ.id] }))
                }
              >
                {revealed[activeQ.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                {revealed[activeQ.id] ? "Hide Rubric & Model Answer" : "Reveal Rubric & Model Answer"}
              </button>

              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <span className="muted" style={{ fontSize: "0.78rem" }}>
                  <Award size={13} style={{ verticalAlign: "middle", marginRight: 4 }} />
                  Self-Rate:
                </span>
                {["Needs Work", "Good", "Staff-Ready"].map((level) => (
                  <button
                    key={level}
                    className={`btn btn-sm ${mockScores[activeQ.id] === level ? "btn-primary" : ""}`}
                    onClick={() => onRateMock(activeQ.id, level)}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <AnimatePresence>
              {revealed[activeQ.id] && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25 }}
                  style={{ overflow: "hidden", marginTop: 14, display: "flex", flexDirection: "column", gap: 12 }}
                >
                  <div className="diff-box" style={{ borderLeft: "3px solid var(--accent)" }}>
                    <strong style={{ fontSize: "0.82rem", color: "var(--accent)", display: "block", marginBottom: 6 }}>
                      Interviewer Rubric (What High-Level Evaluators Listen For):
                    </strong>
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: "0.83rem", lineHeight: 1.55 }}>
                      {activeQ.rubric.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="diff-box diff-after">
                    <strong style={{ fontSize: "0.82rem", color: "var(--accent-2)", display: "block", marginBottom: 6 }}>
                      Model High-Level Answer:
                    </strong>
                    <div style={{ fontSize: "0.84rem", lineHeight: 1.55 }}>{activeQ.modelAnswer}</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
