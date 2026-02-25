const ENTERPRISE_COMPANIES = [
  "amazon",
  "infosys",
  "tcs",
  "wipro",
  "accenture",
  "microsoft",
  "google",
  "meta",
  "ibm",
  "oracle",
  "cognizant",
  "capgemini"
];

const MID_SIZE_COMPANIES = ["zoho", "atlassian", "shopify", "razorpay", "freshworks"];

function getCompanySizeCategory(companyName = "") {
  const normalized = companyName.trim().toLowerCase();
  if (!normalized) return "Startup";
  if (ENTERPRISE_COMPANIES.some((name) => normalized.includes(name))) return "Enterprise";
  if (MID_SIZE_COMPANIES.some((name) => normalized.includes(name))) return "Mid-size";
  return "Startup";
}

function inferIndustry(companyName = "", jdText = "") {
  const source = `${companyName} ${jdText}`.toLowerCase();
  if (/\b(bank|fintech|payments|insurance)\b/.test(source)) return "Financial Services";
  if (/\b(health|pharma|medical|hospital)\b/.test(source)) return "Healthcare";
  if (/\b(retail|ecommerce|commerce|marketplace)\b/.test(source)) return "E-commerce";
  if (/\b(saas|software|cloud|platform|it services)\b/.test(source)) return "Technology Services";
  return "Technology Services";
}

function buildHiringFocus(sizeCategory) {
  if (sizeCategory === "Enterprise") {
    return "Structured DSA evaluation, core CS fundamentals, and consistency across multiple rounds.";
  }
  if (sizeCategory === "Mid-size") {
    return "Balanced focus on coding fundamentals, practical engineering judgment, and ownership potential.";
  }
  return "Practical problem solving, stack depth, and ability to ship features with ownership.";
}

export function generateRoundMapping({ sizeCategory, detectedSkills, extractedSkills }) {
  const skills = new Set(detectedSkills || []);
  const hasDSA = skills.has("DSA");
  const hasWeb = ["React", "Next.js", "Node.js", "Express"].some((skill) => skills.has(skill));
  const focusWeb = (extractedSkills?.web || []).slice(0, 3);
  const focusCore = (extractedSkills?.coreCS || []).slice(0, 3);
  const focusData = (extractedSkills?.data || []).slice(0, 2);

  if (sizeCategory === "Enterprise") {
    return [
      {
        roundTitle: "Round 1: Online Test (DSA + Aptitude)",
        focusAreas: hasDSA ? ["DSA", "Aptitude"] : ["Aptitude", "Coding basics"],
        whyItMatters: hasDSA
          ? "Screens problem-solving speed and accuracy on structured coding tasks."
          : "Establishes baseline aptitude and coding fundamentals at scale."
      },
      {
        roundTitle: `Round 2: Technical (${hasDSA ? "DSA + Core CS" : "Core CS + Fundamentals"})`,
        focusAreas: [...(hasDSA ? ["DSA"] : []), ...focusCore, ...focusData].slice(0, 4),
        whyItMatters: "Validates depth in algorithms, systems understanding, and communication under pressure."
      },
      {
        roundTitle: "Round 3: Tech + Projects",
        focusAreas: focusWeb.length ? focusWeb : ["Projects", "Implementation depth"],
        whyItMatters: "Checks how your project decisions translate into production-ready engineering judgment."
      },
      {
        roundTitle: "Round 4: HR",
        focusAreas: ["Communication", "Role alignment"],
        whyItMatters: "Confirms role alignment, motivation, and long-term team fit."
      }
    ];
  }

  if (sizeCategory === "Startup") {
    return [
      {
        roundTitle: `Round 1: ${hasWeb ? "Practical coding" : "Problem solving coding"}`,
        focusAreas: hasWeb ? focusWeb : ["Coding basics", "Problem solving"],
        whyItMatters: "Measures execution ability on realistic feature or debugging scenarios."
      },
      {
        roundTitle: `Round 2: ${hasWeb ? "System discussion" : "Technical deep dive"}`,
        focusAreas: hasWeb ? ["Architecture", "APIs", "Tradeoffs"] : [...focusCore, ...focusData].slice(0, 3),
        whyItMatters: "Evaluates architecture choices, tradeoffs, and ownership in ambiguous situations."
      },
      {
        roundTitle: "Round 3: Culture fit",
        focusAreas: ["Ownership", "Communication", "Adaptability"],
        whyItMatters: "Assesses collaboration style, initiative, and adaptability in fast-moving teams."
      }
    ];
  }

  return [
    {
      roundTitle: "Round 1: Online assessment",
      focusAreas: ["Aptitude", "Coding fundamentals"],
      whyItMatters: "Establishes consistent baseline across aptitude and coding fundamentals."
    },
    {
      roundTitle: "Round 2: Technical interview",
      focusAreas: [...focusCore, ...focusWeb].slice(0, 4),
      whyItMatters: "Validates technical depth and practical implementation thinking."
    },
    {
      roundTitle: "Round 3: Project and behavioral",
      focusAreas: ["Projects", "Communication", "Execution"],
      whyItMatters: "Evaluates ownership, communication, and role readiness."
    }
  ];
}

export function buildCompanyIntel({ company, jdText, detectedSkills, extractedSkills }) {
  const companyName = (company || "").trim();
  const sizeCategory = getCompanySizeCategory(companyName);
  const industry = inferIndustry(companyName, jdText);
  const hiringFocus = buildHiringFocus(sizeCategory);
  const roundMapping = generateRoundMapping({ sizeCategory, detectedSkills, extractedSkills });

  return {
    companyName,
    industry,
    sizeCategory,
    hiringFocus,
    roundMapping,
    note: "Demo Mode: Company intel generated heuristically."
  };
}
