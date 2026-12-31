import { NextResponse, type NextRequest } from "next/server";
import { pushAdmin, sendToUser } from "@/lib/push";

export async function POST(request: NextRequest) {
  // Trimming ignores spaces or line breaks picked up while pasting.
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET is not set on the server." }, { status: 503 });
  }
  if (request.headers.get("authorization")?.trim() !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "The secret does not match." }, { status: 401 });
  }

  const { data, error } = await pushAdmin().rpc("claim_due_reminders");
  if (error) return NextResponse.json({ error: "Could not check reminders." }, { status: 500 });

  await Promise.all(
    (data as string[]).map((userId) => sendToUser(userId, "Time for today’s reading 📖", "/"))
  );
  return NextResponse.json({ sent: (data as string[]).length });
}
