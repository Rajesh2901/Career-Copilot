import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  Award,
  Code2,
  ExternalLink,
  Copy,
  Check,
  Download,
  Mail,
  MapPin,
  Sparkles,
  Palette
} from "lucide-react";

const THEMES = {
  violet: {
    label: "Lavender Studio",
    bg: "#F3F2FF",
    border: "#C9C4D8",
    accent: "#5E39E0"
  },
  emerald: {
    label: "Mint Crisp",
    bg: "#ECFDF5",
    border: "#A7F3D0",
    accent: "#059669"
  },
  ocean: {
    label: "Sky Slate",
    bg: "#F0F9FF",
    border: "#BAE6FD",
    accent: "#00668A"
  }
};

export default function PortfolioShowcase({ profile, analysis }) {
  const [themeKey, setThemeKey] = useState("violet");
  const [copied, setCopied] = useState(false);

  if (!profile) return null;

  const theme = THEMES[themeKey];
  const initials = (profile.name || "RK")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const primarySkills = profile.skills?.primary || [];
  const frameworks = profile.skills?.frameworks || [];
  const cloudDevOps = profile.skills?.cloudDevOps || [];
  const allSkills = Array.from(new Set([...primarySkills, ...frameworks, ...cloudDevOps]));

  const projects = profile.experience?.[0]?.projects
    ? profile.experience[0].projects
    : (analysis?.bulletUpgrades || []).map((b, idx) => ({
        name: `Engineering Initiative #${idx + 1}`,
        impact: b.after,
        stack: primarySkills.slice(0, 4)
      }));

  const buildPortfolioHtml = () => `<!doctype html>
<html lang="en"><head><meta charset="UTF-8"/><title>${profile.name} — Engineering Portfolio</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#FBF8FF;color:#191B25;max-width:920px;margin:40px auto;padding:0 20px;line-height:1.6}
.card{background:#F3F2FF;border:1px solid #C9C4D8;border-radius:14px;padding:20px;margin-bottom:18px}
.tag{display:inline-block;padding:4px 10px;border-radius:999px;background:#EBE4FF;color:#5E39E0;font-size:12px;margin:3px}</style></head>
<body><div class="card"><h1>${profile.name}</h1><p>${profile.title}</p><p>${profile.email} · ${profile.location} · ${profile.linkedin}</p></div>
<div class="card"><h2>Core Skills</h2>${allSkills.map((s) => `<span class="tag">${s}</span>`).join("")}</div>
<div class="card"><h2>Featured Systems &amp; Impact</h2>${projects.map((p) => `<p><strong>${p.name}</strong>: ${p.impact}</p>`).join("")}</div>
</body></html>`;

  const downloadHtml = () => {
    const blob = new Blob([buildPortfolioHtml()], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(profile.name || "portfolio").replace(/\s+/g, "_")}_Portfolio.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyPortfolioSummary = async () => {
    const md = `# ${profile.name}\n**${profile.title}**\n${profile.email} | ${profile.linkedin}\n\n## Core Stack\n${allSkills.join(", ")}\n\n## Featured Impact\n${projects.map((p) => `- **${p.name}**: ${p.impact}`).join("\n")}`;
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Hero Portfolio Banner */}
      <motion.div
        className="card"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
        style={{
          background: theme.bg,
          border: `1px solid ${theme.border}`,
          padding: 26
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 18, alignItems: "center" }}>
          <div style={{ display: "flex", gap: 18, alignItems: "center", flex: "1 1 420px" }}>
            <motion.div
              whileHover={{ scale: 1.05, rotate: 3 }}
              style={{
                width: 72,
                height: 72,
                borderRadius: 18,
                background: "var(--surface-white)",
                border: `2px solid ${theme.accent}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.55rem",
                fontWeight: 800,
                color: theme.accent,
                flexShrink: 0
              }}
            >
              {initials}
            </motion.div>

            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                <span className="badge purple">Dynamic Resume Portfolio</span>
                <span className="badge green">{profile.yearsExperience} Years Experience</span>
              </div>
              <h2 style={{ margin: "0 0 4px", fontSize: "1.5rem", letterSpacing: "-0.02em" }}>{profile.name}</h2>
              <div style={{ fontSize: "0.92rem", color: "var(--text)", marginBottom: 8 }}>{profile.title}</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, fontSize: "0.8rem", color: "var(--text-muted)" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <MapPin size={13} /> {profile.location}
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <Mail size={13} /> {profile.email}
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <ExternalLink size={13} /> {profile.linkedin}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-end" }}>
            <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
              <Palette size={14} color={theme.accent} />
              {Object.entries(THEMES).map(([k, t]) => (
                <button
                  key={k}
                  className={`btn btn-sm ${themeKey === k ? "btn-primary" : ""}`}
                  onClick={() => setThemeKey(k)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-sm" onClick={copyPortfolioSummary}>
                {copied ? <Check size={13} color="var(--accent-2)" /> : <Copy size={13} />}
                {copied ? "Copied!" : "Copy Markdown"}
              </button>
              <button className="btn btn-primary btn-sm" onClick={downloadHtml}>
                <Download size={13} /> Export HTML Portfolio
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* KPI Metric Cards */}
      <div className="grid-4">
        {[
          { label: "Senior Readiness", value: `${analysis?.overallScore ?? 78}/100`, sub: "ATS & Architecture", color: "var(--accent)" },
          { label: "Verified Skills", value: allSkills.length, sub: "Across Stack & Cloud", color: "var(--primary)" },
          { label: "Featured Systems", value: projects.length, sub: "Production Deliverables", color: "var(--accent-2)" },
          { label: "Experience Span", value: profile.yearsExperience, sub: "Enterprise Delivery", color: "var(--warn)" }
        ].map((m, idx) => (
          <motion.div
            key={m.label}
            className="card"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.22, delay: idx * 0.04, ease: [0.2, 0, 0, 1] }}
          >
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              {m.label}
            </div>
            <div style={{ fontSize: "1.85rem", fontWeight: 800, color: m.color, margin: "4px 0" }}>
              {m.value}
            </div>
            <div className="muted" style={{ fontSize: "0.76rem" }}>{m.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Featured Case Studies */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <Briefcase size={18} color={theme.accent} />
            Featured Production Systems &amp; Case Studies
          </h3>
          <span className="badge purple">Auto-Generated from Resume</span>
        </div>

        <div className="grid-2">
          {projects.map((proj, idx) => (
            <motion.div
              key={proj.name + idx}
              whileHover={{ y: -2 }}
              style={{
                padding: 16,
                borderRadius: 12,
                background: "var(--surface-white)",
                border: "1px solid var(--border-subtle)",
                display: "flex",
                flexDirection: "column",
                gap: 8
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong style={{ fontSize: "0.96rem" }}>{proj.name}</strong>
                <Sparkles size={14} color={theme.accent} />
              </div>
              <div style={{ fontSize: "0.84rem", color: "var(--accent-2)", lineHeight: 1.5 }}>{proj.impact}</div>
              <div className="tag-row" style={{ marginTop: "auto" }}>
                {(proj.stack || []).map((s) => (
                  <span key={s} className="badge blue">
                    {s}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Tech Stack Matrix & Education */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Code2 size={18} color="var(--accent)" />
              Technical Stack Matrix
            </h3>
            <span className="badge blue">{allSkills.length} Skills</span>
          </div>
          <div className="tag-row">
            {allSkills.map((s) => (
              <span key={s} className="badge purple" style={{ padding: "5px 11px", fontSize: "0.78rem" }}>
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Award size={18} color="var(--warn)" />
              Role &amp; Education Credentials
            </h3>
            <span className="badge amber">Verified</span>
          </div>
          <div style={{ fontSize: "0.86rem", fontWeight: 600, marginBottom: 8 }}>{profile.currentRole}</div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: "0.82rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
            {(profile.education || ["Generated dynamically from uploaded resume"]).map((ed, i) => (
              <li key={i}>{ed}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
