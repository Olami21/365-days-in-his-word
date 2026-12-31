"use client";

import { useEffect } from "react";

export default function RegisterWorker() {
  useEffect(() => {
    // The browser offers installation once per page load, so hold on to it.
    function keep(event: Event) {
      event.preventDefault();
      window.installEvent = event as NonNullable<Window["installEvent"]>;
      window.dispatchEvent(new Event("install-ready"));
    }
    window.addEventListener("beforeinstallprompt", keep);
    void navigator.serviceWorker?.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
