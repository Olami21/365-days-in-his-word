"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/app-shell";
import { createClient } from "@/lib/supabase/client";

type Kind = "soap" | "verse";
type Entry = {
  id: string;
  kind: Kind;
  reference: string;
  scripture: string;
  observation: string;
  application: string;
  prayer: string;
  memorised: boolean;
  created_at: string;
};

const empty = { reference: "", scripture: "", observation: "", application: "", prayer: "" };
const extra = ["observation", "application", "prayer"] as const;

export default function JournalPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [kind, setKind] = useState<Kind>("soap");
  const [form, setForm] = useState(empty);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [revealed, setRevealed] = useState<string | null>(null);

  useEffect(() => {
    void createClient()
      .from("journal_entries")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) setMessage("Your journal couldn't load. Refresh to try again.");
        else setEntries(data as Entry[]);
      });
  }, []);

  async function save() {
    setSaving(true);
    setMessage("");
    const { data, error } = await createClient()
      .from("journal_entries")
      .insert({ ...form, kind })
      .select()
      .single();
    setSaving(false);
    if (error) return setMessage("That didn't save. Please try again.");
    setEntries((current) => [data as Entry, ...current]);
    setForm(empty);
  }

  async function toggleMemorised(entry: Entry) {
    const memorised = !entry.memorised;
    const { error } = await createClient()
      .from("journal_entries")
      .update({ memorised })
      .eq("id", entry.id);
    if (error) return setMessage("That change didn't save.");
    setEntries((current) =>
      current.map((item) => (item.id === entry.id ? { ...item, memorised } : item))
    );
  }

  const field = (name: keyof typeof empty, label: string) => (
    <label key={name}>
      {label}
      <textarea
        rows={name === "reference" ? 1 : 3}
        maxLength={name === "reference" ? 100 : 5000}
        value={form[name]}
        onChange={(event) => setForm({ ...form, [name]: event.target.value })}
      />
    </label>
  );

  return (
    <AppShell active="study">
      <div className="journal">
        <h1>Your journal</h1>
        <div className="journal-tabs">
          {(["soap", "verse"] as const).map((item) => (
            <button key={item} type="button" aria-pressed={kind === item} onClick={() => setKind(item)}>
              {item === "soap" ? "SOAP journal" : "Memory verses"}
            </button>
          ))}
        </div>

        <div className="journal-card">
          {field("reference", "Reference, such as John 3:16")}
          {field("scripture", "Scripture")}
          {kind === "soap" && extra.map((name) => field(name, name[0].toUpperCase() + name.slice(1)))}
          <button
            type="button"
            className="journal-save"
            disabled={saving || !form.reference.trim() || !form.scripture.trim()}
            onClick={() => void save()}
          >
            {kind === "soap" ? "Save entry" : "Save verse"}
          </button>
        </div>

        {message && <p role="alert">{message}</p>}

        {entries.filter((entry) => entry.kind === kind).map((entry) => (
          <article key={entry.id} className="journal-card">
            <h2>{entry.reference}</h2>
            {kind === "verse" && revealed !== entry.id ? (
              <button type="button" onClick={() => setRevealed(entry.id)}>
                Recite it, then show the verse
              </button>
            ) : (
              <p>{entry.scripture}</p>
            )}
            {kind === "soap" && extra.map((name) => entry[name] && (
              <p key={name}><strong>{name[0].toUpperCase() + name.slice(1)}:</strong> {entry[name]}</p>
            ))}
            {kind === "verse" && (
              <button type="button" aria-pressed={entry.memorised} onClick={() => void toggleMemorised(entry)}>
                {entry.memorised ? "Memorised ✓" : "Mark as memorised"}
              </button>
            )}
          </article>
        ))}
      </div>
    </AppShell>
  );
}
