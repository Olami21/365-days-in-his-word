"use client";

import { useEffect, useRef, useState } from "react";
import InstallApp from "@/components/install-app";

const KEY = "his-word-guide-seen";
const STEPS = [
  ["📖", "Welcome to 365 Days", "A little Scripture each day, with space to understand it."],
  ["✅", "Read, then reflect", "Finish today’s passages and answer the quiz to complete the day."],
  ["🤝", "Read together", "Tap the chat icon at the top to invite a partner and encourage each other."],
  ["🌿", "Keep what matters", "Save prayers, journal entries and memory verses as you go."],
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
