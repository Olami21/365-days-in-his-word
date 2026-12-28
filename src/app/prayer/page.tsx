
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import AppShell from "@/components/app-shell";

type Prayer = {
  id: string;
  title: string;
  category: string;
  content: string;
  date: string;
  answered: boolean;
  shared?: boolean;
  reflection?: string;
};

type PrayerRow = {
  id: string;
  title: string;
  category: string;
  content: string;
  answered: boolean;
  reflection: string | null;
  shared: boolean;
  created_at: string;
};

const COLUMNS =
  "id, title, category, content, answered, reflection, shared, created_at";

function formatDate(value: Date) {
  return value.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function toPrayer(row: PrayerRow): Prayer {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    content: row.content,
    date: formatDate(new Date(row.created_at)),
    answered: row.answered,
    reflection: row.reflection ?? undefined,
    shared: row.shared,
  };
}

export default function PrayerPage() {
  const [activeTab, setActiveTab] = useState<
    "today" | "my-prayers" | "answered"
  >("today");

  const [prayers, setPrayers] = useState<Prayer[]>([]);
  const [showComposer, setShowComposer] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Personal");
  const [content, setContent] = useState("");
  const [activePrayer, setActivePrayer] = useState<string | null>(null);
  const [reflection, setReflection] = useState("");

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadPrayers() {
      const supabase = createClient();
      const { data: auth } = await supabase.auth.getUser();
      const { data, error } = await supabase
        .from("prayers")
        .select(COLUMNS)
        .eq("user_id", auth.user?.id ?? "")
        .order("created_at", { ascending: false });

      if (error) {
        setError("We couldn't load your prayers. Please refresh.");
        return;
      }

      setPrayers((data as PrayerRow[]).map(toPrayer));
    }

    void loadPrayers();
  }, []);

  const pendingPrayers = prayers.filter((prayer) => !prayer.answered);
  const answeredPrayers = prayers.filter((prayer) => prayer.answered);

  async function savePrayer() {
    if (!title.trim() || !content.trim() || saving) return;

    setSaving(true);
    setError("");

    // user_id is filled in by the database.
    const { data, error } = await createClient()
      .from("prayers")
      .insert({ title: title.trim(), category, content: content.trim() })
      .select(COLUMNS)
      .single();

    setSaving(false);

    if (error) {
      setError("We couldn't save your prayer. Please try again.");
      return;
    }

    setPrayers((current) => [toPrayer(data as PrayerRow), ...current]);
    setTitle("");
    setContent("");
    setCategory("Personal");
    setShowComposer(false);
    setActiveTab("my-prayers");
  }

  async function updatePrayer(
    id: string,
    changes: { answered?: boolean; reflection?: string; shared?: boolean }
  ) {
    setError("");

    const { data, error } = await createClient()
      .from("prayers")
      .update(changes)
      .eq("id", id)
      .select(COLUMNS)
      .single();

    if (error) {
      setError("We couldn't save that change. Please try again.");
      return false;
    }

    setPrayers((current) =>
      current.map((prayer) =>
        prayer.id === id ? toPrayer(data as PrayerRow) : prayer
      )
    );
    return true;
  }

  async function markAnswered(id: string) {
    if (await updatePrayer(id, { answered: true })) {
      setActivePrayer(id);
      setReflection("");
      setActiveTab("answered");
    }
  }

  async function saveReflection(id: string) {
    if (await updatePrayer(id, { reflection: reflection.trim() })) {
      setActivePrayer(null);
      setReflection("");
    }
  }

  return (
    <AppShell active="prayer">
      <main className="prayer-page">
        <section className="prayer-intro">
          <div>
            <span className="prayer-overline">A SPACE FOR PRAYER</span>
            <h1>Come as you are.</h1>
            <p>
              A quiet place to bring your thoughts before God, remember
              what matters and reflect on the ways He has answered.
            </p>
          </div>

          <div className="prayer-date">
            <span>TODAY</span>
            <strong>
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </strong>
          </div>
        </section>

        <nav className="prayer-tabs" aria-label="Prayer sections">
          <button
            className={activeTab === "today" ? "active" : ""}
            onClick={() => setActiveTab("today")}
          >
            Today's prayer
          </button>
          <button
            className={activeTab === "my-prayers" ? "active" : ""}
            onClick={() => setActiveTab("my-prayers")}
          >
            My prayers
            <span>{pendingPrayers.length}</span>
          </button>
          <button
            className={activeTab === "answered" ? "active" : ""}
            onClick={() => setActiveTab("answered")}
          >
            Answered
            <span>{answeredPrayers.length}</span>
          </button>
        </nav>

        {error && <p role="alert">{error}</p>}

        {activeTab === "today" && (
          <section className="prayer-today">
            <div className="prayer-guided">
              <div className="prayer-guided-content">
                <span className="prayer-overline">A PRAYER FOR TODAY</span>
                <span className="prayer-scripture">
                  INSPIRED BY GENESIS 1:1–5
                </span>

                <h2>For a heart that seeks understanding.</h2>

                <p>
                  Heavenly Father,
                </p>
                <p>
                  Thank You for the gift of another day and for the truth
                  found in Your Word. As I begin to study, help me approach
                  Scripture with humility and an open heart.
                </p>
                <p>
                  Give me understanding where I am confused, wisdom where
                  I need direction, and the willingness to live according
                  to what You reveal to me.
                </p>
                <p>
                  Teach me to recognise Your character in what I read and
                  to grow in my knowledge of You.
                </p>
                <p>
                  In Jesus' name, Amen.
                </p>

                <div className="prayer-guided-footer">
                  <span>TAKE YOUR TIME. THERE IS NO RUSH.</span>
                  <button
                    onClick={() => {
                      setActiveTab("my-prayers");
                      setShowComposer(true);
                    }}
                  >
                    Add a personal prayer <span aria-hidden="true">↗</span>
                  </button>
                </div>
              </div>

              <aside className="prayer-scripture-card">
                <span className="prayer-overline">TODAY'S SCRIPTURE</span>
                <blockquote>
                  “In the beginning God created the heaven and the earth.”
                </blockquote>
                <strong>Genesis 1:1</strong>
                <div className="prayer-scripture-divider" />
                <p>
                  Begin with gratitude. Consider what it means to know
                  God as Creator.
                </p>
              </aside>
            </div>

            <section className="prayer-personal-prompt">
              <div>
                <span className="prayer-overline">YOUR PERSONAL MOMENT</span>
                <h3>What would you like to bring before God today?</h3>
                <p>
                  Write down a thought, concern, thanksgiving or request.
                  Your partner can see new prayers unless you make them private.
                </p>
              </div>
              <button
                className="prayer-primary-button"
                onClick={() => {
                  setActiveTab("my-prayers");
                  setShowComposer(true);
                }}
              >
                Write a prayer <span aria-hidden="true">↗</span>
              </button>
            </section>
          </section>
        )}

        {activeTab === "my-prayers" && (
          <section className="prayer-list-section">
            <div className="prayer-section-heading">
              <div>
                <span className="prayer-overline">YOUR PRIVATE PRAYER JOURNAL</span>
                <h2>Keep bringing it to God.</h2>
                <p>
                  Record your requests, revisit them and make room for
                  reflection.
                </p>
              </div>
              <button
                className="prayer-primary-button"
                onClick={() => setShowComposer((current) => !current)}
              >
                {showComposer ? "Close" : "New prayer"}
                <span aria-hidden="true">+</span>
              </button>
            </div>

            {showComposer && (
              <section className="prayer-composer">
                <div>
                  <span className="prayer-overline">A NEW ENTRY</span>
                  <h3>Put your prayer into words.</h3>
                </div>

                <label>
                  Prayer title
                  <input
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="What is on your heart?"
                  />
                </label>

                <label>
                  Category
                  <select
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                  >
                    <option>Personal</option>
                    <option>Spiritual growth</option>
                    <option>Family</option>
                    <option>Health</option>
                    <option>Guidance</option>
                    <option>Thanksgiving</option>
                    <option>Work and career</option>
                    <option>Relationships</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Your prayer
                  <textarea
                    rows={5}
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    placeholder="Write freely. You can make this private after saving."
                  />
                </label>

                <div className="prayer-composer-actions">
                  <button
                    className="prayer-secondary-button"
                    onClick={() => setShowComposer(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="prayer-primary-button"
                    onClick={savePrayer}
                    disabled={saving || !title.trim() || !content.trim()}
                  >
                    Save prayer
                  </button>
                </div>
              </section>
            )}

            {pendingPrayers.length === 0 ? (
              <div className="prayer-empty">
                <span className="prayer-overline">YOUR JOURNAL</span>
                <h3>Nothing recorded yet.</h3>
                <p>When something is on your heart, you can write it here.</p>
              </div>
            ) : (
              <div className="prayer-entry-list">
                {pendingPrayers.map((prayer) => (
                  <article className="prayer-entry" key={prayer.id}>
                    <button type="button" className="prayer-share" onClick={() => void updatePrayer(prayer.id, { shared: !prayer.shared })}>
                      {prayer.shared ? "Shared with partner · Make private" : "Private · Share with partner"}
                    </button>
                    <div className="prayer-entry-top">
                      <span>{prayer.category}</span>
                      <time>{prayer.date}</time>
                    </div>
                    <h3>{prayer.title}</h3>
                    <p>{prayer.content}</p>
                    <div className="prayer-entry-footer">
                      <span>PRIVATE ENTRY</span>
                      <button onClick={() => markAnswered(prayer.id)}>
                        Mark as answered <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "answered" && (
          <section className="prayer-list-section">
            <div className="prayer-section-heading">
              <div>
                <span className="prayer-overline">REMEMBER AND GIVE THANKS</span>
                <h2>Look back with gratitude.</h2>
                <p>
                  Keep a record of answered prayers and the things you
                  want to remember.
                </p>
              </div>
            </div>

            {answeredPrayers.length === 0 ? (
              <div className="prayer-empty">
                <span className="prayer-overline">YOUR RECORD</span>
                <h3>Your answered prayers will appear here.</h3>
                <p>
                  When you mark a prayer as answered, you can record
                  what happened and what you learned.
                </p>
              </div>
            ) : (
              <div className="prayer-entry-list">
                {answeredPrayers.map((prayer) => (
                  <article className="prayer-entry answered" key={prayer.id}>
                    <button type="button" className="prayer-share" onClick={() => void updatePrayer(prayer.id, { shared: !prayer.shared })}>
                      {prayer.shared ? "Shared with partner · Make private" : "Private · Share with partner"}
                    </button>
                    <div className="prayer-entry-top">
                      <span>ANSWERED · {prayer.category}</span>
                      <time>{prayer.date}</time>
                    </div>
                    <h3>{prayer.title}</h3>
                    <p>{prayer.content}</p>

                    {prayer.reflection && (
                      <div className="prayer-reflection">
                        <span>YOUR REFLECTION</span>
                        <p>{prayer.reflection}</p>
                      </div>
                    )}

                    {activePrayer === prayer.id ? (
                      <div className="prayer-reflection-editor">
                        <label>
                          What would you like to remember?
                          <textarea
                            rows={3}
                            value={reflection}
                            onChange={(event) =>
                              setReflection(event.target.value)
                            }
                            placeholder="Record your reflection..."
                          />
                        </label>
                        <div className="prayer-composer-actions">
                          <button
                            className="prayer-secondary-button"
                            onClick={() => setActivePrayer(null)}
                          >
                            Cancel
                          </button>
                          <button
                            className="prayer-primary-button"
                            onClick={() => saveReflection(prayer.id)}
                          >
                            Save reflection
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="prayer-entry-footer">
                        <span>ANSWERED PRAYER</span>
                        <button
                          onClick={() => {
                            setActivePrayer(prayer.id);
                            setReflection(prayer.reflection ?? "");
                          }}
                        >
                          {prayer.reflection
                            ? "Edit reflection"
                            : "Add reflection"}
                          <span aria-hidden="true">→</span>
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </AppShell>
  );
}
