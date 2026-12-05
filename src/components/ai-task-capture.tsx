"use client";

import { useState } from "react";
import { Sparkles, Loader2, Check, RotateCcw } from "lucide-react";

type Analysis = {
  title: string;
  description: string;
  dimensionSlug: string | null;
  dimensionId: string | null;
  dimensionName: string | null;
  importance: number;
  urgency: number;
  goalContribution: number;
  delayRisk: number;
  estimatedMinutes: number | null;
  energyLevel: "low" | "medium" | "high" | null;
  deadline: string | null;
  deadlineSource: "user_provided" | "not_provided";
  isFixedTime: boolean;
  clarifyingQuestions: string[];
  rationale: string;
};

type SavedTask = {
  id: string;
  title: string;
  description: string | null;
  status: "inbox" | "active" | "completed" | "cancelled";
  createdAt: string;
};

export function AiTaskCapture({ onSaved }: { onSaved: (task: SavedTask) => void }) {
  const [text, setText] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function analyze() {
    if (text.trim().length < 3) return;
    setBusy(true);
    setError("");
    setAnalysis(null);
    try {
      const response = await fetch("/api/ai/analyze-task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not analyze this note.");
      setAnalysis(data.analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not analyze this note.");
    } finally {
      setBusy(false);
    }
  }

  async function saveRawNote() {
    if (text.trim().length < 1) return;
    setSaving(true);
    setError("");
    try {
      const rawNote = text.trim();
      const firstLine = rawNote.split(/\r?\n/, 1)[0]?.trim() || rawNote;
      const title = firstLine.length > 240
        ? firstLine.slice(0, 237).trimEnd() + "..."
        : firstLine;
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description: rawNote, source: "web" }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save this note.");
      onSaved(data.task);
      setText("");
      setAnalysis(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save this note.");
    } finally {
      setSaving(false);
    }
  }

  async function save() {
    if (!analysis) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: analysis.title,
          description: analysis.description,
          dimensionId: analysis.dimensionId,
          importance: analysis.importance,
          urgency: analysis.urgency,
          goalContribution: analysis.goalContribution,
          delayRisk: analysis.delayRisk,
          estimatedMinutes: analysis.estimatedMinutes,
          energyLevel: analysis.energyLevel,
          deadline: analysis.deadline,
          deadlineSource: analysis.deadlineSource,
          isFixedTime: analysis.isFixedTime,
          source: "web",
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save this task.");
      onSaved(data.task);
      setText("");
      setAnalysis(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save this task.");
    } finally {
      setSaving(false);
    }
  }

  function update<K extends keyof Analysis>(key: K, value: Analysis[K]) {
    setAnalysis((current) => current ? { ...current, [key]: value } : current);
  }

  return (
    <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-3 shadow-[0_8px_35px_rgba(0,0,0,.035)] sm:p-4">
      <div className="mb-2 flex items-center gap-2 px-2 text-xs font-semibold uppercase tracking-[.16em] text-neutral-500">
        <Sparkles size={14} className="text-red-600" /> AI task capture
      </div>
      <label htmlFor="capture" className="sr-only">Describe what needs your attention</label>
      <textarea
        id="capture"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Write naturally… e.g. Finalize the 1Click cloud pricing and send the proposal to the printer client by Friday."
        rows={3}
        maxLength={2000}
        className="w-full resize-y bg-transparent px-2 py-2 text-base outline-none placeholder:text-neutral-400"
      />
      <div className="flex items-center justify-between border-t border-neutral-100 pt-3">
        <span className="text-xs text-neutral-400">Nothing is saved until you approve it.</span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={saveRawNote}
            disabled={saving || busy || !text.trim()}
            className="rounded-xl border border-neutral-200 px-3 py-2.5 text-sm text-neutral-600 disabled:opacity-30"
          >
            Save raw note
          </button>
          <button
            type="button"
            onClick={analyze}
            disabled={busy || saving || text.trim().length < 3}
            className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-30"
          >
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {busy ? "Analyzing…" : "Analyze note"}
          </button>
        </div>
      </div>

      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}

      {analysis && (
        <div className="mt-5 border-t border-neutral-100 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Review task draft</h3>
            <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs text-neutral-600">
              {analysis.dimensionName || "Unassigned dimension"}
            </span>
          </div>

          <label className="mt-4 block text-xs font-medium text-neutral-500">Task title</label>
          <input
            value={analysis.title}
            onChange={(event) => update("title", event.target.value)}
            maxLength={240}
            className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-500"
          />

          <label className="mt-3 block text-xs font-medium text-neutral-500">Description</label>
          <textarea
            value={analysis.description}
            onChange={(event) => update("description", event.target.value)}
            maxLength={4000}
            rows={2}
            className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-500"
          />

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {([
              ["importance", "Importance"],
              ["urgency", "Urgency"],
              ["goalContribution", "Goal impact"],
              ["delayRisk", "Delay risk"],
            ] as const).map(([key, label]) => (
              <label key={key} className="text-xs text-neutral-500">
                {label}
                <select
                  value={analysis[key]}
                  onChange={(event) => update(key, Number(event.target.value))}
                  className="mt-1 w-full rounded-lg border border-neutral-200 bg-white px-2 py-2 text-sm text-neutral-900"
                >
                  {[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value} / 5</option>)}
                </select>
              </label>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-neutral-500">
            <span>Estimate: {analysis.estimatedMinutes ? analysis.estimatedMinutes + " min" : "Not estimated"}</span>
            <span>Energy: {analysis.energyLevel || "Not set"}</span>
            <span>Deadline: {analysis.deadline || "None provided"}</span>
            {analysis.isFixedTime && <span>Fixed-time commitment</span>}
          </div>

          {analysis.clarifyingQuestions.length > 0 && (
            <div className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
              <p className="font-medium">A few details may need clarification</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {analysis.clarifyingQuestions.map((question, index) => <li key={index}>{question}</li>)}
              </ul>
              <p className="mt-2 text-xs">You can add these details to your note above and analyze it again.</p>
            </div>
          )}

          <p className="mt-3 text-xs text-neutral-400">{analysis.rationale}</p>

          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => { setAnalysis(null); setError(""); }}
              className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 px-3 py-2 text-sm text-neutral-600"
            >
              <RotateCcw size={14} /> Discard
            </button>
            <button
              type="button"
              onClick={save}
              disabled={saving || !analysis.title.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-30"
            >
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
              {saving ? "Saving…" : "Approve & save task"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
