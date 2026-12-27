
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/app-shell";

import {
  getActiveReadingDay,
  getDayProgress,
  readDailyProgress,
  isReadingComplete,
  recordAssessmentAttempt,
  type AssessmentAnswer,
  type DailyProgress,
} from "@/lib/daily-progress";

import type { DailyReading } from "@/lib/reading-plan";

type CloudAttemptStatus = "idle" | "saving" | "saved" | "failed";

type AssessmentQuestion = {
  id: string;
  type: "multiple-choice" | "fill";
  passage: string;
  passageId: string;
  question: string;
  options?: string[];
};

type AssessmentFeedback = {
  explanation?: string;
  correct: boolean;
  displayAnswer?: string;
};

function CloudAttemptNotice({
  status,
  error,
}: {
  status: CloudAttemptStatus;
  error: string;
}) {
  if (status === "idle") return null;

  return (
    <div
      className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
      role="status"
      aria-live="polite"
    >
      {status === "saving" && (
        <p className="text-sm text-[var(--muted)]">
          Saving your assessment attempt to your account...
        </p>
      )}

      {status === "saved" && (
        <p className="text-sm text-[var(--muted)]">
          Your assessment attempt has been saved to your account.
        </p>
      )}

      {status === "failed" && (
        <div>
          <p className="text-sm font-medium text-[var(--foreground)]">
            Your attempt could not be saved to your account.
          </p>

          <p className="mt-2 text-sm text-[var(--muted)]">
            {error}
          </p>
        </div>
      )}
    </div>
  );
}

export default function AssessmentPage() {
  const [progress, setProgress] = useState<DailyProgress | null>(null);
  const [activeDay, setActiveDay] = useState<DailyReading | null>(null);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const [attemptResults, setAttemptResults] = useState<
    Record<string, boolean>
  >({});

  const [revisitedPassages, setRevisitedPassages] = useState<string[]>([]);
  const [progressLoaded, setProgressLoaded] = useState(false);
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [questionsError, setQuestionsError] = useState("");
  const [assessmentFeedback, setAssessmentFeedback] = useState<Record<string, AssessmentFeedback>>({});

  const [savingCloudAttempt, setSavingCloudAttempt] = useState(false);

  const [cloudAttemptStatus, setCloudAttemptStatus] =
    useState<CloudAttemptStatus>("idle");

  const [cloudAttemptError, setCloudAttemptError] = useState("");

  const dayProgress = useMemo(() => {
    if (!progress || !activeDay) return null;

    return getDayProgress(progress, activeDay.id);
  }, [progress, activeDay]);

  const readingComplete = dayProgress
    ? isReadingComplete(dayProgress)
    : false;

  const assessmentComplete = dayProgress?.assessment.completed ?? false;
  const attempts = dayProgress?.assessment.attempts ?? 0;

  const answeredCount = useMemo(
    () =>
      questions.filter((question) =>
        Boolean(answers[question.id]?.trim())
      ).length,
    [answers, questions]
  );

  const questionProgress =
    questions.length > 0
      ? Math.round((answeredCount / questions.length) * 100)
      : 0;

  const correctCount = Object.values(attemptResults).filter(Boolean).length;

  const incorrectQuestions = questions.filter(
    (question) => attemptResults[question.id] === false
  );

  const allIncorrectPassagesRevisited =
    incorrectQuestions.length > 0 &&
    incorrectQuestions.every((question) =>
      revisitedPassages.includes(question.passageId)
    );

  const allAnswersCorrect =
    submitted &&
    questions.length > 0 &&
    questions.every(
      (question) => attemptResults[question.id] === true
    );

  useEffect(() => {
    function loadProgress() {
      const currentProgress = readDailyProgress();
      const currentDay = getActiveReadingDay(currentProgress);

      setProgress(currentProgress);
      setActiveDay(currentDay ?? null);
      setProgressLoaded(true);
    }

    loadProgress();

    window.addEventListener("storage", loadProgress);
    window.addEventListener("daily-progress-updated", loadProgress);

    return () => {
      window.removeEventListener("storage", loadProgress);
      window.removeEventListener("daily-progress-updated", loadProgress);
    };
  }, []);

  useEffect(() => {
    if (!activeDay?.id) {
      setQuestions([]);
      return;
    }

    const controller = new AbortController();

    async function loadQuestions() {
      setQuestionsLoading(true);
      setQuestionsError("");
      setQuestions([]);

      try {
        const response = await fetch(
          `/api/assessment?dayId=${encodeURIComponent(activeDay!.id)}`,
          { signal: controller.signal, cache: "no-store" }
        );
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error || "Unable to load assessment questions.");
        }

        setQuestions(Array.isArray(payload.questions) ? payload.questions : []);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        setQuestionsError(
          error instanceof Error ? error.message : "Unable to load assessment questions."
        );
      } finally {
        if (!controller.signal.aborted) setQuestionsLoading(false);
      }
    }

    void loadQuestions();
    return () => controller.abort();
  }, [activeDay?.id]);

  function updateAnswer(questionId: string, answer: string) {
    setAnswers((current) => ({
      ...current,
      [questionId]: answer,
    }));
  }

  async function submitAssessment() {
    if (
      !progress ||
      !activeDay ||
      !progressLoaded ||
      !readingComplete ||
      answeredCount !== questions.length ||
      questions.length === 0 ||
      submitted ||
      savingCloudAttempt
    ) {
      return;
    }

    setSavingCloudAttempt(true);
    setCloudAttemptStatus("saving");
    setCloudAttemptError("");

    try {
      const response = await fetch("/api/assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dayId: activeDay.id,
          answers: questions.map((question) => ({
            questionId: question.id,
            answer: answers[question.id].trim(),
          })),
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Your assessment could not be submitted.");
      }

      const results: Record<string, boolean> = {};
      const feedback: Record<string, AssessmentFeedback> = {};
      const assessmentAnswers: AssessmentAnswer[] = payload.results.map(
        (result: { questionId: string; correct: boolean; explanation?: string; displayAnswer?: string }) => {
          results[result.questionId] = result.correct;
          feedback[result.questionId] = {
            correct: result.correct,
            displayAnswer: result.displayAnswer,
            explanation: result.explanation,
          };

          return {
            questionId: result.questionId,
            answer: answers[result.questionId].trim(),
            correct: result.correct,
          };
        }
      );

      const allCorrect = payload.passed === true;
      const updatedProgress = recordAssessmentAttempt(
        assessmentAnswers,
        allCorrect,
        activeDay.id
      );

      setProgress(updatedProgress);
      setAttemptResults(results);
      setAssessmentFeedback(feedback);
      setSubmitted(true);
      setCloudAttemptStatus("saved");
    } catch (error) {
      console.error("Assessment submission failed:", error);
      setCloudAttemptStatus("failed");
      setCloudAttemptError(
        error instanceof Error
          ? error.message
          : "Your attempt could not be submitted. Please try again."
      );
    } finally {
      setSavingCloudAttempt(false);
    }
  }

  function markPassageRevisited(passageId: string) {
    setRevisitedPassages((current) =>
      current.includes(passageId)
        ? current
        : [...current, passageId]
    );
  }

  function retryAssessment() {
    if (!allIncorrectPassagesRevisited) return;

    setAnswers({});
    setAttemptResults({});
    setAssessmentFeedback({});
    setRevisitedPassages([]);
    setSubmitted(false);
    setCloudAttemptStatus("idle");
    setCloudAttemptError("");
  }

  if (!progressLoaded || !activeDay) {
    return (
      <AppShell active="study">
        <main className="mx-auto w-full max-w-4xl px-5 py-16 sm:px-8">
          <p className="text-sm text-[var(--muted)]">
            {!progressLoaded
              ? "Preparing your assessment..."
              : "No reading day is currently available."}
          </p>

          {progressLoaded && (
            <Link
              href="/study"
              className="mt-6 inline-flex items-center gap-2 text-sm text-[var(--foreground)]"
            >
              Return to your study plan →
            </Link>
          )}
        </main>
      </AppShell>
    );
  }

  if (!readingComplete) {
    return (
      <AppShell active="study">
        <main className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-10">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
              DAILY ASSESSMENT
            </span>

            <h1 className="mt-5 font-serif text-4xl text-[var(--foreground)]">
              Your reading comes first.
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[var(--muted)]">
              Complete all {activeDay.readings.length} Scripture passages
              assigned to Day {String(activeDay.dayNumber).padStart(2, "0")}{" "}
              before beginning the assessment. The questions are designed
              to help you reflect on what you have read.
            </p>

            <Link
              href="/read"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[var(--foreground)] px-6 py-3 text-sm font-medium text-[var(--background)] transition hover:opacity-80"
            >
              Return to reading
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </main>
      </AppShell>
    );
  }

  if (questionsLoading) {
    return (
      <AppShell active="study">
        <main className="mx-auto w-full max-w-4xl px-5 py-16 sm:px-8">
          <p className="text-sm text-[var(--muted)]">Preparing your assessment questions...</p>
        </main>
      </AppShell>
    );
  }

  if (questionsError) {
    return (
      <AppShell active="study">
        <main className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-10">
            <h1 className="font-serif text-3xl text-[var(--foreground)]">Assessment unavailable</h1>
            <p className="mt-4 text-sm leading-7 text-[var(--muted)]">{questionsError}</p>
            <button type="button" onClick={() => window.location.reload()} className="mt-7 rounded-full bg-[var(--foreground)] px-6 py-3 text-sm font-medium text-[var(--background)]">Try again</button>
          </div>
        </main>
      </AppShell>
    );
  }

  if (assessmentComplete) {
    return (
      <AppShell active="study">
        <main className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-10">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--foreground)] text-xl text-[var(--background)]">
              ✓
            </div>

            <span className="mt-8 block text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
              ASSESSMENT COMPLETED
            </span>

            <h1 className="mt-4 font-serif text-4xl text-[var(--foreground)]">
              Well understood.
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[var(--muted)]">
              You have answered every question correctly and completed
              Day {String(activeDay.dayNumber).padStart(2, "0")}'s
              assessment. Your daily progress has been updated.
            </p>

            <CloudAttemptNotice
              status={cloudAttemptStatus}
              error={cloudAttemptError}
            />

            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[var(--border)] p-5">
                <span className="text-xs text-[var(--muted)]">
                  QUESTIONS
                </span>
                <strong className="mt-2 block text-2xl text-[var(--foreground)]">
                  {questions.length}/{questions.length}
                </strong>
              </div>

              <div className="rounded-2xl border border-[var(--border)] p-5">
                <span className="text-xs text-[var(--muted)]">
                  ATTEMPTS
                </span>
                <strong className="mt-2 block text-2xl text-[var(--foreground)]">
                  {attempts}
                </strong>
              </div>
            </div>

            <Link
              href="/"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[var(--foreground)] px-6 py-3 text-sm font-medium text-[var(--background)] transition hover:opacity-80"
            >
              Return to dashboard
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </main>
      </AppShell>
    );
  }

  if (questions.length === 0) {
    return (
      <AppShell active="study">
        <main className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-10">
            <h1 className="font-serif text-3xl text-[var(--foreground)]">
              Assessment coming soon.
            </h1>

            <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
              Questions for this reading day have not been prepared yet.
              Your reading progress remains unchanged.
            </p>

            <Link
              href="/read"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[var(--foreground)] px-6 py-3 text-sm font-medium text-[var(--background)]"
            >
              Return to reading →
            </Link>
          </div>
        </main>
      </AppShell>
    );
  }

  return (
    <AppShell active="study">
      <main className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 lg:py-14">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
            <Link href="/" className="transition hover:text-[var(--foreground)]">
              Dashboard
            </Link>
            <span>/</span>
            <span className="text-[var(--foreground)]">Assessment</span>
          </div>

          <span className="rounded-full border border-[var(--border)] px-4 py-2 text-xs font-medium text-[var(--muted)]">
            DAY {String(activeDay.dayNumber).padStart(2, "0")} · 365
          </span>
        </div>

        <header className="mb-10 max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
            DAILY UNDERSTANDING
          </span>

          <h1 className="mt-4 font-serif text-4xl leading-tight text-[var(--foreground)] sm:text-5xl">
            Let the Word take root.
          </h1>

          <p className="mt-3 text-sm font-medium text-[var(--foreground)]">
            {activeDay.title}
          </p>

          <p className="mt-4 text-sm leading-7 text-[var(--muted)] sm:text-base">
            Take a moment to reflect on today's reading. These questions
            are not a race. Read carefully, think deeply, and answer
            honestly.
          </p>
        </header>

        <section className="mb-10 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.15em] text-[var(--muted)]">
                YOUR PROGRESS
              </span>
              <p className="mt-2 text-sm text-[var(--foreground)]">
                {answeredCount} of {questions.length} questions answered
              </p>
            </div>

            <strong className="text-2xl text-[var(--foreground)]">
              {questionProgress}%
            </strong>
          </div>

          <div
            className="mt-5 h-2 overflow-hidden rounded-full bg-[var(--border)]"
            role="progressbar"
            aria-label="Assessment progress"
            aria-valuenow={questionProgress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-[var(--foreground)] transition-all duration-300"
              style={{ width: `${questionProgress}%` }}
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-3 text-xs text-[var(--muted)]">
            <span>{questions.length} questions</span>
            <span>·</span>
            <span>Multiple choice and fill in the gap</span>
            <span>·</span>
            <span>Unlimited attempts</span>
          </div>
        </section>

        {submitted && !allAnswersCorrect && (
          <section
            className="mb-8 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
            aria-live="polite"
          >
            <span className="text-xs font-semibold uppercase tracking-[0.15em] text-[var(--muted)]">
              ATTEMPT REVIEW
            </span>

            <h2 className="mt-3 font-serif text-3xl text-[var(--foreground)]">
              Keep studying. You're getting there.
            </h2>

            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
              You answered {correctCount} out of {questions.length}
              {" "}questions correctly. Revisit the Scripture passages
              connected to your incorrect answers before trying again.
            </p>

            <div className="mt-6 space-y-4">
              {incorrectQuestions.map((question) => {
                const alreadyRevisited = revisitedPassages.includes(
                  question.passageId
                );

                return (
                  <div
                    key={question.id}
                    className="rounded-2xl border border-[var(--border)] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <strong className="text-sm text-[var(--foreground)]">
                        {question.passage}
                      </strong>

                      <span className="text-xs text-[var(--muted)]">
                        {alreadyRevisited
                          ? "Passage reviewed"
                          : "Review required"}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                      {assessmentFeedback[question.id]?.explanation}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <Link
                        href={`/read?day=${activeDay.id}&passage=${question.passageId}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-4 py-2 text-xs font-medium text-[var(--foreground)] transition hover:bg-[var(--background)]"
                      >
                        Revisit {question.passage}
                        <span aria-hidden="true">↗</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() =>
                          markPassageRevisited(question.passageId)
                        }
                        disabled={alreadyRevisited}
                        className="rounded-full bg-[var(--foreground)] px-4 py-2 text-xs font-medium text-[var(--background)] transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {alreadyRevisited
                          ? "Reviewed"
                          : "I have revisited this passage"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={retryAssessment}
              disabled={!allIncorrectPassagesRevisited}
              className="mt-7 inline-flex items-center gap-3 rounded-full bg-[var(--foreground)] px-6 py-3 text-sm font-medium text-[var(--background)] transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Try again
              <span aria-hidden="true">→</span>
            </button>

            {!allIncorrectPassagesRevisited && (
              <p className="mt-3 text-xs text-[var(--muted)]">
                Review every passage listed above to unlock your next attempt.
              </p>
            )}
          </section>
        )}

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submitAssessment();
          }}
          className="space-y-6"
        >
          {questions.map((question, index) => {
            const isCorrect = attemptResults[question.id] === true;
            const isIncorrect = attemptResults[question.id] === false;

            return (
              <section
                key={question.id}
                className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-[0.15em] text-[var(--muted)]">
                    QUESTION {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--muted)]">
                    {question.type === "multiple-choice"
                      ? "Multiple choice"
                      : "Fill in the gap"}
                  </span>
                </div>

                <p className="mt-5 text-xs font-medium text-[var(--muted)]">
                  {question.passage}
                </p>

                <h2 className="mt-2 text-lg font-medium leading-8 text-[var(--foreground)] sm:text-xl">
                  {question.question}
                </h2>

                {question.type === "multiple-choice" ? (
                  <div className="mt-6 grid gap-3">
                    {(question.options ?? []).map((option, optionIndex) => {
                      const selected = answers[question.id] === option;

                      return (
                        <label
                          key={option}
                          className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition ${
                            selected
                              ? "border-[var(--foreground)] bg-[var(--background)]"
                              : "border-[var(--border)] hover:bg-[var(--background)]"
                          } ${submitted ? "cursor-default" : ""}`}
                        >
                          <input
                            type="radio"
                            name={question.id}
                            value={option}
                            checked={selected}
                            onChange={() =>
                              updateAnswer(question.id, option)
                            }
                            disabled={submitted}
                            className="mt-1 accent-current"
                          />

                          <span className="flex-1 text-sm leading-6 text-[var(--foreground)]">
                            <span className="mr-2 text-xs text-[var(--muted)]">
                              {String.fromCharCode(65 + optionIndex)}.
                            </span>
                            {option}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-6">
                    <label
                      htmlFor={question.id}
                      className="mb-2 block text-xs font-medium text-[var(--muted)]"
                    >
                      YOUR ANSWER
                    </label>

                    <input
                      id={question.id}
                      type="text"
                      value={answers[question.id] ?? ""}
                      onChange={(event) =>
                        updateAnswer(question.id, event.target.value)
                      }
                      disabled={submitted}
                      placeholder="Type your answer here..."
                      className="w-full rounded-2xl border border-[var(--border)] bg-transparent px-4 py-4 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--foreground)] disabled:opacity-60"
                    />
                  </div>
                )}

                {submitted && (
                  <div
                    className="mt-5 rounded-2xl border border-[var(--border)] p-4"
                    aria-live="polite"
                  >
                    <strong className="text-sm text-[var(--foreground)]">
                      {isCorrect ? "Correct" : "Not quite"}
                    </strong>

                    {isIncorrect && question.type === "fill" && (
                      <p className="mt-2 text-sm text-[var(--muted)]">
                        Expected answer: {assessmentFeedback[question.id]?.displayAnswer ?? "Review the explanation and Scripture passage."}
                      </p>
                    )}

                    <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                      {assessmentFeedback[question.id]?.explanation}
                    </p>
                  </div>
                )}
              </section>
            );
          })}

          {!submitted && (
            <div className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:flex-row sm:items-center sm:p-8">
              <div>
                <strong className="text-sm text-[var(--foreground)]">
                  Ready to submit?
                </strong>

                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  Answer all {questions.length} questions before submitting.
                  You can review your answers as many times as you need.
                </p>
              </div>

              <button
                type="submit"
                disabled={
                  answeredCount !== questions.length ||
                  savingCloudAttempt
                }
                className="inline-flex shrink-0 items-center gap-3 rounded-full bg-[var(--foreground)] px-6 py-3 text-sm font-medium text-[var(--background)] transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {savingCloudAttempt ? "Saving..." : "Submit assessment"}
                <span aria-hidden="true">→</span>
              </button>
            </div>
          )}
        </form>

        {submitted && (
          <CloudAttemptNotice
            status={cloudAttemptStatus}
            error={cloudAttemptError}
          />
        )}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6">
          <Link
            href="/read"
            className="text-sm text-[var(--muted)] transition hover:text-[var(--foreground)]"
          >
            ← Return to Scripture reading
          </Link>

          <span className="text-xs text-[var(--muted)]">
            Attempt {attempts + (submitted ? 0 : 1)}
          </span>
        </div>
      </main>
    </AppShell>
  );
}
