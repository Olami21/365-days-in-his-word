
import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

function isPublicSupabaseKey(key: string): boolean {
  if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return true;
  if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(key)) return false;

  try {
    const payload = Buffer.from(key.split(".")[1], "base64url").toString("utf8");
    return JSON.parse(payload)?.role === "anon";
  } catch {
    return false;
  }
}

export default function nextConfig(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_BUILD) {
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (key && !isPublicSupabaseKey(key)) {
      throw new Error(
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY must be a Supabase publishable or legacy anon key.",
      );
    }

    const publicUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (publicUrl) {
      const url = URL.canParse(publicUrl) ? new URL(publicUrl) : null;
      if (
        !url ||
        !["https:", "http:"].includes(url.protocol) ||
        url.username ||
        url.password ||
        url.search ||
        url.hash
      ) {
        throw new Error(
          "NEXT_PUBLIC_SUPABASE_URL must be a public HTTP(S) URL without credentials, query parameters, or a fragment.",
        );
      }
    }
  }

  return {};
}
