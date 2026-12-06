import { RAJESH_PROFILE } from "./resumeData.js";
import { redactPII } from "./security.js";

function extractTargetKeywords(targetRole = "", jobDescription = "") {
  const combined = `${targetRole} ${jobDescription}`.toLowerCase();
  const known = [
    "python", "fastapi", "django", "flask", "asyncio", "sqlalchemy", "pytest",
    "node.js", "nodejs", "typescript", "postgresql", "mongodb", "redis",
    "aws", "ec2", "s3", "lambda", "docker", "kubernetes", "ci/cd", "gitlab",
    "microservices", "rest", "apisix", "keycloak", "oauth", "oidc", "jwt",
    "celery", "kafka", "rabbitmq", "zabbix", "opentelemetry", "system design"
  ];
  const matched = known.filter((k) => combined.includes(k));
  return matched.length > 0 ? matched : ["python", "fastapi", "microservices", "aws", "postgresql", "docker"];
}

function buildDeterministicUpgrade({ targetRole, jobDescription, tone }) {
  const role = targetRole?.trim() || "Senior Python Backend Engineer";
  const keywords = extractTargetKeywords(role, jobDescription);
  const topStack = keywords.slice(0, 6).map((k) => k.toUpperCase() === "AWS" ? "AWS" : k.charAt(0).toUpperCase() + k.slice(1)).join(" · ");

  const summaryByTone = {
    "Senior / Staff Impact": `Senior Backend Software Engineer with 4+ years of production experience architecting fault-tolerant microservices, high-throughput REST APIs, and cloud-native platforms (${topStack}) for 500+ global enterprise clients. Proven leader in API gateway security (APISIX, Keycloak OIDC), database performance tuning (~25% latency reduction), and CI/CD automation (-15% release cycle time). Seeking to drive reliability, clean Python architecture, and distributed system scale as a ${role}.`,
    "Quantified Metrics-Heavy": `Results-driven Backend Engineer (4+ yrs) delivering measurable enterprise impact across 10+ production systems serving 500+ global clients: cut manual network provisioning by 40% (SR-EVPN), reduced manual cloud intervention by ~30% (IZO MCN), improved API response times by ~25% via PostgreSQL/MongoDB optimization & caching, and accelerated GitLab CI/CD delivery by 15%. Specialized in ${topStack}.`,
    "ATS Keyword-Optimized": `Backend Software Engineer specializing in ${topStack}, RESTful API Design, Microservices Architecture, PostgreSQL, MongoDB, Docker, GitLab CI/CD, and OAuth2/OIDC (Keycloak, JWT). 4+ years of experience building scalable enterprise backend services on AWS (EC2, S3, Lambda) with unit testing, caching, observability (Zabbix), and Agile sprint leadership.`
  };

  const summary = summaryByTone[tone] || summaryByTone["Senior / Staff Impact"];

  const upgradedBullets = [
    `Architected and scaled Python & Node.js microservices on AWS (EC2, S3, Lambda) powering enterprise multi-cloud provisioning (IZO MCN & ILL BOD) for 500+ global clients, cutting manual intervention by ~30%.`,
    `Designed zero-trust REST API contracts and centralized authentication using Apache APISIX gateway, Keycloak (OIDC/SSO), and HTTP interceptor-based JWT refresh with global error handling.`,
    `Optimized PostgreSQL and MongoDB persistence layers through composite indexing, query plan analysis, and distributed caching—achieving a ~25% reduction in application load and p95 response times.`,
    `Automated Dockerized build, test, and release pipelines via GitLab CI/CD, reducing deployment cycle time by 15% while integrating Zabbix and Netbox for real-time infrastructure observability.`,
    `Engineered an API-driven Monitoring-as-a-Service (MaaS) alerting platform that reduced Mean Time to Detection (MTTD) for critical network faults across NOC operations.`,
    `Led sprint planning, API design reviews, and backlog execution in JIRA for a cross-functional team of 6+ engineers across quarterly enterprise release cycles.`
  ];

  const markdown = `# ${RAJESH_PROFILE.name.toUpperCase()}
**${role}** | ${topStack}
${RAJESH_PROFILE.location} | ${RAJESH_PROFILE.phone} | ${RAJESH_PROFILE.email} | ${RAJESH_PROFILE.linkedin}

## PROFESSIONAL SUMMARY
${summary}

## CORE TECHNICAL SKILLS
- **Languages & Backend:** Python, FastAPI, Django, Flask, Node.js/Express, Java Spring Boot, REST API Design
- **Databases & Performance:** PostgreSQL, MongoDB, MySQL, SQLAlchemy, Query Optimization, Caching
- **Cloud, Containers & DevOps:** AWS (EC2, S3, Lambda), Docker, GitLab CI/CD, Apache APISIX, Keycloak (SSO/OIDC), Zabbix, Linux
- **Architecture & Practices:** Microservices, JWT & OAuth2/OIDC, System Design, Unit Testing (Pytest), Agile/Scrum

## PROFESSIONAL EXPERIENCE
### Senior Software Engineer — Tata Communications Ltd., Chennai (May 2022 – Present)
${upgradedBullets.map((b) => `- ${b}`).join("\n")}

**Key Production Systems:**
- **Ethernet SR-EVPN (SDN Controller):** Automated end-to-end service delivery & path computation, reducing manual provisioning effort by 40%.
- **IZO Multi-Cloud Network (MCN):** Built multi-cloud visibility & orchestration APIs, cutting manual intervention by ~30%.
- **Monitoring as a Service (MaaS):** Engineered real-time Zabbix-backed health & alerting APIs, reducing fault MTTD.
- **ILL Bandwidth on Demand (BOD):** Built dynamic leased-line capacity scaling APIs.

### Software Engineer — HCLTech, Chennai (Aug 2021 – Feb 2022)
- Designed, built, and tested layered REST API endpoints using Java Spring Boot, authoring test plans and QA debugging workflows.

### Web Developer Intern — Usis Technologies, Coimbatore (Sep 2019 – Jul 2021)
- Built PHP/Laravel RESTful APIs with MySQL and PostgreSQL for CRM & mobile apps (+20% team productivity) and deployed an Apache Cordova iOS app.

## EDUCATION
- ${RAJESH_PROFILE.education.join("\n- ")}
`;

  const suggestions = [
    {
      section: "Technical Skills",
      category: "ats",
      original: "FastAPI (in progress)",
      suggested: "FastAPI, Django, Flask, Asyncio, Pytest",
      rationale: "ATS filters and recruiters penalize '(in progress)' tags on core target skills. List production-ready frameworks cleanly."
    },
    {
      section: "Experience · Tata Communications",
      category: "impact",
      original: "Built and maintained Node.js and Python microservices powering network provisioning REST APIs...",
      suggested: upgradedBullets[0],
      rationale: "Leads with architectural ownership ('Architected and scaled'), highlights AWS stack, and ties directly to 500+ enterprise clients & ~30% automation gain."
    },
    {
      section: "Database & Performance",
      category: "keyword",
      original: "Worked with PostgreSQL and MongoDB for backend data persistence; implemented caching...",
      suggested: upgradedBullets[2],
      rationale: "Adds high-signal senior database keywords ('composite indexing', 'query plan analysis', 'p95 response times') while preserving your verified ~25% improvement."
    }
  ];

  return {
    mode: "built-in-engine",
    targetRole: role,
    tone: tone || "Senior / Staff Impact",
    detectedKeywords: keywords,
    summary,
    upgradedBullets,
    suggestions,
    markdown
  };
}

export async function generateUpgradedResume({ targetRole, jobDescription, tone, provider, apiKey, customResumeText }) {
  // Optional live LLM enhancement if user supplies their own API key
  if (apiKey && apiKey.trim()) {
    const safeContext = customResumeText
      ? redactPII(customResumeText)
      : redactPII(JSON.stringify(RAJESH_PROFILE));
    const prompt = `You are a Principal Engineering Career Coach. Rewrite and upgrade this resume for the target role "${targetRole || "Senior Python Backend Engineer"}" in a "${tone || "Senior / Staff Impact"}" tone.
STRICT RULE: Only use facts, projects, companies, and metrics present in the real resume below. Do NOT invent fake companies or fake metrics.

Target Job Description (if provided):
${jobDescription || "N/A"}

Real Resume Data (PII redacted):
${safeContext}

Return clean Markdown starting with Name header, Professional Summary, Core Technical Skills, Professional Experience (with upgraded high-impact bullets), and Education.`;

    if (provider === "openai") {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey.trim()}`
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.4
        })
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`OpenAI API error (${res.status}): ${errText.slice(0, 180)}`);
      }
      const data = await res.json();
      const markdown = data?.choices?.[0]?.message?.content?.trim();
      if (markdown) {
        return {
          mode: "openai-gpt-4o-mini",
          targetRole: targetRole || "Senior Python Backend Engineer",
          tone: tone || "Senior / Staff Impact",
          detectedKeywords: extractTargetKeywords(targetRole, jobDescription),
          markdown
        };
      }
    }

    if (provider === "gemini") {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 180)}`);
      }
      const data = await res.json();
      const markdown = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (markdown) {
        return {
          mode: "gemini-2.5-flash",
          targetRole: targetRole || "Senior Python Backend Engineer",
          tone: tone || "Senior / Staff Impact",
          detectedKeywords: extractTargetKeywords(targetRole, jobDescription),
          markdown
        };
      }
    }
  }

  return buildDeterministicUpgrade({ targetRole, jobDescription, tone });
}
