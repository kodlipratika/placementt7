import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { runAnalysis } from "../lib/analysis";
import { saveHistoryEntry } from "../lib/storage";
import { createAnalysisEntry } from "../lib/entrySchema";

function makeId() {
  return `analysis_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function PracticePage() {
  const navigate = useNavigate();
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [jdText, setJdText] = useState("");
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");

  const handleAnalyze = () => {
    const trimmedJD = jdText.trim();
    if (!trimmedJD) {
      setError("Please paste a job description to analyze.");
      return;
    }

    if (trimmedJD.length < 200) {
      setWarning("This JD is too short to analyze deeply. Paste full JD for better output.");
    } else {
      setWarning("");
    }

    setError("");
    const analysis = runAnalysis({ company, role, jdText });
    const entry = createAnalysisEntry({
      id: makeId(),
      createdAt: new Date().toISOString(),
      company,
      role,
      jdText,
      analysis
    });

    saveHistoryEntry(entry);
    navigate("/results");
  };

  return (
    <section className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Offline JD Analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span className="text-muted">Company (optional)</span>
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Infosys"
                className="w-full rounded-lg border border-indigo-100 px-3 py-2 outline-none transition focus:border-primary"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="text-muted">Role (optional)</span>
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. SDE Intern"
                className="w-full rounded-lg border border-indigo-100 px-3 py-2 outline-none transition focus:border-primary"
              />
            </label>
          </div>

          <label className="space-y-1 text-sm">
            <span className="text-muted">Job Description</span>
            <textarea
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              rows={14}
              placeholder="Paste full JD text here..."
              className="w-full rounded-lg border border-indigo-100 px-3 py-2 outline-none transition focus:border-primary"
            />
          </label>

          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          {warning ? <p className="text-sm text-amber-700">{warning}</p> : null}

          <button
            type="button"
            onClick={handleAnalyze}
            className="inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Analyze
          </button>
        </CardContent>
      </Card>
    </section>
  );
}
