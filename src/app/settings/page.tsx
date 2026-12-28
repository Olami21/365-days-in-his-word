
"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/app-shell";

type Section =
  | "appearance"
  | "reading"
  | "reminders"
  | "privacy"
  | "partnership"
  | "account";

type SettingsState = {
  theme: "light" | "dark";
  fontSize: "small" | "medium" | "large";
  translation: "KJV" | "WEB" | "ASV";
  readingReminders: boolean;
  reminderTime: string;
  partnershipUpdates: boolean;
  privateProfile: boolean;
  shareReadingProgress: boolean;
  allowPartnerQuestions: boolean;
};

const defaultSettings: SettingsState = {
  theme: "light",
  fontSize: "medium",
  translation: "KJV",
  readingReminders: true,
  reminderTime: "07:00",
  partnershipUpdates: true,
  privateProfile: true,
  shareReadingProgress: true,
  allowPartnerQuestions: true,
};

const sections: {
  id: Section;
  label: string;
  description: string;
}[] = [
  {
    id: "appearance",
    label: "Appearance",
    description: "Make the platform comfortable to use.",
  },
  {
    id: "reading",
    label: "Reading",
    description: "Set your Scripture reading preferences.",
  },
  {
    id: "reminders",
    label: "Reminders",
    description: "Choose when you would like to be reminded.",
  },
  {
    id: "privacy",
    label: "Privacy",
    description: "Control what other people can see.",
  },
  {
    id: "partnership",
    label: "Partnership",
    description: "Manage preferences for shared study.",
  },
  {
    id: "account",
    label: "Account",
    description: "Your sign-in and account information.",
  },
];

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`settings-toggle ${checked ? "is-on" : ""}`}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  );
}

function SettingRow({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="settings-row">
      <div className="settings-row-copy">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      <div className="settings-row-control">{children}</div>
    </div>
  );
}

export default function SettingsPage() {
  const [activeSection, setActiveSection] =
    useState<Section>("appearance");

  const [settings, setSettings] =
    useState<SettingsState>(defaultSettings);

  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("his-word-settings");
      const savedTheme = localStorage.getItem("his-word-theme");

      if (saved) {
        const parsed = JSON.parse(saved);

        setSettings({
          ...defaultSettings,
          ...parsed,
          theme:
            savedTheme === "dark" || savedTheme === "light"
              ? savedTheme
              : parsed.theme || defaultSettings.theme,
        });
      } else if (savedTheme === "dark" || savedTheme === "light") {
        setSettings((previous) => ({
          ...previous,
          theme: savedTheme,
        }));
      }
    } catch {
      // Keep default preferences if stored data cannot be read.
    }

    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    document.documentElement.dataset.theme = settings.theme;

    localStorage.setItem("his-word-theme", settings.theme);
    localStorage.setItem(
      "his-word-settings",
      JSON.stringify(settings)
    );
  }, [settings, hydrated]);

  function updateSetting<K extends keyof SettingsState>(
    key: K,
    value: SettingsState[K]
  ) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  const activeDetails = sections.find(
    (section) => section.id === activeSection
  );

  return (
    <AppShell>
      <main className="settings-page">
        <div className="settings-heading">
          <div>
            <p className="settings-breadcrumb">
              <span>Profile</span>
              <span aria-hidden="true">/</span>
              <span>Settings</span>
            </p>

            <h1>Settings</h1>

            <p className="settings-intro">
              Adjust how you read, study and use the platform.
            </p>
          </div>

          <div className="settings-save-status">
            <span className="settings-status-dot" />
            {hydrated ? "Saved on this device" : "Loading preferences"}
          </div>
        </div>

        <div className="settings-layout">
          <nav
            className="settings-navigation"
            aria-label="Settings sections"
          >
            <p className="settings-nav-label">Preferences</p>

            {sections.map((section) => (
              <button
                key={section.id}
                type="button"
                className={`settings-nav-item ${
                  activeSection === section.id ? "is-active" : ""
                }`}
                onClick={() => setActiveSection(section.id)}
                aria-current={
                  activeSection === section.id ? "page" : undefined
                }
              >
                <span>{section.label}</span>
                <span className="settings-nav-arrow" aria-hidden="true">
                  →
                </span>
              </button>
            ))}
          </nav>

          <section className="settings-content">
            <div className="settings-section-heading">
              <div>
                <h2>{activeDetails?.label}</h2>
                <p>{activeDetails?.description}</p>
              </div>
            </div>

            {["reminders", "privacy"].includes(activeSection) && (
              <p className="settings-soon">
                Coming soon. These choices are saved on this device but don’t
                do anything yet.
              </p>
            )}

            {activeSection === "appearance" && (
              <div className="settings-group">
                <div className="settings-group-heading">
                  <h3>Display</h3>
                  <p>Choose how the platform looks on your device.</p>
                </div>

                <SettingRow
                  title="Colour theme"
                  description="Choose a light or dark interface."
                >
                  <div className="settings-theme-options">
                    <button
                      type="button"
                      className={`settings-theme-option ${
                        settings.theme === "light" ? "is-selected" : ""
                      }`}
                      onClick={() => updateSetting("theme", "light")}
                      aria-pressed={settings.theme === "light"}
                    >
                      <span className="theme-preview theme-preview-light">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span>Light</span>
                    </button>

                    <button
                      type="button"
                      className={`settings-theme-option ${
                        settings.theme === "dark" ? "is-selected" : ""
                      }`}
                      onClick={() => updateSetting("theme", "dark")}
                      aria-pressed={settings.theme === "dark"}
                    >
                      <span className="theme-preview theme-preview-dark">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span>Dark</span>
                    </button>
                  </div>
                </SettingRow>

                <SettingRow
                  title="Reading text size"
                  description="Adjust the text size used in the Scripture reader."
                >
                  <div className="settings-select-wrap">
                    <select
                      value={settings.fontSize}
                      onChange={(event) =>
                        updateSetting(
                          "fontSize",
                          event.target.value as SettingsState["fontSize"]
                        )
                      }
                      aria-label="Reading text size"
                    >
                      <option value="small">Small</option>
                      <option value="medium">Medium</option>
                      <option value="large">Large</option>
                    </select>
                  </div>
                </SettingRow>
              </div>
            )}

            {activeSection === "reading" && (
              <div className="settings-group">
                <div className="settings-group-heading">
                  <h3>Scripture preferences</h3>
                  <p>
                    Choose your preferred Bible translation and reading
                    experience.
                  </p>
                </div>

                <SettingRow
                  title="Bible translation"
                  description="Your preferred translation for Scripture reading."
                >
                  <div className="settings-select-wrap">
                    <select
                      value={settings.translation}
                      onChange={(event) =>
                        updateSetting(
                          "translation",
                          event.target.value as SettingsState["translation"]
                        )
                      }
                      aria-label="Bible translation"
                    >
                      <option value="KJV">
                        King James Version (KJV)
                      </option>
                      <option value="WEB">
                        World English Bible (WEB)
                      </option>
                      <option value="ASV">
                        American Standard Version (ASV)
                      </option>
                    </select>
                  </div>
                </SettingRow>

                <div className="settings-information">
                  <span className="settings-info-icon">i</span>
                  <p>
                    These are preference options for the interface.
                    Available translations and their Scripture text will
                    be connected when the Bible content integration is
                    implemented.
                  </p>
                </div>
              </div>
            )}

            {activeSection === "reminders" && (
              <div className="settings-group">
                <div className="settings-group-heading">
                  <h3>Reading reminders</h3>
                  <p>
                    Set a time that works well for your daily reading.
                  </p>
                </div>

                <SettingRow
                  title="Daily reading reminder"
                  description="Enable your preferred daily reminder time."
                >
                  <Toggle
                    checked={settings.readingReminders}
                    onChange={(value) =>
                      updateSetting("readingReminders", value)
                    }
                    label="Daily reading reminder"
                  />
                </SettingRow>

                <SettingRow
                  title="Reminder time"
                  description="Your preferred time for daily Scripture reading."
                >
                  <input
                    className="settings-time-input"
                    type="time"
                    value={settings.reminderTime}
                    disabled={!settings.readingReminders}
                    onChange={(event) =>
                      updateSetting("reminderTime", event.target.value)
                    }
                  />
                </SettingRow>

                <SettingRow
                  title="Partnership updates"
                  description="Receive updates about shared study activity."
                >
                  <Toggle
                    checked={settings.partnershipUpdates}
                    onChange={(value) =>
                      updateSetting("partnershipUpdates", value)
                    }
                    label="Partnership updates"
                  />
                </SettingRow>

                <div className="settings-information">
                  <span className="settings-info-icon">i</span>
                  <p>
                    Reminder delivery is not active yet. These preferences
                    will be used when notification services are connected.
                  </p>
                </div>
              </div>
            )}

            {activeSection === "privacy" && (
              <div className="settings-group">
                <div className="settings-group-heading">
                  <h3>Privacy controls</h3>
                  <p>
                    Decide what information may be visible to others.
                  </p>
                </div>

                <SettingRow
                  title="Private profile"
                  description="Keep your profile visible only to you and authorised connections."
                >
                  <Toggle
                    checked={settings.privateProfile}
                    onChange={(value) =>
                      updateSetting("privateProfile", value)
                    }
                    label="Private profile"
                  />
                </SettingRow>

                <SettingRow
                  title="Share reading progress"
                  description="Allow your study partner to see your reading progress."
                >
                  <Toggle
                    checked={settings.shareReadingProgress}
                    onChange={(value) =>
                      updateSetting("shareReadingProgress", value)
                    }
                    label="Share reading progress"
                  />
                </SettingRow>

                <SettingRow
                  title="Allow partner questions"
                  description="Allow your partner to see questions you choose to share."
                >
                  <Toggle
                    checked={settings.allowPartnerQuestions}
                    onChange={(value) =>
                      updateSetting("allowPartnerQuestions", value)
                    }
                    label="Allow partner questions"
                  />
                </SettingRow>

                <div className="settings-information">
                  <span className="settings-info-icon">i</span>
                  <p>
                    Your personal notes and prayer journal are private by
                    default. These controls are saved as local preferences
                    for now. Actual access restrictions will be enforced
                    through account permissions after backend integration.
                  </p>
                </div>
              </div>
            )}

            {activeSection === "partnership" && (
              <div className="settings-group">
                <div className="settings-group-heading">
                  <h3>Shared study</h3>
                  <p>
                    Preferences for studying Scripture with another person.
                  </p>
                </div>

                <div className="settings-partnership-status">
                  <div className="settings-partnership-symbol">
                    <span />
                    <span />
                  </div>

                  <div>
                    <h3>No active partnership</h3>
                    <p>
                      When you connect with a partner, shared study
                      preferences will appear here.
                    </p>
                  </div>
                </div>

                <SettingRow
                  title="Partnership updates"
                  description="Keep this enabled to receive shared study updates when notifications are available."
                >
                  <Toggle
                    checked={settings.partnershipUpdates}
                    onChange={(value) =>
                      updateSetting("partnershipUpdates", value)
                    }
                    label="Partnership updates"
                  />
                </SettingRow>

                <SettingRow
                  title="Share reading progress"
                  description="Your preference for sharing progress with a partner."
                >
                  <Toggle
                    checked={settings.shareReadingProgress}
                    onChange={(value) =>
                      updateSetting("shareReadingProgress", value)
                    }
                    label="Share reading progress with partner"
                  />
                </SettingRow>

                <div className="settings-information">
                  <span className="settings-info-icon">i</span>
                  <p>
                    Partnership invitations, shared reading plans and
                    partner management will become available after account
                    and partnership services are connected.
                  </p>
                </div>
              </div>
            )}

            {activeSection === "account" && (
              <div className="settings-group">
                <div className="settings-group-heading">
                  <h3>Account information</h3>
                  <p>
                    Manage your sign-in details and account security.
                  </p>
                </div>

                <div className="settings-account-status">
                  <div className="settings-account-icon">01</div>

                  <div>
                    <span className="settings-account-label">
                      Account status
                    </span>
                    <h3>Account not connected</h3>
                    <p>
                      This version is running without user authentication.
                      Your preferences are stored in this browser only.
                    </p>
                  </div>
                </div>

                <div className="settings-account-list">
                  <div>
                    <span>Email address</span>
                    <strong>Available after registration</strong>
                  </div>
                  <div>
                    <span>Username</span>
                    <strong>Available after registration</strong>
                  </div>
                  <div>
                    <span>Password and security</span>
                    <strong>Available after authentication setup</strong>
                  </div>
                </div>

                <div className="settings-information">
                  <span className="settings-info-icon">i</span>
                  <p>
                    Account registration, login, password recovery and
                    account deletion will be implemented with the
                    authentication system. No account actions are simulated
                    here.
                  </p>
                </div>
              </div>
            )}

            <div className="settings-footer">
              <span>
                {hydrated
                  ? "Changes are saved automatically on this device."
                  : "Loading your preferences..."}
              </span>
              <span>365 Days in His Word</span>
            </div>
          </section>
        </div>
      </main>
    </AppShell>
  );
}
