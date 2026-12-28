import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { notifyPartner, pushAdmin } from "@/lib/push";

export const runtime = "nodejs";

// Only real browser push services, so the server can't be pointed elsewhere.
const HOSTS = /(^|\.)(googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/;

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "You must be signed in." }, { status: 401 });

  const payload = await request.json().catch(() => null);
  if (payload?.type === "message") {
    await notifyPartner(supabase, "You have a new message from your partner");
    return NextResponse.json({ ok: true });
  }

  let url: URL;
  try {
    url = new URL(payload?.subscription?.endpoint);
  } catch {
    return NextResponse.json({ error: "Invalid subscription." }, { status: 400 });
  }
  if (url.protocol !== "https:" || !HOSTS.test(url.hostname)) {
    return NextResponse.json({ error: "Unsupported push service." }, { status: 400 });
  }

  const { error } = await pushAdmin()
    .from("push_subscriptions")
    .upsert({ endpoint: payload.subscription.endpoint, user_id: user.id, subscription: payload.subscription });
  return NextResponse.json({ ok: !error }, { status: error ? 500 : 200 });
}
