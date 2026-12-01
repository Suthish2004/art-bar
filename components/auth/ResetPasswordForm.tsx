"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "../../lib/supabase/client";

export function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setReady(Boolean(data.session)));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setReady(Boolean(session)));
    return () => listener.subscription.unsubscribe();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password.length < 8) return setError("Your password must be at least 8 characters.");
    if (password !== confirmPassword) return setError("Your passwords do not match.");
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !ready) return setError("This reset link has expired. Please request a new one.");
    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (updateError) return setError("We could not update your password. Please request a new reset link.");
    router.replace("/dashboard");
  }

  return <>
    <p className="auth-description">Choose a new password with at least 8 characters.</p>
    <form className="auth-form" onSubmit={submit} noValidate>
      <label className="auth-field" htmlFor="reset-password"><span>New Password</span><input id="reset-password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
      <label className="auth-field" htmlFor="reset-confirm"><span>Confirm Password</span><input id="reset-confirm" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required /></label>
      {error && <p className="auth-feedback auth-error" role="alert">{error}</p>}
      <button className="button button-dark auth-submit" type="submit" disabled={loading}>{loading ? "Updating..." : "Update Password"}</button>
    </form>
    <div className="auth-links"><Link href="/login">Back to login</Link></div>
  </>;
}
