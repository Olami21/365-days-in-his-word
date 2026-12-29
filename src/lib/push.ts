import { sendNotification, setVapidDetails } from "web-push";
import { createClient as createAdmin } from "@supabase/supabase-js";
import type { createClient } from "@/lib/supabase/server";

export function pushAdmin() {
  return createAdmin(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
}

// Never throws: a failed notification must not break the action that caused it.
export async function sendToUser(userId: string, body: string, url: string) {
  try {
    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    if (!publicKey || !privateKey) return;
    setVapidDetails(process.env.VAPID_SUBJECT ?? "mailto:admin@example.com", publicKey, privateKey);
    const admin = pushAdmin();
    const { data } = await admin.from("push_subscriptions").select("endpoint, subscription").eq("user_id", userId);
    await Promise.all(
      (data ?? []).map((row) =>
        Promise.resolve()
          .then(() => sendNotification(row.subscription, JSON.stringify({ title: "365 Days in His Word", body, url }), { timeout: 5000 }))
          .catch(async (error: { statusCode?: number; message?: string }) => {
            console.error("Push rejected:", error.statusCode, error.message);
            if (error.statusCode === 404 || error.statusCode === 410) {
              await admin.from("push_subscriptions").delete().eq("endpoint", row.endpoint);
            }
          })
      )
    );
  } catch (error) {
    console.error("Push notification failed:", error);
  }
}

export async function notifyPartner(supabase: Awaited<ReturnType<typeof createClient>>, body: string) {
  const { data: partnerId } = await supabase.rpc("my_partner_id");
  if (partnerId) await sendToUser(partnerId as string, body, "/partner");
}
