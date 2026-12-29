"use client";

import { useEffect } from "react";

export default function RegisterWorker() {
  useEffect(() => {
    void navigator.serviceWorker?.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
