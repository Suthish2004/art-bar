"use client";

import { FormEvent, useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "../../lib/supabase/client";

type ProfileValues = { full_name: string; phone: string; address: string; city: string; state: string; pincode: string };
const emptyProfile: ProfileValues = { full_name: "", phone: "", address: "", city: "", state: "", pincode: "" };

export function ProfileForm() {
  const [values, setValues] = useState<ProfileValues>(emptyProfile);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return setError("Account access is not configured yet. Please contact ART BAR.");
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) return setError("We could not load your account. Please log in again.");
      setEmail(user.email ?? "");
      const { data, error: profileError } = await supabase.from("profiles").select("full_name, phone, address, city, state, pincode").eq("id", user.id).maybeSingle<ProfileValues>();
      if (profileError) setError("We could not load your profile details.");
      setValues({ ...emptyProfile, full_name: user.user_metadata.full_name ?? "", ...data });
      setLoading(false);
    }
    load();
  }, []);

  function update(field: keyof ProfileValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setError("");
    setMessage("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!values.full_name.trim()) return setError("Please enter your full name.");
    if (values.pincode && !/^[1-9]\d{5}$/.test(values.pincode.trim())) return setError("Enter a valid 6-digit Indian pincode.");
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return setError("Account access is not configured yet. Please contact ART BAR.");
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSaving(false); return setError("Your session has expired. Please log in again."); }
    const { error: saveError } = await supabase.from("profiles").upsert({ id: user.id, ...values, updated_at: new Date().toISOString() });
    setSaving(false);
    if (saveError) return setError("We could not save your profile. Please try again.");
    setMessage("Your profile has been saved.");
  }

  if (loading) return <p className="dashboard-feedback" role="status">Loading your profile...</p>;
  return <form className="profile-form" onSubmit={submit} noValidate>
    <div className="profile-grid">
      <ProfileField label="Full Name" name="full_name" value={values.full_name} required onChange={(value) => update("full_name", value)} />
      <label className="profile-field"><span>Email</span><input value={email} type="email" readOnly aria-describedby="email-note" /><small id="email-note">Account email cannot be changed here.</small></label>
      <ProfileField label="Phone / WhatsApp Number" name="phone" value={values.phone} inputMode="tel" onChange={(value) => update("phone", value)} />
      <ProfileField label="Address" name="address" value={values.address} wide onChange={(value) => update("address", value)} />
      <ProfileField label="City" name="city" value={values.city} onChange={(value) => update("city", value)} />
      <ProfileField label="State" name="state" value={values.state} onChange={(value) => update("state", value)} />
      <ProfileField label="Pincode" name="pincode" value={values.pincode} inputMode="numeric" onChange={(value) => update("pincode", value)} />
    </div>
    {error && <p className="dashboard-feedback dashboard-error" role="alert">{error}</p>}
    {message && <p className="dashboard-feedback dashboard-success" role="status">{message}</p>}
    <button className="button button-dark" type="submit" disabled={saving}>{saving ? "Saving..." : "Save Profile"}</button>
  </form>;
}

function ProfileField({ label, name, value, required, wide, inputMode, onChange }: { label: string; name: keyof ProfileValues; value: string; required?: boolean; wide?: boolean; inputMode?: "text" | "tel" | "numeric"; onChange: (value: string) => void }) {
  return <label className={`profile-field${wide ? " wide" : ""}`} htmlFor={`profile-${name}`}><span>{label}{required ? " *" : ""}</span><input id={`profile-${name}`} name={name} value={value} onChange={(event) => onChange(event.target.value)} inputMode={inputMode} required={required} /></label>;
}
