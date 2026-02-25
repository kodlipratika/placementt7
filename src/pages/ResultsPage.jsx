import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { computeFinalScore, getAllSkills } from "../lib/entrySchema";
import {
  getHistoryState,
  getLatestResult,
  getResultById,
  getSelectedResultId,
  updateHistoryEntry
} from "../lib/storage";

const SKILL_LABELS = {
  coreCS: "Core CS",
  languages: "Languages",
  web: "Web",
  data: "Data",
  cloud: "Cloud/DevOps",
  testing: "Testing",
  other: "Other"
};

function formatPlanText(plan7Days) {
  return plan7Days
    .map((day) => `${day.day} - ${day.focus}\n${day.tasks.map((task) => `- ${task}`).join("\n")}`)
    .join("\n\n");
}

function formatChecklistText(checklist) {
  return checklist
    .map(
      (round) =>
        `${round.roundTitle}\n${round.items.map((item, idx) => `${idx + 1}. ${item}`).join("\n")}`
    )
    .join("\n\n");
}

function formatQuestionsText(questions) {
  return questions.map((q, idx) => `${idx + 1}. ${q}`).join("\n");
}

function makeFullExport(result) {
  const intelLines = result.companyIntel
    ? [
        "",
        "COMPANY INTEL",
        `Company: ${result.companyIntel.companyName || "Not provided"}`,
        `Industry: ${result.companyIntel.industry || ""}`,
        `Estimated Size: ${result.companyIntel.sizeCategory || ""}`,
        `Typical Hiring Focus: ${result.companyIntel.hiringFocus || ""}`,
        result.companyIntel.note || ""
      ]
    : [];

  const roundLines = result.roundMapping.length
    ? [
        "",
        "ROUND MAPPING",
        ...result.roundMapping.flatMap((round) => [
          round.roundTitle,
          `Focus: ${(round.focusAreas || []).join(", ")}`,
          `Why: ${round.whyItMatters || ""}`,
          ""
        ])
      ]
    : [];

  return [
    "Placement Readiness Report",
    `Generated: ${new Date(result.createdAt).toLocaleString()}`,
    `Company: ${result.company || "Not provided"}`,
    `Role: ${result.role || "Not provided"}`,
    `Base Score: ${result.baseScore}/100`,
    `Final Score: ${result.finalScore}/100`,
    "",
    "KEY SKILLS EXTRACTED",
    ...Object.entries(result.extractedSkills).flatMap(([key, skills]) => [
      `${SKILL_LABELS[key] || key}: ${skills.join(", ")}`
    ]),
    "",
    "ROUND-WISE CHECKLIST",
    formatChecklistText(result.checklist),
    "",
    "7-DAY PLAN",
    formatPlanText(result.plan7Days),
    "",
    "10 LIKELY QUESTIONS",
    formatQuestionsText(result.questions),
    ...intelLines,
    ...roundLines
  ].join("\n");
}

function SkillTags({ extractedSkills, confidenceMap, onChangeConfidence }) {
  return (
    <div className="space-y-4">
      {Object.entries(extractedSkills).map(([key, skills]) => {
        if (!skills.length) return null;
        const category = SKILL_LABELS[key] || key;
        return (
          <div key={key}>
            <p className="mb-2 text-sm font-medium text-ink">{category}</p>
            <div className="space-y-2">
              {skills.map((skill) => {
                const selected = confidenceMap[skill] || "practice";
                return (
                  <div
                    key={`${key}_${skill}`}
                    className="flex flex-col gap-2 rounded-lg border border-indigo-100 bg-indigo-50/60 p-3 md:flex-row md:items-center md:justify-between"
                  >
                    <span className="text-sm font-medium text-primary">{skill}</span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onChangeConfidence(skill, "know")}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                          selected === "know"
                            ? "bg-primary text-white"
                            : "border border-indigo-200 bg-white text-primary hover:bg-indigo-50"
                        }`}
                      >
                        I know this
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeConfidence(skill, "practice")}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                          selected === "practice"
                            ? "bg-primary text-white"
                            : "border border-indigo-200 bg-white text-primary hover:bg-indigo-50"
                        }`}
                      >
                        Need practice
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function ResultsPage() {
  const [searchParams] = useSearchParams();
  const selectedFromQuery = searchParams.get("id");
  const [result, setResult] = useState(null);
  const [warning, setWarning] = useState("");

  useEffect(() => {
    const state = getHistoryState();
    setWarning(state.hasCorrupted ? "One saved entry couldn't be loaded. Create a new analysis." : "");

    let selectedResult = null;
    if (selectedFromQuery) selectedResult = getResultById(selectedFromQuery);
    if (!selectedResult) {
      const selected = getSelectedResultId();
      if (selected) selectedResult = getResultById(selected);
    }
    if (!selectedResult) selectedResult = getLatestResult();
    setResult(selectedResult || null);
  }, [selectedFromQuery]);

  const weakSkills = useMemo(() => {
    if (!result) return [];
    return Object.entries(result.skillConfidenceMap)
      .filter(([, value]) => value === "practice")
      .map(([skill]) => skill)
      .slice(0, 3);
  }, [result]);

  const handleChangeConfidence = (skill, value) => {
    if (!result) return;
    const updatedMap = { ...result.skillConfidenceMap, [skill]: value };
    const updatedFinal = computeFinalScore(result.baseScore, updatedMap);
    const updatedAt = new Date().toISOString();

    const updated = {
      ...result,
      skillConfidenceMap: updatedMap,
      finalScore: updatedFinal,
      updatedAt
    };

    setResult(updated);
    updateHistoryEntry(result.id, updated);
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard failures are non-fatal for local offline usage.
    }
  };

  const handleDownloadTxt = () => {
    if (!result) return;
    const text = makeFullExport(result);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `placement-analysis-${result.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!result) {
    return (
      <section className="mx-auto max-w-4xl space-y-4 p-6">
        {warning ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-700">
            {warning}
          </p>
        ) : null}
        <Card>
          <CardHeader>
            <CardTitle>No analysis found</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted">
              Run an analysis from Home or Practice to generate your first result.
            </p>
          </CardContent>
        </Card>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl space-y-6 p-6">
      {warning ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-700">
          {warning}
        </p>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Readiness Score: {result.finalScore}/100</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-2 text-sm text-muted md:grid-cols-4">
          <p>Company: {result.company || "Not provided"}</p>
          <p>Role: {result.role || "Not provided"}</p>
          <p>Base: {result.baseScore}/100</p>
          <p>{new Date(result.updatedAt).toLocaleString()}</p>
        </CardContent>
      </Card>

      {result.company ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Company Intel</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="rounded-lg border border-indigo-100 bg-indigo-50/40 p-3">
                <p className="text-muted">Company name</p>
                <p className="font-medium text-ink">
                  {result.companyIntel?.companyName || result.company}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-lg border border-indigo-100 p-3">
                  <p className="text-muted">Industry</p>
                  <p className="font-medium text-ink">{result.companyIntel?.industry}</p>
                </div>
                <div className="rounded-lg border border-indigo-100 p-3">
                  <p className="text-muted">Estimated size</p>
                  <p className="font-medium text-ink">{result.companyIntel?.sizeCategory}</p>
                </div>
              </div>
              <div className="rounded-lg border border-indigo-100 p-3">
                <p className="text-muted">Typical Hiring Focus</p>
                <p className="text-ink">{result.companyIntel?.hiringFocus}</p>
              </div>
              <p className="text-xs text-muted">{result.companyIntel?.note}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Round Mapping</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-4">
                {result.roundMapping.map((round, index) => (
                  <li key={round.roundTitle} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span className="mt-1 h-2.5 w-2.5 rounded-full bg-primary" />
                      {index !== result.roundMapping.length - 1 ? (
                        <span className="mt-1 h-10 w-px bg-indigo-200" />
                      ) : null}
                    </div>
                    <div className="pb-2">
                      <p className="text-sm font-semibold text-ink">{round.roundTitle}</p>
                      {round.focusAreas.length ? (
                        <p className="text-xs text-muted">
                          Focus: {round.focusAreas.join(", ")}
                        </p>
                      ) : null}
                      <p className="text-sm text-muted">
                        Why this round matters: {round.whyItMatters}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Export tools</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => copyText(formatPlanText(result.plan7Days))}
            className="rounded-lg border border-indigo-200 px-3 py-2 text-sm font-medium text-primary transition hover:bg-indigo-50"
          >
            Copy 7-day plan
          </button>
          <button
            type="button"
            onClick={() => copyText(formatChecklistText(result.checklist))}
            className="rounded-lg border border-indigo-200 px-3 py-2 text-sm font-medium text-primary transition hover:bg-indigo-50"
          >
            Copy round checklist
          </button>
          <button
            type="button"
            onClick={() => copyText(formatQuestionsText(result.questions))}
            className="rounded-lg border border-indigo-200 px-3 py-2 text-sm font-medium text-primary transition hover:bg-indigo-50"
          >
            Copy 10 questions
          </button>
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Download as TXT
          </button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Key skills extracted</CardTitle>
          </CardHeader>
          <CardContent>
            <SkillTags
              extractedSkills={result.extractedSkills}
              confidenceMap={result.skillConfidenceMap}
              onChangeConfidence={handleChangeConfidence}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>10 likely interview questions</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal space-y-2 pl-4 text-sm text-ink">
              {result.questions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Round-wise preparation checklist</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {result.checklist.map((round) => (
            <div key={round.roundTitle}>
              <p className="mb-2 font-semibold text-ink">{round.roundTitle}</p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-ink">
                {round.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>7-day plan</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {result.plan7Days.map((day) => (
            <div key={day.day} className="rounded-lg border border-indigo-100 p-4">
              <p className="text-sm font-semibold text-primary">{day.day}</p>
              <p className="mb-2 text-sm text-ink">{day.focus}</p>
              <ul className="list-disc space-y-1 pl-4 text-sm text-muted">
                {day.tasks.map((task) => (
                  <li key={task}>{task}</li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Action Next</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-muted">Top weak skills:</p>
          <div className="flex flex-wrap gap-2">
            {(weakSkills.length > 0 ? weakSkills : ["None identified"]).map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-primary"
              >
                {skill}
              </span>
            ))}
          </div>
          <p className="pt-1 text-sm font-medium text-ink">Start Day 1 plan now.</p>
        </CardContent>
      </Card>
    </section>
  );
}
