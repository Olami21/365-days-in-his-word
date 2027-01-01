"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SendVerse from "@/components/send-verse";
import ListenButton from "@/components/listen-button";
import VerseCard from "@/components/verse-card";
import AppShell from "@/components/app-shell";
import {
  getBibleBook,
  getBibleChapter,
  type BibleTranslation,
  type BibleVerse,
} from "@/lib/bible/reader";

const TRANSLATIONS: BibleTranslation[] = ["KJV", "WEB", "ASV"];

export default function ExplorePage() {
  const [selection, setSelection] = useState<{
    bookId: string;
    chapter: number;
  } | null>(null);
  const [translation, setTranslation] = useState<BibleTranslation>("KJV");
  const [result, setResult] = useState<{
    key: string;
    verses: BibleVerse[];
    failed: boolean;
  } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const book =
      getBibleBook(params.get("book") ?? "") ?? getBibleBook("genesis")!;
    const requested = Number(params.get("chapter"));

    setSelection({
      bookId: book.id,
      chapter:
        Number.isInteger(requested) &&
        requested >= 1 &&
        requested <= book.chapters
          ? requested
          : 1,
    });
  }, []);

  const key = selection
    ? `${translation}:${selection.bookId}:${selection.chapter}`
    : "";

  useEffect(() => {
    if (!selection) return;
    const controller = new AbortController();

    getBibleChapter(
      translation,
      selection.bookId,
      selection.chapter,
      controller.signal
    )
      .then((verses) => {
        if (!controller.signal.aborted) {
          setResult({ key, verses, failed: false });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setResult({ key, verses: [], failed: true });
        }
      });

    return () => controller.abort();
  }, [selection, translation, key]);

  const [picked, setPicked] = useState("");
  const book = selection ? getBibleBook(selection.bookId) : undefined;
  const loading = result?.key !== key;

  function moveChapter(step: number) {
    if (!selection) return;
    const chapter = selection.chapter + step;
    setSelection({ ...selection, chapter });
    window.history.replaceState(
      {},
      "",
      `/explore?book=${selection.bookId}&chapter=${chapter}`
    );
  }

  return (
    <AppShell active="read">
      <div className="reader-page">
        <Link href="/study">← Back to study</Link>

        <div className="reader-scripture-top">
          <h2>
            {book?.name} {selection?.chapter}
          </h2>
        </div>

        <div className="reader-scripture-toolbar">
          <div className="reader-text-controls">
            <label htmlFor="explore-translation">Translation</label>
            <select
              id="explore-translation"
              value={translation}
              onChange={(event) =>
                setTranslation(event.target.value as BibleTranslation)
              }
            >
              {TRANSLATIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        <ListenButton label="Listen to chapter" parts={loading ? [] : (result?.verses ?? []).map((v) => v.text)} />

        <article className="reader-scripture-content">
          {loading ? (
            <p role="status">Loading Scripture...</p>
          ) : result?.failed ? (
            <p role="alert">This chapter could not be loaded.</p>
          ) : (
            <div className="reader-verses">
              {result?.verses.map((verse) => (
                <div key={verse.number}>
                  <button type="button" className="reader-verse" onClick={() => setPicked(`${key}:${verse.number}`)}>
                    <span className="reader-verse-number">{verse.number}</span>
                    <span className="reader-verse-text">{verse.text}</span>
                  </button>
                  {picked === `${key}:${verse.number}` && book && selection && (
                    <>
                      <SendVerse book={book.name} chapter={selection.chapter} verse={verse.number} translation={translation} text={verse.text} />
                      <VerseCard reference={`${book.name} ${selection.chapter}:${verse.number} (${translation})`} text={verse.text} />
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </article>

        <div className="reader-passage-footer">
          <button
            type="button"
            className="reader-secondary-action"
            disabled={!selection || selection.chapter <= 1}
            onClick={() => moveChapter(-1)}
          >
            ← Previous chapter
          </button>
          <button
            type="button"
            className="reader-secondary-action"
            disabled={!selection || !book || selection.chapter >= book.chapters}
            onClick={() => moveChapter(1)}
          >
            Next chapter →
          </button>
        </div>
      </div>
    </AppShell>
  );
}
