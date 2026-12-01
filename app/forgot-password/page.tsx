import type { Metadata } from "next";
import { AuthShell } from "../../components/auth/AuthShell";
import { ForgotPasswordForm } from "../../components/auth/ForgotPasswordForm";

export const metadata: Metadata = { title: "Forgot Password — ART BAR" };

export default function ForgotPasswordPage() {
  return <AuthShell eyebrow="ACCOUNT RECOVERY" title="Find your way back"><ForgotPasswordForm /></AuthShell>;
}
