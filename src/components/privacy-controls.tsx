"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const OPTIONS = [
  ["share_stats", "Let my partner see my reading stats"],
  ["share_prayers", "Let my partner see my shared prayers"],
  ["allow_questions", "Let my partner send me study questions"],
] as const;

type Settings = Record<(typeof OPTIONS)[number][0], boolean>;

export default function PrivacyControls() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    void createClient()
      .from("privacy_settings")
      .select("share_stats, share_prayers, allow_questions")
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) return setStatus("Couldn’t load your choices. Refresh to try again.");
        setSettings(data ?? { share_stats: true, share_prayers: true, allow_questions: true });
      });
  }, []);

  async function change(key: keyof Settings, value: boolean) {
    const next = { ...settings!, [key]: value };
    setStatus("Saving...");
    const { error } = await createClient().from("privacy_settings").upsert(next);
    if (error) return setStatus("Not saved. Please try again.");
    setSettings(next);
    setStatus("Saved ✓");
  }

  return (
    <div className="journal reminder-box">
      <div className="journal-card">
        {settings && OPTIONS.map(([key, label]) => (
          <label key={key} className="reminder-row">
            <input type="checkbox" checked={settings[key]} onChange={(e) => void change(key, e.target.checked)} />
            {label}
          </label>
        ))}
        <p role="status">{status}</p>
      </div>
    </div>
  );
}
