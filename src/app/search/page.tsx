"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import AppShell from "@/components/app-shell";
import books from "@/data/bible-books.json";

type Hit = { id: string; name: string; chapter: string; verse: number; text: string };

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [status, setStatus] = useState("");
  const bible = useRef<Hit[] | null>(null);
  const latest = useRef(0);

  async function search() {
    const run = ++latest.current;
    const q = query.trim().toLowerCase();
    setHits([]);
    if (q.length < 3) return setStatus("Type at least 3 characters.");

    // A reference such as "John 3" or "1 Cor 13:4".
    const ref = q.match(/^(.+?)\s*(\d+)(?::\d+)?$/);
    if (ref) {
      const book = books.find((b) => b.name.toLowerCase().startsWith(ref[1]));
      const chapter = Number(ref[2]);
      if (book && chapter >= 1 && chapter <= book.chapters) {
        window.location.assign(`/explore?book=${book.id}&chapter=${chapter}`);
        return;
      }
    }

    try {
      if (!bible.current) {
        setStatus("Getting the Bible ready (first search only)...");
        const all = await Promise.all(
          books.map(async (book) => {
            const response = await fetch(`/bible/KJV/${book.id}.json`);
            if (!response.ok) throw new Error();
            const { chapters } = (await response.json()) as { chapters: Record<string, { number: number; text: string }[]> };
            return Object.entries(chapters).flatMap(([chapter, verses]) =>
              verses.map((v) => ({ id: book.id, name: book.name, chapter, verse: v.number, text: v.text }))
            );
          })
        );
        bible.current = all.flat();
      }
    } catch {
      return setStatus("Search couldn’t load. Check your connection and try again.");
    }
    if (run !== latest.current) return;

    const found = bible.current.filter((v) => v.text.toLowerCase().includes(q));
    setHits(found.slice(0, 100));
    setStatus(found.length > 100 ? `${found.length} verses. Showing the first 100.` : `${found.length} verses found.`);
  }

  return (
    <AppShell active="read">
      <div className="journal">
        <h1>Search the Bible</h1>
        <form className="chat-send" onSubmit={(e) => { e.preventDefault(); void search(); }}>
          <input aria-label="Word or reference" placeholder="Try “shepherd” or “John 3”" value={query} onChange={(e) => setQuery(e.target.value)} />
          <button type="submit" className="journal-save">Search</button>
        </form>
        <p role="status">{status}</p>
        {hits.map((hit) => (
          <Link key={`${hit.id}-${hit.chapter}-${hit.verse}`} className="journal-card" href={`/explore?book=${hit.id}&chapter=${hit.chapter}`}>
            <strong>{hit.name} {hit.chapter}:{hit.verse}</strong>
            <span>{hit.text}</span>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
