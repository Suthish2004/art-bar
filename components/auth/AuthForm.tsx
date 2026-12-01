"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "../../lib/supabase/client";

type AuthMode = "login" | "register";

type FormValues = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

const initialValues: FormValues = { name: "", email: "", password: "", confirmPassword: "" };

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const isRegister = mode === "register";

  function update(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setError("");
    setMessage("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    const email = values.email.trim().toLowerCase();
    if (isRegister && !values.name.trim()) return setError("Please enter your full name.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return setError("Please enter a valid email address.");
    if (values.password.length < 8) return setError("Your password must be at least 8 characters.");
    if (isRegister && values.password !== values.confirmPassword) return setError("Your passwords do not match.");

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return setError("Account access is not configured yet. Please contact ART BAR.");
    setLoading(true);
    const result = isRegister
      ? await supabase.auth.signUp({ email, password: values.password, options: { data: { full_name: values.name.trim() }, emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard` } })
      : await supabase.auth.signInWithPassword({ email, password: values.password });
    setLoading(false);

    if (result.error) {
      setError(isRegister ? "We could not create that account. Please check your details and try again." : "Those login details were not recognised.");
      return;
    }
    if (isRegister && !result.data.session) {
      setMessage("Your account is ready. Check your email to confirm it, then log in.");
      setValues(initialValues);
      return;
    }
    const next = new URLSearchParams(window.location.search).get("next");
    router.replace(next?.startsWith("/") ? next : "/dashboard");
    router.refresh();
  }

  return <>
    <form className="auth-form" onSubmit={submit} noValidate>
      {isRegister && <AuthField label="Full Name" name="name" value={values.name} onChange={(value) => update("name", value)} autoComplete="name" />}
      <AuthField label="Email" name="email" value={values.email} onChange={(value) => update("email", value)} type="email" autoComplete="email" />
      <AuthField label="Password" name="password" value={values.password} onChange={(value) => update("password", value)} type="password" autoComplete={isRegister ? "new-password" : "current-password"} />
      {isRegister && <AuthField label="Confirm Password" name="confirmPassword" value={values.confirmPassword} onChange={(value) => update("confirmPassword", value)} type="password" autoComplete="new-password" />}
      {error && <p className="auth-feedback auth-error" role="alert">{error}</p>}
      {message && <p className="auth-feedback auth-success" role="status">{message}</p>}
      <button className="button button-dark auth-submit" type="submit" disabled={loading}>{loading ? "Working..." : isRegister ? "Create Account" : "Log In"}</button>
    </form>
    <div className="auth-links">
      {mode === "login" ? <><Link href="/forgot-password">Forgot password?</Link><span>New to ART BAR? <Link href="/register">Create an account</Link></span></> : <span>Already have an account? <Link href="/login">Log in</Link></span>}
    </div>
  </>;
}

function AuthField({ label, name, value, onChange, type = "text", autoComplete }: { label: string; name: string; value: string; onChange: (value: string) => void; type?: string; autoComplete?: string }) {
  return <label className="auth-field" htmlFor={`auth-${name}`}><span>{label}</span><input id={`auth-${name}`} name={name} value={value} onChange={(event) => onChange(event.target.value)} type={type} autoComplete={autoComplete} required /></label>;
}
