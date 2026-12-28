"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SharedStreak({ userId, name, partnerDates }: { userId: string; name: string; partnerDates: string[] }) {
  const [mine, setMine] = useState<string[]>([]);

  useEffect(() => {
    void createClient()
      .from("reading_progress")
      .select("assessment_completed_at")
      .eq("user_id", userId)
      .not("assessment_completed_at", "is", null)
      .then(({ data }) => setMine((data ?? []).map((row) => row.assessment_completed_at as string)));
  }, [userId]);

  const toDay = (value: string | Date) => new Date(value).toDateString();
  const theirs = new Set(partnerDates.map(toDay));
  const both = new Set(mine.map(toDay).filter((day) => theirs.has(day)));
  const cursor = new Date();
  // Today doesn't break the streak until it is over.
  if (!both.has(toDay(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  for (; both.has(toDay(cursor)); cursor.setDate(cursor.getDate() - 1)) streak++;

  return (
    <div className="journal-card">
      <h2>Shared streak: {streak} {streak === 1 ? "day" : "days"}</h2>
      <p>{theirs.has(toDay(new Date())) ? `${name} finished a day’s study today ✓` : `${name} hasn’t finished a day’s study yet today.`}</p>
    </div>
  );
}
