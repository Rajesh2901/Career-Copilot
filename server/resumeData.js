// Structured representation of Rajesh Kannan's resume, gap analysis, and high-level prep curriculum

export const RAJESH_PROFILE = {
  name: "Rajesh Kannan",
  title: "Senior Software Engineer | Python · Django · FastAPI · REST APIs · AWS",
  location: "Chennai, India",
  phone: "+91 8072493148",
  email: "rajeshkannan0129@gmail.com",
  linkedin: "linkedin.com/in/rajeshkannan-6bb005209",
  yearsExperience: "4+",
  currentRole: "Senior Software Engineer at Tata Communications Ltd. (May 2022 – Present)",
  education: [
    "MCA — Sri Ramakrishna Mission Vidyalaya College, Coimbatore (June 2021)",
    "BCA — GTN Arts College, Dindigul (June 2019)"
  ],
  skills: {
    primary: ["Python", "Node.js", "REST APIs", "PostgreSQL", "MongoDB", "AWS", "Docker", "Microservices"],
    frameworks: ["Django", "Flask", "FastAPI", "Express", "Java Spring Boot", "Laravel", "CodeIgniter"],
    cloudDevOps: ["AWS EC2", "AWS S3", "AWS Lambda", "Docker", "GitLab CI/CD", "APISIX", "Keycloak", "Zabbix", "Linux"],
    architecture: ["Microservices", "JWT Authentication", "OIDC/SSO", "HTTP Interceptors", "Caching", "SQL Query Optimization", "System Design", "Unit Testing"],
    upskilling: ["FastAPI", "SQLAlchemy", "Asyncio", "Celery", "Pytest", "Kubernetes", "AWS Solutions Architect"]
  },
  experience: [
    {
      company: "Tata Communications Ltd.",
      location: "Chennai",
      role: "Senior Software Engineer",
      period: "May 2022 – Present",
      highlights: [
        "Built and maintained Node.js and Python microservices powering network provisioning REST APIs with AWS EC2 and S3 for IZO Multi-Cloud Network (MCN) and ILL Bandwidth-on-Demand (BOD) serving 500+ global enterprise clients.",
        "Designed REST API contracts, HTTP interceptor-based token refresh, JWT auth, global error handling, Keycloak (SSO/OIDC), and APISIX API gateway.",
        "Worked with PostgreSQL and MongoDB; implemented caching and query optimization contributing to ~25% reduction in application load and response times.",
        "Automated GitLab CI/CD pipelines cutting deployment cycle time by 15%; containerized with Docker; integrated Zabbix and Netbox.",
        "Built real-time infrastructure health dashboards backed by custom monitoring APIs, reducing Mean Time to Detection (MTTD).",
        "Led sprint planning, backlog grooming, and retrospectives in JIRA for a team of 6+ engineers."
      ],
      projects: [
        { name: "Ethernet SR-EVPN (SDN Controller)", impact: "40% reduction in manual provisioning effort", stack: ["Node.js", "Python", "REST APIs"] },
        { name: "IZO Multi-Cloud Network (MCN)", impact: "~30% reduction in manual network intervention", stack: ["Node.js", "Python", "AWS", "REST APIs"] },
        { name: "Monitoring as a Service (MaaS)", impact: "Reduced MTTD for critical network faults", stack: ["Node.js", "Python", "Zabbix", "REST APIs"] },
        { name: "ILL Bandwidth on Demand (BOD)", impact: "Dynamic enterprise leased-line capacity scaling", stack: ["Node.js", "Python"] }
      ]
    },
    {
      company: "HCLTech",
      location: "Chennai",
      role: "Software Engineer",
      period: "Aug 2021 – Feb 2022",
      highlights: [
        "Designed, built, and tested structured REST API endpoints using Java Spring Boot following layered architecture.",
        "Authored test plans and performed backend debugging and QA."
      ]
    },
    {
      company: "Usis Technologies",
      location: "Coimbatore",
      role: "Web Developer Intern",
      period: "Sep 2019 – Jul 2021",
      highlights: [
        "Built PHP/Laravel RESTful APIs with MySQL and PostgreSQL for CRM and mobile apps (+20% team productivity).",
        "Built and deployed cross-platform iOS app using Apache Cordova with GitLab version control."
      ]
    }
  ]
};

export const RESUME_ANALYSIS = {
  overallScore: 78,
  targetTier: "Senior Python / Distributed Backend Engineer (L5 / SDE-2+)",
  pillars: [
    {
      name: "Enterprise Scale & Impact",
      score: 90,
      status: "Strong",
      summary: "500+ global enterprise clients, 10+ production systems, quantified wins (-40% manual effort, -30% intervention, -25% latency, -15% CI/CD cycle time)."
    },
    {
      name: "API Security & Infrastructure",
      score: 86,
      status: "Strong",
      summary: "Real production exposure to APISIX API Gateway, Keycloak OIDC/SSO, JWT refresh interceptors, Zabbix observability, and Docker + GitLab CI/CD."
    },
    {
      name: "Python Specialization Depth",
      score: 65,
      status: "Needs Proof Points",
      summary: "Resume says 'Node.js and Python' and lists FastAPI as 'in progress'. Top Python backend roles want explicit Pytest coverage, Asyncio/FastAPI production services, SQLAlchemy, and Celery."
    },
    {
      name: "High-Level Distributed Systems Signals",
      score: 62,
      status: "Gap to Close",
      summary: "Missing explicit mention of message brokers (Kafka/RabbitMQ/SQS), Kubernetes orchestration, OpenTelemetry tracing, and concrete scale metrics (RPS, p99 latency, DB row counts)."
    }
  ],
  redFlagsAndFixes: [
    {
      issue: "Labeling core target skill as '(in progress)'",
      severity: "High",
      detail: "Listing 'FastAPI (in progress)' in Technical Skills signals junior/learning status to ATS and recruiters.",
      fix: "Remove '(in progress)'. Build 1-2 deployed FastAPI + SQLAlchemy + Pytest + Docker microservices (e.g., an async Job/Provisioning API) and list FastAPI cleanly under Frameworks."
    },
    {
      issue: "Mixed stack ambiguity (Node.js first, Python second)",
      severity: "Medium",
      detail: "Every bullet at Tata Communications says 'Node.js and Python', making it unclear which services you owned in Python.",
      fix: "Split or explicitly tag Python ownership for Python-focused applications (e.g., 'Engineered Python & Node.js microservices...'), and highlight Python automation/API services first."
    },
    {
      issue: "Missing concrete throughput & SLA metrics",
      severity: "Medium",
      detail: "You have great percentage improvements (25%, 30%, 40%), which is awesome, but Senior/Staff loops also look for scale numbers.",
      fix: "Add approximate scale where accurate: API req/min, p95/p99 latency before/after caching, DB size, or SLA uptime (e.g., 99.9%)."
    },
    {
      issue: "No dedicated 'System Design / Architecture' leadership framing",
      severity: "Low",
      detail: "You led a team of 6+ engineers in sprints, which is Staff/Lead material, but it's buried in the last bullet.",
      fix: "Move technical leadership & architecture ownership higher, and mention RFCs/API contract reviews and mentoring."
    }
  ],
  bulletUpgrades: [
    {
      area: "IZO MCN / Microservices",
      before: "Built and maintained Node.js and Python microservices powering network provisioning REST APIs, integrating AWS EC2 and S3 for scalable compute and storage...",
      after: "Architected fault-tolerant Python & Node.js provisioning microservices on AWS (EC2, S3, Lambda) serving 500+ global enterprise tenants, automating multi-cloud workflows and cutting manual intervention by ~30%."
    },
    {
      area: "Database & Caching",
      before: "Worked with PostgreSQL and MongoDB for backend data persistence; implemented caching and query optimization strategies that contributed to a ~25% reduction in application load and response times.",
      after: "Optimized PostgreSQL and MongoDB data access layers via composite indexing, query plan tuning, and distributed caching, reducing p95 API response times by ~25% under enterprise provisioning load."
    },
    {
      area: "API Gateway & Security",
      before: "Designed REST API contracts and implemented HTTP interceptor-based token refresh, JWT authentication, and global error handling; configured Keycloak (SSO/OIDC) and APISIX API gateway...",
      after: "Standardized zero-trust API security across 10+ microservices using Apache APISIX gateway, Keycloak OIDC/SSO, and automated JWT refresh interceptors with centralized rate-limiting and error contracts."
    },
    {
      area: "Observability (MaaS)",
      before: "Built real-time infrastructure health dashboards backed by custom monitoring APIs, reducing Mean Time to Detection (MTTD) for critical network faults...",
      after: "Engineered an event-driven Monitoring-as-a-Service (MaaS) pipeline integrating Zabbix telemetry with custom Python/Node.js alerting APIs, slashing NOC Mean Time to Detection (MTTD) for critical network faults."
    }
  ]
};

export const HIGH_LEVEL_ROADMAP = [
  {
    week: 1,
    title: "Python Internals, Asyncio & Production FastAPI",
    goal: "Move from 'knowing Python syntax' to explaining GIL, event loops, Pydantic v2 validation, and dependency injection like a Senior Engineer.",
    topics: [
      { id: "w1-1", label: "CPython internals: GIL, memory management, reference counting vs GC, multiprocessing vs asyncio", done: false },
      { id: "w1-2", label: "FastAPI production patterns: lifespan events, Depends(), background tasks, custom exception handlers", done: false },
      { id: "w1-3", label: "Asyncio deep dive: event loop, coroutines, asyncio.gather/TaskGroup, avoiding blocking calls in async routes", done: false },
      { id: "w1-4", label: "Testing mastery: Pytest fixtures, monkeypatch, httpx.AsyncClient, 80%+ coverage on an API project", done: false }
    ]
  },
  {
    week: 2,
    title: "Database Internals, SQLAlchemy 2.0 & Caching",
    goal: "Back up your 25% latency improvement claim with deep PostgreSQL & Redis architectural knowledge.",
    topics: [
      { id: "w2-1", label: "PostgreSQL MVCC, B-Tree vs GIN indexes, EXPLAIN ANALYZE, N+1 query elimination", done: false },
      { id: "w2-2", label: "SQLAlchemy 2.0 async engine, connection pooling (pool_size, max_overflow), Alembic migrations", done: false },
      { id: "w2-3", label: "Redis patterns: Cache-aside, write-through, TTL jitter, distributed locks (Redlock), rate limiting", done: false },
      { id: "w2-4", label: "MongoDB vs PostgreSQL trade-offs (justify why Tata Comm used both)", done: false }
    ]
  },
  {
    week: 3,
    title: "Distributed Systems, Queues & Reliability",
    goal: "Design resilient async workflows for provisioning & monitoring systems.",
    topics: [
      { id: "w3-1", label: "Celery + Redis/RabbitMQ: task retries with exponential backoff, dead-letter queues (DLQ), idempotency keys", done: false },
      { id: "w3-2", label: "Microservices resilience: Circuit breakers, timeouts, Saga pattern for multi-step network provisioning", done: false },
      { id: "w3-3", label: "API Gateway internals: APISIX/Kong routing, JWT validation at edge vs service, OIDC/OAuth2 PKCE flow", done: false }
    ]
  },
  {
    week: 4,
    title: "Cloud-Native AWS, Containers & Observability",
    goal: "Bridge Docker + GitLab CI/CD into production Kubernetes & OpenTelemetry.",
    topics: [
      { id: "w4-1", label: "Docker multi-stage builds for Python (slim/distroless), non-root users, layer caching", done: false },
      { id: "w4-2", label: "Kubernetes core: Pods, Deployments, HPA, Readiness/Liveness probes, ConfigMaps/Secrets", done: false },
      { id: "w4-3", label: "AWS architecture: VPC, EC2 Auto Scaling, S3 presigned URLs, Lambda cold starts, IAM least privilege", done: false },
      { id: "w4-4", label: "Observability triad: Structured JSON logging, Prometheus metrics, OpenTelemetry distributed tracing", done: false }
    ]
  },
  {
    week: 5,
    title: "Senior System Design Mastery",
    goal: "Practice 45-minute whiteboard architectures anchored in your real Tata Communications domain.",
    topics: [
      { id: "w5-1", label: "Design a Multi-Cloud Network Provisioning Engine (like IZO MCN) with idempotent state machines", done: false },
      { id: "w5-2", label: "Design a Real-Time Infrastructure Monitoring & Alerting Platform (like MaaS) handling 100k metrics/sec", done: false },
      { id: "w5-3", label: "Design a Distributed Rate Limiter & API Gateway Auth Layer (like APISIX + Keycloak)", done: false }
    ]
  },
  {
    week: 6,
    title: "Behavioral, STAR Stories & Mock Loops",
    goal: "Articulate your 4+ years of ownership, 6+ engineer sprint leadership, and cross-functional impact crisply.",
    topics: [
      { id: "w6-1", label: "Craft 5 STAR stories: SR-EVPN 40% automation, IZO MCN 30% win, 25% DB optimization, MaaS MTTD, 6-person team leadership", done: false },
      { id: "w6-2", label: "Prepare 'Why leaving Tata Communications?' (seeking pure Python product-scale engineering & deeper distributed systems)", done: false },
      { id: "w6-3", label: "Run 3 timed mock interviews (2 Coding/Python + 1 System Design)", done: false }
    ]
  }
];

export const MOCK_INTERVIEW_QUESTIONS = [
  {
    id: "q1",
    category: "Python & FastAPI",
    difficulty: "Senior",
    question: "In FastAPI, what happens if you call a synchronous blocking library (like `requests.get` or a sync DB driver) inside an `async def` route vs a normal `def` route?",
    rubric: [
      "Explains that `async def` runs directly on the main asyncio event loop thread.",
      "Identifies that blocking I/O inside `async def` freezes the entire event loop for all concurrent requests.",
      "Explains that standard `def` routes in FastAPI are automatically dispatched to an AnyIO threadpool.",
      "Recommends `httpx.AsyncClient` / `asyncpg` or `run_in_threadpool` for blocking calls."
    ],
    modelAnswer: "FastAPI executes `async def` endpoints directly on the single-threaded asyncio event loop. Calling a blocking function like `requests.get()` or `time.sleep()` inside `async def` blocks the entire loop, stalling all other in-flight requests. Conversely, FastAPI runs synchronous `def` endpoints in an external AnyIO worker threadpool so they don't block the loop. For true async concurrency, use non-blocking async libraries (`httpx`, `asyncpg`, `SQLAlchemy[asyncio]`) or wrap unavoidable sync calls with `starlette.concurrency.run_in_threadpool`."
  },
  {
    id: "q2",
    category: "System Design (Your Domain)",
    difficulty: "Senior / Staff",
    question: "In a network provisioning system like IZO MCN or ILL Bandwidth-on-Demand, provisioning a cloud link takes 15–45 seconds and involves 3rd-party APIs. How do you design the REST API so it's reliable, non-blocking, and idempotent?",
    rubric: [
      "Uses `202 Accepted` with a job/provisioning ID and status polling endpoint (or Webhook/SSE) instead of holding HTTP connections open.",
      "Requires an `Idempotency-Key` header stored in Redis/PostgreSQL to prevent duplicate provisioning on client retries.",
      "Uses a persistent state machine (PENDING -> PROVISIONING -> ACTIVE / FAILED) + message queue (Celery/RabbitMQ/SQS).",
      "Implements Saga / compensating transactions if step 2 of 3 fails."
    ],
    modelAnswer: "1) Accept the request via `POST /provision` with an `Idempotency-Key` header, validate input, persist a `PENDING` job record in PostgreSQL, enqueue a task to Celery/SQS, and immediately return `202 Accepted` with a `job_id` and `Location: /jobs/{id}`. 2) Workers execute steps using a finite state machine with retries + exponential backoff for transient 3rd-party timeouts. 3) If a downstream step fails permanently, trigger compensating rollback actions (Saga pattern) to release allocated IPs/bandwidth. 4) Clients poll `/jobs/{id}` or receive webhook callbacks."
  },
  {
    id: "q3",
    category: "Database & Performance",
    difficulty: "Senior",
    question: "You reduced application response times by ~25% at Tata Communications using caching and query optimization. Walk me through how you diagnose a slow PostgreSQL query and safely introduce caching.",
    rubric: [
      "Mentions `EXPLAIN (ANALYZE, BUFFERS)` to spot sequential scans, bad join orders, or high buffer reads.",
      "Discusses composite index column ordering, covering indexes, or fixing N+1 queries.",
      "Addresses cache invalidation strategy (TTL, event-driven invalidation, cache-aside) and cache stampede prevention."
    ],
    modelAnswer: "First, capture slow queries via `pg_stat_statements` and run `EXPLAIN (ANALYZE, BUFFERS)` to check for sequential scans on large tables, missing composite indexes, or N+1 ORM queries. After fixing indexes/joins, for read-heavy endpoints (like topology/inventory lookups), introduce Redis cache-aside with a sensible TTL plus jitter to prevent thundering herds, and explicit cache invalidation on write/provisioning state changes."
  },
  {
    id: "q4",
    category: "API Security & Gateway",
    difficulty: "Senior",
    question: "How do APISIX, Keycloak (OIDC), and JWT refresh interceptors work together in a microservices architecture, and how do you handle token revocation?",
    rubric: [
      "Explains OIDC/JWT validation at the API Gateway (APISIX) edge to offload auth from downstream microservices.",
      "Covers short-lived Access Tokens + Refresh Tokens via HTTP interceptors.",
      "Addresses the stateless JWT revocation problem (short TTL + refresh token revocation in Keycloak / Redis deny-list)."
    ],
    modelAnswer: "Keycloak acts as the Identity Provider issuing signed JWT access tokens (short-lived, e.g., 5–15 min) and refresh tokens. APISIX validates the JWT signature (via Keycloak JWKS endpoint) and claims at the gateway edge before routing to internal Python/Node microservices, injecting user/tenant headers. On 401 responses, client HTTP interceptors queue concurrent requests, call the refresh endpoint once, and retry. Because JWTs are stateless, immediate revocation uses short access token TTLs combined with revoking the refresh token in Keycloak or checking a lightweight Redis `jti` blocklist at APISIX for critical logouts."
  },
  {
    id: "q5",
    category: "Behavioral / Leadership",
    difficulty: "Senior",
    question: "Tell me about a time you led a technical initiative or improved engineering velocity across your team.",
    rubric: [
      "Uses STAR format (Situation, Task, Action, Result).",
      "Quantifies impact (e.g., 15% faster GitLab CI/CD cycle time, or 40% reduction in manual provisioning in SR-EVPN, or leading 6+ engineers in JIRA).",
      "Shows ownership, trade-off reasoning, and cross-team collaboration."
    ],
    modelAnswer: "Anchor on either your GitLab CI/CD automation (15% cycle time reduction across containerized microservices) or Ethernet SR-EVPN automation (40% reduction in manual provisioning). State the bottleneck clearly, the specific engineering choices you drove, how you aligned the 6+ person team, and the measurable before/after outcome."
  }
];
