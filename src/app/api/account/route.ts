import { NextResponse } from "next/server";
import { pushAdmin } from "@/lib/push";
import { createClient } from "@/lib/supabase/server";

export async function DELETE() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "You must be signed in." }, { status: 401 });

  const admin = pushAdmin();
  // Older tables may not delete automatically with the account.
  for (const [table, column] of [
    ["study_reflections", "user_id"],
    ["assessment_attempts", "user_id"],
    ["reading_progress", "user_id"],
    ["profiles", "id"],
  ]) {
    const { error } = await admin.from(table).delete().eq(column, user.id);
    if (error) {
      console.error(`Account deletion failed at ${table}:`, error.message);
      return NextResponse.json({ error: "Deletion failed." }, { status: 500 });
    }
  }

  // Everything else is removed along with the account.
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    console.error("Account deletion failed:", error.message);
    return NextResponse.json({ error: "Deletion failed." }, { status: 500 });
  }
  await supabase.auth.signOut();
  return NextResponse.json({ ok: true });
}
