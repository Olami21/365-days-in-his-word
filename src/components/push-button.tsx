"use client";

import { useEffect, useState } from "react";

export default function PushButton() {
  const [status, setStatus] = useState("");

  const [on, setOn] = useState(false);

  // Hide the button once this device is already subscribed.
  useEffect(() => {
    void navigator.serviceWorker
      ?.getRegistration()
      .then((worker) => worker?.pushManager.getSubscription())
      .then((subscription) => setOn(Boolean(subscription)));
  }, []);

  async function enable() {
    try {
      const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!key) return setStatus("Notifications aren't set up on the server yet.");
      if ((await Notification.requestPermission()) !== "granted") {
        return setStatus("Notifications are blocked in your browser settings.");
      }
      await navigator.serviceWorker.register("/sw.js");
      const worker = await navigator.serviceWorker.ready;
      const subscription = await worker.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
      const response = await fetch("/api/push", { method: "POST", body: JSON.stringify({ subscription }) });
      setOn(response.ok);
      setStatus(response.ok ? "Notifications are on for this device ✓" : "Couldn't turn on notifications.");
    } catch {
      setStatus("This browser can't receive notifications. On iPhone, add the app to your Home Screen first.");
    }
  }

  if (on) return null;

  return (
    <p>
      <button type="button" onClick={() => void enable()}>Turn on notifications</button> <span role="status">{status}</span>
    </p>
  );
}
