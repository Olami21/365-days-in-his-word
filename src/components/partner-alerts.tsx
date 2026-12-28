"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function PartnerAlerts() {
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const supabase = createClient();
    let userId = "";
    async function count() {
      userId ||= (await supabase.auth.getUser()).data.user?.id ?? "";
      if (!userId) return;
      const result = await supabase.from("partner_messages").select("id", { count: "exact", head: true }).neq("sender", userId).is("read_at", null);
      setUnread(result.count ?? 0);
    }
    void count();
    const channel = supabase
      .channel(`alerts-${Math.random()}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "partner_messages" }, (change) => {
        void count();
        const fromPartner = userId && change.new.sender !== userId;
        if (fromPartner && document.hidden && "Notification" in window && Notification.permission === "granted") {
          try {
            new Notification("New message from your partner");
          } catch {
            // Some phone browsers only allow notifications from a service worker.
          }
        }
      })
      .subscribe();
    const timer = setInterval(() => void count(), 20000);
    return () => {
      clearInterval(timer);
      void supabase.removeChannel(channel);
    };
  }, []);

  return (
    <Link
      href="/partner"
      className="theme-toggle partner-link"
      aria-label={unread ? `Partner, ${unread} unread messages` : "Partner"}
      title="Partner"
      onClick={() => {
        if ("Notification" in window && Notification.permission === "default") void Notification.requestPermission();
      }}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 5h16v11H10l-5 4v-4H4z" />
      </svg>
      {unread > 0 && <b>{unread > 9 ? "9+" : unread}</b>}
    </Link>
  );
}
