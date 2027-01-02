
"use client";

import { useCallback, useEffect, useState } from "react";
import DeleteAccount from "@/components/delete-account";
import AppShell from "@/components/app-shell";
import { createClient } from "@/lib/supabase/client";
import "./profile.css";

type ProfileData = {
  display_name: string;
  avatar_url: string | null;
  email: string;
  created_at: string | null;
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "U";

  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function ProfilePage() {
  const supabase = createClient();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setErrorMessage("We couldn't retrieve your account information.");
        setIsLoading(false);
        return;
      }

      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("display_name, avatar_url")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) {
        console.error("Profile retrieval error:", profileError);
        setErrorMessage("We couldn't load your profile. Please try again.");
        setIsLoading(false);
        return;
      }

      const name =
        profileData?.display_name?.trim() ||
        user.user_metadata?.display_name?.trim() ||
        "";

      setProfile({
        display_name: name,
        avatar_url: profileData?.avatar_url ?? null,
        email: user.email ?? "",
        created_at: user.created_at ?? null,
      });

      setDisplayName(name);
    } catch (error) {
      console.error("Profile loading error:", error);
      setErrorMessage("Something went wrong while loading your profile.");
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  async function handleSaveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = displayName.trim();

    if (!trimmedName) {
      setErrorMessage("Please enter your name before saving.");
      return;
    }

    if (trimmedName.length > 60) {
      setErrorMessage("Your name must not exceed 60 characters.");
      return;
    }

    if (!profile) return;

    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setErrorMessage("Your session has expired. Please sign in again.");
        return;
      }

      const { error: updateError } = await supabase
        .from("profiles")
        .upsert(
          {
            id: user.id,
            display_name: trimmedName,
          },
          { onConflict: "id" }
        );

      if (updateError) {
        console.error("Profile update error:", updateError);
        setErrorMessage("We couldn't save your changes. Please try again.");
        return;
      }

      setProfile((current) =>
        current
          ? {
              ...current,
              display_name: trimmedName,
            }
          : current
      );

      setDisplayName(trimmedName);
      setIsEditing(false);
      setSuccessMessage("Your profile has been updated.");
    } catch (error) {
      console.error("Profile save error:", error);
      setErrorMessage("Something went wrong while saving your profile.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSignOut() {
    setErrorMessage("");
    // Stop this device receiving this account's notifications.
    const worker = await navigator.serviceWorker?.getRegistration();
    await (await worker?.pushManager.getSubscription())?.unsubscribe();
    const { error } = await supabase.auth.signOut();

    if (error) {
      setErrorMessage("We couldn't sign you out. Please try again.");
      return;
    }

    window.location.assign("/login");
  }

  function handleCancelEdit() {
    setDisplayName(profile?.display_name ?? "");
    setIsEditing(false);
    setErrorMessage("");
    setSuccessMessage("");
  }

  const accountDate = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString("en-NG", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  const initials = getInitials(profile?.display_name || "User");

  return (
    <AppShell active="profile">
      <div className="app-content profile-page">
        <section className="profile-intro">
          <div>
            <p className="eyebrow">YOUR ACCOUNT</p>
            <h1 className="display-heading">
              Your <em>profile.</em>
            </h1>
            <p className="profile-intro-description">
              Manage your personal information and account details.
            </p>
          </div>
        </section>

        {isLoading ? (
          <div className="profile-loading" aria-live="polite">
            <span className="profile-loading-spinner" />
            <p>Loading your profile...</p>
          </div>
        ) : errorMessage && !profile ? (
          <div className="profile-message profile-message-error" role="alert">
            <p>{errorMessage}</p>
            <button
              type="button"
              className="profile-secondary-button"
              onClick={() => void loadProfile()}
            >
              Try again
            </button>
          </div>
        ) : profile ? (
          <>
            <section className="profile-overview">
              <div className="profile-avatar" aria-label={`${initials} profile initials`}>
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt="Your profile"
                  />
                ) : (
                  <span>{initials}</span>
                )}
              </div>

              <div className="profile-overview-copy">
                <p className="profile-overview-label">SIGNED-IN ACCOUNT</p>
                <h2>{profile.display_name || "Your account"}</h2>
                <p>{profile.email}</p>
              </div>

              <div className="profile-account-status">
                <span className="profile-status-dot" />
                Active account
              </div>

              <button
                type="button"
                className="profile-secondary-button"
                onClick={() => void handleSignOut()}
              >
                Sign out
              </button>
            </section>

            <div className="profile-content-grid">
              <section className="profile-panel">
                <div className="profile-panel-heading">
                  <div>
                    <p className="eyebrow">PERSONAL INFORMATION</p>
                    <h2>About you</h2>
                  </div>

                  {!isEditing && (
                    <button
                      type="button"
                      className="profile-edit-button"
                      onClick={() => {
                        setIsEditing(true);
                        setSuccessMessage("");
                        setErrorMessage("");
                      }}
                    >
                      Edit details
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveProfile}>
                  <div className="profile-field">
                    <label htmlFor="profile-name">Display name</label>
                    {isEditing ? (
                      <input
                        id="profile-name"
                        type="text"
                        value={displayName}
                        onChange={(event) => setDisplayName(event.target.value)}
                        placeholder="Enter your name"
                        maxLength={60}
                        autoComplete="name"
                        required
                      />
                    ) : (
                      <div className="profile-field-value">
                        {profile.display_name || "Not provided"}
                      </div>
                    )}
                  </div>

                  <div className="profile-field">
                    <label htmlFor="profile-email">Email address</label>
                    <input
                      id="profile-email"
                      type="email"
                      value={profile.email}
                      readOnly
                      disabled
                    />
                    <span className="profile-field-hint">
                      Your email is connected to your sign-in account.
                    </span>
                  </div>

                  <div className="profile-field">
                    <label>Account created</label>
                    <div className="profile-field-value">
                      {accountDate}
                    </div>
                  </div>

                  {errorMessage && (
                    <p className="profile-message profile-message-error" role="alert">
                      {errorMessage}
                    </p>
                  )}

                  {successMessage && (
                    <p className="profile-message profile-message-success" role="status">
                      {successMessage}
                    </p>
                  )}

                  {isEditing && (
                    <div className="profile-form-actions">
                      <button
                        type="button"
                        className="profile-secondary-button"
                        onClick={handleCancelEdit}
                        disabled={isSaving}
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        className="profile-save-button"
                        disabled={isSaving || !displayName.trim()}
                      >
                        {isSaving ? "Saving..." : "Save changes"}
                      </button>
                    </div>
                  )}
                </form>
              </section>

              <aside className="profile-side-column">
                <section className="profile-note-card">
                  <div className="profile-note-symbol" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 3v18M3 12h18" />
                      <path d="M7.5 7.5l9 9M16.5 7.5l-9 9" />
                    </svg>
                  </div>

                  <p className="eyebrow">YOUR JOURNEY</p>
                  <h2>A personal walk with the Word.</h2>
                  <p>
                    Your account is the foundation of your journey through
                    Scripture. More of your spiritual journey will appear here
                    as those features become available.
                  </p>
                </section>

                <section className="profile-account-card">
                  <p className="eyebrow">ACCOUNT SECURITY</p>
                  <h3>Your account is personal.</h3>
                  <p>
                    Your profile information is protected by your signed-in
                    account and Supabase access policies.
                  </p>
                </section>
              </aside>
            </div>
          </>
        ) : null}

        <footer className="profile-footer">
          <span>365 DAYS IN HIS WORD</span>
          <span>Know the Word. Grow in the Word.</span>
        </footer>
      </div>
      <DeleteAccount />
    </AppShell>
  );
}
