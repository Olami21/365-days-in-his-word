"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SendVerse({ book, chapter, verse, translation, text }: {
  book: string; chapter: number; verse: number; translation: string; text: string;
}) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  async function send() {
    setStatus("sending");
    const { error } = await createClient()
      .from("partner_messages")
      .insert({ body: `📖 ${book} ${chapter}:${verse} (${translation})\n“${text}”` });
    setStatus(error ? "failed" : "sent");
    if (!error) void fetch("/api/push", { method: "POST", body: JSON.stringify({ type: "message" }) });
  }

  return (
    <button type="button" className="send-verse" disabled={status === "sending" || status === "sent"} onClick={() => void send()}>
      {status === "sent" ? "Sent to partner ✓" : status === "failed" ? "Not sent. Pair up first, or retry" : "Send to partner"}
    </button>
  );
}
