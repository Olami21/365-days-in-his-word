
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import SendVerse from "@/components/send-verse";
import { createClient } from "@/lib/supabase/client";
import ListenButton from "@/components/listen-button";
import VerseCard from "@/components/verse-card";
import AppShell from "@/components/app-shell";

import {
  getBiblePassage,
  type BibleTranslation,
  type BibleVerse,
} from "@/lib/bible/reader";

import {
  CURRENT_DAY_ID,
  READING_PROGRESS_KEY,
  getActiveReadingDay,
  getDayProgress,
  getReadingPercentage,
  isReadingComplete,
  markPassageComplete,
  readDailyProgress,
  type DailyProgress,
} from "@/lib/daily-progress";

import {
  getReadingDay,
  getNextReadingDay,
  getPreviousReadingDay,
  type ReadingPassage,
} from "@/lib/reading-plan";

type ReaderPreferences = {
  fontSize: "small" | "medium" | "large";
  translation: BibleTranslation;
};

type StudyReflection = {
  id: string;
  question_id: string;
  answer: string;
  created_at: string;
  updated_at: string;
};

const SETTINGS_KEY = "his-word-settings";
const BOOKMARKS_KEY = "his-word-reader-bookmarks";

const defaultReaderPreferences: ReaderPreferences = {
  fontSize: "medium",
  translation: "KJV",
};

const fontSizeValues: Record<ReaderPreferences["fontSize"], number> = {
  small: 17,
  medium: 19,
  large: 22,
};

function formatDayNumber(dayNumber: number): string {
  return String(dayNumber).padStart(2, "0");
}

function getBookLabel(passage: ReadingPassage): string {
  return passage.bookName;
}

function getPassageCategory(passage: ReadingPassage): string {
  return passage.testament === "old"
    ? "OLD TESTAMENT"
    : "NEW TESTAMENT";
}

function getPassageDescription(passage: ReadingPassage): string {
  return (
    passage.connection ??
    `Read ${passage.reference} carefully and consider how it contributes to today's study.`
  );
}

function isBibleTranslation(value: unknown): value is BibleTranslation {
  return value === "KJV" || value === "WEB" || value === "ASV";
}

function BackIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function BookmarkIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6.5 4.75A1.75 1.75 0 0 1 8.25 3h7.5a1.75 1.75 0 0 1 1.75 1.75V21l-5.5-3.6L6.5 21V4.75Z" />
    </svg>
  );
}

export default function ReadPage() {
  const [dayId, setDayId] = useState(CURRENT_DAY_ID);
  const [activePassage, setActivePassage] = useState(0);

  const [fontSize, setFontSize] = useState(
    fontSizeValues[defaultReaderPreferences.fontSize]
  );

  const [translation, setTranslation] =
    useState<BibleTranslation>("KJV");

  const [bookmarks, setBookmarks] = useState<string[]>([]);

  const [selectedVerse, setSelectedVerse] = useState<{
    chapter: number;
    verse: number;
  } | null>(null);

  const [passageVerses, setPassageVerses] = useState<BibleVerse[]>([]);
  const [scriptureLoading, setScriptureLoading] = useState(true);
  const [scriptureError, setScriptureError] = useState<string | null>(null);
  const [scriptureRetry, setScriptureRetry] = useState(0);

  const [note, setNote] = useState("");
  const [question, setQuestion] = useState("");

  const [showNoteEditor, setShowNoteEditor] = useState(false);
  const [showQuestionEditor, setShowQuestionEditor] = useState(false);

  const [reflections, setReflections] = useState<StudyReflection[]>([]);
  const [reflectionsLoading, setReflectionsLoading] = useState(false);
  const [reflectionSaving, setReflectionSaving] = useState(false);
  const [reflectionError, setReflectionError] = useState<string | null>(null);
  const [reflectionMessage, setReflectionMessage] = useState<string | null>(
    null
  );

  const [progress, setProgress] = useState<DailyProgress | null>(null);
  const [progressLoaded, setProgressLoaded] = useState(false);

  const [urlDayResolved, setUrlDayResolved] = useState(false);
  const [requestedPassage, setRequestedPassage] = useState<string | null>(
    null
  );

  const readingDay = useMemo(
    () => getReadingDay(dayId),
    [dayId]
  );

  const passages = readingDay?.readings ?? [];
  const passage = passages[activePassage];

  const dayProgress = progress
    ? getDayProgress(progress, dayId)
    : null;

  const completedPassages = dayProgress?.completedPassages ?? [];

  const readingPercentage = dayProgress
    ? getReadingPercentage(dayProgress)
    : 0;

  const readingComplete = dayProgress
    ? isReadingComplete(dayProgress)
    : false;

  const isPassageBookmarked = passage
    ? bookmarks.includes(`${dayId}:${passage.id}`)
    : false;

  const previousDay = readingDay
    ? getPreviousReadingDay(readingDay.dayNumber)
    : undefined;

  const nextDay = readingDay
    ? getNextReadingDay(readingDay.dayNumber)
    : undefined;

  const selectedVerseData = selectedVerse
    ? passageVerses.find(
        (verse) =>
          verse.chapter === selectedVerse.chapter &&
          verse.number === selectedVerse.verse
      )
    : undefined;

  const selectedNoteId =
    passage && selectedVerse
      ? `note:${passage.id}:${selectedVerse.chapter}:${selectedVerse.verse}`
      : null;

  const selectedQuestionId =
    passage && selectedVerse
      ? `question:${passage.id}:${selectedVerse.chapter}:${selectedVerse.verse}`
      : null;

  const savedNote = reflections.find(
    (item) => item.question_id === selectedNoteId
  );

  const savedQuestion = reflections.find(
    (item) => item.question_id === selectedQuestionId
  );

  // Resolve an explicitly requested day or passage from the URL.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    const requestedDayId = params.get("day");
    const passageId = params.get("passage");

    setRequestedPassage(passageId);

    if (requestedDayId && getReadingDay(requestedDayId)) {
      setDayId(requestedDayId);
    }

    setUrlDayResolved(true);
  }, []);

  // Load saved reader preferences.
  useEffect(() => {
    function loadReaderPreferences() {
      try {
        const saved = localStorage.getItem(SETTINGS_KEY);

        if (!saved) {
          setFontSize(fontSizeValues.medium);
          setTranslation(defaultReaderPreferences.translation);
          return;
        }

        const parsed: unknown = JSON.parse(saved);

        if (
          typeof parsed !== "object" ||
          parsed === null ||
          Array.isArray(parsed)
        ) {
          return;
        }

        const settings = parsed as Record<string, unknown>;

        const savedFontSize = settings.fontSize;
        const savedTranslation = settings.translation;

        const validFontSize: ReaderPreferences["fontSize"] =
          savedFontSize === "small"
            ? "small"
            : savedFontSize === "large"
              ? "large"
              : "medium";

        const validTranslation: BibleTranslation =
          isBibleTranslation(savedTranslation)
            ? savedTranslation
            : "KJV";

        setFontSize(fontSizeValues[validFontSize]);
        setTranslation(validTranslation);
      } catch {
        setFontSize(fontSizeValues.medium);
        setTranslation(defaultReaderPreferences.translation);
      }
    }

    loadReaderPreferences();

    window.addEventListener("storage", loadReaderPreferences);

    return () => {
      window.removeEventListener("storage", loadReaderPreferences);
    };
  }, []);

  const [bookmarksLoaded, setBookmarksLoaded] = useState(false);

  // Load bookmarks from the account, moving over any saved in this browser.
  useEffect(() => {
    async function loadBookmarks() {
      const { data, error } = await createClient()
        .from("user_bookmarks")
        .select("items")
        .maybeSingle();
      // Leave saving off if loading failed, so nothing is overwritten.
      if (error) return;

      let local: string[] = [];
      try {
        local = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) ?? "[]");
      } catch {
        // Ignore unreadable saved data.
      }
      localStorage.removeItem(BOOKMARKS_KEY);
      setBookmarks([...new Set<string>([...(data?.items ?? []), ...local])]);
      setBookmarksLoaded(true);
    }

    void loadBookmarks();
  }, []);

  // Restore progress and select the correct active day.
  useEffect(() => {
    if (!urlDayResolved) return;

    function loadProgress() {
      let currentProgress = readDailyProgress();

      if (dayId === CURRENT_DAY_ID) {
        const existingDay = getDayProgress(
          currentProgress,
          CURRENT_DAY_ID
        );

        if (existingDay.completedPassages.length === 0) {
          try {
            const legacySaved = localStorage.getItem(
              READING_PROGRESS_KEY
            );

            if (legacySaved) {
              const parsed: unknown = JSON.parse(legacySaved);

              if (
                typeof parsed === "object" &&
                parsed !== null &&
                "completedPassages" in parsed &&
                Array.isArray(parsed.completedPassages)
              ) {
                const legacyPassages = parsed.completedPassages.filter(
                  (id): id is string =>
                    typeof id === "string" &&
                    passages.some((item) => item.id === id)
                );

                for (const passageId of legacyPassages) {
                  currentProgress = markPassageComplete(
                    passageId,
                    CURRENT_DAY_ID
                  );
                }

                currentProgress = readDailyProgress();
              }
            }
          } catch {
            console.error(
              "Unable to migrate previous reading progress."
            );
          }
        }
      }

      const hasExplicitDay = new URLSearchParams(
        window.location.search
      ).has("day");

      if (!hasExplicitDay) {
        const activeDay = getActiveReadingDay(currentProgress);

        if (activeDay && activeDay.id !== dayId) {
          setDayId(activeDay.id);
          setProgress(currentProgress);
          setProgressLoaded(true);
          return;
        }
      }

      setProgress(currentProgress);
      setProgressLoaded(true);
    }

    setProgressLoaded(false);
    loadProgress();

    function handleProgressUpdate() {
      const updatedProgress = readDailyProgress();

      setProgress(updatedProgress);

      const hasExplicitDay = new URLSearchParams(
        window.location.search
      ).has("day");

      if (!hasExplicitDay) {
        const activeDay = getActiveReadingDay(updatedProgress);

        if (activeDay && activeDay.id !== dayId) {
          setDayId(activeDay.id);
        }
      }
    }

    window.addEventListener(
      "daily-progress-updated",
      handleProgressUpdate
    );

    window.addEventListener("storage", handleProgressUpdate);

    return () => {
      window.removeEventListener(
        "daily-progress-updated",
        handleProgressUpdate
      );

      window.removeEventListener("storage", handleProgressUpdate);
    };
  }, [dayId, urlDayResolved]);

  // Apply the requested passage after its day has loaded.
  useEffect(() => {
    if (!requestedPassage || !readingDay) return;

    const passageIndex = passages.findIndex(
      (item) => item.id === requestedPassage
    );

    if (passageIndex >= 0) {
      setActivePassage(passageIndex);
    }
  }, [requestedPassage, readingDay, passages]);

  // Load the actual Bible text for the selected passage and translation.
  useEffect(() => {
    if (!passage) {
      setPassageVerses([]);
      setScriptureLoading(false);
      setScriptureError(null);
      return;
    }

    const controller = new AbortController();

    async function loadScripture() {
      setScriptureLoading(true);
      setScriptureError(null);
      setPassageVerses([]);
      setSelectedVerse(null);

      try {
        const verses = await getBiblePassage(
          translation,
          passage.bookId,
          passage.startChapter,
          passage.endChapter,
          passage.startVerse,
          passage.endVerse,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setPassageVerses(verses);
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        console.error("Bible passage loading failed:", error);

        setScriptureError(
          error instanceof Error
            ? error.message
            : "An unexpected error occurred while loading Scripture."
        );
      } finally {
        if (!controller.signal.aborted) {
          setScriptureLoading(false);
        }
      }
    }

    loadScripture();

    return () => {
      controller.abort();
    };
  }, [
    translation,
    passage?.bookId,
    passage?.startChapter,
    passage?.endChapter,
    passage?.startVerse,
    passage?.endVerse,
    scriptureRetry,
  ]);

  // Reset passage-specific controls when the day changes.
  useEffect(() => {
    setActivePassage(0);
    setSelectedVerse(null);
    setShowNoteEditor(false);
    setShowQuestionEditor(false);
    setNote("");
    setQuestion("");
    setReflectionMessage(null);
    setReflectionError(null);
  }, [dayId]);

  // Load saved reflections for the current reading day.
  useEffect(() => {
    let cancelled = false;

    async function loadReflections() {
      setReflectionsLoading(true);
      setReflectionError(null);
      setReflectionMessage(null);

      try {
        const response = await fetch(
          `/api/reflections?dayId=${encodeURIComponent(dayId)}`,
          { cache: "no-store" }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || "Unable to load your reflections."
          );
        }

        if (!cancelled) {
          setReflections(result.reflections ?? []);
        }
      } catch (error) {
        if (!cancelled) {
          setReflectionError(
            error instanceof Error
              ? error.message
              : "Unable to load your reflections."
          );
        }
      } finally {
        if (!cancelled) {
          setReflectionsLoading(false);
        }
      }
    }

    loadReflections();

    return () => {
      cancelled = true;
    };
  }, [dayId]);

  // Restore saved text when a verse is selected.
  useEffect(() => {
    setNote(savedNote?.answer ?? "");
    setQuestion(savedQuestion?.answer ?? "");
    setReflectionMessage(null);
    setReflectionError(null);
  }, [
    selectedNoteId,
    selectedQuestionId,
    savedNote?.answer,
    savedQuestion?.answer,
  ]);

  // Save bookmarks.
  useEffect(() => {
    if (!bookmarksLoaded) return;
    void createClient()
      .from("user_bookmarks")
      .upsert({ items: bookmarks })
      .then(({ error }) => {
        if (error) console.error("Unable to save reader bookmarks.");
      });
  }, [bookmarks, bookmarksLoaded]);

  function saveReaderPreference(
    updates: Partial<ReaderPreferences>
  ) {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);

      const existing: Record<string, unknown> = saved
        ? JSON.parse(saved)
        : {};

      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({
          ...existing,
          ...updates,
        })
      );
    } catch {
      console.error("Unable to save reading preferences.");
    }
  }

  function changeTranslation(nextTranslation: BibleTranslation) {
    setTranslation(nextTranslation);
    saveReaderPreference({ translation: nextTranslation });
    setSelectedVerse(null);
  }

  function changePassage(index: number) {
    if (index < 0 || index >= passages.length) return;

    setActivePassage(index);
    setSelectedVerse(null);
    setShowNoteEditor(false);
    setShowQuestionEditor(false);
    setNote("");
    setQuestion("");
    setReflectionMessage(null);
    setReflectionError(null);

    const url = new URL(window.location.href);
    url.searchParams.set("day", dayId);
    url.searchParams.set("passage", passages[index].id);

    window.history.replaceState({}, "", url.toString());
  }

  function changeDay(nextDayId: string) {
    if (!getReadingDay(nextDayId)) return;

    setDayId(nextDayId);
    setRequestedPassage(null);
    setActivePassage(0);
    setSelectedVerse(null);

    window.history.pushState(
      {},
      "",
      `/read?day=${nextDayId}`
    );
  }

  function toggleBookmark() {
    if (!passage) return;

    const bookmarkId = `${dayId}:${passage.id}`;

    setBookmarks((current) =>
      current.includes(bookmarkId)
        ? current.filter((id) => id !== bookmarkId)
        : [...current, bookmarkId]
    );
  }

  function updateReaderFontSize(
    direction: "increase" | "decrease"
  ) {
    const sizes = [
      fontSizeValues.small,
      fontSizeValues.medium,
      fontSizeValues.large,
    ];

    const currentIndex = sizes.indexOf(fontSize);

    const nextIndex =
      direction === "increase"
        ? Math.min(currentIndex + 1, sizes.length - 1)
        : Math.max(currentIndex - 1, 0);

    const nextSize = sizes[nextIndex];

    setFontSize(nextSize);

    const preference: ReaderPreferences["fontSize"] =
      nextSize === fontSizeValues.small
        ? "small"
        : nextSize === fontSizeValues.large
          ? "large"
          : "medium";

    saveReaderPreference({ fontSize: preference });
  }

  function completePassage() {
    if (!passage || completedPassages.includes(passage.id)) return;

    const updated = markPassageComplete(passage.id, dayId);

    setProgress(updated);

    if (activePassage < passages.length - 1) {
      changePassage(activePassage + 1);
    }
  }

  function toggleVerseSelection(verse: BibleVerse) {
    setSelectedVerse((current) => {
      if (
        current?.chapter === verse.chapter &&
        current.verse === verse.number
      ) {
        return null;
      }

      return {
        chapter: verse.chapter,
        verse: verse.number,
      };
    });

    setShowNoteEditor(false);
    setShowQuestionEditor(false);
    setReflectionMessage(null);
    setReflectionError(null);
  }

  async function saveReflection(
    questionId: string,
    answer: string
  ) {
    if (!answer.trim() || reflectionSaving) return;

    setReflectionSaving(true);
    setReflectionError(null);
    setReflectionMessage(null);

    try {
      const response = await fetch("/api/reflections", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          dayId,
          questionId,
          answer,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to save your reflection."
        );
      }

      setReflections((current) => {
        const remaining = current.filter(
          (item) => item.question_id !== questionId
        );

        return [result.reflection, ...remaining];
      });

      setReflectionMessage("Your reflection has been saved.");

      if (questionId.startsWith("note:")) {
        setShowNoteEditor(false);
      } else {
        setShowQuestionEditor(false);
      }
    } catch (error) {
      setReflectionError(
        error instanceof Error
          ? error.message
          : "Unable to save your reflection."
      );
    } finally {
      setReflectionSaving(false);
    }
  }

  async function deleteReflection(questionId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this reflection?"
    );

    if (!confirmed) return;

    setReflectionError(null);
    setReflectionMessage(null);

    try {
      const response = await fetch("/api/reflections", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          dayId,
          questionId,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to delete your reflection."
        );
      }

      setReflections((current) =>
        current.filter(
          (item) => item.question_id !== questionId
        )
      );

      setReflectionMessage("Your reflection has been deleted.");
    } catch (error) {
      setReflectionError(
        error instanceof Error
          ? error.message
          : "Unable to delete your reflection."
      );
    }
  }

  if (!urlDayResolved || !progressLoaded) {
    return (
      <AppShell active="read">
        <main className="reader-page">
          <section className="reader-empty-state">
            <span className="reader-eyebrow">YOUR DAILY READING</span>
            <h1>Preparing your Scripture reading.</h1>
            <p>
              Loading your reading assignments and saved progress.
            </p>
          </section>
        </main>
      </AppShell>
    );
  }

  if (!readingDay) {
    return (
      <AppShell active="read">
        <main className="reader-page">
          <section className="reader-empty-state">
            <span className="reader-eyebrow">READING PLAN</span>
            <h1>This day is not available yet.</h1>
            <p>
              The reading schedule for this day has not been published.
              Continue with the available readings while we prepare the
              remaining days.
            </p>
            <Link href="/study" className="reader-primary-action">
              Return to study
            </Link>
          </section>
        </main>
      </AppShell>
    );
  }

  if (!passage) {
    return null;
  }

  return (
    <AppShell active="read">
      <main className="reader-page">
        <div className="reader-topline">
          <div className="reader-breadcrumb">
            <Link href="/">Dashboard</Link>
            <span className="breadcrumb-divider">/</span>
            <span>Day {formatDayNumber(readingDay.dayNumber)}</span>
          </div>

          <span className="reader-date">
            {new Date().toLocaleDateString("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "long",
            }).toUpperCase()}
          </span>
        </div>

        <header className="reader-intro">
          <div className="reader-heading-copy">
            <span className="reader-eyebrow">
              DAY {formatDayNumber(readingDay.dayNumber)} · YOUR DAILY READING
            </span>

            <h1>{readingDay.title}</h1>

            <p>{readingDay.subtitle}</p>
          </div>

          <div className="reader-day-indicator">
            <span>DAY</span>
            <strong>{formatDayNumber(readingDay.dayNumber)}</strong>
            <span>OF 365</span>
          </div>
        </header>

        <section
          className="reader-progress-section"
          aria-label="Reading progress"
        >
          <div className="reader-progress-heading">
            <div>
              <span className="reader-progress-label">
                TODAY&apos;S PROGRESS
              </span>

              <strong>
                {completedPassages.length} of {passages.length} passages
              </strong>
            </div>

            <span className="reader-progress-percentage">
              {readingPercentage}%
            </span>
          </div>

          <div
            className="reader-progress-track"
            role="progressbar"
            aria-valuenow={readingPercentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Daily passage completion"
          >
            <span style={{ width: `${readingPercentage}%` }} />
          </div>
        </section>

        <div className="reader-mobile-passage">
          <label htmlFor="passage-select">CURRENT PASSAGE</label>

          <select
            id="passage-select"
            value={activePassage}
            onChange={(event) =>
              changePassage(Number(event.target.value))
            }
          >
            {passages.map((item, index) => (
              <option key={item.id} value={index}>
                {item.companion ? `Companion: ${item.reference}` : item.reference}
              </option>
            ))}
          </select>
        </div>

        <div className="reader-workspace">
          <aside
            className="reader-rail"
            aria-label="Today's reading passages"
          >
            <div className="reader-rail-heading">
              <span className="reader-eyebrow">TODAY&apos;S SCRIPTURE</span>
              <span className="reader-rail-count">
                {String(passages.length).padStart(2, "0")} PASSAGES
              </span>
            </div>

            <div className="reader-passage-list">
              {passages.map((item, index) => {
                const isActive = activePassage === index;
                const isComplete = completedPassages.includes(item.id);

                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`reader-passage-item ${
                      isActive ? "is-active" : ""
                    }`}
                    onClick={() => changePassage(index)}
                    aria-current={isActive ? "step" : undefined}
                  >
                    <span className="reader-passage-marker">
                      {isComplete ? (
                        <span className="reader-check">✓</span>
                      ) : (
                        formatDayNumber(index + 1)
                      )}
                    </span>

                    <span className="reader-passage-details">
                      <strong>{getBookLabel(item)}</strong>
                      {item.companion && (
                        <span>Companion reading</span>
                      )}
                      <span>{item.reference}</span>
                    </span>

                    {isActive && (
                      <span className="reader-active-indicator" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="reader-rail-divider" />

            <div className="reader-rail-note">
              <span className="reader-eyebrow">A NOTE ON READING</span>
              <p>
                You do not have to rush. Understanding matters more than
                finishing quickly.
              </p>
            </div>

            <div className="reader-rail-bottom">
              <span className="reader-rail-bottom-label">TODAY&apos;S THEME</span>
              <strong>{readingDay.theme}</strong>
              <span>365 days · One day at a time</span>
            </div>
          </aside>

          <section className="reader-main">
            <div className="reader-scripture-top">
              <div>
                <span className="reader-eyebrow">
                  PASSAGE {activePassage + 1} OF {passages.length}
                  {passage.companion && " · COMPANION READING"}
                </span>

                <h2>{passage.reference}</h2>
                <p>{getPassageDescription(passage)}</p>
              </div>

              <button
                type="button"
                className={`reader-bookmark-button ${
                  isPassageBookmarked ? "is-saved" : ""
                }`}
                onClick={toggleBookmark}
                aria-pressed={isPassageBookmarked}
              >
                <BookmarkIcon filled={isPassageBookmarked} />

                <span>
                  {isPassageBookmarked ? "Saved" : "Save passage"}
                </span>
              </button>
            </div>

            <div className="reader-scripture-toolbar">
              <span className="reader-version-label">
                {getPassageCategory(passage)}
              </span>

              <div className="reader-text-controls">
                <label htmlFor="reader-translation">
                  Translation
                </label>

                <select
                  id="reader-translation"
                  value={translation}
                  onChange={(event) => {
                    const value = event.target.value;

                    if (isBibleTranslation(value)) {
                      changeTranslation(value);
                    }
                  }}
                  aria-label="Bible translation"
                >
                  <option value="KJV">KJV</option>
                  <option value="WEB">WEB</option>
                  <option value="ASV">ASV</option>
                </select>

                <span>Text size</span>

                <button
                  type="button"
                  onClick={() => updateReaderFontSize("decrease")}
                  disabled={fontSize <= fontSizeValues.small}
                  aria-label="Decrease text size"
                >
                  A−
                </button>

                <button
                  type="button"
                  onClick={() => updateReaderFontSize("increase")}
                  disabled={fontSize >= fontSizeValues.large}
                  aria-label="Increase text size"
                >
                  A+
                </button>
              </div>
            </div>

            <article className="reader-scripture-content">
              <div className="reader-scripture-title">
                <span>{passage.bookName}</span>
                <h3>{passage.reference}</h3>
              </div>

              {scriptureLoading ? (
                <div className="reader-scripture-placeholder" role="status">
                  <span className="reader-eyebrow">SCRIPTURE TEXT</span>
                  <h3>Loading {passage.reference}</h3>
                  <p>
                    Retrieving the {translation} text from your local
                    Bible library.
                  </p>
                </div>
              ) : scriptureError ? (
                <div className="reader-scripture-placeholder" role="alert">
                  <span className="reader-eyebrow">BIBLE LIBRARY</span>
                  <h3>Scripture could not be loaded</h3>
                  <p>{scriptureError}</p>

                  <button
                    type="button"
                    className="reader-primary-action"
                    onClick={() => setScriptureRetry((current) => current + 1)}
                  >
                    Try again
                  </button>
                </div>
              ) : passageVerses.length > 0 ? (
                <div
                  className="reader-verses"
                  style={{ fontSize: `${fontSize}px` }}
                >
                  {passageVerses.map((verse) => {
                    const isSelected =
                      selectedVerse?.chapter === verse.chapter &&
                      selectedVerse.verse === verse.number;

                    return (
                      <button
                        type="button"
                        key={`${verse.chapter}-${verse.number}`}
                        className={`reader-verse ${
                          isSelected ? "is-selected" : ""
                        }`}
                        onClick={() => toggleVerseSelection(verse)}
                        aria-pressed={isSelected}
                      >
                        <span className="reader-verse-number">
                          {verse.number}
                        </span>

                        <span className="reader-verse-text">
                          {verse.text}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="reader-scripture-placeholder">
                  <span className="reader-eyebrow">SCRIPTURE TEXT</span>
                  <h3>{passage.reference}</h3>
                  <p>
                    No verses were returned for this passage. Check the
                    passage assignment and the local Bible library.
                  </p>
                </div>
              )}
            </article>

            {selectedVerse && (
              <div className="verse-sheet" role="region" aria-label="Selected verse">
                <button
                  type="button"
                  className="verse-sheet-close"
                  onClick={() => {
                    setSelectedVerse(null);
                    setShowNoteEditor(false);
                    setShowQuestionEditor(false);
                  }}
                >
                  Close ✕
                </button>
            {selectedVerse !== null && selectedVerseData && (
              <div className="reader-selected-verse">
                <div>
                  <span className="reader-eyebrow">SELECTED VERSE</span>
                  <strong>
                    {passage.bookName} {selectedVerse.chapter}:
                    {selectedVerse.verse}
                  </strong>
                  <SendVerse
                    key={`${selectedVerse.chapter}:${selectedVerse.verse}:${translation}`}
                    book={passage.bookName}
                    chapter={selectedVerse.chapter}
                    verse={selectedVerse.verse}
                    translation={translation}
                    text={selectedVerseData.text}
                  />
                  <VerseCard
                    reference={`${passage.bookName} ${selectedVerse.chapter}:${selectedVerse.verse} (${translation})`}
                    text={selectedVerseData.text}
                  />
                  <ListenButton parts={[selectedVerseData.text]} />
                </div>

                <div className="reader-verse-actions">
                  <button
                    type="button"
                    onClick={() => {
                      setShowNoteEditor(true);
                      setShowQuestionEditor(false);
                    }}
                  >
                    {savedNote ? "Edit note" : "Add a note"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowQuestionEditor(true);
                      setShowNoteEditor(false);
                    }}
                  >
                    {savedQuestion ? "Edit question" : "I have a question"}
                  </button>
                </div>
              </div>
            )}

            {showNoteEditor && selectedVerseData && (
              <div className="reader-study-editor">
                <div className="reader-study-editor-heading">
                  <div>
                    <span className="reader-eyebrow">PERSONAL STUDY</span>
                    <h3>Write a note</h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowNoteEditor(false)}
                    aria-label="Close note editor"
                  >
                    ×
                  </button>
                </div>

                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="What stood out to you in this passage?"
                  rows={4}
                  maxLength={10000}
                />

                <p className="reader-editor-hint">
                  Your personal note is private and will be saved to your
                  account.
                </p>

                <button
                  type="button"
                  className="reader-editor-action"
                  onClick={() => {
                    if (selectedNoteId) {
                      saveReflection(selectedNoteId, note);
                    }
                  }}
                  disabled={!note.trim() || reflectionSaving}
                >
                  {reflectionSaving
                    ? "Saving..."
                    : savedNote
                      ? "Update note"
                      : "Save note"}
                </button>
              </div>
            )}

            {showQuestionEditor && selectedVerseData && (
              <div className="reader-study-editor">
                <div className="reader-study-editor-heading">
                  <div>
                    <span className="reader-eyebrow">
                      FURTHER UNDERSTANDING
                    </span>
                    <h3>What would you like to understand?</h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowQuestionEditor(false)}
                    aria-label="Close question editor"
                  >
                    ×
                  </button>
                </div>

                <textarea
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  placeholder="Write down what you are finding difficult to understand..."
                  rows={4}
                  maxLength={10000}
                />

                <p className="reader-editor-hint">
                  Your question will be saved privately so you can revisit
                  it during future study sessions.
                </p>

                <button
                  type="button"
                  className="reader-editor-action"
                  onClick={() => {
                    if (selectedQuestionId) {
                      saveReflection(selectedQuestionId, question);
                    }
                  }}
                  disabled={!question.trim() || reflectionSaving}
                >
                  {reflectionSaving
                    ? "Saving..."
                    : savedQuestion
                      ? "Update question"
                      : "Save question"}
                </button>
              </div>
            )}

            {selectedVerse && (
              <div className="reader-study-editor">
                <div className="reader-study-editor-heading">
                  <div>
                    <span className="reader-eyebrow">
                      YOUR SAVED REFLECTIONS
                    </span>
                    <h3>
                      {passage.bookName} {selectedVerse.chapter}:
                      {selectedVerse.verse}
                    </h3>
                  </div>
                </div>

                {reflectionError && (
                  <p role="alert">{reflectionError}</p>
                )}

                {reflectionMessage && (
                  <p role="status">{reflectionMessage}</p>
                )}

                {reflectionsLoading ? (
                  <p>Loading your saved reflections...</p>
                ) : (
                  <>
                    {savedNote && (
                      <div>
                        <strong>Personal note</strong>
                        <p style={{ whiteSpace: "pre-wrap" }}>
                          {savedNote.answer}
                        </p>

                        <button
                          type="button"
                          className="reader-secondary-action"
                          onClick={() => {
                            setNote(savedNote.answer);
                            setShowNoteEditor(true);
                            setShowQuestionEditor(false);
                          }}
                        >
                          Edit note
                        </button>

                        <button
                          type="button"
                          className="reader-secondary-action"
                          onClick={() =>
                            deleteReflection(savedNote.question_id)
                          }
                        >
                          Delete note
                        </button>
                      </div>
                    )}

                    {savedQuestion && (
                      <div>
                        <strong>Your question</strong>
                        <p style={{ whiteSpace: "pre-wrap" }}>
                          {savedQuestion.answer}
                        </p>

                        <button
                          type="button"
                          className="reader-secondary-action"
                          onClick={() => {
                            setQuestion(savedQuestion.answer);
                            setShowQuestionEditor(true);
                            setShowNoteEditor(false);
                          }}
                        >
                          Edit question
                        </button>

                        <button
                          type="button"
                          className="reader-secondary-action"
                          onClick={() =>
                            deleteReflection(savedQuestion.question_id)
                          }
                        >
                          Delete question
                        </button>
                      </div>
                    )}

                    {!savedNote && !savedQuestion && (
                      <p>
                        You haven&apos;t saved any notes or questions for
                        this verse yet.
                      </p>
                    )}
                  </>
                )}
              </div>
            )}
              </div>
            )}

            {reflectionError && !selectedVerse && (
              <div className="reader-study-editor" role="alert">
                <p>{reflectionError}</p>
              </div>
            )}

            {reflectionMessage && !selectedVerse && (
              <div className="reader-study-editor" role="status">
                <p>{reflectionMessage}</p>
              </div>
            )}

            <div className="reader-passage-footer">
              <button
                type="button"
                className="reader-secondary-action"
                onClick={() => changePassage(activePassage - 1)}
                disabled={activePassage === 0}
              >
                <span aria-hidden="true">←</span>
                Previous passage
              </button>

              {completedPassages.includes(passage.id) ? (
                <span className="reader-completed-label">
                  Passage completed
                </span>
              ) : (
                <button
                  type="button"
                  className="reader-primary-action"
                  onClick={completePassage}
                >
                  Mark as read
                  <span aria-hidden="true">→</span>
                </button>
              )}

              {activePassage < passages.length - 1 && (
                <button
                  type="button"
                  className="reader-secondary-action reader-next-action"
                  onClick={() => changePassage(activePassage + 1)}
                >
                  Next passage
                  <span aria-hidden="true">→</span>
                </button>
              )}
            </div>

            {readingComplete && (
              <div className="reader-completion-panel" role="status">
                <span className="reader-completion-symbol">✓</span>

                <div>
                  <strong>Today&apos;s reading is complete.</strong>

                  <p>
                    You have marked all {passages.length} assigned
                    passages as read. Continue to the assessment when
                    you&apos;re ready.
                  </p>

                  <Link
                    href={`/assessment?day=${dayId}`}
                    className="reader-primary-action"
                  >
                    Continue to assessment
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            )}

            <div className="reader-reflection-prompt">
              <span className="reader-eyebrow">BEFORE YOU MOVE ON</span>
              <h3>What is one thing you want to remember?</h3>

              <p>
                Give yourself a moment to think about what you have read.
                Understanding often begins with a question.
              </p>
            </div>

            <nav
              className="reader-day-navigation"
              aria-label="Reading day navigation"
            >
              {previousDay ? (
                <button
                  type="button"
                  onClick={() => changeDay(previousDay.id)}
                >
                  <BackIcon />
                  <span>
                    <small>PREVIOUS DAY</small>
                    Day {formatDayNumber(previousDay.dayNumber)}
                  </span>
                </button>
              ) : (
                <span />
              )}

              {nextDay && (
                <button
                  type="button"
                  onClick={() => changeDay(nextDay.id)}
                >
                  <span>
                    <small>NEXT DAY</small>
                    Day {formatDayNumber(nextDay.dayNumber)}
                  </span>
                  <span aria-hidden="true">→</span>
                </button>
              )}
            </nav>
          </section>
        </div>
      </main>
    </AppShell>
  );
}
