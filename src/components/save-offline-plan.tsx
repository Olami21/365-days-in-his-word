"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getBiblePassage } from "@/lib/bible/reader";
import { getNextIncompleteReadingDay, readDailyProgress } from "@/lib/daily-progress";
import { getReadingDayByNumber } from "@/lib/reading-plan";

// Saves today's study and the next 7 days for the offline screen.
async function savePlan() {
  const today = getNextIncompleteReadingDay(readDailyProgress());
  if (!today || !("caches" in window)) return 0;

  const days = [];
  for (let n = today.dayNumber; n < today.dayNumber + 8; n++) {
    const day = getReadingDayByNumber(n);
    if (!day) break;
    const passages = await Promise.all(
      day.readings.map(async (r) => ({
        title: `${r.bookName} ${r.reference.replace(r.bookName, "").trim()}`,
        verses: await getBiblePassage("KJV", r.bookId, r.startChapter, r.endChapter, r.startVerse, r.endVerse),
      }))
    );
    days.push({
      number: day.dayNumber,
      title: day.title,
      overview: day.overview,
      context: day.context,
      lessons: day.keyLessons,
      memory: day.memoryVerse,
      questions: day.reflectionQuestions,
      prayer: day.suggestedPrayer,
      passages,
    });
  }

  const cache = await caches.open("plan-v1");
  await cache.put("/offline-plan.json", new Response(JSON.stringify(days), { headers: { "Content-Type": "application/json" } }));
  return days.length;
}

export default function SaveOfflinePlan() {
  const pathname = usePathname();
  const [saved, setSaved] = useState(0);

  useEffect(() => {
    function update() {
      if (!navigator.onLine) return;
      // On failure the previously saved copy is kept.
      void savePlan().then(setSaved).catch(() => {});
    }
    update();
    window.addEventListener("daily-progress-updated", update);
    window.addEventListener("online", update);
    return () => {
      window.removeEventListener("daily-progress-updated", update);
      window.removeEventListener("online", update);
    };
  }, []);

  if (pathname !== "/" || !saved) return null;

  return (
    <p className="offline-ready">
      ✓ {saved} {saved === 1 ? "day" : "days"} saved for offline reading. <a href="/offline.html">View</a>
    </p>
  );
}
