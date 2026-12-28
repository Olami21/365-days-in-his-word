
"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type AppShellProps = {
  children: ReactNode;
  active?: "home" | "read" | "study" | "prayer" | "profile";
};

const THEME_KEY = "his-word-theme";

const navigation = [
  { label: "Home", href: "/", id: "home" },
  { label: "Read", href: "/read", id: "read" },
  { label: "Study", href: "/study", id: "study" },
  { label: "Prayer", href: "/prayer", id: "prayer" },
  { label: "Profile", href: "/profile", id: "profile" },
] as const;

function BrandMark() {
  return (
    <svg
      viewBox="0 0 40 40"
      width="40"
      height="40"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="12"
        fill="var(--accent-soft)"
      />
      <path
        d="M20 9v22M20 13c-4.5-3.2-9-1.2-9 3.2v10.2c3.5-2 6.5-1.5 9 1M20 13c4.5-3.2 9-1.2 9 3.2v10.2c-3.5-2-6.5-1.5-9 1"
        stroke="var(--accent)"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 8v4"
        stroke="var(--accent)"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ReadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M4 5.5V22" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function StudyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3 2.5 8 12 13l9.5-5L12 3Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 10.2v5.1c3.3 2.5 7.7 2.5 11 0v-5.1M21.5 8v7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PrayerIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 7v8M8 11h8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ProfileIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle
        cx="12"
        cy="8"
        r="4"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M4 21a8 8 0 0 1 16 0"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="4"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5a8.5 8.5 0 1 0 12 12Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NavigationIcon({ id }: { id: string }) {
  switch (id) {
    case "home":
      return <HomeIcon />;
    case "read":
      return <ReadIcon />;
    case "study":
      return <StudyIcon />;
    case "prayer":
      return <PrayerIcon />;
    default:
      return <ProfileIcon />;
  }
}

export default function AppShell({
  children,
  active,
}: AppShellProps) {
  const pathname = usePathname();

  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [themeLoaded, setThemeLoaded] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_KEY);

    const initialTheme =
      savedTheme === "dark" || savedTheme === "light"
        ? savedTheme
        : "light";

    setTheme(initialTheme);
    document.documentElement.dataset.theme = initialTheme;
    setThemeLoaded(true);
  }, []);

  function toggleTheme() {
    const nextTheme = theme === "light" ? "dark" : "light";

    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem(THEME_KEY, nextTheme);
  }

  function isActive(id: string, href: string) {
    if (active) return active === id;

    if (href === "/") return pathname === "/";

    return pathname.startsWith(href);
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">

          <Link
            href="/"
            className="app-brand"
            aria-label="365 Days in His Word home"
          >
            <span className="app-brand-mark">
              <BrandMark />
            </span>

            <span className="app-brand-text">
              <span className="app-brand-name">365 Days</span>
              <span className="app-brand-subtitle">
                IN HIS WORD
              </span>
            </span>
          </Link>

          <nav
            className="desktop-nav"
            aria-label="Main navigation"
          >
            {navigation.map((item) => {
              const selected = isActive(item.id, item.href);

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`desktop-nav-link ${
                    selected ? "active" : ""
                  }`}
                  aria-current={selected ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              disabled={!themeLoaded}
              aria-label={`Switch to ${
                theme === "light" ? "dark" : "light"
              } mode`}
              title={`Switch to ${
                theme === "light" ? "dark" : "light"
              } mode`}
            >
              {theme === "light" ? <MoonIcon /> : <SunIcon />}
            </button>
            <Link href="/journal" className="theme-toggle" aria-label="Journal" title="Journal">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM9 9h6M9 13h4" />
              </svg>
            </Link>
            <Link href="/partner" className="theme-toggle" aria-label="Partner" title="Partner">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <circle cx="9" cy="8" r="3" />
                <path d="M3 20a6 6 0 0 1 12 0M16 5.5a3 3 0 0 1 0 5.5M17 14a6 6 0 0 1 4 6" />
              </svg>
            </Link>
            <Link href="/settings" className="theme-toggle" aria-label="Settings" title="Settings">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="3.2" />
                <circle cx="12" cy="12" r="7" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" />
              </svg>
            </Link>
          </div>

        </div>
      </header>

      <main className="app-main">
  {children}
</main>

      <nav
        className="mobile-nav"
        aria-label="Mobile navigation"
      >
        {navigation.map((item) => {
          const selected = isActive(item.id, item.href);

          return (
            <Link
              key={item.id}
              href={item.href}
              className={`mobile-nav-link ${
                selected ? "active" : ""
              }`}
              aria-current={selected ? "page" : undefined}
            >
              <span className="mobile-nav-icon">
                <NavigationIcon id={item.id} />
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
