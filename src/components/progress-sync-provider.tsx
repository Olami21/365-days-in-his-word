"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

import { createClient } from "@/lib/supabase/client";

import {
  DAILY_PROGRESS_KEY,
  getDailyProgressStorageKey,
  readDailyProgress,
  saveDailyProgress,
  setActiveProgressUser,
  type DailyProgress,
} from "@/lib/daily-progress";

import {
  loadCloudProgress,
  mergeDailyProgress,
  saveCloudProgress,
} from "@/lib/daily-progress-sync";

const AUTH_ROUTES = [
  "/login",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/auth",
  "/callback",
];

type ProgressSyncProviderProps = {
  children: ReactNode;
};

export default function ProgressSyncProvider({
  children,
}: ProgressSyncProviderProps) {
  const supabase = useMemo(() => createClient(), []);
  const pathname = usePathname();
  const isAuthRoute = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  const initialisationPromise = useRef<Promise<void> | null>(null);

  const [isReady, setIsReady] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [legacyProgress, setLegacyProgress] =
    useState<DailyProgress | null>(null);

  const [isMigrating, setIsMigrating] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [syncStatus, setSyncStatus] = useState<
    "idle" | "syncing" | "error"
  >("idle");

  const initialise = useCallback(async () => {
    if (initialisationPromise.current) {
      return initialisationPromise.current;
    }

    const task = (async () => {
      setIsReady(false);
      setErrorMessage("");
      setLegacyProgress(null);

      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) {
          throw new Error("We couldn't verify your account.");
        }

        if (!user) {
          setActiveProgressUser(null);
          setUserId(null);
          setIsReady(true);
          return;
        }

        const cloudProgress = await loadCloudProgress(user.id);

        const accountStorageKey = getDailyProgressStorageKey(user.id);

        const hasAccountProgress =
          localStorage.getItem(accountStorageKey) !== null;

        const hasLegacyProgress =
          localStorage.getItem(DAILY_PROGRESS_KEY) !== null;

        setActiveProgressUser(user.id);
        setUserId(user.id);

        const accountProgress = hasAccountProgress
          ? readDailyProgress()
          : cloudProgress;

        const mergedAccountProgress = mergeDailyProgress(
          accountProgress,
          cloudProgress
        );

        saveDailyProgress(mergedAccountProgress);

        if (!hasAccountProgress && hasLegacyProgress) {
          setActiveProgressUser(null);

          const existingLegacyProgress = readDailyProgress();

          setActiveProgressUser(user.id);

          setLegacyProgress(existingLegacyProgress);
          setIsReady(true);
          return;
        }

        await saveCloudProgress(user.id, mergedAccountProgress);

        setIsReady(true);
      } catch (error) {
        console.error("Progress initialisation error:", error);

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "We couldn't load your reading progress."
        );
      }
    })();

    initialisationPromise.current = task;

    try {
      await task;
    } finally {
      if (initialisationPromise.current === task) {
        initialisationPromise.current = null;
      }
    }
  }, [supabase]);

  useEffect(() => {
    if (!isAuthRoute) void initialise();
  }, [initialise, isAuthRoute]);

  useEffect(() => {
    if (!isReady || !userId || legacyProgress) {
      return;
    }

    let queue = Promise.resolve();

    const handleProgressUpdate = () => {
      const progress = readDailyProgress();

      queue = queue
        .catch(() => undefined)
        .then(async () => {
          setSyncStatus("syncing");

          await saveCloudProgress(userId, progress);

          setSyncStatus("idle");
        })
        .catch((error) => {
          console.error("Progress synchronisation error:", error);
          setSyncStatus("error");
        });
    };

    window.addEventListener(
      "daily-progress-updated",
      handleProgressUpdate
    );

    return () => {
      window.removeEventListener(
        "daily-progress-updated",
        handleProgressUpdate
      );
    };
  }, [isReady, userId, legacyProgress]);

  const handleMigration = async (shouldImport: boolean) => {
    if (!userId || !legacyProgress) return;

    setIsMigrating(true);
    setErrorMessage("");

    try {
      if (shouldImport) {
        const currentAccountProgress = readDailyProgress();

        const mergedProgress = mergeDailyProgress(
          legacyProgress,
          currentAccountProgress
        );

        saveDailyProgress(mergedProgress);

        await saveCloudProgress(userId, mergedProgress);
      }

      setLegacyProgress(null);
    } catch (error) {
      console.error("Progress migration error:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "We couldn't transfer your existing progress."
      );
    } finally {
      setIsMigrating(false);
    }
  };

  if (isAuthRoute) {
    return <>{children}</>;
  }

  if (errorMessage && !isReady) {
    return (
      <div className="progress-sync-screen">
        <section className="progress-sync-panel">
          <h2>Unable to load your progress</h2>
          <p>{errorMessage}</p>

          <button
            type="button"
            onClick={() => void initialise()}
          >
            Try again
          </button>
        </section>
      </div>
    );
  }

  if (!isReady) {
    return (
      <div className="progress-sync-screen" aria-live="polite">
        <section className="progress-sync-panel">
          <span className="progress-sync-spinner" />
          <p>Preparing your reading progress...</p>
        </section>
      </div>
    );
  }

  if (legacyProgress) {
    return (
      <div className="progress-sync-screen">
        <section
          className="progress-sync-panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="progress-migration-title"
        >
          <p className="eyebrow">YOUR READING JOURNEY</p>

          <h2 id="progress-migration-title">
            Bring your existing progress with you?
          </h2>

          <p>
            We found reading progress saved on this device. You can
            transfer it to your signed-in account so it can be
            available across your devices.
          </p>

          <p>
            Your existing cloud progress will be preserved and
            combined with the progress on this device.
          </p>

          {errorMessage && (
            <p role="alert" className="progress-sync-error">
              {errorMessage}
            </p>
          )}

          <div className="progress-sync-actions">
            <button
              type="button"
              onClick={() => void handleMigration(false)}
              disabled={isMigrating}
              className="progress-sync-secondary"
            >
              Keep cloud progress
            </button>

            <button
              type="button"
              onClick={() => void handleMigration(true)}
              disabled={isMigrating}
              className="progress-sync-primary"
            >
              {isMigrating
                ? "Transferring..."
                : "Transfer my progress"}
            </button>
          </div>

          <p className="progress-sync-note">
            Your original device data will not be deleted.
          </p>
        </section>
      </div>
    );
  }

  return (
    <>
      {children}

      {syncStatus === "error" && (
        <div className="progress-sync-notice" role="status">
          Your latest progress couldn't sync. It remains saved on
          this device.
        </div>
      )}
    </>
  );
}