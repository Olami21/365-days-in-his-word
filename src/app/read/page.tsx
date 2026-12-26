
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/app-shell";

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
  type DailyReading,
  type ReadingPassage,
} from "@/lib/reading-plan";

type ReaderPreferences = {
  fontSize: "small" | "medium" | "large";
  translation: "KJV" | "WEB" | "ASV";
};

type SampleVerse = {
  number: number;
  text: string;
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

const SAMPLE_VERSES: Record<string, SampleVerse[]> = {
  genesis: [
    {
      number: 1,
      text: "In the beginning God created the heaven and the earth.",
    },
    {
      number: 2,
      text: "And the earth was without form, and void; and darkness was upon the face of the deep. And the Spirit of God moved upon the face of the waters.",
    },
    {
      number: 3,
      text: "And God said, Let there be light: and there was light.",
    },
    {
      number: 4,
      text: "And God saw the light, that it was good: and God divided the light from the darkness.",
    },
    {
      number: 5,
      text: "And God called the light Day, and the darkness he called Night. And the evening and the morning were the first day.",
    },
  ],

  psalms: [
    {
      number: 1,
      text: "O LORD our Lord, how excellent is thy name in all the earth! who hast set thy glory above the heavens.",
    },
    {
      number: 2,
      text: "Out of the mouth of babes and sucklings hast thou ordained strength because of thine enemies, that thou mightest still the enemy and the avenger.",
    },
    {
      number: 3,
      text: "When I consider thy heavens, the work of thy fingers, the moon and the stars, which thou hast ordained;",
    },
    {
      number: 4,
      text: "What is man, that thou art mindful of him? and the son of man, that thou visitest him?",
    },
  ],

  john: [
    {
      number: 1,
      text: "In the beginning was the Word, and the Word was with God, and the Word was God.",
    },
    {
      number: 2,
      text: "The same was in the beginning with God.",
    },
    {
      number: 3,
      text: "All things were made by him; and without him was not any thing made that was made.",
    },
    {
      number: 4,
      text: "In him was life; and the life was the light of men.",
    },
    {
      number: 5,
      text: "And the light shineth in darkness; and the darkness comprehended it not.",
    },
  ],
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

function getPassageVerses(
  passage: ReadingPassage,
  day: DailyReading
): SampleVerse[] {
  if (day.dayNumber !== 1) {
    return [];
  }

  return SAMPLE_VERSES[passage.id] ?? [];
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
    useState<ReaderPreferences["translation"]>("KJV");

  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [selectedVerse, setSelectedVerse] = useState<number | null>(null);

  const [note, setNote] = useState("");
  const [question, setQuestion] = useState("");

  const [showNoteEditor, setShowNoteEditor] = useState(false);
  const [showQuestionEditor, setShowQuestionEditor] = useState(false);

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

  const passageVerses =
    readingDay && passage
      ? getPassageVerses(passage, readingDay)
      : [];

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

        const validTranslation: ReaderPreferences["translation"] =
          savedTranslation === "WEB"
            ? "WEB"
            : savedTranslation === "ASV"
              ? "ASV"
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

  // Load bookmarks.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(BOOKMARKS_KEY);

      if (!saved) return;

      const parsed: unknown = JSON.parse(saved);

      if (Array.isArray(parsed)) {
        setBookmarks(
          parsed.filter(
            (item): item is string => typeof item === "string"
          )
        );
      }
    } catch {
      setBookmarks([]);
    }
  }, []);

  // Restore progress and select the correct active day.
  useEffect(() => {
    if (!urlDayResolved) return;

    function loadProgress() {
      let currentProgress = readDailyProgress();

      // Preserve legacy Day 01 reading progress.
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

      // An explicitly requested day takes priority.
      // Otherwise, open the next incomplete authored day.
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

      // Automatically move forward only when no day was explicitly chosen.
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

  // Reset passage-specific controls when the day changes.
  useEffect(() => {
    setActivePassage(0);
    setSelectedVerse(null);
    setShowNoteEditor(false);
    setShowQuestionEditor(false);
    setNote("");
    setQuestion("");
  }, [dayId]);

  // Save bookmarks.
  useEffect(() => {
    try {
      localStorage.setItem(
        BOOKMARKS_KEY,
        JSON.stringify(bookmarks)
      );
    } catch {
      console.error("Unable to save reader bookmarks.");
    }
  }, [bookmarks]);

  function changePassage(index: number) {
    if (index < 0 || index >= passages.length) return;

    setActivePassage(index);
    setSelectedVerse(null);
    setShowNoteEditor(false);
    setShowQuestionEditor(false);
    setNote("");
    setQuestion("");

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

    try {
      const saved = localStorage.getItem(SETTINGS_KEY);

      const existing: Record<string, unknown> = saved
        ? JSON.parse(saved)
        : {};

      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({
          ...existing,
          fontSize: preference,
        })
      );
    } catch {
      console.error("Unable to save reading preferences.");
    }
  }

  function completePassage() {
    if (!passage || completedPassages.includes(passage.id)) return;

    const updated = markPassageComplete(passage.id, dayId);

    setProgress(updated);

    if (activePassage < passages.length - 1) {
      changePassage(activePassage + 1);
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
                {item.reference}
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
                {getPassageCategory(passage)} · {translation}
              </span>

              <div className="reader-text-controls" aria-label="Text size">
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

              {passageVerses.length > 0 ? (
                <>
                  <div
                    className="reader-verses"
                    style={{ fontSize: `${fontSize}px` }}
                  >
                    {passageVerses.map((verse) => (
                      <button
                        type="button"
                        key={verse.number}
                        className={`reader-verse ${
                          selectedVerse === verse.number
                            ? "is-selected"
                            : ""
                        }`}
                        onClick={() =>
                          setSelectedVerse((current) =>
                            current === verse.number
                              ? null
                              : verse.number
                          )
                        }
                        aria-pressed={selectedVerse === verse.number}
                      >
                        <span className="reader-verse-number">
                          {verse.number}
                        </span>

                        <span className="reader-verse-text">
                          {verse.text}
                        </span>
                      </button>
                    ))}
                  </div>

                  <p className="reader-preview-notice">
                    This is sample Scripture content for the prototype,
                    not the complete assigned passage. The full Bible text
                    library will be connected separately.
                  </p>
                </>
              ) : (
                <div className="reader-scripture-placeholder">
                  <span className="reader-eyebrow">SCRIPTURE TEXT</span>
                  <h3>{passage.reference}</h3>
                  <p>
                    This reading assignment is connected to the reading
                    plan. Its complete verse-by-verse text will appear
                    here when the Bible content library is integrated.
                  </p>
                </div>
              )}
            </article>

            {selectedVerse !== null && (
              <div className="reader-selected-verse">
                <div>
                  <span className="reader-eyebrow">SELECTED VERSE</span>
                  <strong>
                    {passage.bookName} · Verse {selectedVerse}
                  </strong>
                </div>

                <div className="reader-verse-actions">
                  <button
                    type="button"
                    onClick={() => {
                      setShowNoteEditor(true);
                      setShowQuestionEditor(false);
                    }}
                  >
                    Add a note
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowQuestionEditor(true);
                      setShowNoteEditor(false);
                    }}
                  >
                    I have a question
                  </button>
                </div>
              </div>
            )}

            {showNoteEditor && (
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
                />

                <p className="reader-editor-hint">
                  Your notes are currently kept in this session. Persistent
                  personal notes will be added with account integration.
                </p>

                <button
                  type="button"
                  className="reader-editor-action"
                  onClick={() => setShowNoteEditor(false)}
                  disabled={!note.trim()}
                >
                  Keep note in this session
                </button>
              </div>
            )}

            {showQuestionEditor && (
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
                />

                <p className="reader-editor-hint">
                  Questions can later be revisited during your study
                  session and shared with your study partner if you choose.
                </p>

                <button
                  type="button"
                  className="reader-editor-action"
                  onClick={() => setShowQuestionEditor(false)}
                  disabled={!question.trim()}
                >
                  Keep question in this session
                </button>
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
                  <strong>Today's reading is complete.</strong>

                  <p>
                    You have marked all {passages.length} assigned
                    passages as read. Continue to the assessment when
                    you're ready.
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
