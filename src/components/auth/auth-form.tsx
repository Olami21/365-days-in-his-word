
"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

type AuthMode =
  | "login"
  | "sign-up"
  | "forgot-password"
  | "reset-password";

const CONTENT = {
  login: {
    eyebrow: "Welcome back",
    title: "Continue your journey.",
    description:
      "Sign in to return to your Scripture readings, reflections and progress.",
    button: "Sign in",
  },
  "sign-up": {
    eyebrow: "Begin your journey",
    title: "Make room for the Word.",
    description:
      "Create your private account and begin building a daily rhythm in Scripture.",
    button: "Create account",
  },
  "forgot-password": {
    eyebrow: "Account recovery",
    title: "Let's get you back in.",
    description:
      "Enter your email address and we'll send you a password recovery link.",
    button: "Send recovery link",
  },
  "reset-password": {
    eyebrow: "New password",
    title: "Secure your account.",
    description:
      "Choose a new password to continue your journey.",
    button: "Update password",
  },
} as const;

function getSafeNextPath() {
  const next = new URLSearchParams(window.location.search).get("next");

  if (next && next.startsWith("/") && !next.startsWith("//")) {
    try {
      const destination = new URL(next, window.location.origin);

      if (destination.origin === window.location.origin) {
        return `${destination.pathname}${destination.search}${destination.hash}`;
      }
    } catch {
      return "/";
    }
  }

  return "/";
}

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const supabase = createClient();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");

  const content = CONTENT[mode];

  function showMessage(
    text: string,
    type: "error" | "success" = "error"
  ) {
    setMessage(text);
    setMessageType(type);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      if (mode === "sign-up") {
        if (password.length < 8) {
          showMessage("Your password must contain at least 8 characters.");
          return;
        }

        if (password !== confirmPassword) {
          showMessage("Your passwords do not match.");
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              display_name: displayName.trim(),
            },
            emailRedirectTo:
              `${window.location.origin}/callback?next=/`,
          },
        });

        if (error) throw error;

        if (data.session) {
          window.location.assign("/");
        } else {
          showMessage(
            "Your account has been created. Check your email and follow the confirmation link to activate it.",
            "success"
          );
        }

        return;
      }

      if (mode === "login") {
        const { data, error } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

        if (error) throw error;

        if (!data.session) {
          throw new Error(
            "Login was unsuccessful. No active session was created. Please try again."
          );
        }

        window.location.assign(getSafeNextPath());
        return;
      }

      if (mode === "forgot-password") {
        const { error } =
          await supabase.auth.resetPasswordForEmail(email.trim(), {
            redirectTo:
              `${window.location.origin}/callback?next=/reset-password`,
          });

        if (error) throw error;

        showMessage(
          "If an account exists for that email, a recovery link will be sent. Check your inbox.",
          "success"
        );

        return;
      }

      if (mode === "reset-password") {
        if (password.length < 8) {
          showMessage("Your new password must contain at least 8 characters.");
          return;
        }

        if (password !== confirmPassword) {
          showMessage("Your passwords do not match.");
          return;
        }

        const { error } = await supabase.auth.updateUser({
          password,
        });

        if (error) throw error;

        showMessage(
          "Your password has been updated. You can now continue.",
          "success"
        );

        window.location.assign("/");
      }
    } catch (error) {
      showMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-card">
      <p className="auth-eyebrow">{content.eyebrow}</p>

      <h1 className="auth-title">{content.title}</h1>

      <p className="auth-description">{content.description}</p>

      <form className="auth-form" onSubmit={handleSubmit}>
        {mode === "sign-up" && (
          <div className="auth-field">
            <label htmlFor="display-name">Your name</label>

            <input
              id="display-name"
              type="text"
              autoComplete="name"
              placeholder="Enter your name"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              required
            />
          </div>
        )}

        {mode !== "reset-password" && (
          <div className="auth-field">
            <label htmlFor="email">Email address</label>

            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
        )}

        {mode !== "forgot-password" && (
          <div className="auth-field">
            <label htmlFor="password">
              {mode === "reset-password" ? "New password" : "Password"}
            </label>

            <input
              id="password"
              type="password"
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
          </div>
        )}

        {(mode === "sign-up" || mode === "reset-password") && (
          <div className="auth-field">
            <label htmlFor="confirm-password">Confirm password</label>

            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              placeholder="Enter your password again"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              minLength={8}
              required
            />
          </div>
        )}

        {mode === "login" && (
          <div className="auth-form-meta">
            <Link className="auth-link" href="/forgot-password">
              Forgot password?
            </Link>
          </div>
        )}

        {message && (
          <div
            className={`auth-message ${messageType}`}
            role="status"
            aria-live="polite"
          >
            {message}
          </div>
        )}

        <button
          className="auth-submit"
          type="submit"
          disabled={loading}
        >
          {loading ? "Please wait..." : content.button}
        </button>
      </form>

      {mode === "login" && (
        <p className="auth-switch">
          New to the journey?{" "}
          <Link className="auth-link" href="/sign-up">
            Create an account
          </Link>
        </p>
      )}

      {mode === "sign-up" && (
        <p className="auth-switch">
          Already have an account?{" "}
          <Link className="auth-link" href="/login">
            Sign in
          </Link>
        </p>
      )}

      {mode === "forgot-password" && (
        <p className="auth-switch">
          Remembered your password?{" "}
          <Link className="auth-link" href="/login">
            Return to sign in
          </Link>
        </p>
      )}

      {mode === "reset-password" && (
        <p className="auth-switch">
          <Link className="auth-link" href="/login">
            Return to sign in
          </Link>
        </p>
      )}
    </section>
  );
}
