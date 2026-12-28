
import {
  getReadingDay,
  READING_PLAN,
  type DailyReading,
} from "@/lib/reading-plan";

export const DAILY_PROGRESS_KEY = "his-word-daily-progress";
let activeProgressUserId: string | null = null;

export function setActiveProgressUser(userId: string | null) {
  activeProgressUserId = userId;
}

export function getDailyProgressStorageKey(userId?: string | null) {
  const resolvedUserId = userId ?? activeProgressUserId;

  return resolvedUserId
    ? `${DAILY_PROGRESS_KEY}:${resolvedUserId}`
    : DAILY_PROGRESS_KEY;
}
export const READING_PROGRESS_KEY = "his-word-reading-progress";

export const CURRENT_DAY_ID = "day-001";

export const REQUIRED_PASSAGES = [
  "genesis",
  "psalms",
  "john",
] as const;

export type AssessmentAnswer = {
  questionId: string;
  answer: string;
  correct: boolean;
};

export type DayProgress = {
  dayId: string;
  completedPassages: string[];
  assessment: {
    started: boolean;
    completed: boolean;
    answers: AssessmentAnswer[];
    attempts: number;
    completedAt: string | null;
  };
  completed: boolean;
  completedAt: string | null;
};

export type DailyProgress = {
  days: Record<string, DayProgress>;
  updatedAt: string;
};

function createEmptyDay(dayId: string): DayProgress {
  return {
    dayId,
    completedPassages: [],
    assessment: {
      started: false,
      completed: false,
      answers: [],
      attempts: 0,
      completedAt: null,
    },
    completed: false,
    completedAt: null,
  };
}

export function getEmptyProgress(): DailyProgress {
  return {
    days: {
      [CURRENT_DAY_ID]: createEmptyDay(CURRENT_DAY_ID),
    },
    updatedAt: new Date().toISOString(),
  };
}

export function getRequiredPassageIds(
  dayId = CURRENT_DAY_ID
): string[] {
  const readingDay = getReadingDay(dayId);

  return readingDay?.readings.map((reading) => reading.id) ?? [];
}

export function getDayProgress(
  progress: DailyProgress,
  dayId = CURRENT_DAY_ID
): DayProgress {
  return progress.days[dayId] ?? createEmptyDay(dayId);
}

export function isReadingComplete(day: DayProgress): boolean {
  const requiredPassages = getRequiredPassageIds(day.dayId);

  if (requiredPassages.length === 0) return false;

  return requiredPassages.every((passageId) =>
    day.completedPassages.includes(passageId)
  );
}

export function isDayComplete(day: DayProgress): boolean {
  return isReadingComplete(day) && day.assessment.completed;
}

export function getReadingPercentage(day: DayProgress): number {
  const requiredPassages = getRequiredPassageIds(day.dayId);

  if (requiredPassages.length === 0) return 0;

  const completed = requiredPassages.filter((passageId) =>
    day.completedPassages.includes(passageId)
  ).length;

  return Math.round((completed / requiredPassages.length) * 100);
}

function isValidProgress(value: unknown): value is DailyProgress {
  if (
    typeof value !== "object" ||
    value === null ||
    !("days" in value) ||
    typeof value.days !== "object" ||
    value.days === null ||
    Array.isArray(value.days)
  ) {
    return false;
  }

  return true;
}

function normaliseDayProgress(
  value: unknown,
  dayId: string
): DayProgress {
  const emptyDay = createEmptyDay(dayId);

  if (typeof value !== "object" || value === null) {
    return emptyDay;
  }

  const saved = value as Partial<DayProgress>;
  const assessment = saved.assessment;

  const completedPassages = Array.isArray(saved.completedPassages)
    ? saved.completedPassages.filter(
        (passage): passage is string =>
          typeof passage === "string"
      )
    : [];

  const answers =
    assessment && Array.isArray(assessment.answers)
      ? assessment.answers.filter(
          (answer): answer is AssessmentAnswer =>
            typeof answer === "object" &&
            answer !== null &&
            "questionId" in answer &&
            "answer" in answer &&
            "correct" in answer &&
            typeof answer.questionId === "string" &&
            typeof answer.answer === "string" &&
            typeof answer.correct === "boolean"
        )
      : [];

  const attempts =
    assessment &&
    typeof assessment.attempts === "number" &&
    Number.isFinite(assessment.attempts)
      ? Math.max(0, assessment.attempts)
      : 0;

  return {
    dayId,
    completedPassages,
    assessment: {
      started:
        typeof assessment?.started === "boolean"
          ? assessment.started
          : false,
      completed:
        typeof assessment?.completed === "boolean"
          ? assessment.completed
          : false,
      answers,
      attempts,
      completedAt:
        typeof assessment?.completedAt === "string"
          ? assessment.completedAt
          : null,
    },
    completed:
      typeof saved.completed === "boolean"
        ? saved.completed
        : false,
    completedAt:
      typeof saved.completedAt === "string"
        ? saved.completedAt
        : null,
  };
}

export function readDailyProgress(): DailyProgress {
  if (typeof window === "undefined") {
    return getEmptyProgress();
  }

  try {
    const saved = localStorage.getItem(getDailyProgressStorageKey());

    if (!saved) return getEmptyProgress();

    const parsed: unknown = JSON.parse(saved);

    if (!isValidProgress(parsed)) {
      return getEmptyProgress();
    }

    const days: Record<string, DayProgress> = {};

    for (const [dayId, day] of Object.entries(parsed.days)) {
      days[dayId] = normaliseDayProgress(day, dayId);
    }

    return {
      days: {
        [CURRENT_DAY_ID]: createEmptyDay(CURRENT_DAY_ID),
        ...days,
      },
      updatedAt:
        typeof parsed.updatedAt === "string"
          ? parsed.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return getEmptyProgress();
  }
}

export function saveDailyProgress(
  progress: DailyProgress
): DailyProgress {
  const updatedProgress: DailyProgress = {
    ...progress,
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(
  getDailyProgressStorageKey(),
  JSON.stringify(updatedProgress)
);

      window.dispatchEvent(new Event("daily-progress-updated"));
    } catch (error) {
      console.error("Unable to save daily progress:", error);
    }
  }

  return updatedProgress;
}

export function updateDayProgress(
  dayId: string,
  updater: (day: DayProgress) => DayProgress
): DailyProgress {
  const progress = readDailyProgress();
  const currentDay = getDayProgress(progress, dayId);
  const updatedDay = updater(currentDay);

  const completed = isDayComplete(updatedDay);

  const finalDay: DayProgress = {
    ...updatedDay,
    completed,
    completedAt: completed
      ? updatedDay.completedAt ?? new Date().toISOString()
      : null,
  };

  return saveDailyProgress({
    ...progress,
    days: {
      ...progress.days,
      [dayId]: finalDay,
    },
  });
}

export function markPassageComplete(
  passageId: string,
  dayId = CURRENT_DAY_ID
): DailyProgress {
  const requiredPassages = getRequiredPassageIds(dayId);

  if (!requiredPassages.includes(passageId)) {
    return readDailyProgress();
  }

  return updateDayProgress(dayId, (day) => ({
    ...day,
    completedPassages: Array.from(
      new Set([...day.completedPassages, passageId])
    ),
  }));
}

export function recordAssessmentAttempt(
  answers: AssessmentAnswer[],
  allCorrect: boolean,
  dayId = CURRENT_DAY_ID
): DailyProgress {
  return updateDayProgress(dayId, (day) => {
    const assessmentCompleted =
      isReadingComplete(day) && allCorrect;

    return {
      ...day,
      assessment: {
        started: true,
        completed: assessmentCompleted,
        answers,
        attempts: day.assessment.attempts + 1,
        completedAt: assessmentCompleted
          ? new Date().toISOString()
          : null,
      },
    };
  });
}

export function getCompletedDayCount(
  progress: DailyProgress
): number {
  return Object.values(progress.days).filter(isDayComplete).length;
}

/**
 * Returns the first incomplete day that has actually been authored.
 */
export function getNextIncompleteReadingDay(
  progress: DailyProgress
): DailyReading | undefined {
  const orderedDays = [...READING_PLAN].sort(
    (a, b) => a.dayNumber - b.dayNumber
  );

  return orderedDays.find((readingDay) => {
    const day = getDayProgress(progress, readingDay.id);
    return !isDayComplete(day);
  });
}

/**
 * Returns the next incomplete day number.
 * If every authored day is complete, returns the next expected number.
 */
export function getNextIncompleteDayNumber(
  progress: DailyProgress
): number {
  const nextDay = getNextIncompleteReadingDay(progress);

  if (nextDay) return nextDay.dayNumber;

  if (READING_PLAN.length === 0) return 1;

  const highestDayNumber = Math.max(
    ...READING_PLAN.map((day) => day.dayNumber)
  );

  return highestDayNumber + 1;
}

/**
 * Returns the active reading day.
 * If all authored days are complete, the last authored day remains available for review.
 */
export function getActiveReadingDay(
  progress: DailyProgress
): DailyReading | undefined {
  const nextDay = getNextIncompleteReadingDay(progress);

  if (nextDay) return nextDay;

  return [...READING_PLAN].sort(
    (a, b) => b.dayNumber - a.dayNumber
  )[0];
}

export function getOverallProgressPercentage(
  progress: DailyProgress
): number {
  return Math.round((getCompletedDayCount(progress) / 365) * 100);
}
