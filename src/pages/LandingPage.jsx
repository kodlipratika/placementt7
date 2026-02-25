import { useState } from "react";
import { BarChart3, Code2, Video } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { runAnalysis } from "../lib/analysis";
import { createAnalysisEntry } from "../lib/entrySchema";
import { saveHistoryEntry } from "../lib/storage";

const features = [
  {
    title: "Practice Problems",
    description: "Sharpen your coding and aptitude skills with curated question sets.",
    icon: Code2
  },
  {
    title: "Mock Interviews",
    description: "Simulate real interview rounds and improve confidence with feedback.",
    icon: Video
  },
  {
    title: "Track Progress",
    description: "Monitor consistency, strengths, and gaps in one focused dashboard.",
    icon: BarChart3
  }
];

function makeId() {
  return `analysis_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function LandingPage() {
  const navigate = useNavigate();
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [jdText, setJdText] = useState("");
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");

  const handleAnalyze = () => {
    const trimmed = jdText.trim();
    if (!trimmed) {
      setError("Please paste a job description to analyze.");
      return;
    }

    if (trimmed.length < 200) {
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
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-purple-50 text-ink">
      <main className="mx-auto max-w-6xl px-6 py-14 md:py-20">
        <section className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-ink md:text-6xl">
            Ace Your Placement
          </h1>
          <p className="mt-5 text-lg text-muted md:text-xl">
            Practice, assess, and prepare for your dream job
          </p>
          <Link
            to="/app"
            className="mt-8 inline-flex rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            Get Started
          </Link>
        </section>

        <section className="mx-auto mt-12 max-w-4xl rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-ink">Quick JD Analysis</h2>
          <p className="mt-1 text-sm text-muted">Paste full JD to generate a complete readiness output.</p>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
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
          <label className="mt-4 block space-y-1 text-sm">
            <span className="text-muted">Job Description (required)</span>
            <textarea
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              rows={10}
              placeholder="Paste complete JD here..."
              className="w-full rounded-lg border border-indigo-100 px-3 py-2 outline-none transition focus:border-primary"
            />
          </label>
          {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
          {warning ? <p className="mt-3 text-sm text-amber-700">{warning}</p> : null}
          <button
            type="button"
            onClick={handleAnalyze}
            className="mt-4 inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Analyze
          </button>
        </section>

        <section className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm"
              >
                <div className="mb-4 inline-flex rounded-xl bg-indigo-100 p-3 text-primary">
                  <Icon size={22} />
                </div>
                <h2 className="text-xl font-semibold text-ink">{feature.title}</h2>
                <p className="mt-2 text-sm leading-6 text-muted">{feature.description}</p>
              </article>
            );
          })}
        </section>
      </main>

      <footer className="border-t border-indigo-100 bg-white py-5 text-center text-sm text-slate-600">
        Copyright (c) {new Date().getFullYear()} Placement Readiness Platform. All rights
        reserved.
      </footer>
    </div>
  );
}
