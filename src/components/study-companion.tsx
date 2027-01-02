"use client";

import { useState } from "react";
import { getNextIncompleteReadingDay, readDailyProgress } from "@/lib/daily-progress";

export default function StudyCompanion() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);

  async function ask() {
    setBusy(true);
    setAnswer("");
    const dayId = getNextIncompleteReadingDay(readDailyProgress())?.id ?? "day-001";
    try {
      const response = await fetch("/api/companion", { method: "POST", body: JSON.stringify({ dayId, question }) });
      const data = (await response.json()) as { answer?: string; error?: string };
      setAnswer(data.answer ?? data.error ?? "");
    } catch {
      setAnswer("You seem to be offline. Try again when connected.");
    }
    setBusy(false);
  }

  return (
    <section className="journal companion">
      <div className="journal-card">
        <h2>Ask the study companion</h2>
        <p>An AI helper for today’s passages. It can be wrong, so check what it says against Scripture. Your question is sent to Anthropic to be answered, so leave out private details.</p>
        <label>
          Your question
          <textarea rows={3} maxLength={500} value={question} onChange={(e) => setQuestion(e.target.value)} />
        </label>
        <button type="button" className="journal-save" disabled={busy || !question.trim()} onClick={() => void ask()}>
          {busy ? "Thinking..." : "Ask"}
        </button>
        <div aria-live="polite" className="companion-answer">{answer}</div>
      </div>
    </section>
  );
}
