
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import StudyCompanion from "@/components/study-companion";
import AppShell from "@/components/app-shell";

import {
  getActiveReadingDay,
  getDayProgress,
  getEmptyProgress,
  getNextIncompleteReadingDay,
  readDailyProgress,
  type DailyProgress,
} from "@/lib/daily-progress";

import { type DailyReading } from "@/lib/reading-plan";

type Pattern = {
  id: string;
  name: string;
  description: string;
  duration: string;
  approach: string;
  icon: string;
};

const patterns: Pattern[] = [
  {
    id: "chronological",
    name: "Chronological",
    description:
      "Follow the events of the Bible in the order they happened.",
    duration: "365 days",
    approach: "Historical sequence",
    icon: "01",
  },
  {
    id: "canonical",
    name: "Canonical",
    description:
      "Read through Scripture in its traditional book order, from Genesis to Revelation.",
    duration: "365 days",
    approach: "Book order",
    icon: "02",
  },
  {
    id: "book-by-book",
    name: "Book by book",
    description:
      "Give each book your attention, exploring its message and structure before moving on.",
    duration: "Flexible",
    approach: "Complete one book at a time",
    icon: "03",
  },
  {
    id: "thematic",
    name: "Thematic",
    description:
      "Explore connected passages around subjects such as faith, prayer, grace and wisdom.",
    duration: "Flexible",
    approach: "Subject-based",
    icon: "04",
  },
  {
    id: "gospel",
    name: "Gospel-centred",
    description:
      "Focus on the life, teachings, death and resurrection of Jesus through the Gospels.",
    duration: "90 days",
    approach: "Life of Jesus",
    icon: "05",
  },
];

const books = [
  "Genesis",
  "Exodus",
  "Leviticus",
  "Numbers",
  "Deuteronomy",
  "Joshua",
  "Judges",
  "Ruth",
  "1 Samuel",
  "2 Samuel",
  "1 Kings",
  "2 Kings",
  "1 Chronicles",
  "2 Chronicles",
  "Ezra",
  "Nehemiah",
  "Esther",
  "Job",
  "Psalms",
  "Proverbs",
  "Ecclesiastes",
  "Song of Solomon",
  "Isaiah",
  "Jeremiah",
  "Lamentations",
  "Ezekiel",
  "Daniel",
  "Hosea",
  "Joel",
  "Amos",
  "Obadiah",
  "Jonah",
  "Micah",
  "Nahum",
  "Habakkuk",
  "Zephaniah",
  "Haggai",
  "Zechariah",
  "Malachi",
  "Matthew",
  "Mark",
  "Luke",
  "John",
  "Acts",
  "Romans",
  "1 Corinthians",
  "2 Corinthians",
  "Galatians",
  "Ephesians",
  "Philippians",
  "Colossians",
  "1 Thessalonians",
  "2 Thessalonians",
  "1 Timothy",
  "2 Timothy",
  "Titus",
  "Philemon",
  "Hebrews",
  "James",
  "1 Peter",
  "2 Peter",
  "1 John",
  "2 John",
  "3 John",
  "Jude",
  "Revelation",
];

function getBookId(bookName: string) {
  return bookName.toLowerCase().replace(/\s+/g, "-");
}

function getReadingPercentage(
  day: DailyReading,
  completedPassages: string[]
) {
  if (day.readings.length === 0) return 0;

  const completed = day.readings.filter((reading) =>
    completedPassages.includes(reading.id)
  ).length;

  return Math.round((completed / day.readings.length) * 100);
}

export default function StudyPage() {
  const [activeTab, setActiveTab] = useState<
    "today" | "patterns" | "explore"
  >("today");

  const [selectedPattern, setSelectedPattern] = useState("chronological");
  const [showPatternBuilder, setShowPatternBuilder] = useState(false);

  const [patternName, setPatternName] = useState("");
  const [patternApproach, setPatternApproach] = useState("book-by-book");
  const [patternPace, setPatternPace] = useState("1");
  const [patternStart, setPatternStart] = useState("Genesis");
  const [savedPatterns, setSavedPatterns] = useState<Pattern[]>([]);

  const [selectedBook, setSelectedBook] = useState("Genesis");
  const [chapter, setChapter] = useState("1");

  const [progress, setProgress] = useState<DailyProgress>(() =>
    getEmptyProgress()
  );

  const [progressLoaded, setProgressLoaded] = useState(false);

  const [patternsLoaded, setPatternsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("his-word-patterns") ?? "null");
      if (stored) {
        setSavedPatterns(stored.saved);
        setSelectedPattern(stored.selected);
      }
    } catch {
      // Ignore unreadable saved data.
    }
    setPatternsLoaded(true);
  }, []);

  useEffect(() => {
    if (!patternsLoaded) return;
    localStorage.setItem(
      "his-word-patterns",
      JSON.stringify({ saved: savedPatterns, selected: selectedPattern })
    );
  }, [patternsLoaded, savedPatterns, selectedPattern]);

  useEffect(() => {
    function syncProgress() {
      setProgress(readDailyProgress());
      setProgressLoaded(true);
    }

    syncProgress();

    window.addEventListener("storage", syncProgress);
    window.addEventListener("daily-progress-updated", syncProgress);

    return () => {
      window.removeEventListener("storage", syncProgress);
      window.removeEventListener("daily-progress-updated", syncProgress);
    };
  }, []);

  // The active reading day is determined by saved user progress.
  const dailyReading: DailyReading | undefined =
    getActiveReadingDay(progress);

  // Check whether another authored reading day is available.
  const nextReadingDay = getNextIncompleteReadingDay(progress);

  // Wait until saved progress has been loaded.
  if (!progressLoaded) {
    return (
      <AppShell active="study">
        <main className="study-page">
          <section className="study-panel">
            <span className="study-overline">YOUR STUDY JOURNEY</span>
            <h2>Preparing your daily study.</h2>
            <p>
              Your reading progress is being synchronised.
            </p>
          </section>
        </main>
      </AppShell>
    );
  }

  // Handle an empty reading plan.
  if (!dailyReading) {
    return (
      <AppShell active="study">
        <main className="study-page">
          <section className="study-panel">
            <span className="study-overline">STUDY PLAN</span>
            <h2>Your study materials are being prepared.</h2>
            <p>
              There are currently no published reading days.
              Please return when the study materials are available.
            </p>
            <Link href="/" className="study-primary-button">
              Return to dashboard
            </Link>
          </section>
        </main>
      </AppShell>
    );
  }

  const day = getDayProgress(progress, dailyReading.id);

  const completedPassages = day.completedPassages.length;

  const readingPercentage = getReadingPercentage(
    dailyReading,
    day.completedPassages
  );

  const readingComplete = dailyReading.readings.every((reading) =>
    day.completedPassages.includes(reading.id)
  );

  const dayComplete = readingComplete && day.assessment.completed;

  const selectedPatternDetails = patterns.find(
    (pattern) => pattern.id === selectedPattern
  );

  const customPatternDetails = savedPatterns.find(
    (pattern) => pattern.id === selectedPattern
  );

  const currentPattern =
    selectedPatternDetails ?? customPatternDetails;

  let dailyStatus = "Reading in progress";

  let dailyStatusDescription =
    `${completedPassages} of ${dailyReading.readings.length} assigned passages completed`;

  let dailyAction = "Continue today's reading";
  let dailyActionHref = "/read";

  if (readingComplete && !day.assessment.started) {
    dailyStatus = "Reading completed";
    dailyStatusDescription =
      "Your assigned passages are complete. Continue with the assessment.";
    dailyAction = "Begin today's assessment";
    dailyActionHref = "/assessment";
  } else if (readingComplete && !day.assessment.completed) {
    dailyStatus = "Assessment in progress";
    dailyStatusDescription =
      "Your reading is complete. Finish the assessment to complete the day.";
    dailyAction = "Continue assessment";
    dailyActionHref = "/assessment";
  }

  if (dayComplete) {
    dailyStatus = "Day completed";
    dailyStatusDescription =
      "You have completed this day's reading and assessment.";
    dailyAction = "Review today's reading";
    dailyActionHref = "/read";
  }

  function savePattern() {
    if (!patternName.trim()) return;

    const newPattern: Pattern = {
      id: `custom-${Date.now()}`,
      name: patternName.trim(),
      description: `A personal ${patternApproach.replaceAll("-", " ")} study pattern beginning with ${patternStart}.`,
      duration: "Custom",
      approach: `${patternPace} chapter${patternPace === "1" ? "" : "s"} per day`,
      icon: "✳",
    };

    setSavedPatterns((current) => [...current, newPattern]);
    setSelectedPattern(newPattern.id);
    setPatternName("");
    setShowPatternBuilder(false);
    setActiveTab("patterns");
  }

  return (
    <AppShell active="study">
      <main className="study-page">
        {/* INTRODUCTION */}

        <section className="study-intro">
          <div>
            <span className="study-overline">
              SCRIPTURE, UNDERSTOOD
            </span>

            <h1>Study with intention.</h1>

            <p>
              Go beyond reading. Explore the meaning, context and message
              within Scripture, at a pace and in a pattern that works for you.
            </p>
          </div>

          <div className="study-day-indicator">
            <span>YOUR READING PLAN</span>

            <strong>
              Day {String(dailyReading.dayNumber).padStart(2, "0")} of 365
            </strong>

            <span
              className="study-day-line"
              role="progressbar"
              aria-label="Today's reading progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={readingPercentage}
            >
              <span
                style={{
                  width: `${readingPercentage}%`,
                  transition: "width 400ms ease",
                }}
              />
            </span>

            <small>
              {readingPercentage}% of today's reading
            </small>
          </div>
        </section>

        {/* NAVIGATION TABS */}

        <nav
          className="study-tabs"
          aria-label="Study sections"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "today"}
            className={activeTab === "today" ? "active" : ""}
            onClick={() => setActiveTab("today")}
          >
            Today's study
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "patterns"}
            className={activeTab === "patterns" ? "active" : ""}
            onClick={() => setActiveTab("patterns")}
          >
            Study patterns
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "explore"}
            className={activeTab === "explore" ? "active" : ""}
            onClick={() => setActiveTab("explore")}
          >
            Explore Scripture
          </button>
        </nav>

        {/* TODAY'S STUDY */}

        {activeTab === "today" && (
          <div className="study-content">
            <section className="study-today">
              <div className="study-section-heading">
                <div>
                  <span className="study-overline">
                    YOUR DAILY STUDY
                  </span>

                  <h2>{dailyReading.title}</h2>

                  <p>{dailyReading.theme}</p>
                </div>

                <span className="study-day-tag">
                  DAY {String(dailyReading.dayNumber).padStart(2, "0")}
                </span>
              </div>

              {/* CURRENT PLAN COMPLETION NOTICE */}

              {!nextReadingDay && dayComplete && (
                <section
                  className="study-panel"
                  style={{ marginBottom: "24px" }}
                >
                  <span className="study-overline">
                    CURRENT STUDY MATERIAL COMPLETED
                  </span>

                  <h3>You've completed all available study days.</h3>

                  <p>
                    Your progress has been saved. More reading days
                    will become available as the study plan expands.
                    You can revisit your completed readings at any time.
                  </p>
                </section>
              )}

              {/* CENTRAL IDEA */}

              <div className="study-feature">
                <div className="study-feature-copy">
                  <span className="study-overline">
                    TODAY'S CENTRAL IDEA
                  </span>

                  <h3>{dailyReading.theme}</h3>

                  <p>{dailyReading.subtitle}</p>

                  <Link
                    href={dailyActionHref}
                    className="study-primary-link"
                  >
                    {dailyAction}
                    <span aria-hidden="true">↗</span>
                  </Link>
                </div>

                <div
                  className="study-feature-art"
                  aria-hidden="true"
                >
                  <div className="study-orbit orbit-one" />
                  <div className="study-orbit orbit-two" />
                  <div className="study-orbit orbit-three" />

                  <span>בְּרֵאשִׁית</span>
                  <small>IN THE BEGINNING</small>
                </div>
              </div>

              {/* DAILY OVERVIEW */}

              <section className="study-panel study-overview-panel">
                <span className="study-overline">
                  THE BIG PICTURE
                </span>

                <h3>Understanding today's reading.</h3>

                <p>{dailyReading.overview}</p>
              </section>

              {/* ASSIGNED READINGS */}

              <section className="study-panel study-assigned-readings">
                <div className="study-section-heading">
                  <div>
                    <span className="study-overline">
                      SCRIPTURE FOR TODAY
                    </span>

                    <h3>Your assigned readings.</h3>

                    <p>
                      Read each passage carefully before moving to the assessment.
                    </p>
                  </div>

                  <span className="study-day-tag">
                    {dailyReading.readings.length} PASSAGES
                  </span>
                </div>

                <div className="study-reading-list">
                  {dailyReading.readings.map((reading, index) => {
                    const isComplete = day.completedPassages.includes(
                      reading.id
                    );

                    return (
                      <article
                        className="study-reading-item"
                        key={reading.id}
                      >
                        <div className="study-reading-number">
                          {String(index + 1).padStart(2, "0")}
                        </div>

                        <div className="study-reading-details">
                          <span className="study-overline">
                            {reading.testament === "old"
                              ? "OLD TESTAMENT"
                              : "NEW TESTAMENT"}
                            {reading.companion && " · COMPANION READING"}
                          </span>

                          <h4>{reading.bookName}</h4>

                          <p>{reading.reference}</p>

                          {reading.connection && (
                            <small>{reading.connection}</small>
                          )}
                        </div>

                        <div className="study-reading-action">
                          {isComplete ? (
                            <span className="study-reading-complete">
                              <span aria-hidden="true">✓</span>
                              Completed
                            </span>
                          ) : (
                            <Link
                              href="/read"
                              className="study-text-button"
                            >
                              Read passage <span aria-hidden="true">→</span>
                            </Link>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>

                <div className="study-builder-actions">
                  <Link
                    href="/read"
                    className="study-primary-button"
                  >
                    Open Bible Reader
                  </Link>

                  <Link
                    href="/assessment"
                    className="study-secondary-button"
                    aria-disabled={!readingComplete}
                    tabIndex={readingComplete ? undefined : -1}
                    style={{
                      pointerEvents: readingComplete ? "auto" : "none",
                      opacity: readingComplete ? 1 : 0.5,
                    }}
                  >
                    Go to assessment
                  </Link>
                </div>
              </section>

              {/* DAILY PROGRESS */}

              <section
                className="study-panel"
                style={{ marginBottom: "24px" }}
              >
                <div className="study-overline">
                  YOUR DAILY PROGRESS
                </div>

                <h3>{dailyStatus}</h3>

                <p>{dailyStatusDescription}</p>

                <div
                  className="study-day-line"
                  role="progressbar"
                  aria-label="Reading completion"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={readingPercentage}
                >
                  <span
                    style={{
                      width: `${readingPercentage}%`,
                      transition: "width 400ms ease",
                    }}
                  />
                </div>

                <div className="study-reference">
                  <span>READING PROGRESS</span>
                  {completedPassages} of {dailyReading.readings.length} passages completed
                </div>

                <div
                  className="study-builder-actions"
                  style={{ marginTop: "18px" }}
                >
                  <Link
                    href="/read"
                    className="study-secondary-button"
                  >
                    Open Reader
                  </Link>

                  <Link
                    href="/assessment"
                    className="study-primary-button"
                    style={{
                      pointerEvents: readingComplete ? "auto" : "none",
                      opacity: readingComplete ? 1 : 0.5,
                    }}
                    aria-disabled={!readingComplete}
                    tabIndex={readingComplete ? undefined : -1}
                  >
                    {day.assessment.completed
                      ? "Review assessment"
                      : day.assessment.started
                        ? "Continue assessment"
                        : "Go to assessment"}
                  </Link>
                </div>
              </section>

              {/* CONTEXT AND LESSONS */}

              <div className="study-two-column">
                <section className="study-panel">
                  <span className="study-overline">
                    HISTORICAL AND BIBLICAL CONTEXT
                  </span>

                  <h3>Understand the setting.</h3>

                  <p>{dailyReading.context}</p>

                  <div className="study-reference">
                    <span>KEY CONNECTIONS</span>
                    {dailyReading.readings
                      .map((reading) => reading.reference)
                      .join(" · ")}
                  </div>
                </section>

                <section className="study-panel">
                  <span className="study-overline">
                    KEY LESSONS
                  </span>

                  <h3>What should you notice?</h3>

                  <ul className="study-theme-list">
                    {dailyReading.keyLessons.map((lesson, index) => (
                      <li key={`${dailyReading.id}-lesson-${index}`}>
                        <span>
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <div>
                          <p>{lesson}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              {/* SCRIPTURE CONNECTIONS */}

              <section className="study-panel study-connections">
                <span className="study-overline">
                  CONNECTING SCRIPTURE
                </span>

                <h3>How the passages speak to one another.</h3>

                <p>
                  Scripture is interconnected. Consider how these passages
                  contribute to the larger biblical story.
                </p>

                <div className="study-connection-list">
                  {dailyReading.connections.map((connection, index) => (
                    <div
                      className="study-connection-item"
                      key={`${dailyReading.id}-connection-${index}`}
                    >
                      <span>
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <p>{connection}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* MEMORY VERSE */}

              <section className="study-memory-verse">
                <span className="study-overline">
                  MEMORY VERSE
                </span>

                <h3>{dailyReading.memoryVerse.reference}</h3>

                <blockquote>
                  “{dailyReading.memoryVerse.text}”
                </blockquote>

                <span>KING JAMES VERSION</span>
              </section>

              {/* REFLECTION */}

              <section className="study-reflection">
                <div>
                  <span className="study-overline">
                    PERSONAL REFLECTION
                  </span>

                  <h3>Questions worth sitting with.</h3>

                  <p>
                    Don't rush to answer. Read the passages again and
                    consider what they reveal.
                  </p>
                </div>

                <ol>
                  {dailyReading.reflectionQuestions.map(
                    (question, index) => (
                      <li key={`${dailyReading.id}-reflection-${index}`}>
                        {question}
                      </li>
                    )
                  )}
                </ol>

                <button
                  type="button"
                  className="study-secondary-button"
                  onClick={() => setActiveTab("explore")}
                >
                  Explore Scripture
                </button>
              </section>

              {/* SUGGESTED PRAYER */}

              <section className="study-panel study-prayer">
                <span className="study-overline">
                  SUGGESTED PRAYER
                </span>

                <h3>Take this into prayer.</h3>

                <p>{dailyReading.suggestedPrayer}</p>
              </section>
            </section>

            {/* SIDE PANEL */}

            <aside className="study-side">
              <section className="study-side-panel">
                <span className="study-overline">
                  YOUR CURRENT PATTERN
                </span>

                <h3>
                  {currentPattern?.name ?? "Custom pattern"}
                </h3>

                <p>
                  {currentPattern?.description ??
                    "Your selected personal study structure."}
                </p>

                <button
                  type="button"
                  className="study-text-button"
                  onClick={() => setActiveTab("patterns")}
                >
                  Change pattern <span aria-hidden="true">→</span>
                </button>
              </section>

              <section className="study-side-panel study-side-note">
                <span className="study-overline">
                  A THOUGHT TO REMEMBER
                </span>

                <p>
                  Understanding Scripture takes more than reading words.
                  Give yourself room to observe, question and reflect.
                </p>
              </section>

              <section className="study-side-panel">
                <span className="study-overline">
                  NEED MORE CONTEXT?
                </span>

                <h3>Explore a passage yourself.</h3>

                <p>
                  Choose any Bible book and chapter to begin an independent
                  study.
                </p>

                <button
                  type="button"
                  className="study-text-button"
                  onClick={() => setActiveTab("explore")}
                >
                  Open Bible explorer <span aria-hidden="true">→</span>
                </button>
              </section>
            </aside>
          </div>
        )}

        {/* STUDY PATTERNS */}

        {activeTab === "patterns" && (
          <section className="study-patterns">
            <div className="study-section-heading">
              <div>
                <span className="study-overline">
                  YOUR APPROACH TO SCRIPTURE
                </span>

                <h2>Choose how you want to study.</h2>
                <span className="soon-note">Coming soon: your choice doesn’t change the daily readings yet.</span>

                <p>
                  Start with a guided structure or create one that reflects
                  your own study goals.
                </p>
              </div>
            </div>

            <div className="study-pattern-grid">
              {patterns.map((pattern) => (
                <button
                  type="button"
                  key={pattern.id}
                  className={`study-pattern-card ${
                    selectedPattern === pattern.id ? "selected" : ""
                  }`}
                  onClick={() => setSelectedPattern(pattern.id)}
                  aria-pressed={selectedPattern === pattern.id}
                >
                  <div className="study-pattern-top">
                    <span>{pattern.icon}</span>

                    {selectedPattern === pattern.id && (
                      <span className="study-selected-label">
                        SELECTED
                      </span>
                    )}
                  </div>

                  <h3>{pattern.name}</h3>

                  <p>{pattern.description}</p>

                  <div className="study-pattern-meta">
                    <span>{pattern.approach}</span>
                    <span>{pattern.duration}</span>
                  </div>
                </button>
              ))}
            </div>

            {savedPatterns.length > 0 && (
              <section className="study-custom-list">
                <span className="study-overline">
                  YOUR PERSONAL PATTERNS
                </span>

                <div className="study-saved-patterns">
                  {savedPatterns.map((pattern) => (
                    <button
                      type="button"
                      key={pattern.id}
                      className={`study-saved-pattern ${
                        selectedPattern === pattern.id ? "selected" : ""
                      }`}
                      onClick={() => setSelectedPattern(pattern.id)}
                      aria-pressed={selectedPattern === pattern.id}
                    >
                      <span>{pattern.icon}</span>

                      <div>
                        <strong>{pattern.name}</strong>
                        <small>{pattern.description}</small>
                      </div>

                      <span>{pattern.approach}</span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            <section className="study-create-pattern">
              <div>
                <span className="study-overline">MAKE IT YOURS</span>

                <h3>Have a different way in mind?</h3>

                <p>
                  Build a personal study pattern. Choose where to begin,
                  how to organise your reading and how much to cover daily.
                </p>
              </div>

              <button
                type="button"
                className="study-primary-link"
                onClick={() =>
                  setShowPatternBuilder((current) => !current)
                }
                aria-expanded={showPatternBuilder}
              >
                {showPatternBuilder
                  ? "Close pattern builder"
                  : "Create your pattern"}

                <span aria-hidden="true">↗</span>
              </button>
            </section>

            {showPatternBuilder && (
              <section className="study-builder">
                <div className="study-builder-heading">
                  <span className="study-overline">
                    PERSONAL STUDY BUILDER
                  </span>

                  <h3>Design your own pattern.</h3>

                  <p>
                    These settings are a starting point. You can refine
                    them later.
                  </p>
                </div>

                <div className="study-builder-fields">
                  <label>
                    Pattern name

                    <input
                      value={patternName}
                      onChange={(event) =>
                        setPatternName(event.target.value)
                      }
                      placeholder="e.g. Understanding the prophets"
                    />
                  </label>

                  <label>
                    Study approach

                    <select
                      value={patternApproach}
                      onChange={(event) =>
                        setPatternApproach(event.target.value)
                      }
                    >
                      <option value="chronological">Chronological</option>
                      <option value="canonical">Canonical</option>
                      <option value="book-by-book">Book by book</option>
                      <option value="thematic">Thematic</option>
                      <option value="gospel">Gospel-centred</option>
                    </select>
                  </label>

                  <label>
                    Starting book

                    <select
                      value={patternStart}
                      onChange={(event) =>
                        setPatternStart(event.target.value)
                      }
                    >
                      {books.map((book) => (
                        <option key={book} value={book}>
                          {book}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Chapters per day

                    <select
                      value={patternPace}
                      onChange={(event) =>
                        setPatternPace(event.target.value)
                      }
                    >
                      <option value="1">1 chapter</option>
                      <option value="2">2 chapters</option>
                      <option value="3">3 chapters</option>
                      <option value="4">4 chapters</option>
                      <option value="5">5 chapters</option>
                    </select>
                  </label>
                </div>

                <div className="study-builder-actions">
                  <button
                    type="button"
                    className="study-secondary-button"
                    onClick={() => setShowPatternBuilder(false)}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="study-primary-button"
                    onClick={savePattern}
                    disabled={!patternName.trim()}
                  >
                    Save personal pattern
                  </button>
                </div>
              </section>
            )}
          </section>
        )}

        {/* BIBLE EXPLORER */}

        {activeTab === "explore" && (
          <section className="study-explorer">
            <div className="study-section-heading">
              <div>
                <span className="study-overline">
                  INDEPENDENT BIBLE STUDY
                </span>

                <h2>Explore Scripture.</h2>

                <p>
                  Your daily plan is a guide, not a boundary. Choose any
                  book and chapter to study independently.
                </p>
              </div>
            </div>

            <div className="study-explorer-layout">
              <div className="study-explorer-picker">
                <label>
                  Bible book

                  <select
                    value={selectedBook}
                    onChange={(event) =>
                      setSelectedBook(event.target.value)
                    }
                  >
                    {books.map((book) => (
                      <option key={book} value={book}>
                        {book}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Chapter

                  <input
                    type="number"
                    min="1"
                    max="150"
                    value={chapter}
                    onChange={(event) => {
                      const value = Math.max(
                        1,
                        Math.min(150, Number(event.target.value) || 1)
                      );

                      setChapter(String(value));
                    }}
                  />
                </label>

                <div className="study-explorer-preview">
                  <span className="study-overline">
                    YOUR SELECTION
                  </span>

                  <strong>
                    {selectedBook} {chapter}
                  </strong>

                  <p>
                    Open this passage to begin reading, take notes and
                    explore its context.
                  </p>

                  <Link
                    href={`/explore?book=${encodeURIComponent(getBookId(selectedBook))}&chapter=${chapter}`}
                    className="study-primary-button"
                  >
                    Go to Bible reading
                  </Link>

                  <small>
                    Independent passage navigation will be connected to
                    the full Bible library in a later development stage.
                  </small>
                </div>
              </div>

              <div className="study-explorer-note">
                <span className="study-overline">
                  A GOOD PLACE TO BEGIN
                </span>

                <h3>Read with three questions in mind.</h3>

                <ol>
                  <li>
                    <strong>Observation</strong>
                    <span>What does the passage actually say?</span>
                  </li>

                  <li>
                    <strong>Interpretation</strong>
                    <span>What did it mean in its original context?</span>
                  </li>

                  <li>
                    <strong>Application</strong>
                    <span>How should this shape your understanding and life?</span>
                  </li>
                </ol>
              </div>
            </div>
          </section>
        )}
      </main>
      <StudyCompanion />
    </AppShell>
  );
}
