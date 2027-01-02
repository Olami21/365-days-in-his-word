import { NextResponse, type NextRequest } from "next/server";
import { getReadingDay } from "@/lib/reading-plan";
import { createClient } from "@/lib/supabase/server";

const SYSTEM = `You are a Bible study helper inside a daily reading app.
Answer in plain, warm language, in under 200 words. Cite book, chapter and verse, and don't quote a verse unless you are sure of its wording.
Say what the text states and what is interpretation. Where Christians disagree, give the main views fairly without picking a side.
You are not a pastor, counsellor or doctor. For personal crises, encourage the person to contact someone they trust or a professional. If they may be in danger or thinking of harming themselves, tell them to contact local emergency services or someone near them now.
If a question is unrelated to the Bible or faith, politely steer back.`;

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Please sign in.", 401);

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return fail("The study companion isn’t switched on yet.", 503);

  const body = await request.json().catch(() => null);
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  const day = getReadingDay(String(body?.dayId ?? ""));
  if (!question || question.length > 500 || !day) return fail("Ask a question of up to 500 characters.", 400);

  const { data: allowed, error } = await supabase.rpc("claim_ai_question");
  if (error) return fail("The companion is unavailable right now.", 500);
  if (!allowed) return fail("You’ve used today’s 10 questions. Come back tomorrow.", 429);

  const passages = day.readings.map((r) => `${r.bookName} ${r.reference}`).join("; ");
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: "claude-haiku-5-5",
      max_tokens: 1024,
      system: `${SYSTEM}\nToday's study: ${day.title}. Passages: ${passages}.`,
      messages: [{ role: "user", content: question }],
    }),
  }).catch(() => null);

  if (!response?.ok) {
    console.error("Companion request failed:", response?.status);
    return fail("The companion couldn’t answer. Try again shortly.", 502);
  }
  const result = (await response.json()) as { content: { type: string; text?: string }[] };
  const answer = result.content.map((part) => (part.type === "text" ? part.text : "")).join("").trim();
  if (!answer) return fail("The companion couldn’t answer that. Try rephrasing.", 502);
  return NextResponse.json({ answer });
}
