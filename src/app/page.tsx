
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import JourneyStats from "@/components/journey-stats";
import ComingSoon from "@/components/coming-soon";
import AppShell from "@/components/app-shell";

import {
  getActiveReadingDay,
  getDayProgress,
  getEmptyProgress,
  getCompletedDayCount,
  getReadingPercentage,
  isReadingComplete,
  isDayComplete,
  readDailyProgress,
  type DailyProgress,
} from "@/lib/daily-progress";

import {
  READING_PLAN,
  type DailyReading,
} from "@/lib/reading-plan";

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="17"
      height="17"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="17"
      height="17"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z" />
      <path d="M4 5.5V22" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="17"
      height="17"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="19"
      height="19"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z" />
    </svg>
  );
}

function formatDay(dayNumber: number) {
  return String(dayNumber).padStart(2, "0");
}

function getPassageSummary(day: DailyReading) {
  return day.readings
    .map((reading) => reading.reference)
    .join(" · ");
}

export default function Home() {
  const [progress, setProgress] = useState<DailyProgress>(() =>
    getEmptyProgress()
  );

  const [progressLoaded, setProgressLoaded] = useState(false);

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

  // The reading plan and saved progress determine the active study day.
  const activeReading: DailyReading | undefined =
    getActiveReadingDay(progress);

  const completedDays = getCompletedDayCount(progress);

  const planPercentage = Math.min(
    (completedDays / 365) * 100,
    100
  );

  const formattedDate = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  // Upcoming readings come directly from the authored reading plan.
  const upcomingReadings = activeReading
    ? [...READING_PLAN]
        .filter(
          (reading) =>
            reading.dayNumber > activeReading.dayNumber
        )
        .sort((a, b) => a.dayNumber - b.dayNumber)
        .slice(0, 3)
    : [];

  if (!progressLoaded) {
    return (
      <AppShell active="home">
        <div className="app-content dashboard-page">
          <section className="dashboard-welcome">
            <div>
              <p className="eyebrow">YOUR JOURNEY</p>
              <h1 className="display-heading">
                Preparing your <em>daily study.</em>
              </h1>
              <p className="welcome-description">
                Synchronising your saved reading progress.
              </p>
            </div>
          </section>
        </div>
      </AppShell>
    );
  }

  if (!activeReading) {
    return (
      <AppShell active="home">
        <div className="app-content dashboard-page">
          <section className="dashboard-welcome">
            <div>
              <p className="eyebrow">YOUR READING JOURNEY</p>

              <h1 className="display-heading">
                Your study materials are <em>being prepared.</em>
              </h1>

              <p className="welcome-description">
                There are currently no published reading days.
                Your study journey will appear here when materials
                become available.
              </p>

              <Link href="/study" className="primary-button">
                Explore study
                <ArrowIcon />
              </Link>
            </div>
          </section>
        </div>
      </AppShell>
    );
  }

  const day = getDayProgress(progress, activeReading.id);

  const readingPercentage = getReadingPercentage(day);

  const readingComplete = isReadingComplete(day);
  const dayComplete = isDayComplete(day);

  const formattedDay = formatDay(activeReading.dayNumber);

  let statusLabel = "READING IN PROGRESS";
  let actionLabel = "Continue today's reading";
  let actionHref = "/read";

  let statusDescription =
    `${day.completedPassages.length} of ${activeReading.readings.length} passages completed`;

  if (readingComplete && !day.assessment.started) {
    statusLabel = "READING COMPLETED";
    actionLabel = "Begin today's assessment";
    actionHref = "/assessment";

    statusDescription =
      "Your reading is complete. Now test your understanding.";
  } else if (
    readingComplete &&
    day.assessment.started &&
    !day.assessment.completed
  ) {
    statusLabel = "ASSESSMENT IN PROGRESS";
    actionLabel = "Continue assessment";
    actionHref = "/assessment";

    statusDescription =
      `${day.assessment.attempts} assessment attempt${day.assessment.attempts === 1 ? "" : "s"} recorded`;
  } else if (dayComplete) {
    statusLabel = "DAY COMPLETED";
    actionLabel = "Review today's study";
    actionHref = "/study";

    statusDescription =
      "All assigned readings and assessment questions completed.";
  }

  const firstPassage = activeReading.readings[0];

  const primaryBook = firstPassage?.bookName ?? "Scripture";

  const passageSummary = getPassageSummary(activeReading);

  const currentReflection =
    activeReading.reflectionQuestions[0] ??
    "What have you learned from today's reading?";

  const memoryVerse = activeReading.memoryVerse;

  const allAuthoredDaysCompleted =
    dayComplete && upcomingReadings.length === 0;

  return (
    <AppShell active="home">
      <div className="app-content dashboard-page">

        {/* WELCOME */}

        <section className="dashboard-welcome">
          <div>
            <p className="eyebrow">
              {formattedDate.toUpperCase()}
            </p>

            <h1 className="display-heading">
              Make room for <em>the Word.</em>
            </h1>

            <p className="welcome-description">
              A little time in Scripture can change the way you see the day.
              Read slowly, ask questions and give yourself room to understand.
            </p>
          </div>

          <div className="journey-progress">
            <div className="journey-progress-top">
              <span>Your reading plan</span>

              <strong>
                Day {formattedDay} <small>of 365</small>
              </strong>
            </div>

            <div
              className="journey-progress-track"
              role="progressbar"
              aria-label="Completed days in the reading plan"
              aria-valuemin={0}
              aria-valuemax={365}
              aria-valuenow={completedDays}
            >
              <span
                style={{
                  width: `${planPercentage}%`,
                  transition: "width 400ms ease",
                }}
              />
            </div>

            <span className="journey-progress-note">
              {completedDays} of 365 days completed
            </span>
          </div>
        </section>

        <JourneyStats progress={progress} />

        {/* CURRENT READING */}

        <section
          className="dashboard-feature"
          aria-labelledby="today-heading"
        >
          <div className="feature-copy">
            <div className="feature-topline">
              <span className="feature-status">
                <span className="status-dot" />
                {statusLabel}
              </span>

              <span className="feature-day">
                DAY {formattedDay} / 365
              </span>
            </div>

            <div className="feature-main">
              <p className="feature-kicker">
                {activeReading.title.toUpperCase()}
              </p>

              <h2 id="today-heading" className="feature-title">
                {activeReading.theme}
              </h2>

              <p className="feature-description">
                {activeReading.subtitle}
              </p>

              <div className="feature-details">
                <span>
                  <BookIcon />
                  {passageSummary}
                </span>

                <span>
                  <ClockIcon />
                  Daily study
                </span>
              </div>

              <div className="feature-details">
                <span>
                  <BookIcon />
                  {readingPercentage}% of today's reading completed
                </span>
              </div>

              <Link
                href={actionHref}
                className="primary-button"
              >
                {actionLabel}
                <ArrowIcon />
              </Link>

              <p
                className="feature-description"
                style={{
                  marginTop: "12px",
                  fontSize: "0.82rem",
                }}
              >
                {statusDescription}
              </p>
            </div>

            <div className="feature-bottom">
              <span>
                {dayComplete
                  ? "A day in the Word, completed."
                  : "Start with the text. Let understanding follow."}
              </span>

              <span className="feature-bottom-mark">
                {formattedDay}
              </span>
            </div>
          </div>

          <div className="feature-art" aria-hidden="true">
            <div className="art-orbit art-orbit-one" />
            <div className="art-orbit art-orbit-two" />
            <div className="art-orbit art-orbit-three" />

            <div className="art-center">
              <span className="art-center-line" />
              <span className="art-center-light" />
            </div>

            <div className="art-caption">
              <span>{primaryBook.toUpperCase()}</span>
              <span>{formattedDay} : 01</span>
            </div>

            <span className="art-coordinate">
              {activeReading.theme.toUpperCase()}
            </span>
          </div>
        </section>

        {/* LOWER DASHBOARD */}

        <section className="dashboard-lower">
          <div className="dashboard-main-column">

            {/* UPCOMING READINGS */}

            <section className="dashboard-section schedule-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">WHAT COMES NEXT</p>
                  <h2>Upcoming readings</h2>
                </div>

                <span className="section-caption">
                  Your next three days
                </span>
              </div>

              {upcomingReadings.length > 0 ? (
                <div className="schedule-list">
                  {upcomingReadings.map((reading) => (
                    <article
                      className="schedule-item"
                      key={reading.id}
                    >
                      <span className="schedule-day">
                        {formatDay(reading.dayNumber)}
                      </span>

                      <div className="schedule-info">
                        <strong>{reading.title}</strong>
                        <span>{getPassageSummary(reading)}</span>
                      </div>

                      <span className="schedule-duration">
                        DAY {formatDay(reading.dayNumber)}
                      </span>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="schedule-list">
                  <article className="schedule-item">
                    <span className="schedule-day">—</span>

                    <div className="schedule-info">
                      <strong>
                        {allAuthoredDaysCompleted
                          ? "More study days are being prepared."
                          : "No upcoming readings available yet."}
                      </strong>

                      <span>
                        You can revisit your completed studies at any time.
                      </span>
                    </div>
                  </article>
                </div>
              )}

              <p className="schedule-footnote">
                Your progress is currently saved on this device.
                Account synchronisation will be introduced when
                we implement user accounts.
              </p>
            </section>

            {/* REFLECTION */}

            <section className="reflection-feature">
              <div className="reflection-symbol">
                <SparkIcon />
              </div>

              <div className="reflection-copy">
                <p className="eyebrow">PAUSE AND CONSIDER</p>

                <h2>{currentReflection}</h2>

                <p>
                  Take time to revisit the assigned passages.
                  Consider their meaning, their connection to the
                  larger biblical story and what they reveal.
                </p>

                <Link href="/study" className="text-link">
                  Explore today's study
                  <ArrowIcon />
                </Link>
              </div>
            </section>
          </div>

          {/* SIDEBAR */}

          <aside className="dashboard-aside">

            {/* MEMORY VERSE */}

            <section className="verse-card">
              <div className="verse-card-top">
                <p className="eyebrow">A VERSE TO KEEP</p>

                <span className="verse-bookmark">
                  <BookIcon />
                </span>
              </div>

              <span className="verse-quotation">“</span>

              <blockquote>
                {memoryVerse.text}
              </blockquote>

              <span className="verse-reference">
                {memoryVerse.reference.toUpperCase()} · KJV
              </span>

              <div className="verse-card-divider" />

              <p className="verse-question">
                Take a moment to reflect on this verse and consider
                what it reveals about God.
              </p>

              <Link href="/study" className="text-link">
                Explore today's study
                <ArrowIcon />
              </Link>
            </section>

            {/* PRAYER */}

            <section className="prayer-card">
              <div className="prayer-card-symbol">
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
                  <path d="M12 7v8M8 11h8" />
                </svg>
              </div>

              <p className="eyebrow">BEFORE YOU BEGIN</p>

              <h2>Take a moment to pray.</h2>

              <p>
                {activeReading.suggestedPrayer}
              </p>

              <span className="prayer-note">
                A suggested prayer, not a substitute for your own words.
              </span>
            </section>
          </aside>
        </section>

        {/* FOOTER */}

        <footer className="dashboard-footer">
          <span>365 DAYS IN HIS WORD</span>

          <span>
            Rooted in Scripture. Growing in understanding.
          </span>
        </footer>
        <ComingSoon />
      </div>
    </AppShell>
  );
}
