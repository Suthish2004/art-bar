import type { Metadata } from "next";
import { AuthForm } from "../../components/auth/AuthForm";
import { AuthShell } from "../../components/auth/AuthShell";

export const metadata: Metadata = { title: "Create an Account — ART BAR" };

export default function RegisterPage() {
  return <AuthShell eyebrow="A PLACE TO BEGIN" title="Create your account"><AuthForm mode="register" /></AuthShell>;
}
