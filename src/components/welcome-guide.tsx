"use client";

import { useEffect, useRef, useState } from "react";
import InstallApp from "@/components/install-app";

const KEY = "his-word-guide-seen-v2";
const STEPS = [
  ["📖", "Welcome to 365 Days", "Read through the Bible a day at a time. Here’s a quick tour."],
  ["🏠", "Home", "Continue today’s reading and see your streak, days completed and year map."],
  ["📜", "Read", "Open each passage, pick a translation, then mark it read. Tap Save passage to bookmark it."],
  ["✅", "Quiz", "After all of today’s passages, answer the questions to complete the day. You can try again."],
  ["🔎", "Study", "See the meaning and lessons for the day, or open any book and chapter under Explore Scripture."],
  ["🙏", "Prayer", "Write prayers and mark them answered. New ones are shared with your partner unless you make them private."],
  ["✍️", "Journal", "Open the menu at the top, then Journal, for SOAP notes and memory verses."],
  ["🤝", "Partner", "Tap the chat icon to invite one person. Chat, see progress, share prayers and ask questions."],
  ["💬", "Tap any verse", "Add a note, listen, share it as an image or send it to your partner."],
  ["🔍", "Search", "Find a word or reference from the menu at the top."],
  ["⚙️", "Make it yours", "Dark mode and settings are in the menu at the top. Turn on notifications on the Partner page."],
];

export default function WelcomeGuide() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) {
        dialog.current?.showModal();
        // Start on the main button rather than Skip.
        dialog.current?.querySelector<HTMLButtonElement>(".guide-next")?.focus();
      }
    } catch {
      // Without storage, skip the guide rather than show it on every page.
    }
  }, []);

  function close() {
    localStorage.setItem(KEY, "1");
    dialog.current?.close();
  }

  const [icon, title, text] = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <dialog ref={dialog} className="guide" aria-labelledby="guide-title" onCancel={close}>
      <button type="button" className="guide-skip" onClick={close}>Skip</button>
      <div key={step} className="guide-step">
        <span className="guide-icon" aria-hidden="true">{icon}</span>
        <h2 id="guide-title">{title}</h2>
        <p>{text}</p>
        {last && <InstallApp />}
      </div>
      <div className="guide-dots" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
        {STEPS.map((item, index) => <i key={item[1]} className={index === step ? "on" : ""} />)}
      </div>
      <div className="guide-actions">
        <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        <button type="button" className="guide-next" onClick={() => (last ? close() : setStep(step + 1))}>
          {last ? "Start reading" : "Next"}
        </button>
      </div>
    </dialog>
  );
}
