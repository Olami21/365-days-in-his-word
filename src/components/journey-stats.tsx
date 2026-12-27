import {
  getCompletedDayCount,
  isDayComplete,
  type DailyProgress,
} from "@/lib/daily-progress";

function getStreak(progress: DailyProgress) {
  const dates = new Set(
    Object.values(progress.days)
      .filter((day) => isDayComplete(day) && day.completedAt)
      .map((day) => new Date(day.completedAt!).toDateString())
  );
  const cursor = new Date();
  // A streak is still alive if today has not been completed yet.
  if (!dates.has(cursor.toDateString())) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (dates.has(cursor.toDateString())) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export default function JourneyStats({ progress }: { progress: DailyProgress }) {
  const days = Object.values(progress.days);
  const completed = getCompletedDayCount(progress);
  const done = new Set(days.filter(isDayComplete).map((day) => day.dayId));
  const stats = [
    ["Current streak", getStreak(progress), "days in a row"],
    ["Days completed", completed, `${365 - completed} to go`],
    ["Passages read", days.reduce((n, d) => n + d.completedPassages.length, 0), "so far"],
    ["Quiz attempts", days.reduce((n, d) => n + d.assessment.attempts, 0), "in total"],
  ] as const;

  return (
    <section className="journey-stats" aria-label="Your progress">
      <dl>
        {stats.map(([label, value, note]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
            <small>{note}</small>
          </div>
        ))}
      </dl>
      <div className="year-map" role="img" aria-label={`${completed} of 365 days completed`}>
        {Array.from({ length: 365 }, (_, i) => {
          const id = `day-${String(i + 1).padStart(3, "0")}`;
          return <i key={id} title={`Day ${i + 1}`} className={done.has(id) ? "done" : ""} />;
        })}
      </div>
    </section>
  );
}
