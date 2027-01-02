"use client";

import { useState } from "react";

export default function ShareButton({ label, text, path }: { label: string; text: string; path: string }) {
  const [status, setStatus] = useState("");

  async function share() {
    const url = `${window.location.origin}${path}`;
    try {
      if (navigator.share) return await navigator.share({ text, url });
      await navigator.clipboard.writeText(`${text} ${url}`);
      setStatus("Link copied ✓");
    } catch (error) {
      if ((error as Error).name !== "AbortError") setStatus("Couldn’t share. Try again.");
    }
  }

  return (
    <>
      <button type="button" onClick={() => void share()}>{label}</button>
      {status && <span role="status">{status}</span>}
    </>
  );
}
