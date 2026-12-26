
import type { Metadata } from "next";
import AuthForm from "@/components/auth/auth-form";

export default function ResetPasswordPage() {
  return <AuthForm mode="reset-password" />;
}
