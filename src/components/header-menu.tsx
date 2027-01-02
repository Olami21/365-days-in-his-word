"use client";

import ShareButton from "@/components/share-button";
import Link from "next/link";
import { useEffect, useRef } from "react";

export default function HeaderMenu({ theme, onToggleTheme }: { theme: string; onToggleTheme: () => void }) {
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function close(event: Event) {
      const escaped = event instanceof KeyboardEvent && event.key === "Escape";
      const outside = event.type === "pointerdown" && !menu.current?.contains(event.target as Node);
      if (escaped || outside) menu.current?.removeAttribute("open");
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  return (
    <details className="header-menu" ref={menu}>
      <summary className="theme-toggle" aria-label="Menu" title="Menu">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </summary>
      <div className="header-menu-list">
        <Link href="/search">Search</Link>
        <Link href="/journal">Journal</Link>
        <Link href="/settings">Settings</Link>
        <ShareButton label="Invite a friend" text="I’m reading the Bible in a year with 365 Days in His Word. Join me:" path="/sign-up" />
        <button type="button" onClick={onToggleTheme}>
          {theme === "light" ? "Dark mode" : "Light mode"}
        </button>
      </div>
    </details>
  );
}
