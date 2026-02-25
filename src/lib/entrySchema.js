export const DEFAULT_OTHER_SKILLS = [
  "Communication",
  "Problem solving",
  "Basic coding",
  "Projects"
];

export function createEmptyExtractedSkills() {
  return {
    coreCS: [],
    languages: [],
    web: [],
    data: [],
    cloud: [],
    testing: [],
    other: []
  };
}

function unique(values) {
  return [...new Set((values || []).filter(Boolean))];
}

export function normalizeExtractedSkills(raw) {
  const normalized = createEmptyExtractedSkills();
  if (!raw || typeof raw !== "object") return normalized;

  if ("coreCS" in raw || "languages" in raw || "web" in raw) {
    normalized.coreCS = unique(raw.coreCS);
    normalized.languages = unique(raw.languages);
    normalized.web = unique(raw.web);
    normalized.data = unique(raw.data);
    normalized.cloud = unique(raw.cloud);
    normalized.testing = unique(raw.testing);
    normalized.other = unique(raw.other);
    return normalized;
  }

  normalized.coreCS = unique(raw["Core CS"]);
  normalized.languages = unique(raw.Languages);
  normalized.web = unique(raw.Web);
  normalized.data = unique(raw.Data);
  normalized.cloud = unique(raw["Cloud/DevOps"]);
  normalized.testing = unique(raw.Testing);
  normalized.other = unique(raw["General fresher stack"]);
  return normalized;
}

export function getAllSkills(extractedSkills) {
  const normalized = normalizeExtractedSkills(extractedSkills);
  return unique([
    ...normalized.coreCS,
    ...normalized.languages,
    ...normalized.web,
    ...normalized.data,
    ...normalized.cloud,
    ...normalized.testing,
    ...normalized.other
  ]);
}

export function createDefaultConfidenceMap(skills) {
  return skills.reduce((acc, skill) => {
    acc[skill] = "practice";
    return acc;
  }, {});
}

export function computeFinalScore(baseScore, skillConfidenceMap) {
  const base = Number.isFinite(baseScore) ? baseScore : 0;
  let score = base;
  Object.values(skillConfidenceMap || {}).forEach((value) => {
    score += value === "know" ? 2 : -2;
  });
  return Math.max(0, Math.min(100, score));
}

function normalizeRoundMapping(roundMapping) {
  if (!Array.isArray(roundMapping)) return [];
  return roundMapping
    .map((round) => {
      const roundTitle = (round?.roundTitle || round?.round || "").trim();
      if (!roundTitle) return null;
      return {
        roundTitle,
        focusAreas: Array.isArray(round?.focusAreas)
          ? round.focusAreas.filter(Boolean)
          : [],
        whyItMatters: (round?.whyItMatters || round?.why || "").trim()
      };
    })
    .filter(Boolean);
}

function normalizeChecklist(checklist) {
  if (!Array.isArray(checklist)) return [];
  return checklist
    .map((round) => {
      const roundTitle = (round?.roundTitle || round?.round || "").trim();
      if (!roundTitle) return null;
      return {
        roundTitle,
        items: Array.isArray(round?.items) ? round.items.filter(Boolean) : []
      };
    })
    .filter(Boolean);
}

function normalizePlan(plan7Days) {
  if (!Array.isArray(plan7Days)) return [];
  return plan7Days
    .map((item) => {
      const day = (item?.day || "").trim();
      if (!day) return null;
      return {
        day,
        focus: (item?.focus || "").trim(),
        tasks: Array.isArray(item?.tasks) ? item.tasks.filter(Boolean) : []
      };
    })
    .filter(Boolean);
}

function normalizeQuestions(questions) {
  return Array.isArray(questions) ? questions.filter(Boolean) : [];
}

export function normalizeHistoryEntry(entry) {
  if (!entry || typeof entry !== "object") return null;
  if (!entry.id || !entry.createdAt) return null;

  const extractedSkills = normalizeExtractedSkills(entry.extractedSkills);
  const skills = getAllSkills(extractedSkills);
  const providedMap =
    entry.skillConfidenceMap && typeof entry.skillConfidenceMap === "object"
      ? entry.skillConfidenceMap
      : {};
  const skillConfidenceMap = createDefaultConfidenceMap(skills);
  skills.forEach((skill) => {
    const value = providedMap[skill];
    if (value === "know" || value === "practice") skillConfidenceMap[skill] = value;
  });

  const baseScoreCandidate =
    entry.baseScore ?? entry.baseReadinessScore ?? entry.readinessScore ?? entry.finalScore ?? 0;
  const baseScore = Number.isFinite(baseScoreCandidate) ? baseScoreCandidate : 0;
  const finalScoreCandidate = entry.finalScore ?? entry.readinessScore;
  const finalScore = Number.isFinite(finalScoreCandidate)
    ? Math.max(0, Math.min(100, finalScoreCandidate))
    : computeFinalScore(baseScore, skillConfidenceMap);

  return {
    id: String(entry.id),
    createdAt: String(entry.createdAt),
    company: typeof entry.company === "string" ? entry.company : "",
    role: typeof entry.role === "string" ? entry.role : "",
    jdText: typeof entry.jdText === "string" ? entry.jdText : "",
    extractedSkills,
    roundMapping: normalizeRoundMapping(entry.roundMapping),
    checklist: normalizeChecklist(entry.checklist),
    plan7Days: normalizePlan(entry.plan7Days || entry.plan),
    questions: normalizeQuestions(entry.questions),
    baseScore,
    skillConfidenceMap,
    finalScore,
    updatedAt: typeof entry.updatedAt === "string" ? entry.updatedAt : String(entry.createdAt),
    companyIntel:
      entry.companyIntel && typeof entry.companyIntel === "object" ? entry.companyIntel : null
  };
}

export function createAnalysisEntry({ id, createdAt, company, role, jdText, analysis }) {
  const extractedSkills = normalizeExtractedSkills(analysis.extractedSkills);
  const skills = getAllSkills(extractedSkills);
  const skillConfidenceMap = createDefaultConfidenceMap(skills);
  const baseScore = analysis.baseScore;
  const finalScore = computeFinalScore(baseScore, skillConfidenceMap);
  const nowIso = createdAt || new Date().toISOString();

  return normalizeHistoryEntry({
    id,
    createdAt: nowIso,
    company: (company || "").trim(),
    role: (role || "").trim(),
    jdText: jdText || "",
    extractedSkills,
    roundMapping: analysis.roundMapping,
    checklist: analysis.checklist,
    plan7Days: analysis.plan7Days,
    questions: analysis.questions,
    baseScore,
    skillConfidenceMap,
    finalScore,
    updatedAt: nowIso,
    companyIntel: analysis.companyIntel
  });
}
