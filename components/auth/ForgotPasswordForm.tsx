"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { getSupabaseBrowserClient } from "../../lib/supabase/client";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(normalizedEmail)) return setError("Please enter a valid email address.");
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return setError("Account access is not configured yet. Please contact ART BAR.");
    setLoading(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(normalizedEmail, { redirectTo: `${window.location.origin}/auth/callback?next=/reset-password` });
    setLoading(false);
    if (resetError) return setError("We could not send that reset email. Please try again.");
    setMessage("If an account exists for that email, we have sent a password reset link.");
  }

  return <>
    <p className="auth-description">Enter your account email and we will send a secure reset link.</p>
    <form className="auth-form" onSubmit={submit} noValidate>
      <label className="auth-field" htmlFor="forgot-email"><span>Email</span><input id="forgot-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => { setEmail(event.target.value); setError(""); }} required /></label>
      {error && <p className="auth-feedback auth-error" role="alert">{error}</p>}
      {message && <p className="auth-feedback auth-success" role="status">{message}</p>}
      <button className="button button-dark auth-submit" type="submit" disabled={loading}>{loading ? "Sending..." : "Send Reset Link"}</button>
    </form>
    <div className="auth-links"><Link href="/login">Back to login</Link></div>
  </>;
}
