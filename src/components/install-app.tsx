"use client";

import { useEffect, useState } from "react";

type InstallEvent = Event & { prompt: () => Promise<void> };
declare global {
  interface Window { installEvent?: InstallEvent | null }
}

export default function InstallApp() {
  const [mode, setMode] = useState<"none" | "button" | "ios">("none");

  useEffect(() => {
    function check() {
      const installed =
        window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true;
      const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
      setMode(installed ? "none" : window.installEvent ? "button" : ios ? "ios" : "none");
    }
    check();
    window.addEventListener("install-ready", check);
    return () => window.removeEventListener("install-ready", check);
  }, []);

  async function install() {
    await window.installEvent?.prompt();
    window.installEvent = null;
    setMode("none");
  }

  if (mode === "none") return null;

  return (
    <div className="install-app">
      {mode === "button" ? (
        <>
          <span>Keep 365 Days on your home screen.</span>
          <button type="button" onClick={() => void install()}>Install app</button>
        </>
      ) : (
        <span>To install: open this page in Safari, tap <b>Share</b>, then <b>Add to Home Screen</b>.</span>
      )}
    </div>
  );
}
