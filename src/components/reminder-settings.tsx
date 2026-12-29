"use client";

import { useEffect, useState } from "react";
import PushButton from "@/components/push-button";
import { createClient } from "@/lib/supabase/client";

export default function ReminderSettings() {
  const [enabled, setEnabled] = useState(false);
  const [time, setTime] = useState("07:00");
  const [status, setStatus] = useState("Loading...");

  useEffect(() => {
    void createClient()
      .from("reminder_preferences")
      .select("enabled, remind_at")
      .maybeSingle()
      .then(({ data, error }) => {
        if (data) {
          setEnabled(data.enabled);
          setTime(data.remind_at.slice(0, 5));
        }
        setStatus(error ? "Couldn't load your reminder. Refresh to try again." : "");
      });
  }, []);

  async function save() {
    setStatus("Saving...");
    const { error } = await createClient()
      .from("reminder_preferences")
      .upsert({ enabled, remind_at: time, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone });
    setStatus(error ? "Not saved. Please try again." : "Saved ✓");
  }

  return (
    <div className="journal reminder-box">
      <div className="journal-card">
        <label className="reminder-row">
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          Remind me to read every day
        </label>
        <label>
          Time
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </label>
        <button type="button" className="journal-save" disabled={!time || status === "Loading..."} onClick={() => void save()}>
          Save reminder
        </button>
        <p role="status">{status}</p>
        <PushButton />
      </div>
    </div>
  );
}
