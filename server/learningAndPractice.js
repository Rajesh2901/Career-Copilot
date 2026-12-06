// Personalized Learning Resources + Live Practice Hub (Coding Problems & MCQs)

export const CURATED_LEARNING_RESOURCES = [
  {
    id: "lr-1",
    title: "FastAPI Official Tutorial — Async, Dependencies & Lifespan",
    url: "https://fastapi.tiangolo.com/tutorial/",
    provider: "FastAPI Docs",
    type: "tutorial",
    skillTags: ["FastAPI", "Asyncio", "Python"],
    difficulty: "intermediate",
    durationMin: 90
  },
  {
    id: "lr-2",
    title: "SQLAlchemy 2.0 Asyncio & PostgreSQL Connection Pooling",
    url: "https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html",
    provider: "SQLAlchemy Docs",
    type: "article",
    skillTags: ["SQLAlchemy", "PostgreSQL", "Asyncio"],
    difficulty: "advanced",
    durationMin: 45
  },
  {
    id: "lr-3",
    title: "Celery Distributed Task Queues — Retries, Idempotency & DLQs",
    url: "https://docs.celeryq.dev/en/stable/userguide/tasks.html",
    provider: "Celery Project",
    type: "tutorial",
    skillTags: ["Celery", "RabbitMQ", "Redis"],
    difficulty: "intermediate",
    durationMin: 60
  },
  {
    id: "lr-4",
    title: "Kubernetes Basics — Pods, Deployments, HPA & Probes",
    url: "https://kubernetes.io/docs/tutorials/kubernetes-basics/",
    provider: "Kubernetes.io",
    type: "course",
    skillTags: ["Kubernetes", "Docker", "Cloud"],
    difficulty: "beginner",
    durationMin: 120
  },
  {
    id: "lr-5",
    title: "PostgreSQL EXPLAIN ANALYZE & Indexing Deep Dive",
    url: "https://use-the-index-luke.com/",
    provider: "Use The Index, Luke",
    type: "article",
    skillTags: ["PostgreSQL", "SQL", "Performance"],
    difficulty: "advanced",
    durationMin: 75
  },
  {
    id: "lr-6",
    title: "OpenTelemetry Python Instrumentation for FastAPI & Microservices",
    url: "https://opentelemetry.io/docs/languages/python/",
    provider: "OpenTelemetry",
    type: "tutorial",
    skillTags: ["OpenTelemetry", "Observability", "Python"],
    difficulty: "intermediate",
    durationMin: 50
  },
  {
    id: "lr-7",
    title: "Pytest Fixtures, AsyncClient & Mocking Best Practices",
    url: "https://docs.pytest.org/en/stable/explanation/fixtures.html",
    provider: "Pytest Docs",
    type: "article",
    skillTags: ["Pytest", "Python", "Testing"],
    difficulty: "intermediate",
    durationMin: 40
  },
  {
    id: "lr-8",
    title: "Redis Patterns: Cache-Aside, Distributed Locks & Rate Limiting",
    url: "https://redis.io/glossary/rate-limiting/",
    provider: "Redis University",
    type: "article",
    skillTags: ["Redis", "Caching", "System Design"],
    difficulty: "intermediate",
    durationMin: 35
  }
];

const BACKEND_MCQS = [
  {
    id: "mcq-b1",
    source: "Senior Backend Bank",
    topic: "Python & FastAPI",
    difficulty: "medium",
    question: "What happens if you call synchronous `requests.get()` inside a FastAPI `async def` route?",
    options: [
      "FastAPI automatically runs it in a threadpool",
      "It blocks the entire asyncio event loop for all concurrent requests",
      "Python releases the GIL and spawns a new process",
      "It throws a RuntimeError at startup"
    ],
    correctIndex: 1,
    explanation: "`async def` routes execute directly on the main asyncio event loop; blocking I/O freezes the loop until the call completes."
  },
  {
    id: "mcq-b2",
    source: "Senior Backend Bank",
    topic: "Distributed Systems",
    difficulty: "hard",
    question: "Which mechanism prevents duplicate network provisioning when a client retries a timed-out `POST /provision` request?",
    options: [
      "HTTP 304 Not Modified",
      "Increasing the TCP keepalive timeout",
      "Client-generated Idempotency-Key stored atomically in Redis/PostgreSQL",
      "Using HTTP GET instead of POST"
    ],
    correctIndex: 2,
    explanation: "An `Idempotency-Key` checked atomically on the server ensures retries return the original job state instead of creating duplicate resources."
  },
  {
    id: "mcq-b3",
    source: "Senior Backend Bank",
    topic: "Databases",
    difficulty: "medium",
    question: "In PostgreSQL, which index type is best suited for querying JSONB columns or array containment (`@>`)?",
    options: ["B-Tree", "GIN (Generalized Inverted Index)", "BRIN", "Hash"],
    correctIndex: 1,
    explanation: "GIN indexes are designed for composite values like JSONB documents, arrays, and full-text search."
  },
  {
    id: "mcq-b4",
    source: "Senior Backend Bank",
    topic: "API Security",
    difficulty: "medium",
    question: "When using Keycloak OIDC + Apache APISIX, how do you handle immediate revocation of a compromised stateless JWT?",
    options: [
      "Short access-token TTL + Redis `jti` deny-list checked at APISIX + refresh token revocation",
      "Store the entire JWT in a browser cookie",
      "Switch from RS256 to HS256",
      "Disable HTTPS"
    ],
    correctIndex: 0,
    explanation: "Short-lived access tokens limit the blast radius, while a lightweight Redis `jti` blocklist at the gateway enables immediate revocation."
  }
];

const FALLBACK_PROBLEMS = [
  {
    id: "prob-1",
    externalId: "cf-1",
    source: "Curated Backend DSA",
    title: "Design & Implement Token Bucket Rate Limiter",
    difficulty: "medium",
    topics: ["System Design", "Algorithms", "Redis"],
    url: "https://leetcode.com/problems/design-hit-counter/",
    prompt: "Implement a thread-safe / Redis-backed rate limiter supporting N requests per sliding window per tenant."
  },
  {
    id: "prob-2",
    externalId: "cf-2",
    source: "Curated Backend DSA",
    title: "Shortest Path in Multi-Cloud Network Topology (Dijkstra)",
    difficulty: "medium",
    topics: ["Graphs", "Algorithms", "SDN"],
    url: "https://leetcode.com/problems/network-delay-time/",
    prompt: "Given N network nodes and weighted latency edges, compute minimum propagation delay from source node K."
  },
  {
    id: "prob-3",
    externalId: "cf-3",
    source: "Curated Backend DSA",
    title: "LRU Cache with O(1) Get and Put",
    difficulty: "medium",
    topics: ["Caching", "Hash Map", "Linked List"],
    url: "https://leetcode.com/problems/lru-cache/",
    prompt: "Design a fixed-capacity LRU Cache supporting O(1) get and put operations."
  }
];

let practiceCache = { timestamp: 0, problems: null, mcqs: null };
const CACHE_TTL_MS = 20 * 60 * 1000;

function decodeHtml(str = "") {
  return str
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

export async function getLearningRecommendations(gaps = []) {
  const gapSet = new Set(gaps.map((g) => g.toLowerCase()));
  const ranked = [...CURATED_LEARNING_RESOURCES].sort((a, b) => {
    const aHits = a.skillTags.filter((t) => gapSet.has(t.toLowerCase())).length;
    const bHits = b.skillTags.filter((t) => gapSet.has(t.toLowerCase())).length;
    return bHits - aHits;
  });
  return {
    gaps: gaps.length ? gaps : ["FastAPI", "Asyncio", "Kubernetes", "Celery", "Redis", "OpenTelemetry"],
    resources: ranked
  };
}

export async function getPracticeHub({ topic = "ALL", difficulty = "ALL" } = {}) {
  const now = Date.now();
  if (!practiceCache.problems || now - practiceCache.timestamp > CACHE_TTL_MS) {
    // Fetch live problems from Codeforces & live CS MCQs from OpenTDB with graceful fallback
    const [cfRes, otdbRes] = await Promise.allSettled([
      fetch("https://codeforces.com/api/problemset.problems?tags=graphs;dp;implementation", {
        signal: AbortSignal.timeout(7000)
      }).then((r) => r.json()),
      fetch("https://opentdb.com/api.php?amount=6&category=18&type=multiple", {
        signal: AbortSignal.timeout(7000)
      }).then((r) => r.json())
    ]);

    let problems = [...FALLBACK_PROBLEMS];
    if (cfRes.status === "fulfilled" && cfRes.value?.status === "OK") {
      const list = (cfRes.value.result?.problems || []).slice(0, 12);
      const cfMapped = list.map((p) => {
        const rating = p.rating || 1200;
        const diff = rating <= 1100 ? "easy" : rating <= 1600 ? "medium" : "hard";
        return {
          id: `cf-${p.contestId}-${p.index}`,
          externalId: `${p.contestId}${p.index}`,
          source: "Codeforces Live",
          title: p.name,
          difficulty: diff,
          topics: (p.tags || []).slice(0, 3),
          url: `https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`,
          prompt: `Codeforces ${p.contestId}${p.index} (Rating ${rating}) — Tags: ${(p.tags || []).join(", ")}`
        };
      });
      problems = [...FALLBACK_PROBLEMS, ...cfMapped];
    }

    let mcqs = [...BACKEND_MCQS];
    if (otdbRes.status === "fulfilled" && Array.isArray(otdbRes.value?.results)) {
      const otdbMapped = otdbRes.value.results.map((q, idx) => {
        const options = [...q.incorrect_answers, q.correct_answer].map(decodeHtml);
        // deterministic shuffle by index
        const correctAnswer = decodeHtml(q.correct_answer);
        options.sort();
        return {
          id: `otdb-${idx}-${Date.now()}`,
          source: "OpenTDB Live CS",
          topic: "Computer Science",
          difficulty: q.difficulty || "medium",
          question: decodeHtml(q.question),
          options,
          correctIndex: options.indexOf(correctAnswer),
          explanation: `Correct answer: ${correctAnswer} (Category: ${decodeHtml(q.category)})`
        };
      });
      mcqs = [...BACKEND_MCQS, ...otdbMapped];
    }

    practiceCache = { timestamp: now, problems, mcqs };
  }

  const filterItem = (item, isMcq = false) => {
    const diffOk = difficulty === "ALL" || item.difficulty === difficulty;
    if (!diffOk) return false;
    if (topic === "ALL") return true;
    const tLower = topic.toLowerCase();
    if (isMcq) return item.topic.toLowerCase().includes(tLower);
    return item.topics.some((t) => t.toLowerCase().includes(tLower));
  };

  return {
    problems: practiceCache.problems.filter((p) => filterItem(p, false)),
    mcqs: practiceCache.mcqs.filter((m) => filterItem(m, true)),
    cachedAt: new Date(practiceCache.timestamp).toISOString()
  };
}
