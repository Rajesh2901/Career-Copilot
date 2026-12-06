// Dynamic Resume Parser, ATS Scorer, High-Level Roadmap Generator & Mock Question Builder

const SKILL_CATALOG = [
  { key: "python", label: "Python", weight: 12, category: "backend" },
  { key: "fastapi", label: "FastAPI", weight: 10, category: "backend" },
  { key: "django", label: "Django", weight: 10, category: "backend" },
  { key: "flask", label: "Flask", weight: 8, category: "backend" },
  { key: "node", label: "Node.js", weight: 10, category: "backend" },
  { key: "express", label: "Express", weight: 6, category: "backend" },
  { key: "java", label: "Java", weight: 10, category: "backend" },
  { key: "spring", label: "Spring Boot", weight: 10, category: "backend" },
  { key: "go", label: "Go", weight: 10, category: "backend" },
  { key: "rust", label: "Rust", weight: 10, category: "backend" },
  { key: "typescript", label: "TypeScript", weight: 9, category: "frontend" },
  { key: "javascript", label: "JavaScript", weight: 8, category: "frontend" },
  { key: "react", label: "React", weight: 9, category: "frontend" },
  { key: "next", label: "Next.js", weight: 9, category: "frontend" },
  { key: "postgresql", label: "PostgreSQL", weight: 9, category: "data" },
  { key: "postgres", label: "PostgreSQL", weight: 9, category: "data" },
  { key: "mysql", label: "MySQL", weight: 7, category: "data" },
  { key: "mongodb", label: "MongoDB", weight: 8, category: "data" },
  { key: "redis", label: "Redis", weight: 9, category: "data" },
  { key: "aws", label: "AWS", weight: 11, category: "cloud" },
  { key: "gcp", label: "GCP", weight: 10, category: "cloud" },
  { key: "azure", label: "Azure", weight: 10, category: "cloud" },
  { key: "docker", label: "Docker", weight: 9, category: "cloud" },
  { key: "kubernetes", label: "Kubernetes", weight: 10, category: "cloud" },
  { key: "k8s", label: "Kubernetes", weight: 10, category: "cloud" },
  { key: "terraform", label: "Terraform", weight: 9, category: "cloud" },
  { key: "ci/cd", label: "CI/CD", weight: 8, category: "cloud" },
  { key: "gitlab", label: "GitLab CI/CD", weight: 7, category: "cloud" },
  { key: "github actions", label: "GitHub Actions", weight: 7, category: "cloud" },
  { key: "microservice", label: "Microservices", weight: 9, category: "arch" },
  { key: "kafka", label: "Kafka", weight: 10, category: "arch" },
  { key: "rabbitmq", label: "RabbitMQ", weight: 9, category: "arch" },
  { key: "celery", label: "Celery", weight: 9, category: "arch" },
  { key: "graphql", label: "GraphQL", weight: 8, category: "arch" },
  { key: "rest", label: "REST APIs", weight: 8, category: "arch" },
  { key: "oauth", label: "OAuth/OIDC", weight: 7, category: "sec" },
  { key: "jwt", label: "JWT", weight: 6, category: "sec" },
  { key: "keycloak", label: "Keycloak", weight: 6, category: "sec" },
  { key: "apisix", label: "APISIX", weight: 6, category: "sec" },
  { key: "pytest", label: "Pytest", weight: 8, category: "testing" },
  { key: "jest", label: "Jest", weight: 7, category: "testing" },
  { key: "opentelemetry", label: "OpenTelemetry", weight: 8, category: "obs" },
  { key: "prometheus", label: "Prometheus", weight: 7, category: "obs" },
  { key: "zabbix", label: "Zabbix", weight: 6, category: "obs" },
  { key: "linux", label: "Linux", weight: 6, category: "cloud" }
];

const SENIOR_GAP_CANDIDATES = [
  "Kubernetes",
  "Redis",
  "Kafka",
  "Celery",
  "OpenTelemetry",
  "Pytest",
  "Terraform",
  "Asyncio"
];

export function parseAndAnalyzeResume(rawText = "", filename = "uploaded_resume") {
  const text = rawText.replace(/\r/g, "").trim();
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const lower = text.toLowerCase();

  // Extract Contact Info
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = text.match(/(\+?\d[\d\s\-()]{8,16}\d)/);
  const linkedinMatch = text.match(/(linkedin\.com\/in\/[a-zA-Z0-9\-_]+)/i);
  const expMatch = text.match(/(\d+\+?\s*(?:years?|yrs?))/i);

  const name = lines[0] && lines[0].length < 55 && !lines[0].includes("@")
    ? lines[0].replace(/[^a-zA-Z\s.]/g, "").trim() || "Candidate Profile"
    : "Candidate Profile";

  const currentRole =
    lines.find((l, i) => i > 0 && l.length < 90 && /(engineer|developer|architect|lead|manager|analyst)/i.test(l)) ||
    "Software Engineer";

  // Extract Skills
  const detectedMap = new Map();
  for (const s of SKILL_CATALOG) {
    if (lower.includes(s.key) && !detectedMap.has(s.label)) {
      detectedMap.set(s.label, s);
    }
  }
  const detectedSkills = Array.from(detectedMap.keys());
  const detectedLower = new Set(detectedSkills.map((s) => s.toLowerCase()));

  const gaps = SENIOR_GAP_CANDIDATES.filter((g) => !detectedLower.has(g.toLowerCase())).slice(0, 6);

  // Quantified Metrics & Signals
  const metricMatches = text.match(/\d+%|\$\d+|\d+\+\s*(?:clients|users|services|requests|ms|rps)/gi) || [];
  const hasInProgress = /\(in progress\)|learning|beginner/i.test(text);
  const hasTesting = /(pytest|jest|unit test|integration test|tdd|coverage)/i.test(text);
  const hasObs = /(opentelemetry|prometheus|grafana|datadog|zabbix|tracing)/i.test(text);

  // Score Pillars dynamically
  const impactScore = Math.min(96, 52 + metricMatches.length * 7);
  const stackScore = Math.min(95, 45 + detectedSkills.length * 4 - (hasInProgress ? 10 : 0));
  const cloudScore = Math.min(95, 45 + (detectedLower.has("aws") || detectedLower.has("gcp") || detectedLower.has("azure") ? 20 : 0) + (detectedLower.has("docker") ? 15 : 0) + (detectedLower.has("kubernetes") ? 15 : 0));
  const reliabilityScore = Math.min(94, 48 + (hasTesting ? 20 : 0) + (hasObs ? 20 : 0) + (detectedLower.has("redis") || detectedLower.has("kafka") ? 10 : 0));

  const overallScore = Math.round((impactScore + stackScore + cloudScore + reliabilityScore) / 4);

  const primaryStack = detectedSkills.slice(0, 4).join(" · ") || "Backend & Cloud";
  const targetTier = `Senior ${detectedSkills[0] || "Software"} Engineer (${primaryStack})`;

  const redFlagsAndFixes = [];
  if (hasInProgress) {
    redFlagsAndFixes.push({
      issue: "Found '(in progress)' or 'learning' qualifier on resume",
      severity: "High",
      detail: "ATS filters and hiring managers penalize skills explicitly marked as in-progress.",
      fix: "Remove '(in progress)' tags. Build a small deployed project with unit tests and list the skill cleanly."
    });
  }
  if (metricMatches.length < 3) {
    redFlagsAndFixes.push({
      issue: "Low quantified impact density",
      severity: "High",
      detail: `Only ${metricMatches.length} quantified metric(s) detected. Senior loops expect measurable latency, throughput, or business wins.`,
      fix: "Add concrete numbers (e.g., p95 latency reduction %, RPS handled, CI/CD time saved, or users served) to your top 4 bullets."
    });
  }
  if (!hasTesting) {
    redFlagsAndFixes.push({
      issue: "Missing automated testing signals",
      severity: "Medium",
      detail: "No explicit mention of Pytest, Jest, integration testing, or CI test coverage.",
      fix: "Highlight unit/integration test frameworks and target coverage % in your experience bullets."
    });
  }
  if (gaps.length > 0) {
    redFlagsAndFixes.push({
      issue: `Missing high-level scale keywords (${gaps.slice(0, 3).join(", ")})`,
      severity: "Medium",
      detail: "Senior/Staff backend JDs frequently screen for container orchestration, distributed queues, and observability.",
      fix: `Complete the personalized Learning & Practice Hub modules for ${gaps.slice(0, 3).join(", ")} and add them via real projects.`
    });
  }

  // Extract sample bullets from resume for Before/After upgrades
  const bulletLines = lines
    .filter((l) => l.length > 45 && !/@|linkedin\.com/i.test(l))
    .slice(1, 5);

  const bulletUpgrades = (bulletLines.length > 0 ? bulletLines : [
    "Built backend APIs and services for enterprise applications."
  ]).map((b, idx) => ({
    area: `Resume Bullet #${idx + 1}`,
    before: b,
    after: `Architected and scaled fault-tolerant ${detectedSkills.slice(0, 2).join(" & ") || "backend"} services (${b.replace(/^[•\-*]\s*/, "").slice(0, 95)}...), improving reliability, observability, and API throughput.`
  }));

  // Dynamic 6-Week High-Level Roadmap tailored to detected skills & gaps
  const mainLang = detectedLower.has("python")
    ? "Python (Asyncio, FastAPI, GIL & Pydantic)"
    : detectedLower.has("java")
    ? "Java / JVM Internals, Spring Boot & Concurrency"
    : detectedLower.has("node.js")
    ? "Node.js Event Loop, TypeScript & High-Concurrency APIs"
    : `${detectedSkills[0] || "Backend"} Internals & Concurrency`;

  const roadmap = [
    {
      week: 1,
      title: `${mainLang}`,
      goal: "Move from framework usage to explaining runtime internals, memory, and async concurrency.",
      topics: [
        { id: "dyn-w1-1", label: `Deep dive into ${mainLang} execution model & memory management`, done: false },
        { id: "dyn-w1-2", label: `Production API patterns: validation, dependency injection & global error contracts`, done: false },
        { id: "dyn-w1-3", label: `Automated testing mastery (${detectedLower.has("python") ? "Pytest + httpx" : "Unit + Integration tests"})`, done: false }
      ]
    },
    {
      week: 2,
      title: `Database Internals & Caching (${detectedLower.has("postgresql") ? "PostgreSQL" : "SQL/NoSQL"} + Redis)`,
      goal: "Master query plans, indexing, transactions, and cache-aside patterns.",
      topics: [
        { id: "dyn-w2-1", label: "EXPLAIN ANALYZE, composite/GIN indexes, MVCC & N+1 query elimination", done: false },
        { id: "dyn-w2-2", label: "Connection pooling & zero-downtime schema migrations", done: false },
        { id: "dyn-w2-3", label: "Redis caching, TTL jitter, distributed locks & rate limiting", done: false }
      ]
    },
    {
      week: 3,
      title: `Distributed Systems & Async Queues (${gaps.slice(0, 2).join(" / ") || "Kafka / Celery"})`,
      goal: "Design idempotent, resilient background workflows and event-driven services.",
      topics: [
        { id: "dyn-w3-1", label: "Idempotency keys, exponential backoff retries & dead-letter queues (DLQ)", done: false },
        { id: "dyn-w3-2", label: "Circuit breakers, timeouts & Saga compensating transactions", done: false },
        { id: "dyn-w3-3", label: "API Gateway auth, JWT/OIDC verification & edge rate-limiting", done: false }
      ]
    },
    {
      week: 4,
      title: `Cloud-Native & Observability (${detectedLower.has("aws") ? "AWS" : "Cloud"} · Docker · Kubernetes)`,
      goal: "Bridge containerization into production orchestration and distributed tracing.",
      topics: [
        { id: "dyn-w4-1", label: "Multi-stage Dockerfiles, non-root security & image slimming", done: false },
        { id: "dyn-w4-2", label: "Kubernetes Deployments, HPA autoscaling, readiness/liveness probes", done: false },
        { id: "dyn-w4-3", label: "Structured logging, Prometheus metrics & OpenTelemetry distributed tracing", done: false }
      ]
    },
    {
      week: 5,
      title: "Senior System Design Mastery",
      goal: "Practice 45-minute whiteboard architectures anchored in your real production projects.",
      topics: [
        { id: "dyn-w5-1", label: "Design a multi-tenant async job/provisioning engine with state machine", done: false },
        { id: "dyn-w5-2", label: "Design a real-time metrics & alerting pipeline (100k events/sec)", done: false },
        { id: "dyn-w5-3", label: "Design a distributed rate limiter & zero-trust API gateway", done: false }
      ]
    },
    {
      week: 6,
      title: "Behavioral Leadership & Mock Loops",
      goal: "Articulate architectural trade-offs and measurable impact using STAR.",
      topics: [
        { id: "dyn-w6-1", label: "Craft 4 quantified STAR stories from your recent engineering experience", done: false },
        { id: "dyn-w6-2", label: "Run 3 timed mock interviews (2 Coding/Stack + 1 System Design)", done: false }
      ]
    }
  ];

  const mockQuestions = [
    {
      id: "dq1",
      category: detectedSkills[0] || "Backend Architecture",
      difficulty: "Senior",
      question: `How do you design a high-concurrency API in ${detectedSkills.slice(0, 2).join(" / ") || "your primary stack"} so long-running downstream calls never block incoming traffic?`,
      rubric: [
        "Separates fast request ingestion (202 Accepted) from async worker execution.",
        "Explains non-blocking I/O / event loop vs worker threadpools.",
        "Addresses idempotency keys and backpressure."
      ],
      modelAnswer: "Return `202 Accepted` with a job ID backed by an async queue (Celery/SQS/Kafka), persist a finite state machine in PostgreSQL, enforce `Idempotency-Key` headers on retries, and expose a status/SSE endpoint."
    },
    {
      id: "dq2",
      category: "Database & Caching",
      difficulty: "Senior",
      question: "Walk through how you diagnose a slow production database query and safely introduce Redis caching without serving stale writes.",
      rubric: [
        "Uses EXPLAIN (ANALYZE, BUFFERS) to spot sequential scans or lock contention.",
        "Discusses composite index ordering and connection pooling.",
        "Explains cache-aside, TTL jitter, and write-invalidation."
      ],
      modelAnswer: "Inspect `pg_stat_statements` and `EXPLAIN (ANALYZE, BUFFERS)` to eliminate sequential scans and N+1 queries. Add Redis cache-aside with TTL jitter for read-heavy endpoints and invalidate keys on state mutations."
    },
    {
      id: "dq3",
      category: "Gap Deep-Dive: " + (gaps[0] || "Kubernetes"),
      difficulty: "Senior / Staff",
      question: `Your resume shows strong ${detectedSkills.slice(0, 2).join(" & ") || "backend"} skills, and this target role requires ${gaps[0] || "Kubernetes"}. How do you ensure zero-downtime deployments and graceful shutdown?`,
      rubric: [
        "Explains readiness vs liveness probes.",
        "Covers SIGTERM handling and draining in-flight requests.",
        "Discusses rolling updates / HPA autoscaling."
      ],
      modelAnswer: "Configure readiness probes so traffic stops routing before pod termination, handle SIGTERM to finish in-flight requests cleanly, and use rolling deployments with maxUnavailable=0."
    }
  ];

  return {
    profile: {
      name,
      title: `${currentRole} | ${primaryStack}`,
      location: "Remote / Hybrid",
      phone: phoneMatch?.[1] || "Add phone",
      email: emailMatch?.[0] || "Add email",
      linkedin: linkedinMatch?.[1] || "linkedin.com",
      yearsExperience: expMatch?.[1] || "3+",
      currentRole,
      skills: {
        primary: detectedSkills,
        upskilling: gaps
      },
      detectedGaps: gaps,
      rawTextPreview: text.slice(0, 1500),
      sourceFilename: filename
    },
    analysis: {
      overallScore,
      targetTier,
      pillars: [
        { name: "Quantified Impact", score: impactScore, status: impactScore >= 80 ? "Strong" : "Needs Metrics", summary: `${metricMatches.length} quantified metric(s) detected in your resume.` },
        { name: "Core Stack Depth", score: stackScore, status: stackScore >= 80 ? "Strong" : "Upgrade Signals", summary: `Detected ${detectedSkills.length} technical skills (${detectedSkills.slice(0, 5).join(", ")}).` },
        { name: "Cloud & DevOps", score: cloudScore, status: cloudScore >= 75 ? "Strong" : "Gap to Close", summary: "Evaluated for Cloud (AWS/GCP/Azure), Docker, Kubernetes & CI/CD." },
        { name: "Reliability & Testing", score: reliabilityScore, status: reliabilityScore >= 75 ? "Strong" : "Add Signals", summary: "Evaluated for automated testing, caching, queues & observability." }
      ],
      redFlagsAndFixes,
      bulletUpgrades
    },
    roadmap,
    mockQuestions
  };
}
