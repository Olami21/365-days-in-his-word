
"use client";

import { useState } from "react";
import AppShell from "@/components/app-shell";

type Prayer = {
  id: number;
  title: string;
  category: string;
  content: string;
  date: string;
  answered: boolean;
  reflection?: string;
};

const initialPrayers: Prayer[] = [
  {
    id: 1,
    title: "Growing in understanding",
    category: "Spiritual growth",
    content:
      "Lord, help me understand Your Word beyond what I read. Give me wisdom, patience and a heart that is willing to learn.",
    date: "December 18, 2026",
    answered: false,
  },
  {
    id: 2,
    title: "Direction for the future",
    category: "Guidance",
    content:
      "Father, guide my decisions and help me recognise the direction You would have me take. Give me clarity without anxiety.",
    date: "December 17, 2026",
    answered: false,
  },
  {
    id: 3,
    title: "Family and loved ones",
    category: "Family",
    content:
      "Lord, keep my family in Your care. Give us health, peace and the grace to love one another well.",
    date: "December 15, 2026",
    answered: true,
    reflection:
      "I am grateful for the peace and strength we experienced during a difficult period.",
  },
];

export default function PrayerPage() {
  const [activeTab, setActiveTab] = useState<
    "today" | "my-prayers" | "answered"
  >("today");

  const [prayers, setPrayers] = useState(initialPrayers);
  const [showComposer, setShowComposer] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Personal");
  const [content, setContent] = useState("");
  const [activePrayer, setActivePrayer] = useState<number | null>(null);
  const [reflection, setReflection] = useState("");

  const pendingPrayers = prayers.filter((prayer) => !prayer.answered);
  const answeredPrayers = prayers.filter((prayer) => prayer.answered);

  function savePrayer() {
    if (!title.trim() || !content.trim()) return;

    const newPrayer: Prayer = {
      id: Date.now(),
      title: title.trim(),
      category,
      content: content.trim(),
      date: new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
      answered: false,
    };

    setPrayers((current) => [newPrayer, ...current]);
    setTitle("");
    setContent("");
    setCategory("Personal");
    setShowComposer(false);
    setActiveTab("my-prayers");
  }

  function markAnswered(id: number) {
    setPrayers((current) =>
      current.map((prayer) =>
        prayer.id === id
          ? { ...prayer, answered: true }
          : prayer
      )
    );
    setActivePrayer(id);
    setActiveTab("answered");
  }

  function saveReflection(id: number) {
    setPrayers((current) =>
      current.map((prayer) =>
        prayer.id === id
          ? { ...prayer, reflection: reflection.trim() }
          : prayer
      )
    );
    setActivePrayer(null);
    setReflection("");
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
            <strong>Friday, December 18</strong>
            <small>Day 01 of your reading plan</small>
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
                  This space is private.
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
                    placeholder="Write freely. This is your private space."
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
                    disabled={!title.trim() || !content.trim()}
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
