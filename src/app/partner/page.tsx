"use client";

import { useCallback, useEffect, useState } from "react";
import PartnerChat from "@/components/partner-chat";
import ShareButton from "@/components/share-button";
import AppShell from "@/components/app-shell";
import { createClient } from "@/lib/supabase/client";

type Question = { id: string; author: string; question: string; answer: string | null };
type Partner = { name: string; days_completed: number | null };

export default function PartnerPage() {
  const [partner, setPartner] = useState<Partner | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [userId, setUserId] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [code, setCode] = useState("");
  const [invite, setInvite] = useState("");
  const [text, setText] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");

  // An invitation link fills in the code; joining still needs a tap.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInvite(localStorage.getItem("his-word-invite") ?? "");
  }, []);

  const load = useCallback(async () => {
    const supabase = createClient();
    const [auth, summary, list] = await Promise.all([
      supabase.auth.getUser(),
      supabase.rpc("partner_summary"),
      supabase.from("shared_questions").select("*").order("created_at", { ascending: false }),
    ]);
    if (summary.error || list.error) {
      setMessage("This page couldn't load. Refresh to try again.");
      return;
    }
    setUserId(auth.data.user?.id ?? "");
    setPartner((summary.data as Partner[])[0] ?? null);
    setQuestions(list.data as Question[]);
    setLoaded(true);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  async function act(action: PromiseLike<{ error: unknown }>, failure: string) {
    setMessage("");
    const { error } = await action;
    if (error) setMessage(failure);
    else await load();
    return !error;
  }

  async function createInvite() {
    const { data, error } = await createClient().rpc("create_invite");
    if (error) setMessage("We couldn't create a code. Please try again.");
    else setCode(data as string);
  }

  return (
    <AppShell active="study">
      <div className="journal">
        <h1>Read together</h1>
        {message && <p role="alert">{message}</p>}

        {loaded && !partner && (
          <>
            <div className="journal-card">
              <p>Your partner sees your name, reading stats, shared prayers, questions and chat messages. Your journal stays private.</p>
              <button type="button" className="journal-save" onClick={() => void createInvite()}>
                Get my invite code
              </button>
              {code && (
                <ShareButton label="Send invite link" text="Read the Bible with me. Tap to join:" path={`/invite.html?code=${code}`} />
              )}
            </div>
            <div className="journal-card">
              <label>
                Partner’s invite code
                <textarea rows={1} value={invite} onChange={(e) => setInvite(e.target.value)} />
              </label>
              <button
                type="button"
                disabled={!invite.trim()}
                onClick={async () => {
                  await act(createClient().rpc("join_partner", { invite: invite.trim() }), "That code didn't work.");
                  localStorage.removeItem("his-word-invite");
                }}
              >
                Join partner
              </button>
            </div>
          </>
        )}

        {partner && (
          <>
            <PartnerChat userId={userId} name={partner.name}>
            <div className="journal-card">
              <label>
                Ask a question
                <textarea rows={3} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} />
              </label>
              <button
                type="button"
                className="journal-save"
                disabled={!text.trim()}
                onClick={async () => {
                  if (await act(createClient().from("shared_questions").insert({ question: text.trim() }), "Your question didn't send.")) setText("");
                }}
              >
                Share question
              </button>
            </div>
            {questions.map((item) => (
              <article className="journal-card" key={item.id}>
                <p><strong>{item.author === userId ? "You" : partner.name} asked:</strong> {item.question}</p>
                {item.answer && <p>{item.answer}</p>}
                {item.author !== userId && (
                  <>
                    <label>
                      {item.answer ? "Change your answer" : "Your answer"}
                      <textarea rows={2} maxLength={5000} value={answers[item.id] ?? ""} onChange={(e) => setAnswers({ ...answers, [item.id]: e.target.value })} />
                    </label>
                    <button
                      type="button"
                      disabled={!answers[item.id]?.trim()}
                      onClick={async () => {
                        if (await act(createClient().from("shared_questions").update({ answer: answers[item.id].trim() }).eq("id", item.id), "Your answer didn't send.")) setAnswers({ ...answers, [item.id]: "" });
                      }}
                    >
                      Send answer
                    </button>
                  </>
                )}
              </article>
            ))}
            </PartnerChat>
            <details className="partner-manage">
              <summary>Manage partnership</summary>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm("End the partnership? Your chat and shared questions will be deleted.")) return;
                  if (await act(createClient().rpc("leave_partner"), "We couldn't end the partnership.")) setCode("");
                }}
              >
                End partnership and delete chat and questions
              </button>
            </details>
          </>
        )}
      </div>
    </AppShell>
  );
}
