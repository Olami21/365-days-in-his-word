import Link from "next/link";

export const metadata = { title: "Privacy policy · 365 Days in His Word" };

const SECTIONS = [
  ["What we store", "Your email address, display name, reading and quiz progress, bookmarks, notes, questions, prayers, journal entries, partner messages, reminder choices and notification details."],
  ["Why", "Only to run the app for you. We don’t sell your information or show adverts."],
  ["What your partner sees", "Your name, reading statistics, shared prayers, shared questions and chat messages. Your journal, notes and private prayers are not shown to them. New prayers are shared unless you make them private."],
  ["Who processes it", "Supabase stores the account and app data, Cloudflare hosts the app, Anthropic answers questions you put to the study companion, and your browser’s notification service delivers alerts. The people who manage this app can access the database to run and fix it. It is not end-to-end encrypted."],
  ["On your device", "Sign-in details, preferences, your progress and offline reading are kept in your browser."],
  ["Your choices", "You can delete your account from the Profile page. This removes your data from the live database, including chat with your partner. Copies in backups may remain for a limited time."],
];

export default function PrivacyPage() {
  return (
    <main className="journal">
      <h1>Privacy policy</h1>
      <p>Last updated 2 January 2027.</p>
      {SECTIONS.map(([title, text]) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{text}</p>
        </section>
      ))}
      <p><Link href="/">Back to the app</Link></p>
    </main>
  );
}
