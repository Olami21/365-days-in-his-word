"use client";

import Link from "next/link";
import { useState } from "react";

export default function DeleteAccount() {
  const [word, setWord] = useState("");
  const [status, setStatus] = useState("");

  async function remove() {
    setStatus("Deleting...");
    const response = await fetch("/api/account", { method: "DELETE" }).catch(() => null);
    if (!response?.ok) return setStatus("We couldn’t delete your account. Please try again.");
    const worker = await navigator.serviceWorker?.getRegistration();
    await (await worker?.pushManager.getSubscription())?.unsubscribe();
    await window.caches?.delete("plan-v1");
    localStorage.clear();
    window.location.assign("/sign-up");
  }

  return (
    <div className="journal delete-account">
      <p><Link href="/privacy">Privacy policy</Link></p>
      <details>
        <summary>Delete my account</summary>
        <p>This permanently removes your progress, prayers, journal and partner chat. It can’t be undone.</p>
        <label>
          Type DELETE to confirm
          <input value={word} onChange={(e) => setWord(e.target.value)} />
        </label>
        <button type="button" disabled={word !== "DELETE" || status === "Deleting..."} onClick={() => void remove()}>
          Delete permanently
        </button>
        <p role="status">{status}</p>
      </details>
    </div>
  );
}
