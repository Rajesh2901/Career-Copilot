// Live Job Scraper + Resume Matcher + Application Tailoring Engine
// Uses legitimate public job APIs (Remotive, Arbeitnow, RemoteOK) with zero CAPTCHA/auth bypassing.

const RAJESH_SKILLS = [
  { key: "python", label: "Python", weight: 14 },
  { key: "django", label: "Django", weight: 10 },
  { key: "fastapi", label: "FastAPI", weight: 10 },
  { key: "flask", label: "Flask", weight: 8 },
  { key: "node", label: "Node.js", weight: 10 },
  { key: "express", label: "Express", weight: 5 },
  { key: "postgresql", label: "PostgreSQL", weight: 9 },
  { key: "postgres", label: "PostgreSQL", weight: 9 },
  { key: "mongodb", label: "MongoDB", weight: 7 },
  { key: "mysql", label: "MySQL", weight: 6 },
  { key: "sql", label: "SQL", weight: 6 },
  { key: "aws", label: "AWS", weight: 11 },
  { key: "ec2", label: "AWS EC2", weight: 5 },
  { key: "s3", label: "AWS S3", weight: 5 },
  { key: "lambda", label: "AWS Lambda", weight: 6 },
  { key: "docker", label: "Docker", weight: 9 },
  { key: "gitlab", label: "GitLab CI/CD", weight: 6 },
  { key: "ci/cd", label: "CI/CD", weight: 7 },
  { key: "microservice", label: "Microservices", weight: 9 },
  { key: "rest", label: "REST APIs", weight: 8 },
  { key: "api", label: "API Design", weight: 5 },
  { key: "jwt", label: "JWT", weight: 5 },
  { key: "oauth", label: "OAuth/OIDC", weight: 6 },
  { key: "keycloak", label: "Keycloak", weight: 5 },
  { key: "linux", label: "Linux", weight: 5 },
  { key: "java", label: "Java", weight: 4 },
  { key: "spring", label: "Spring Boot", weight: 4 },
  { key: "typescript", label: "TypeScript", weight: 5 },
  { key: "javascript", label: "JavaScript", weight: 5 },
  { key: "php", label: "PHP", weight: 3 },
  { key: "laravel", label: "Laravel", weight: 3 }
];

const GROWTH_SKILLS = [
  { key: "kubernetes", label: "Kubernetes" },
  { key: "k8s", label: "Kubernetes" },
  { key: "kafka", label: "Kafka" },
  { key: "celery", label: "Celery" },
  { key: "redis", label: "Redis" },
  { key: "terraform", label: "Terraform" },
  { key: "pytest", label: "Pytest" },
  { key: "asyncio", label: "Asyncio" },
  { key: "graphql", label: "GraphQL" },
  { key: "rabbitmq", label: "RabbitMQ" },
  { key: "opentelemetry", label: "OpenTelemetry" }
];

function stripHtml(html = "") {
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export function inferSeniority(title = "") {
  const t = title.toLowerCase();
  if (/(staff|principal|lead|architect)/.test(t)) return "staff";
  if (/(senior|sr\.|ii|iii)/.test(t)) return "senior";
  if (/(junior|jr\.|intern|entry)/.test(t)) return "junior";
  return "mid";
}

export async function isAllowedByRobots(baseUrl, path, userAgent = "RajeshCareerCopilot") {
  try {
    const res = await fetch(`${baseUrl}/robots.txt`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return true;
    const text = await res.text();
    const lines = text.split("\n").map((l) => l.trim());
    let applies = false;
    for (const line of lines) {
      if (line.toLowerCase().startsWith("user-agent:")) {
        const ua = line.split(":")[1]?.trim();
        applies = ua === "*" || ua.toLowerCase() === userAgent.toLowerCase();
      } else if (applies && line.toLowerCase().startsWith("disallow:")) {
        const disallowed = line.split(":")[1]?.trim();
        if (disallowed && path.startsWith(disallowed)) return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

export function scoreAndTailorJob(job, activeProfile = null) {
  const haystack = `${job.title} ${job.tags.join(" ")} ${job.description}`.toLowerCase();

  const customSkills = activeProfile?.skills?.primary;
  const skillsToMatch =
    Array.isArray(customSkills) && customSkills.length > 0
      ? customSkills.map((label) => ({
          key: label.toLowerCase().replace(".js", ""),
          label,
          weight: 11
        }))
      : RAJESH_SKILLS;

  const matchedMap = new Map();
  let rawScore = 25;

  for (const skill of skillsToMatch) {
    if (haystack.includes(skill.key)) {
      if (!matchedMap.has(skill.label)) {
        matchedMap.set(skill.label, skill.weight);
        rawScore += skill.weight;
      }
    }
  }

  // Seniority / role bonus
  const titleLower = job.title.toLowerCase();
  if (/(python|backend|back-end|back end|api|platform|microservice)/.test(titleLower)) {
    rawScore += 14;
  }
  if (/(senior|sr\.|lead|ii|sde-2|sde 2|mid-senior)/.test(titleLower)) {
    rawScore += 8;
  }
  if (/(frontend|ios|android|ui\/ux|designer|intern|junior)/.test(titleLower)) {
    rawScore -= 25;
  }

  const missingSet = new Set();
  for (const g of GROWTH_SKILLS) {
    if (haystack.includes(g.key)) {
      missingSet.add(g.label);
    }
  }

  const matchScore = Math.max(15, Math.min(98, Math.round(rawScore)));
  const matchedSkills = Array.from(matchedMap.keys()).slice(0, 10);
  const missingSkills = Array.from(missingSet).slice(0, 6);

  const candidateName = activeProfile?.name || "Rajesh Kannan";
  const candidateYears = activeProfile?.yearsExperience || "4+";
  const candidateRole = activeProfile?.currentRole || "Senior Software Engineer";
  const candidateContact = `${activeProfile?.location || "Chennai, India"} | ${activeProfile?.phone || "+91 8072493148"} | ${activeProfile?.email || "rajeshkannan0129@gmail.com"}`;
  const candidateLinkedin = activeProfile?.linkedin || "linkedin.com/in/rajeshkannan-6bb005209";

  const stackPhrase =
    matchedSkills.length > 0
      ? matchedSkills.slice(0, 5).join(", ")
      : (activeProfile?.skills?.primary?.slice(0, 4).join(", ") || "Python, Node.js, REST APIs, and AWS");

  const tailoredPitch = `${candidateYears} years experience (${candidateRole}). Strong match on ${stackPhrase}, aligned for ${job.title} at ${job.company}.`;

  const tailoredCoverLetter = `Dear ${job.company} Hiring Team,

I am excited to apply for the ${job.title} role at ${job.company}. With ${candidateYears} years of engineering experience—currently ${candidateRole}—I specialize in building scalable systems and APIs using ${stackPhrase}.

Highlights from my background:
• Strong production alignment with ${stackPhrase} across enterprise-grade backend and cloud architectures.
• Proven focus on reliability, API design, database performance, and automated CI/CD delivery.

I am eager to bring this engineering rigor to ${job.company}'s team${missingSkills.length ? `, while continuing to deepen my hands-on work with ${missingSkills.join(", ")}` : ""}.

Best regards,
${candidateName}
${candidateContact}
${candidateLinkedin}`;

  const primaryGap = missingSkills[0] || "Distributed Systems";
  const primaryMatched = matchedSkills[0] || "Backend APIs";
  const mockProblems = [
    {
      id: `${job.id}-mp1`,
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      type: "System Design",
      difficulty: inferSeniority(job.title) === "staff" ? "hard" : "medium",
      title: `Design ${job.company}'s Core ${primaryMatched} Service`,
      prompt: `For the ${job.title} role at ${job.company}, design a fault-tolerant ${primaryMatched} service handling 10k req/min with idempotent retries, caching, and ${primaryGap} integration.`,
      hint: `Anchor on API gateway rate-limiting, async queue decoupling, and ${primaryGap} observability.`
    },
    {
      id: `${job.id}-mp2`,
      jobId: job.id,
      jobTitle: job.company ? `${job.title}` : job.title,
      company: job.company,
      type: "Coding & Debugging",
      difficulty: "medium",
      title: `${primaryMatched} Concurrency & Rate Limiter Challenge`,
      prompt: `Implement a sliding-window rate limiter and async worker pool in ${primaryMatched} that prevents downstream saturation for ${job.company}'s API endpoints.`,
      hint: "Use a bounded queue / semaphore + monotonic timestamps or Redis ZSET."
    },
    ...(missingSkills.length > 0
      ? [
          {
            id: `${job.id}-mp3`,
            jobId: job.id,
            jobTitle: job.title,
            company: job.company,
            type: "Gap Deep-Dive",
            difficulty: "medium",
            title: `Production Readiness with ${missingSkills.slice(0, 2).join(" & ")}`,
            prompt: `${job.company} lists ${missingSkills.slice(0, 2).join(" and ")} in this JD. Explain how you would deploy, monitor, and handle failure recovery for it in production.`,
            hint: `Discuss health checks, backpressure, and dead-letter queues for ${missingSkills[0]}.`
          }
        ]
      : [])
  ];

  return {
    ...job,
    seniority: inferSeniority(job.title),
    isRemote: /remote|anywhere|global/i.test(job.location || "") || job.source === "Remotive" || job.source === "RemoteOK",
    matchScore,
    matchedSkills,
    missingSkills,
    tailoredPitch,
    tailoredCoverLetter,
    mockProblems
  };
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        "User-Agent": "RajeshCareerCopilot/1.0 (Job Search Assistant)",
        "Accept": "application/json",
        ...(options.headers || {})
      }
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} from ${url}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function scrapeRemotive(query = "python backend") {
  const url = `https://remotive.com/api/remote-jobs?category=software-dev&search=${encodeURIComponent(query)}&limit=25`;
  const data = await fetchWithTimeout(url);
  const jobs = Array.isArray(data?.jobs) ? data.jobs : [];
  return jobs.map((j) => ({
    id: `remotive-${j.id}`,
    title: j.title || "Backend Engineer",
    company: j.company_name || "Unknown",
    location: j.candidate_required_location || "Remote",
    salary: j.salary || "Not disclosed",
    tags: Array.isArray(j.tags) ? j.tags.slice(0, 8) : [],
    url: j.url,
    source: "Remotive",
    publishedAt: j.publication_date || new Date().toISOString(),
    description: stripHtml(j.description || "").slice(0, 1200)
  }));
}

export async function scrapeArbeitnow() {
  const url = "https://www.arbeitnow.com/api/job-board-api";
  const data = await fetchWithTimeout(url);
  const jobs = Array.isArray(data?.data) ? data.data : [];
  return jobs.slice(0, 40).map((j, idx) => ({
    id: `arbeitnow-${j.slug || idx}`,
    title: j.title || "Software Engineer",
    company: j.company_name || "Unknown",
    location: j.remote ? `Remote (${j.location || "Global"})` : (j.location || "Europe/Remote"),
    salary: "Not disclosed",
    tags: Array.isArray(j.tags) ? j.tags.slice(0, 8) : [],
    url: j.url,
    source: "Arbeitnow",
    publishedAt: j.created_at ? new Date(j.created_at * 1000).toISOString() : new Date().toISOString(),
    description: stripHtml(j.description || "").slice(0, 1200)
  }));
}

export async function scrapeRemoteOK() {
  const url = "https://remoteok.com/api";
  const data = await fetchWithTimeout(url);
  const rows = Array.isArray(data) ? data.slice(1, 45) : [];
  return rows
    .filter((j) => j && j.position && j.url)
    .map((j) => ({
      id: `remoteok-${j.id}`,
      title: j.position,
      company: j.company || "Unknown",
      location: j.location || "Remote",
      salary: j.salary_min && j.salary_max ? `$${j.salary_min.toLocaleString()}–$${j.salary_max.toLocaleString()}` : "Not disclosed",
      tags: Array.isArray(j.tags) ? j.tags.slice(0, 8) : [],
      url: j.url,
      source: "RemoteOK",
      publishedAt: j.date || new Date().toISOString(),
      description: stripHtml(j.description || "").slice(0, 1200)
    }));
}
