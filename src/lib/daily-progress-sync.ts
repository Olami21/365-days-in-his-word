
import { createClient } from "@/lib/supabase/client";
import {
  getRequiredPassageIds,
  isDayComplete,
  isReadingComplete,
  type AssessmentAnswer,
  type DailyProgress,
  type DayProgress,
} from "@/lib/daily-progress";

type ReadingProgressRow = {
  day_id: string;
  completed_passage_ids: string[];
  reading_completed_at: string | null;
  assessment_completed_at: string | null;
  updated_at: string;
};

type AssessmentAttemptRow = {
  day_id: string;
  answers: AssessmentAnswer[];
  score: number;
  total_questions: number;
  is_passed: boolean;
  created_at: string;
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

function isAssessmentAnswer(value: unknown): value is AssessmentAnswer {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const answer = value as Record<string, unknown>;

  return (
    typeof answer.questionId === "string" &&
    typeof answer.answer === "string" &&
    typeof answer.correct === "boolean"
  );
}

export async function loadCloudProgress(
  userId: string
): Promise<DailyProgress> {
  const supabase = createClient();

  const [
    { data: readingRows, error: readingError },
    { data: attemptRows, error: attemptError },
  ] = await Promise.all([
    supabase
      .from("reading_progress")
      .select(
        "day_id, completed_passage_ids, reading_completed_at, assessment_completed_at, updated_at"
      )
      .eq("user_id", userId),

    supabase
      .from("assessment_attempts")
      .select(
        "day_id, answers, score, total_questions, is_passed, created_at"
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: true }),
  ]);

  if (readingError) {
    throw new Error(
      `Unable to retrieve reading progress: ${readingError.message}`
    );
  }

  if (attemptError) {
    throw new Error(
      `Unable to retrieve assessment history: ${attemptError.message}`
    );
  }

  const days: Record<string, DayProgress> = {};
  const attemptsByDay: Record<string, AssessmentAttemptRow[]> = {};

  for (const row of (attemptRows ?? []) as AssessmentAttemptRow[]) {
    if (!attemptsByDay[row.day_id]) {
      attemptsByDay[row.day_id] = [];
    }

    attemptsByDay[row.day_id].push(row);
  }

  for (const row of (readingRows ?? []) as ReadingProgressRow[]) {
    const day = createEmptyDay(row.day_id);
    const attempts = attemptsByDay[row.day_id] ?? [];
    const latestAttempt = attempts[attempts.length - 1];

    day.completedPassages = Array.isArray(row.completed_passage_ids)
      ? row.completed_passage_ids.filter(
          (passageId): passageId is string =>
            typeof passageId === "string"
        )
      : [];

    day.assessment = {
      started: attempts.length > 0,
      completed: Boolean(row.assessment_completed_at),
      answers:
        latestAttempt && Array.isArray(latestAttempt.answers)
          ? latestAttempt.answers.filter(isAssessmentAnswer)
          : [],
      attempts: attempts.length,
      completedAt: row.assessment_completed_at,
    };

    day.completed = isDayComplete(day);
    day.completedAt = day.completed
      ? row.assessment_completed_at
      : null;

    days[row.day_id] = day;
  }

  for (const [dayId, attempts] of Object.entries(attemptsByDay)) {
    if (days[dayId]) continue;

    const latestAttempt = attempts[attempts.length - 1];
    const day = createEmptyDay(dayId);

    day.assessment = {
      started: attempts.length > 0,
      completed: latestAttempt?.is_passed ?? false,
      answers:
        latestAttempt && Array.isArray(latestAttempt.answers)
          ? latestAttempt.answers.filter(isAssessmentAnswer)
          : [],
      attempts: attempts.length,
      completedAt: latestAttempt?.is_passed
        ? latestAttempt.created_at
        : null,
    };

    day.completed = isDayComplete(day);
    day.completedAt = day.completed
      ? day.assessment.completedAt
      : null;

    days[dayId] = day;
  }

  return {
    days,
    updatedAt: new Date().toISOString(),
  };
}

export function mergeDailyProgress(
  local: DailyProgress,
  cloud: DailyProgress
): DailyProgress {
  const allDayIds = new Set([
    ...Object.keys(local.days),
    ...Object.keys(cloud.days),
  ]);

  const mergedDays: Record<string, DayProgress> = {};

  for (const dayId of allDayIds) {
    const localDay = local.days[dayId] ?? createEmptyDay(dayId);
    const cloudDay = cloud.days[dayId] ?? createEmptyDay(dayId);

    const completedPassages = Array.from(
      new Set([
        ...localDay.completedPassages,
        ...cloudDay.completedPassages,
      ])
    ).filter((passageId) =>
      getRequiredPassageIds(dayId).includes(passageId)
    );

    const localAssessment = localDay.assessment;
    const cloudAssessment = cloudDay.assessment;

    let assessment = localAssessment;

    if (cloudAssessment.completed && !localAssessment.completed) {
      assessment = cloudAssessment;
    } else if (
      localAssessment.completed &&
      !cloudAssessment.completed
    ) {
      assessment = localAssessment;
    } else if (cloudAssessment.attempts > localAssessment.attempts) {
      assessment = cloudAssessment;
    }

    const mergedDay: DayProgress = {
      dayId,
      completedPassages,
      assessment: {
        ...assessment,
        attempts: Math.max(
          localAssessment.attempts,
          cloudAssessment.attempts
        ),
      },
      completed: false,
      completedAt:
        localDay.completedAt ?? cloudDay.completedAt,
    };

    mergedDay.completed = isDayComplete(mergedDay);

    if (!mergedDay.completed) {
      mergedDay.completedAt = null;
    }

    mergedDays[dayId] = mergedDay;
  }

  return {
    days: mergedDays,
    updatedAt: new Date().toISOString(),
  };
}

export async function saveCloudProgress(
  userId: string,
  progress: DailyProgress
): Promise<void> {
  const supabase = createClient();

  const rows = Object.values(progress.days).map((day) => {
    const readingComplete = isReadingComplete(day);

    return {
      user_id: userId,
      day_id: day.dayId,
      completed_passage_ids: day.completedPassages,
      reading_completed_at: readingComplete
        ? progress.updatedAt
        : null,
      updated_at: progress.updatedAt,
    };
  });

  if (rows.length === 0) return;

  const { error } = await supabase
    .from("reading_progress")
    .upsert(rows, {
      onConflict: "user_id,day_id",
    });

  if (error) {
    console.error("[Progress save error]", {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
    });

    throw new Error(
      `Unable to save reading progress: ${error.message}`
    );
  }

  console.log("[Progress save successful]", {
    rowsSaved: rows.length,
  });
}
