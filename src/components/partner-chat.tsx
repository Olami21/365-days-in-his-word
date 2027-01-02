"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import PushButton from "@/components/push-button";
import SharedStreak from "@/components/shared-streak";
import { createClient } from "@/lib/supabase/client";

type Message = { id: string; sender: string; body: string; read_at: string | null; created_at: string };
type Prayer = { id: string; title: string; content: string; answered: boolean };
type Stats = { hidden?: boolean; passages: number; attempts: number; completed_at: string[] };

function streak(dates: string[]) {
  const days = new Set(dates.map((d) => new Date(d).toDateString()));
  const cursor = new Date();
  if (!days.has(cursor.toDateString())) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  for (; days.has(cursor.toDateString()); cursor.setDate(cursor.getDate() - 1)) count++;
  return count;
}

async function share(text: string) {
  try {
    if (navigator.share) {
      await navigator.share({ text });
      return "";
    }
    await navigator.clipboard.writeText(text);
    return "Copied. Paste it anywhere to share.";
  } catch {
    return ""; // The person closed the share sheet.
  }
}

const TABS = ["Chat", "Progress", "Prayers", "Questions"] as const;

export default function PartnerChat({ userId, name, children }: { userId: string; name: string; children: React.ReactNode }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Chat");
  const [selected, setSelected] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [prayers, setPrayers] = useState<Prayer[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const list = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const supabase = createClient();
    const [chat, shared, numbers] = await Promise.all([
      supabase.from("partner_messages").select("*").order("created_at", { ascending: false }).limit(200),
      supabase.from("prayers").select("id, title, content, answered").neq("user_id", userId).order("created_at", { ascending: false }),
      supabase.rpc("partner_stats"),
    ]);
    if (chat.error || shared.error || numbers.error) return setError("Couldn't update. Retrying shortly.");
    setError("");
    setMessages((chat.data as Message[]).reverse());
    setPrayers(shared.data as Prayer[]);
    setStats(numbers.data as Stats);
    if (!document.hidden && chat.data.some((m) => m.sender !== userId && !m.read_at)) {
      await supabase.from("partner_messages").update({ read_at: new Date().toISOString() }).neq("sender", userId).is("read_at", null);
    }
  }, [userId]);

  useEffect(() => {
    const supabase = createClient();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    const channel = supabase
      .channel(`chat-${Math.random()}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "partner_messages" }, () => void load())
      .subscribe();
    // Backup in case the live connection drops.
    const timer = setInterval(() => void load(), 15000);
    return () => {
      clearInterval(timer);
      void supabase.removeChannel(channel);
    };
  }, [load]);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [messages.length, tab]);

  async function send() {
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    const { error } = await createClient().from("partner_messages").insert({ body });
    setSending(false);
    if (error) return setError("Message not sent. Try again.");
    setText("");
    void fetch("/api/push", { method: "POST", body: JSON.stringify({ type: "message" }) });
    await load();
  }

  const lastMine = messages.filter((m) => m.sender === userId).at(-1);
  const day = (value: string) => new Date(value).toLocaleDateString([], { weekday: "long", day: "numeric", month: "short" });
  const time = (value: string) => new Date(value).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const transcript = () =>
    messages.map((m) => `[${day(m.created_at)}, ${time(m.created_at)}] ${m.sender === userId ? "Me" : name}: ${m.body}`).join("\n");

  return (
    <>
      <nav className="journal-tabs" aria-label="Partner sections">
        {TABS.map((item) => (
          <button key={item} type="button" aria-pressed={tab === item} onClick={() => setTab(item)}>{item}</button>
        ))}
      </nav>
      {error && <p role="alert">{error}</p>}
      <PushButton />

      {tab === "Chat" && (
        <section className="chat">
          <header className="chat-head">
            <span className="chat-avatar" aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>
            <strong>{name}</strong>
            <button type="button" disabled={!messages.length} onClick={async () => setNotice(await share(transcript()))}>Share chat</button>
          </header>
          <div className="chat-list" ref={list} aria-live="polite">
            {messages.length === 0 && <p className="chat-empty">Say hello, or share a verse that stood out today.</p>}
            {messages.map((m, index) => (
              <div key={m.id} className="chat-row">
                {(index === 0 || day(messages[index - 1].created_at) !== day(m.created_at)) && <p className="chat-day">{day(m.created_at)}</p>}
                <button
                  type="button"
                  className={m.sender === userId ? "bubble mine" : "bubble"}
                  aria-expanded={selected === m.id}
                  onClick={() => setSelected(selected === m.id ? null : m.id)}
                >
                  {m.body}
                  <small>{time(m.created_at)}{m.id === lastMine?.id && m.read_at ? " · Seen" : ""}</small>
                </button>
                {(() => {
                  const found = m.body.match(/^📖 (.+) (\d+):\d+ \(\w+\)\n/);
                  return found && (
                    <a className={m.sender === userId ? "bubble-share mine" : "bubble-share"} href={`/explore?book=${found[1].toLowerCase().replaceAll(" ", "-")}&chapter=${found[2]}`}>
                      Open chapter
                    </a>
                  );
                })()}
                {selected === m.id && (
                  <button type="button" className={m.sender === userId ? "bubble-share mine" : "bubble-share"} onClick={async () => setNotice(await share(m.body))}>Share message</button>
                )}
              </div>
            ))}
          </div>
          {notice && <p className="chat-notice" role="status">{notice}</p>}
          <div className="chat-send">
            <textarea
              aria-label="Message"
              placeholder="Write a message"
              rows={1}
              maxLength={4000}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
            />
            <button type="button" className="journal-save" disabled={sending || !text.trim()} onClick={() => void send()}>Send</button>
          </div>
        </section>
      )}

      {tab === "Progress" && stats && !stats.hidden && <SharedStreak userId={userId} name={name} partnerDates={stats.completed_at} />}

      {tab === "Progress" && stats?.hidden && <p>{name} keeps reading stats private.</p>}

      {tab === "Progress" && stats && !stats.hidden && (
        <section className="journey-stats">
          <dl>
            {([["Streak", streak(stats.completed_at)], ["Days completed", stats.completed_at.length], ["Passages read", stats.passages], ["Quiz attempts", stats.attempts]] as const).map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </section>
      )}

      {tab === "Prayers" && (
        <section className="journal-card">
          <h2>{name}’s prayers</h2>
          {prayers.length === 0 && <p>No shared prayers yet.</p>}
          {prayers.map((p) => (
            <div key={p.id}>
              <strong>{p.title}{p.answered ? " (answered)" : ""}</strong>
              <p>{p.content}</p>
            </div>
          ))}
        </section>
      )}

      {tab === "Questions" && children}
    </>
  );
}
