import type { Metadata } from "next";
import { AuthShell } from "../../components/auth/AuthShell";
import { ResetPasswordForm } from "../../components/auth/ResetPasswordForm";

export const metadata: Metadata = { title: "Reset Password — ART BAR" };

export default function ResetPasswordPage() {
  return <AuthShell eyebrow="A FRESH START" title="Set a new password"><ResetPasswordForm /></AuthShell>;
}
