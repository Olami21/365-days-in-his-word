import { NextResponse, type NextRequest } from "next/server";
import { pushAdmin, sendToUser } from "@/lib/push";

export async function POST(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Not allowed." }, { status: 401 });
  }

  const { data, error } = await pushAdmin().rpc("claim_due_reminders");
  if (error) return NextResponse.json({ error: "Could not check reminders." }, { status: 500 });

  await Promise.all(
    (data as string[]).map((userId) => sendToUser(userId, "Time for today’s reading 📖", "/"))
  );
  return NextResponse.json({ sent: (data as string[]).length });
}
