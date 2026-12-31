const ITEMS = [
  ["Daily reminders", "A nudge at the time you choose."],
  ["Study patterns", "Choose the order you read in."],
  ["Privacy controls", "Decide exactly what your partner sees."],
  ["AI study companion", "Help with questions about a passage."],
];

export default function ComingSoon() {
  return (
    <section className="coming-soon" aria-labelledby="coming-soon-title">
      <h2 id="coming-soon-title">Coming soon</h2>
      <ul>
        {ITEMS.map(([name, text]) => (
          <li key={name}>
            <strong>{name}</strong>
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
