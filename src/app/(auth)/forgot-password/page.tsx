
import type { Metadata } from "next";
import AuthForm from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Recover your password",
};

export default function ForgotPasswordPage() {
  return <AuthForm mode="forgot-password" />;
}
