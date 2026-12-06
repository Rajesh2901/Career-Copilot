# Career Copilot Studio — Multi-Agent Job Hunting & Engineering Prep Platform

A full-stack **Material 3** job application, resume intelligence, live job scraping, and engineering prep platform built with **React + Vite + Framer Motion** and **Node.js + Express**.

## Core Capabilities
1. **Multi-Agent Command Center:** Goal-first prompt orchestration coordinating 4 sub-agents (*Job Researcher*, *Personal Profiler*, *Resume Tailor*, *Cover Letter & Prep*) with live SSE telemetry.
2. **Live Job Scraper (`Remotive`, `Arbeitnow`, `RemoteOK`):** Real-time job aggregation with skill-match scoring (`0–98%`), seniority inference, remote filtering, and job-specific mock problem generation.
3. **Dynamic Resume Analyzer & AI Rewriter:** Upload `.pdf`, `.docx`, `.txt`, or `.md` resumes (or paste text) to dynamically recompute ATS readiness scores, red-flag fixes, 6-week learning roadmaps, and explainable bullet rewrites (built-in engine + optional Gemini/OpenAI API key support).
4. **Saved Resumes & Dynamic Portfolio:** Auto-generates an interactive engineering portfolio from your active resume with 1-click HTML export and Markdown copy.
5. **Application Pipeline (Kanban):** 3-column Kanban board (*Saved* → *Applied* → *Interviewing / Offer*) with editable tailored cover letters and 1-click quick-fill snippets.
6. **Skill Practice & System Design Prep:** Persistent resume-based learning tracker, job-specific mock problems for every scraped listing, live Codeforces coding challenges, and interactive technical MCQs.

## Portal Security
- **AES-256-GCM Encryption at Rest** for uploaded resumes (`server/security.js`, key stored locally in `data/.secret.key`, excluded from Git).
- **PII Redaction** before optional external LLM calls.
- **Security Headers & Guards:** `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, strict CORS origin allowlist, CSRF origin validation, sliding-window rate limiting, and `https://` URL validation.

## Local Setup & Run
```bash
npm install
npm run dev
```
- Frontend UI: `http://localhost:5173`
- Backend API: `http://localhost:3001`
