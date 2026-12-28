
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const MAX_ANSWER_LENGTH = 10000;

function validQuestionId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 200 &&
    (value.startsWith("note:") || value.startsWith("question:"))
  );
}

function validDayId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^day-\d{3}$/.test(value)
  );
}

export async function GET(request: NextRequest) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    console.error("[Reflections GET authentication diagnostic]", {
      hasUser: Boolean(user),
      authError: authError?.message ?? null,
      authErrorCode: authError?.code ?? null,
      hasCookieHeader: Boolean(request.headers.get("cookie")),
      cookieNames: request.cookies
        .getAll()
        .map((cookie) => cookie.name)
        .filter((name) => name.includes("auth-token")),
    });

    return NextResponse.json(
      { error: "You must be signed in." },
      { status: 401 }
    );
  }

  const dayId = request.nextUrl.searchParams.get("dayId");

  if (!validDayId(dayId)) {
    return NextResponse.json(
      { error: "Invalid reading day." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("study_reflections")
    .select("id, question_id, answer, created_at, updated_at")
    .eq("day_id", dayId)
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("Reflection loading failed:", error);

    return NextResponse.json(
      { error: "Unable to load your reflections." },
      { status: 500 }
    );
  }

  return NextResponse.json({ reflections: data ?? [] });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    console.error("[Reflections POST authentication diagnostic]", {
      hasUser: Boolean(user),
      authError: authError?.message ?? null,
      authErrorCode: authError?.code ?? null,
    });

    return NextResponse.json(
      { error: "You must be signed in." },
      { status: 401 }
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("dayId" in body) ||
    !("questionId" in body) ||
    !("answer" in body)
  ) {
    return NextResponse.json(
      { error: "Missing reflection information." },
      { status: 400 }
    );
  }

  const { dayId, questionId, answer } = body as {
    dayId: unknown;
    questionId: unknown;
    answer: unknown;
  };

  if (!validDayId(dayId) || !validQuestionId(questionId)) {
    return NextResponse.json(
      { error: "Invalid reflection reference." },
      { status: 400 }
    );
  }

  if (
    typeof answer !== "string" ||
    !answer.trim() ||
    answer.length > MAX_ANSWER_LENGTH
  ) {
    return NextResponse.json(
      {
        error:
          "Your reflection must contain between 1 and 10,000 characters.",
      },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("study_reflections")
    .upsert(
      {
        user_id: user.id,
        day_id: dayId,
        question_id: questionId,
        answer: answer.trim(),
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "user_id,day_id,question_id",
      }
    )
    .select("id, question_id, answer, created_at, updated_at")
    .single();

  if (error) {
    console.error("Reflection saving failed:", error);

    return NextResponse.json(
      { error: "Unable to save your reflection." },
      { status: 500 }
    );
  }

  return NextResponse.json({ reflection: data });
}

export async function DELETE(request: NextRequest) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    console.error("[Reflections DELETE authentication diagnostic]", {
      hasUser: Boolean(user),
      authError: authError?.message ?? null,
      authErrorCode: authError?.code ?? null,
    });

    return NextResponse.json(
      { error: "You must be signed in." },
      { status: 401 }
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("dayId" in body) ||
    !("questionId" in body)
  ) {
    return NextResponse.json(
      { error: "Missing reflection reference." },
      { status: 400 }
    );
  }

  const { dayId, questionId } = body as {
    dayId: unknown;
    questionId: unknown;
  };

  if (!validDayId(dayId) || !validQuestionId(questionId)) {
    return NextResponse.json(
      { error: "Invalid reflection reference." },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("study_reflections")
    .delete()
    .eq("day_id", dayId)
    .eq("question_id", questionId);

  if (error) {
    console.error("Reflection deletion failed:", error);

    return NextResponse.json(
      { error: "Unable to delete your reflection." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
