import type { Metadata } from "next";
import { AuthForm } from "../../components/auth/AuthForm";
import { AuthShell } from "../../components/auth/AuthShell";

export const metadata: Metadata = { title: "Log In — ART BAR" };

export default function LoginPage() {
  return <AuthShell eyebrow="YOUR ART BAR ACCOUNT" title="Welcome back"><AuthForm mode="login" /></AuthShell>;
}
