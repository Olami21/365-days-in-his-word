"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import VerseCard from "@/components/verse-card";
import { readDailyProgress } from "@/lib/daily-progress";
import { getReadingDay } from "@/lib/reading-plan";

const LAST_PLACE = "his-word-last-place";
const CELEBRATED = "his-word-celebrated";

export default function JourneyMoments() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [dayId, setDayId] = useState("");
  const [place, setPlace] = useState("");
  const [away, setAway] = useState(false);

  // Remember where the reader was when they leave the page.
  useEffect(() => {
    if (pathname !== "/read") return;
    const save = () => {
      if (window.location.pathname === "/read") localStorage.setItem(LAST_PLACE, window.location.search);
    };
    const timer = setInterval(save, 2000);
    return () => clearInterval(timer);
  }, [pathname]);

  useEffect(() => {
    function check() {
      const done = Object.values(readDailyProgress().days).filter((d) => d.completed && d.completedAt);
      done.sort((a, b) => Date.parse(b.completedAt!) - Date.parse(a.completedAt!));
      const latest = done[0];
      setPlace(localStorage.getItem(LAST_PLACE) ?? "");
      if (!latest) return;
      const age = Date.now() - Date.parse(latest.completedAt!);
      setAway(age > 2 * 24 * 60 * 60 * 1000);
      // Only a day finished just now, not old progress arriving from the cloud.
      if (age < 2 * 60 * 1000 && localStorage.getItem(CELEBRATED) !== latest.dayId) {
        localStorage.setItem(CELEBRATED, latest.dayId);
        setDayId(latest.dayId);
        dialog.current?.showModal();
      }
    }
    check();
    window.addEventListener("daily-progress-updated", check);
    return () => window.removeEventListener("daily-progress-updated", check);
  }, []);

  const day = getReadingDay(dayId);

  return (
    <>
      {pathname === "/" && (away || place) && (
        <div className="moment-banner">
          {away && <p>Welcome back. There’s no catching up to feel bad about. Just read today’s portion.</p>}
          {place && <Link href={`/read${place}`}>Continue where you stopped →</Link>}
        </div>
      )}
      <dialog ref={dialog} className="guide" aria-labelledby="done-title">
        <div className="burst" aria-hidden="true">🎉</div>
        <h2 id="done-title">Day {day?.dayNumber} complete</h2>
        {day && (
          <>
            <p>{day.memoryVerse.text}<br /><strong>{day.memoryVerse.reference}</strong></p>
            <VerseCard reference={`Day ${day.dayNumber} complete · ${day.memoryVerse.reference}`} text={day.memoryVerse.text} />
          </>
        )}
        <div className="guide-actions">
          <button type="button" className="guide-next" onClick={() => dialog.current?.close()}>Continue</button>
        </div>
      </dialog>
    </>
  );
}
