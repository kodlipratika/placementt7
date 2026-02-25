import { buildCompanyIntel } from "./companyIntel";
import { DEFAULT_OTHER_SKILLS, createEmptyExtractedSkills } from "./entrySchema";

const SKILL_PATTERNS = {
  coreCS: {
    DSA: /\b(dsa|data\s*structures?\s*(and|&)?\s*algorithms?)\b/i,
    OOP: /\b(oop|object[-\s]?oriented)\b/i,
    DBMS: /\bdbms\b/i,
    OS: /\b(os|operating\s*systems?)\b/i,
    Networks: /\b(networks?|computer\s*networks?)\b/i
  },
  languages: {
    Java: /\bjava\b/i,
    Python: /\bpython\b/i,
    JavaScript: /\b(javascript|js)\b/i,
    TypeScript: /\btypescript\b/i,
    C: /(?:^|[\s,;()])c(?:[\s,;()\/]|$)/i,
    "C++": /\bc\+\+\b/i,
    "C#": /\bc#\b/i,
    Go: /\b(golang|go)\b/i
  },
  web: {
    React: /\breact(?:\.js)?\b/i,
    "Next.js": /\bnext(?:\.js)?\b/i,
    "Node.js": /\bnode(?:\.js)?\b/i,
    Express: /\bexpress(?:\.js)?\b/i,
    REST: /\brest(?:ful)?\b/i,
    GraphQL: /\bgraphql\b/i
  },
  data: {
    SQL: /\bsql\b/i,
    MongoDB: /\bmongodb\b/i,
    PostgreSQL: /\bpostgresql\b/i,
    MySQL: /\bmysql\b/i,
    Redis: /\bredis\b/i
  },
  cloud: {
    AWS: /\baws\b/i,
    Azure: /\bazure\b/i,
    GCP: /\bgcp\b|\bgoogle\s*cloud\b/i,
    Docker: /\bdocker\b/i,
    Kubernetes: /\bkubernetes\b|\bk8s\b/i,
    "CI/CD": /\bci\/cd\b|\bcontinuous\s*integration\b|\bcontinuous\s*delivery\b/i,
    Linux: /\blinux\b/i
  },
  testing: {
    Selenium: /\bselenium\b/i,
    Cypress: /\bcypress\b/i,
    Playwright: /\bplaywright\b/i,
    JUnit: /\bjunit\b/i,
    PyTest: /\bpytest\b/i
  }
};

const QUESTION_MAP = {
  SQL: "Explain indexing and when it helps.",
  React: "Explain state management options in React and when to choose each.",
  DSA: "How would you optimize search in sorted data?",
  "Node.js": "How does Node.js handle concurrency without spawning threads per request?",
  Java: "What is the difference between abstract classes and interfaces in Java?",
  Python: "When would you use generators in Python and why?",
  GraphQL: "How do you prevent over-fetching and under-fetching with GraphQL?",
  Docker: "What is the difference between Docker image layers and containers?",
  Kubernetes: "How do Deployments and Services work together in Kubernetes?",
  OOP: "How does polymorphism improve maintainability in large codebases?",
  DBMS: "How do normalization and denormalization trade off in real systems?",
  OS: "What is context switching and why can excessive switching hurt performance?",
  Networks: "What is the TCP three-way handshake and when does it matter in debugging?",
  Selenium: "When would you choose Selenium over unit-level tests?",
  Cypress: "How would you reduce flaky end-to-end tests in Cypress?",
  Playwright: "How do Playwright fixtures improve test reliability?",
  "Next.js": "What are the tradeoffs between SSR, SSG, and CSR in Next.js?",
  Redis: "When should you choose Redis over a relational database cache table?"
};

function unique(values) {
  return [...new Set((values || []).filter(Boolean))];
}

function flattenSkills(extractedSkills) {
  return unique([
    ...extractedSkills.coreCS,
    ...extractedSkills.languages,
    ...extractedSkills.web,
    ...extractedSkills.data,
    ...extractedSkills.cloud,
    ...extractedSkills.testing,
    ...extractedSkills.other
  ]);
}

function hasDetectedSkills(extractedSkills) {
  return flattenSkills(extractedSkills).length > 0;
}

export function extractSkills(jdText) {
  const text = jdText || "";
  const extracted = createEmptyExtractedSkills();

  Object.entries(SKILL_PATTERNS).forEach(([category, map]) => {
    extracted[category] = Object.entries(map)
      .filter(([, regex]) => regex.test(text))
      .map(([skill]) => skill);
  });

  if (!hasDetectedSkills(extracted)) {
    extracted.other = [...DEFAULT_OTHER_SKILLS];
  }

  return extracted;
}

function pick(skills, fallback) {
  return skills.length ? skills.join(", ") : fallback;
}

export function generateChecklist(extractedSkills) {
  const core = extractedSkills.coreCS;
  const langs = extractedSkills.languages;
  const web = extractedSkills.web;
  const data = extractedSkills.data;
  const cloud = extractedSkills.cloud;
  const testing = extractedSkills.testing;
  const other = extractedSkills.other;
  const noTechSkills =
    core.length + langs.length + web.length + data.length + cloud.length + testing.length === 0;

  if (noTechSkills) {
    return [
      {
        roundTitle: "Round 1: Aptitude / Basics",
        items: [
          "Practice quantitative aptitude and verbal reasoning sets.",
          "Prepare concise self-introduction with project summary.",
          "Revise coding basics and common output questions.",
          "Practice communication-focused scenarios."
        ]
      },
      {
        roundTitle: "Round 2: Problem Solving + Basics",
        items: [
          "Solve beginner and intermediate coding problems.",
          "Explain approach before writing code.",
          "Practice debugging small broken snippets.",
          "Revise basic time and space complexity."
        ]
      },
      {
        roundTitle: "Round 3: Projects + Practical Discussion",
        items: [
          "Prepare project walkthrough using STAR structure.",
          "Highlight ownership, challenges, and outcomes.",
          "Map project impact to role expectations.",
          `Demonstrate ${pick(other, "communication and problem solving")} examples.`
        ]
      },
      {
        roundTitle: "Round 4: Managerial / HR",
        items: [
          "Prepare motivation and career direction answers.",
          "Practice teamwork and conflict-resolution examples.",
          "Prepare availability and relocation response.",
          "Draft 3 questions to ask the interviewer."
        ]
      }
    ];
  }

  return [
    {
      roundTitle: "Round 1: Aptitude / Basics",
      items: [
        "Practice quantitative aptitude (percentages, ratios, speed-distance).",
        "Solve 2 verbal reasoning sets and review weak areas.",
        `Revise ${pick(langs, "one primary language")} syntax and core constructs.`,
        "Practice coding-output and debugging basics.",
        "Prepare a concise self-introduction (60-90 seconds)."
      ]
    },
    {
      roundTitle: "Round 2: DSA + Core CS",
      items: [
        `Practice DSA patterns around ${core.includes("DSA") ? "arrays, strings, trees, and graphs" : "foundational logic patterns"}.`,
        `Revise core subjects: ${pick(core.filter((x) => x !== "DSA"), "DBMS, OS, and Networks basics")}.`,
        "Write time and space complexity for every solved problem.",
        `Rehearse schema/query questions with ${pick(data, "SQL fundamentals")}.`,
        "Attempt one timed coding round (60 minutes)."
      ]
    },
    {
      roundTitle: "Round 3: Tech interview (projects + stack)",
      items: [
        `Prepare architecture walkthrough using ${pick(web, "your primary stack")}.`,
        `List production tradeoffs involving ${pick(cloud, "deployment and scalability choices")}.`,
        `Practice quality and debugging discussion for ${pick(testing.concat(data), "API and test reliability")}.`,
        "Align resume bullets with metrics and ownership outcomes.",
        "Practice one deep project Q&A simulation."
      ]
    },
    {
      roundTitle: "Round 4: Managerial / HR",
      items: [
        "Prepare motivation answer: why this company and role.",
        "Draft examples for ownership, conflict resolution, and learning.",
        "Practice behavioral answers on teamwork and deadline handling.",
        "Prepare thoughtful reverse-questions for interviewers."
      ]
    }
  ];
}

export function generatePlan7Days(extractedSkills) {
  const noTechSkills =
    extractedSkills.coreCS.length +
      extractedSkills.languages.length +
      extractedSkills.web.length +
      extractedSkills.data.length +
      extractedSkills.cloud.length +
      extractedSkills.testing.length ===
    0;
  const hasReact = extractedSkills.web.includes("React");
  const hasNode = extractedSkills.web.includes("Node.js");
  const hasData = extractedSkills.data.length > 0;
  const hasCloud = extractedSkills.cloud.length > 0;

  if (noTechSkills) {
    return [
      {
        day: "Day 1-2",
        focus: "Basics + communication",
        tasks: [
          "Revise fundamental coding constructs and logic building.",
          "Prepare communication and self-introduction answers.",
          "Practice aptitude warmups and verbal reasoning."
        ]
      },
      {
        day: "Day 3-4",
        focus: "Problem solving practice",
        tasks: [
          "Solve 10-12 beginner/intermediate coding questions.",
          "Practice explaining brute-force and optimized versions.",
          "Review weak patterns from solved sets."
        ]
      },
      {
        day: "Day 5",
        focus: "Project + resume alignment",
        tasks: [
          "Prepare project story: problem, action, result.",
          "Update resume bullets with measurable outcomes.",
          "Practice project-based cross-questions."
        ]
      },
      {
        day: "Day 6",
        focus: "Mock interview questions",
        tasks: [
          "Run one technical mock focused on basics.",
          "Run one behavioral mock on communication and ownership.",
          "Capture mistakes and prepare correction notes."
        ]
      },
      {
        day: "Day 7",
        focus: "Revision + weak areas",
        tasks: [
          "Revisit top weak topics from the week.",
          "Attempt one combined mini assessment.",
          "Finalize short revision sheet."
        ]
      }
    ];
  }

  return [
    {
      day: "Day 1-2",
      focus: "Basics + core CS",
      tasks: [
        "Revise OOP, OS, DBMS, and Networks essentials.",
        hasData ? "Review SQL joins, indexing, and query optimization." : "Practice database design basics.",
        "Attempt aptitude warmups and short MCQ quizzes."
      ]
    },
    {
      day: "Day 3-4",
      focus: "DSA + coding practice",
      tasks: [
        "Solve 12-15 DSA problems with pattern grouping.",
        "Practice one timed coding round each day.",
        "Document complexity and edge-case handling."
      ]
    },
    {
      day: "Day 5",
      focus: "Project + resume alignment",
      tasks: [
        hasReact ? "Revise React component patterns and state management choices." : "Revise your primary project framework decisions.",
        hasNode ? "Review backend APIs, middleware, and error handling." : "Review backend service design in your project.",
        hasCloud ? "Review deployment architecture and CI/CD flow." : "Prepare project architecture and scaling discussion."
      ]
    },
    {
      day: "Day 6",
      focus: "Mock interview questions",
      tasks: [
        "Run one technical mock interview (45-60 minutes).",
        "Run one behavioral mock interview and refine answers.",
        "Capture repeated mistakes and create correction notes."
      ]
    },
    {
      day: "Day 7",
      focus: "Revision + weak areas",
      tasks: [
        "Revisit weakest 3 topics from the week.",
        "Solve a final mixed assessment set.",
        "Prepare concise revision notes for interview day."
      ]
    }
  ];
}

export function generateQuestions(extractedSkills) {
  const detected = flattenSkills(extractedSkills);
  const skillBased = detected.map((skill) => QUESTION_MAP[skill]).filter(Boolean);
  const noTechSkills =
    extractedSkills.coreCS.length +
      extractedSkills.languages.length +
      extractedSkills.web.length +
      extractedSkills.data.length +
      extractedSkills.cloud.length +
      extractedSkills.testing.length ===
    0;

  const base = noTechSkills
    ? [
        "How do you break down an unfamiliar problem into solvable parts?",
        "Describe a project where you handled unclear requirements.",
        "How do you communicate blockers to your team?",
        "How do you balance speed and quality under deadlines?",
        "How do you prepare before a technical interview week?"
      ]
    : [
        "Walk me through a project where you improved performance measurably.",
        "How do you debug an issue that you cannot reproduce locally?",
        "What tradeoffs did you make between speed of delivery and code quality?",
        "How do you prioritize tasks when multiple deadlines conflict?",
        "How would you explain your toughest technical concept to a non-technical stakeholder?"
      ];

  return unique([...skillBased, ...base]).slice(0, 10);
}

export function computeBaseScore({ company, role, jdText, extractedSkills }) {
  let score = 35;
  const categories = [
    extractedSkills.coreCS,
    extractedSkills.languages,
    extractedSkills.web,
    extractedSkills.data,
    extractedSkills.cloud,
    extractedSkills.testing
  ];
  const categoriesPresent = Math.min(6, categories.filter((arr) => arr.length > 0).length);
  score += categoriesPresent * 5;
  if ((company || "").trim()) score += 10;
  if ((role || "").trim()) score += 10;
  if ((jdText || "").length > 800) score += 10;
  return Math.min(100, score);
}

export function runAnalysis({ company, role, jdText }) {
  const extractedSkills = extractSkills(jdText);
  const detectedSkills = flattenSkills(extractedSkills);
  const checklist = generateChecklist(extractedSkills);
  const plan7Days = generatePlan7Days(extractedSkills);
  const questions = generateQuestions(extractedSkills);
  const baseScore = computeBaseScore({ company, role, jdText, extractedSkills });
  const companyIntel = buildCompanyIntel({ company, jdText, detectedSkills, extractedSkills });
  const roundMapping = companyIntel.roundMapping;

  return {
    extractedSkills,
    checklist,
    plan7Days,
    questions,
    baseScore,
    companyIntel,
    roundMapping
  };
}
