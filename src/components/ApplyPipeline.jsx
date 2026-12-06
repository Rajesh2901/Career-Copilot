import React, { useState } from "react";
import {
  Send,
  Copy,
  Check,
  ExternalLink,
  Trash2,
  Sparkles,
  UserCheck,
  ArrowRight
} from "lucide-react";

const COLUMNS = [
  { key: "Saved", label: "Saved", match: (s) => !s || s === "Saved" || s === "Tailored" },
  { key: "Applied", label: "Applied", match: (s) => s === "Applied" },
  { key: "Interviewing", label: "Interviewing / Offer", match: (s) => s === "Interviewing" || s === "Offer" }
];

const NEXT_STAGE = {
  Saved: "Applied",
  Tailored: "Applied",
  Applied: "Interviewing",
  Interviewing: "Offer"
};

export default function ApplyPipeline({
  profile,
  applications,
  onUpdateStatus,
  onDeleteApplication,
  onOpenApplyModal
}) {
  const [copiedKey, setCopiedKey] = useState(null);

  const copyField = async (key, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // ignore
    }
  };

  const quickFields = profile
    ? [
        { key: "name", label: "Full Name", value: profile.name },
        { key: "email", label: "Email", value: profile.email },
        { key: "phone", label: "Phone", value: profile.phone },
        { key: "linkedin", label: "LinkedIn", value: `https://${profile.linkedin}` },
        { key: "location", label: "Location", value: profile.location },
        { key: "role", label: "Current Role", value: profile.currentRole }
      ]
    : [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Quick-Fill Profile Bar */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <UserCheck size={18} color="var(--accent-2)" />
            1-Click Quick-Fill Snippets for Online Job Portals
          </h2>
          <span className="badge green">Instant Copy</span>
        </div>

        <div className="grid-3">
          {quickFields.map((f) => (
            <div
              key={f.key}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                padding: "9px 12px",
                borderRadius: 8,
                background: "var(--bg-card-inner)"
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: "0.72rem", color: "var(--text-dim)" }}>{f.label}</div>
                <div
                  style={{
                    fontSize: "0.82rem",
                    fontWeight: 500,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap"
                  }}
                >
                  {f.value}
                </div>
              </div>
              <button className="btn btn-sm" onClick={() => copyField(f.key, f.value)}>
                {copiedKey === f.key ? <Check size={13} color="var(--accent-2)" /> : <Copy size={13} />}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 3-Column Kanban Pipeline (Matches application_pipeline.html) */}
      <div className="grid-3">
        {COLUMNS.map((col) => {
          const items = applications.filter((a) => col.match(a.status));
          return (
            <div
              key={col.key}
              className="card"
              style={{ display: "flex", flexDirection: "column", gap: 12, minHeight: 280 }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "var(--text-muted)"
                  }}
                >
                  {col.label}
                </span>
                <span className="badge">{items.length}</span>
              </div>

              {items.length === 0 ? (
                <div className="muted" style={{ fontSize: "0.8rem", padding: "24px 0", textAlign: "center" }}>
                  No applications in {col.label}.
                </div>
              ) : (
                items.map((app) => {
                  const st = app.status || "Saved";
                  const nextSt = NEXT_STAGE[st];
                  return (
                    <div
                      key={app.id}
                      style={{
                        padding: 14,
                        borderRadius: 10,
                        background: "var(--bg-card-inner)",
                        display: "flex",
                        flexDirection: "column",
                        gap: 8
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                        <span className="badge green">{app.matchScore || 75}% Match</span>
                        <span className="muted" style={{ fontSize: "0.74rem" }}>{st}</span>
                      </div>

                      <div>
                        <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{app.title}</div>
                        <div className="muted" style={{ fontSize: "0.78rem" }}>
                          {app.company} · {app.source}
                        </div>
                      </div>

                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                        {nextSt && (
                          <button
                            className="btn btn-sm"
                            style={{ flex: 1 }}
                            onClick={() => onUpdateStatus(app, nextSt)}
                          >
                            Mark {nextSt} <ArrowRight size={12} />
                          </button>
                        )}
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => onOpenApplyModal(app)}
                          title="Edit cover letter & open portal"
                        >
                          <Sparkles size={12} /> Tailor
                        </button>
                        <a
                          className="btn btn-sm"
                          href={/^https?:\/\//i.test(app.url || "") ? app.url : "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open portal"
                        >
                          <ExternalLink size={12} />
                        </a>
                        <button
                          className="btn btn-sm"
                          onClick={() => onDeleteApplication(app.id)}
                          title="Remove"
                        >
                          <Trash2 size={12} color="var(--danger)" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
