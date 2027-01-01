"use client";

import { useEffect, useState } from "react";

export default function ListenButton({ parts, label = "Listen" }: { parts: string[]; label?: string }) {
  const [speaking, setSpeaking] = useState(false);
  const text = parts.join("\n");

  // Stop when the text changes or the reader leaves.
  useEffect(() => () => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }, [text]);

  function toggle() {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    if (speaking) return setSpeaking(false);
    // One utterance per verse, because some browsers cut off long ones.
    parts.forEach((part, index) => {
      const speech = new SpeechSynthesisUtterance(part);
      speech.lang = "en-GB";
      speech.rate = 0.95;
      if (index === parts.length - 1) speech.onend = () => setSpeaking(false);
      window.speechSynthesis.speak(speech);
    });
    setSpeaking(true);
  }

  return (
    <button type="button" className="send-verse" aria-pressed={speaking} disabled={!parts.length} onClick={toggle}>
      {speaking ? "⏹ Stop" : `🔊 ${label}`}
    </button>
  );
}
