import { NextResponse, type NextRequest } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { notifyPartner } from "@/lib/push";
import { getReadingDay } from "@/lib/reading-plan";
import { getAssessmentQuestions } from "@/lib/assessment-questions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function normalizeAnswer(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"‘’“”]/g, "")
    .replace(/\s+/g, " ");
}

async function getAuthenticatedUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) return null;
  return data.user;
}

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !secretKey) {
    throw new Error("The server-side Supabase secret is not configured.");
  }

  return createSupabaseClient(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

// The written order often puts the right answer first, so mix it. The order is
// fixed per question, so it doesn't jump around between visits.
function mixOptions(seed: string, options: readonly string[]) {
  const rank = (text: string) =>
    [...`${seed}:${text}`].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  return [...options].sort((a, b) => rank(a) - rank(b));
}

export async function GET(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const dayId = request.nextUrl.searchParams.get("dayId");
  if (!dayId || !/^day-\d{3}$/.test(dayId)) {
    return NextResponse.json({ error: "A valid reading day is required." }, { status: 400 });
  }

  const questions = getAssessmentQuestions(dayId);
  if (questions.length === 0) {
    return NextResponse.json({ questions: [] });
  }

  const publicQuestions = questions.map((question) => ({
    id: question.id,
    type: question.type,
    passage: question.passage,
    passageId: question.passageId,
    question: question.question,
    ...(question.type === "multiple-choice" ? { options: mixOptions(question.id, question.options) } : {}),
  }));

  return NextResponse.json({ questions: publicQuestions }, {
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "The submitted data is not valid JSON." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Invalid assessment submission." }, { status: 400 });
  }

  const payload = body as { dayId?: unknown; answers?: unknown };
  if (typeof payload.dayId !== "string" || !/^day-\d{3}$/.test(payload.dayId)) {
    return NextResponse.json({ error: "A valid reading day is required." }, { status: 400 });
  }

  const day = getReadingDay(payload.dayId);
  const questions = getAssessmentQuestions(payload.dayId);
  if (!day || questions.length === 0) {
    return NextResponse.json({ error: "No assessment is available for this reading day." }, { status: 404 });
  }

  if (!Array.isArray(payload.answers) || payload.answers.length !== questions.length) {
    return NextResponse.json({ error: "Please answer every question before submitting." }, { status: 400 });
  }

  const submittedAnswers = new Map<string, string>();
  for (const item of payload.answers) {
    if (typeof item !== "object" || item === null) {
      return NextResponse.json({ error: "One or more answers are invalid." }, { status: 400 });
    }

    const answer = item as { questionId?: unknown; answer?: unknown };
    if (
      typeof answer.questionId !== "string" ||
      typeof answer.answer !== "string" ||
      answer.answer.trim().length === 0 ||
      answer.answer.length > 500 ||
      submittedAnswers.has(answer.questionId)
    ) {
      return NextResponse.json({ error: "One or more answers are invalid." }, { status: 400 });
    }
    submittedAnswers.set(answer.questionId, answer.answer.trim());
  }

  if (questions.some((question) => !submittedAnswers.has(question.id)) || submittedAnswers.size !== questions.length) {
    return NextResponse.json({ error: "The submitted questions do not match this assessment." }, { status: 400 });
  }

  // Confirm the signed-in user's saved reading progress before allowing an attempt.
  const admin = getAdminClient();
  const { data: readingProgress, error: readingError } = await admin
    .from("reading_progress")
    .select("completed_passage_ids, assessment_completed_at")
    .eq("user_id", user.id)
    .eq("day_id", payload.dayId)
    .maybeSingle();

  if (readingError) {
    console.error("Assessment reading-progress lookup failed:", readingError);
    return NextResponse.json({ error: "Unable to verify your reading progress." }, { status: 500 });
  }

  const requiredPassages = day.readings.map((reading) => reading.id);
  const completedPassages = Array.isArray(readingProgress?.completed_passage_ids)
    ? readingProgress.completed_passage_ids
    : [];

  if (!requiredPassages.every((passageId) => completedPassages.includes(passageId))) {
    return NextResponse.json({ error: "Complete all assigned Scripture passages before submitting this assessment." }, { status: 403 });
  }

  const results = questions.map((question) => {
    const answer = submittedAnswers.get(question.id)!;
    const correct = question.type === "multiple-choice"
      ? answer === question.correctAnswer
      : question.acceptedAnswers.some(
          (accepted) => normalizeAnswer(accepted) === normalizeAnswer(answer)
        );

    return {
      questionId: question.id,
      answer,
      correct,
      explanation: question.explanation,
      ...(question.type === "fill" && !correct
        ? { displayAnswer: question.displayAnswer }
        : {}),
    };
  });

  const score = results.filter((result) => result.correct).length;
  const passed = score === questions.length;
  const now = new Date().toISOString();

  const { error: insertError } = await admin
    .from("assessment_attempts")
    .insert({
      user_id: user.id,
      day_id: payload.dayId,
      answers: results.map(({ questionId, answer, correct }) => ({ questionId, answer, correct })),
      score,
      total_questions: questions.length,
      is_passed: passed,
    });

  if (insertError) {
    console.error("Verified assessment attempt could not be saved:", insertError);
    return NextResponse.json({ error: "Your verified result could not be saved. Please try again." }, { status: 500 });
  }

  if (passed) {
    const { error: progressUpdateError } = await admin
      .from("reading_progress")
      .update({ assessment_completed_at: now, updated_at: now })
      .eq("user_id", user.id)
      .eq("day_id", payload.dayId);

    if (progressUpdateError) {
      console.error("Assessment completion progress update failed:", progressUpdateError);
      return NextResponse.json({ error: "Your result was saved, but completion status could not be updated. Please refresh." }, { status: 500 });
    }
  }

  if (passed && !readingProgress?.assessment_completed_at) {
    await notifyPartner(await createClient(), "Your partner finished a day’s study 🎉");
  }

  return NextResponse.json({
    results: results.map(({ questionId, correct, explanation, displayAnswer }) => ({ questionId, correct, explanation, ...(displayAnswer ? { displayAnswer } : {}) })),
    score,
    total: questions.length,
    passed,
  }, { headers: { "Cache-Control": "private, no-store" } });
}
